import { Goal, GoalStatus, GoalType, StreakType } from '@shared/types';

/** Every field a person can change in the goal editor. */
export interface GoalFormValues {
  name: string;
  area: string;
  type: GoalType;
  targetValue: string;
  currentValue: string;
  unit: string;
  defaultIncrement: string;
  deadline: string;
  trackStreak: boolean;
  currentStreak: string;
  bestStreak: string;
  streakType: StreakType;
  status: GoalStatus;
}

/** What the editor shows when it opens for a goal, or for a new one. */
export function initialGoalForm(goal?: Goal | null): GoalFormValues {
  return {
    name: goal?.name ?? '',
    area: goal?.area || 'Personal',
    type: goal?.type ?? 'numeric',
    targetValue: (goal?.targetValue ?? 100).toString(),
    currentValue: (goal?.currentValue ?? 0).toString(),
    unit: goal?.unit || '',
    defaultIncrement: (goal?.defaultIncrement || 1).toString(),
    deadline: goal?.deadline ? goal.deadline.split('T')[0] : '',
    trackStreak: goal?.streakConfig ? goal.streakConfig.enabled : true,
    currentStreak: (goal?.streakConfig?.currentStreak ?? 0).toString(),
    bestStreak: (goal?.streakConfig?.bestStreak ?? 0).toString(),
    streakType: goal?.streakConfig?.type || 'daily',
    status: goal?.status ?? 'active',
  };
}

export function isGoalFormDirty(values: GoalFormValues, initial: GoalFormValues): boolean {
  return (Object.keys(initial) as (keyof GoalFormValues)[]).some((field) => values[field] !== initial[field]);
}
