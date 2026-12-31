import { describe, expect, it } from 'vitest';
import type { Goal } from '@shared/types';
import { GoalFormValues, initialGoalForm, isGoalFormDirty } from './goal-editor-form';

const goal = {
  name: 'Read 20 books',
  area: 'Learning',
  type: 'numeric',
  targetValue: 20,
  currentValue: 3,
  unit: 'books',
  defaultIncrement: 2,
  deadline: '2027-03-31T00:00:00.000Z',
  status: 'active',
  streakConfig: { enabled: true, type: 'scheduled', currentStreak: 1, bestStreak: 4 },
} as Partial<Goal> as Goal;

describe('goal editor form', () => {
  it('is not dirty when it opens', () => {
    expect(isGoalFormDirty(initialGoalForm(goal), initialGoalForm(goal))).toBe(false);
    expect(isGoalFormDirty(initialGoalForm(), initialGoalForm(null))).toBe(false);
  });

  it('is dirty when any single field differs', () => {
    const initial = initialGoalForm(goal);
    const changes: GoalFormValues = {
      name: 'Read 30 books',
      area: 'Personal',
      type: 'milestone',
      targetValue: '30',
      currentValue: '4',
      unit: 'pages',
      defaultIncrement: '1',
      deadline: '',
      trackStreak: false,
      currentStreak: '2',
      bestStreak: '5',
      streakType: 'daily',
      status: 'paused',
    };
    for (const field of Object.keys(changes) as (keyof GoalFormValues)[]) {
      expect(isGoalFormDirty({ ...initial, [field]: changes[field] }, initial), field).toBe(true);
    }
  });
});
