
export type TimeOfDay = 'Morning' | 'Afternoon' | 'Evening';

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
}

export interface HabitLog {
  habitId: string;
  date: string; // ISO format
  completed: boolean;
  value: number;
}
