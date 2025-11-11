// Lightweight mock workout log data and type used by AnalyticsPage
export interface WorkoutLog {
  date: string; // ISO date string (yyyy-mm-dd)
  totalWorkoutCaloriesBurned: number;
  durationMinutes: number;
}

// A small set of mock logs used for development and to avoid runtime import errors.
export const mockWorkoutLogs: WorkoutLog[] = [
  { date: '2025-11-01', totalWorkoutCaloriesBurned: 320, durationMinutes: 45 },
  { date: '2025-11-02', totalWorkoutCaloriesBurned: 280, durationMinutes: 40 },
  { date: '2025-11-04', totalWorkoutCaloriesBurned: 450, durationMinutes: 60 },
  { date: '2025-11-06', totalWorkoutCaloriesBurned: 360, durationMinutes: 50 },
  { date: '2025-11-08', totalWorkoutCaloriesBurned: 410, durationMinutes: 55 },
  { date: '2025-11-10', totalWorkoutCaloriesBurned: 300, durationMinutes: 35 },
];
