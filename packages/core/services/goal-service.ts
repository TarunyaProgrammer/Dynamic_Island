// packages/core/services/goal-service.ts - Central Domain Mutation Engine
import { IGoalRepository } from '@database/repository/goal-repository';
import {
  BeaconStats,
  CheckIn,
  CheckInState,
  Goal,
  GoalDraft,
  GoalStatus,
  GoalUpdateDraft,
  Milestone,
  ProgressEvent,
  SkipReason,
  StreakConfig,
  SyncOperation,
} from '@shared/types';
import { GoalEntity } from '../models/goal';
import { MilestoneEntity } from '../models/milestone';
import { ProgressEventEntity } from '../models/progress-event';
import { UndoManager } from '../history/undo-manager';
import { StreakEngine } from './streak-engine';
import { HealthCalculator } from './health-calculator';
import { randomUUID } from 'crypto';
import { toLocalDate } from '../time/local-date';
import { OperationRecorder } from '../sync/operation-recorder';

export class GoalService {
  private undoManager: UndoManager;
  private changeListeners: Set<() => void> = new Set();

  constructor(
    private repository: IGoalRepository,
    undoManager?: UndoManager,
    private readonly operationRecorder?: OperationRecorder,
  ) {
    this.undoManager = undoManager || new UndoManager();
  }

  subscribe(listener: () => void): () => void {
    this.changeListeners.add(listener);
    return () => this.changeListeners.delete(listener);
  }

  private notify(): void {
    for (const listener of this.changeListeners) {
      try {
        listener();
      } catch (err) {
        console.error('Error notifying change listener:', err);
      }
    }
  }

  private record(entityType: SyncOperation['entityType'], kind: 'upsert' | 'delete', entityId: string, payload?: Record<string, unknown>): void {
    this.operationRecorder?.record({ entityType, entityId, kind, payload });
  }

  listGoals(status?: GoalStatus): Goal[] {
    const goals = this.repository.getAllGoals(status);
    return goals.map((g) => ({
      ...g,
      health: HealthCalculator.compute(g, g.recentCheckIns ?? []),
    }));
  }

  getGoal(id: string): Goal | null {
    const g = this.repository.getGoalById(id);
    if (!g) return null;
    return { ...g, health: HealthCalculator.compute(g, g.recentCheckIns ?? []) };
  }

  createGoal(draft: GoalDraft): Goal {
    if (!draft.name || !draft.name.trim()) {
      throw new Error('Goal name cannot be empty');
    }

    const entity = GoalEntity.createFromDraft(draft);
    this.repository.saveGoal(entity);
    this.record('goal', 'upsert', entity.id, entity as unknown as Record<string, unknown>);
    this.notify();
    return entity;
  }

  updateGoal(id: string, update: GoalUpdateDraft): Goal {
    const existing = this.repository.getGoalById(id);
    if (!existing) {
      throw new Error(`Goal not found: ${id}`);
    }

    const updated: Goal = {
      ...existing,
      name: update.name !== undefined ? update.name.trim() : existing.name,
      description: update.description !== undefined ? update.description.trim() : existing.description,
      paradigm: update.paradigm !== undefined ? update.paradigm : existing.paradigm,
      type: update.type !== undefined ? update.type : existing.type,
      targetValue: update.targetValue !== undefined ? Math.max(0, update.targetValue) : existing.targetValue,
      currentValue: update.currentValue !== undefined ? Math.max(0, update.currentValue) : existing.currentValue,
      unit: update.unit !== undefined ? update.unit.trim() : existing.unit,
      defaultIncrement: update.defaultIncrement !== undefined ? Math.max(0.1, update.defaultIncrement) : existing.defaultIncrement,
      area: update.area !== undefined ? update.area : (update.category !== undefined ? update.category : existing.area),
      priority: update.priority !== undefined ? update.priority : existing.priority,
      period: update.period !== undefined ? update.period : existing.period,
      scheduleConfig: update.scheduleConfig !== undefined ? update.scheduleConfig : existing.scheduleConfig,
      streakConfig: update.streakConfig !== undefined ? { ...existing.streakConfig, ...update.streakConfig } as any : existing.streakConfig,
      startDate: update.startDate !== undefined ? update.startDate : existing.startDate,
      deadline: update.deadline !== undefined ? update.deadline : existing.deadline,
      pausedUntil: update.pausedUntil !== undefined ? update.pausedUntil : existing.pausedUntil,
      status: update.status !== undefined ? update.status : existing.status,
      updatedAt: new Date().toISOString(),
    };

    // An explicit lifecycle choice is authoritative. This lets a user reopen a
    // completed goal to keep working beyond its original target; automatic
    // completion only applies when progress or target values changed and the
    // status was not deliberately edited.
    const progressOrTargetChanged =
      update.currentValue !== undefined || update.targetValue !== undefined;
    if (
      progressOrTargetChanged &&
      update.status === undefined &&
      updated.status !== 'archived' &&
      updated.status !== 'paused' &&
      updated.targetValue > 0
    ) {
      updated.status = updated.currentValue >= updated.targetValue ? 'completed' : 'active';
    }

    this.repository.saveGoal(updated);
    this.record('goal', 'upsert', updated.id, updated as unknown as Record<string, unknown>);
    this.notify();
    return updated;
  }

