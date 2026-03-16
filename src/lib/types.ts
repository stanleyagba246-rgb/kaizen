export interface Habit {
  id: string;
  name: string;
  color: string;
  createdAt: string;
}

export interface HabitCompletion {
  id: string;
  habitId: string;
  date: string; // YYYY-MM-DD format
  createdAt: string;
}
