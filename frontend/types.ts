
// TimeOfDay was originally a fixed union ('Morning' | 'Afternoon' | 'Evening')
// but we now support custom time slots (e.g. "New Time Of Day (1)"),
// so we represent it as a general string.
export type TimeOfDay = string;

export type HabitType = 'Good' | 'Bad';

export type MoodValue = 'Terrible' | 'Bad' | 'Okay' | 'Good' | 'Great';

export interface MoodLog {
  id: string;
  date: string; // ISO format
  mood: MoodValue;
  note?: string;
}

export interface Habit {
  id: string;
  name: string;
  type: HabitType;
  repeat: string;
  goal: {
    value: number;
    unit: string;
    frequency: string;
  };
  timeOfDay: TimeOfDay[];
  startDate: string;
  endCondition: string;
  reminders: string[];
  area: string;
  checklist: string[];
  integration?: 'Fitbit' | 'Strava';
  activity?: string;
  description?: string;
  actionList?: Array<{ id: string; time: string; label: string }>;
  // Frontend-only helper field used when archiving/unarchiving habits
  previousArea?: string;
}

export interface HabitLog {
  habitId: string;
  date: string; // ISO format
  completed: boolean;
  value: number;
}

// Basic shape of the authenticated user object we store in localStorage
export interface User {
  id: string;
  email: string;
  // Legacy full name field (kept for backward compatibility)
  name?: string;
  // New explicit profile fields
  firstName?: string;
  lastName?: string;
  // Simple user type/role label (e.g. 'Student', 'OJT', 'Standard User')
  userType?: string;
}