  deleteGoal(id: string): boolean {
    const success = this.repository.deleteGoal(id);
    if (success) {
      this.record('goal', 'delete', id);
      this.notify();
    }
    return success;
  }

  archiveGoal(id: string): Goal {
    return this.updateGoal(id, { status: 'archived' });
  }

  completeGoal(id: string): Goal {
    const existing = this.repository.getGoalById(id);
    if (!existing) throw new Error(`Goal not found: ${id}`);

    const target = existing.targetValue > 0 ? existing.targetValue : existing.currentValue;
    return this.updateGoal(id, {
      status: 'completed',
      currentValue: target,
    });
  }

  incrementProgress(goalId: string, delta?: number, note?: string): Goal {
    const goal = this.repository.getGoalById(goalId);
    if (!goal) throw new Error(`Goal not found: ${goalId}`);

    const inc = delta !== undefined ? delta : (goal.defaultIncrement || 1);
    const prev = goal.currentValue;
    const next = Math.max(0, prev + inc);

    const event = ProgressEventEntity.create(goalId, prev, inc, note);
    this.repository.saveProgressEvent(event);
    this.record('progress-event', 'upsert', event.id, event as unknown as Record<string, unknown>);

    this.undoManager.record({
      type: 'progress',
      goalId,
      previousValue: prev,
      newValue: next,
      event,
    });

    let status = goal.status;
    if (goal.targetValue > 0 && next >= goal.targetValue && status === 'active') {
      status = 'completed';
    }

    // Auto-update streak when progress is recorded
    let streakConfig = goal.streakConfig;
    if (streakConfig?.enabled && next > prev) {
      const today = toLocalDate();
      const checkIn: CheckIn = {
        id: randomUUID(),
        goalId,
        date: today,
        state: 'completed',
        value: inc,
        note,
        timestamp: new Date().toISOString(),
      };
      this.repository.saveCheckIn(checkIn);
      this.record('check-in', 'upsert', checkIn.id, checkIn as unknown as Record<string, unknown>);
      const allCheckIns = this.repository.getCheckIns(goalId);
      const result = StreakEngine.calculate(
        allCheckIns,
        streakConfig.type,
        goal.period,
        goal.scheduleConfig ?? {}
      );
      streakConfig = StreakEngine.mergeConfig(streakConfig, result);
    }

    const updated: Goal = {
      ...goal,
      currentValue: next,
      status,
      streakConfig,
      updatedAt: new Date().toISOString(),
    };

    this.repository.saveGoal(updated);
    this.record('goal', 'upsert', updated.id, updated as unknown as Record<string, unknown>);
    this.notify();
    return updated;
  }

  setProgress(goalId: string, value: number, note?: string): Goal {
    const goal = this.repository.getGoalById(goalId);
    if (!goal) throw new Error(`Goal not found: ${goalId}`);

    const prev = goal.currentValue;
    const next = Math.max(0, value);
    const delta = next - prev;

    const event = ProgressEventEntity.create(goalId, prev, delta, note);
    this.repository.saveProgressEvent(event);
    this.record('progress-event', 'upsert', event.id, event as unknown as Record<string, unknown>);

    this.undoManager.record({
      type: 'progress',
      goalId,
      previousValue: prev,
      newValue: next,
      event,
    });

    let status = goal.status;
    if (goal.targetValue > 0 && next >= goal.targetValue && status === 'active') {
      status = 'completed';
    }

    // Auto-update streak when progress advances
    let streakConfig = goal.streakConfig;
    if (streakConfig?.enabled && next > prev) {
      const today = toLocalDate();
      const checkIn: CheckIn = {
        id: randomUUID(),
        goalId,
        date: today,
        state: 'completed',
        value: delta,
        note,
        timestamp: new Date().toISOString(),
      };
      this.repository.saveCheckIn(checkIn);
      this.record('check-in', 'upsert', checkIn.id, checkIn as unknown as Record<string, unknown>);
      const allCheckIns = this.repository.getCheckIns(goalId);
      const result = StreakEngine.calculate(
        allCheckIns,
        streakConfig.type,
        goal.period,
        goal.scheduleConfig ?? {}
      );
      streakConfig = StreakEngine.mergeConfig(streakConfig, result);
    }

    const updated: Goal = {
      ...goal,
      currentValue: next,
      status,
      streakConfig,
      updatedAt: new Date().toISOString(),
    };

    this.repository.saveGoal(updated);
    this.record('goal', 'upsert', updated.id, updated as unknown as Record<string, unknown>);
    this.notify();
    return updated;
  }

  addMilestone(goalId: string, title: string, targetContribution?: number): Milestone {
    const goal = this.repository.getGoalById(goalId);
    if (!goal) throw new Error(`Goal not found: ${goalId}`);

    const milestone = MilestoneEntity.create(goalId, title, targetContribution);
    this.repository.saveMilestone(milestone);
    this.record('milestone', 'upsert', milestone.id, milestone as unknown as Record<string, unknown>);
    this.notify();
    return milestone;
  }

  toggleMilestone(goalId: string, milestoneId: string): Goal {
    const goal = this.repository.getGoalById(goalId);
    if (!goal) throw new Error(`Goal not found: ${goalId}`);

    const milestone = goal.milestones.find((m) => m.id === milestoneId);
    if (!milestone) throw new Error(`Milestone not found: ${milestoneId}`);

    const toggled = new MilestoneEntity(milestone).toggle();
    this.repository.saveMilestone(toggled);
    this.record('milestone', 'upsert', toggled.id, toggled as unknown as Record<string, unknown>);

    // If milestone has targetContribution, auto-adjust goal currentValue
    let currentVal = goal.currentValue;
    if (milestone.targetContribution && milestone.targetContribution > 0) {
      if (toggled.isCompleted) {
        currentVal += milestone.targetContribution;
      } else {
        currentVal = Math.max(0, currentVal - milestone.targetContribution);
      }
    }

    const updatedGoal = this.repository.getGoalById(goalId)!;
    if (currentVal !== goal.currentValue) {
      updatedGoal.currentValue = currentVal;
      this.repository.saveGoal(updatedGoal);
      this.record('goal', 'upsert', updatedGoal.id, updatedGoal as unknown as Record<string, unknown>);
    }

    this.notify();
    return updatedGoal;
  }

  deleteMilestone(goalId: string, milestoneId: string): Goal {
    this.repository.deleteMilestone(milestoneId);
    this.record('milestone', 'delete', milestoneId);
    const updated = this.repository.getGoalById(goalId);
    if (!updated) throw new Error(`Goal not found: ${goalId}`);
    this.notify();
    return updated;
  }

  // ─── v2: Check-In API ───────────────────────────────────────────────────

  /**
   * Record a daily check-in for a habit/duration/avoidance goal.
   * Automatically recalculates and persists streak after each check-in.
   */
  checkIn(
    goalId: string,
    state: CheckInState,
    value = 1,
    options: { skipReason?: SkipReason; note?: string; date?: string } = {}
  ): { goal: Goal; checkIn: CheckIn } {
    const goal = this.repository.getGoalById(goalId);
    if (!goal) throw new Error(`Goal not found: ${goalId}`);

    const today = options.date ?? toLocalDate();
    const checkIn: CheckIn = {
      id: randomUUID(),
      goalId,
      date: today,
      state,
      value,
      skipReason: options.skipReason,
      note: options.note,
      timestamp: new Date().toISOString(),
    };

    this.repository.saveCheckIn(checkIn);
    this.record('check-in', 'upsert', checkIn.id, checkIn as unknown as Record<string, unknown>);

    // Recalculate streak
    if (goal.streakConfig?.enabled) {
      const allCheckIns = this.repository.getCheckIns(goalId);
      const result = StreakEngine.calculate(
        allCheckIns,
        goal.streakConfig.type,
        goal.period,
        goal.scheduleConfig ?? {}
      );
      const newStreakConfig: StreakConfig = StreakEngine.mergeConfig(goal.streakConfig, result);

      // For accumulative-style duration goals, update currentValue too
      let currentValue = goal.currentValue;
      if ((goal.paradigm === 'duration' || goal.paradigm === 'habit') && state === 'completed') {
        currentValue += value;
      }

      const updatedGoal: Goal = {
        ...goal,
        currentValue,
        streakConfig: newStreakConfig,
        updatedAt: new Date().toISOString(),
      };
      this.repository.saveGoal(updatedGoal);
      this.record('goal', 'upsert', updatedGoal.id, updatedGoal as unknown as Record<string, unknown>);
      this.notify();
      return { goal: updatedGoal, checkIn };
    }

    this.notify();
    return { goal, checkIn };
  }

  getCheckIns(goalId: string, since?: string): CheckIn[] {
    return this.repository.getCheckIns(goalId, since);
  }

  // ─── v2: Pause / Resume ─────────────────────────────────────────────────

  pauseGoal(goalId: string, pausedUntil?: string): Goal {
    return this.updateGoal(goalId, { status: 'paused', pausedUntil });
  }

  resumeGoal(goalId: string): Goal {
    return this.updateGoal(goalId, { status: 'active', pausedUntil: undefined });
  }

  getHistory(goalId?: string, limit = 50): ProgressEvent[] {
    return this.repository.getProgressEvents(goalId, limit);
  }

  undo(): boolean {
    const action = this.undoManager.popUndo();
    if (!action) return false;

    const goal = this.repository.getGoalById(action.goalId);
    if (!goal) return false;

    goal.currentValue = action.previousValue;
    if (goal.status === 'completed' && goal.targetValue > 0 && goal.currentValue < goal.targetValue) {
      goal.status = 'active';
    }
    goal.updatedAt = new Date().toISOString();

    this.repository.saveGoal(goal);
    this.repository.deleteProgressEvent(action.event.id);
    this.record('goal', 'upsert', goal.id, goal as unknown as Record<string, unknown>);
    this.record('progress-event', 'delete', action.event.id);
    this.notify();
    return true;
  }

  redo(): boolean {
    const action = this.undoManager.popRedo();
    if (!action) return false;

    const goal = this.repository.getGoalById(action.goalId);
    if (!goal) return false;

    goal.currentValue = action.newValue;
    if (goal.targetValue > 0 && goal.currentValue >= goal.targetValue) {
      goal.status = 'completed';
    }
    goal.updatedAt = new Date().toISOString();

    this.repository.saveGoal(goal);
    this.repository.saveProgressEvent(action.event);
    this.record('goal', 'upsert', goal.id, goal as unknown as Record<string, unknown>);
    this.record('progress-event', 'upsert', action.event.id, action.event as unknown as Record<string, unknown>);
    this.notify();
    return true;
  }

  getStats(): BeaconStats {
    return this.repository.getStats();
  }
}
