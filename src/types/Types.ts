export type WorkoutData = {
  id?: string;
  name: string;
  date: string;
  duration: number;
  intensity: 'Low' | 'Medium' | 'High';
  exercises: number;
  createdAt?: any;
};

export type ExerciseData = {
  id: string;
  name: string;
  muscleGroup: string[];
  equipment: string[];
  exerciseType: string;
  instruction?: string;
  sets?: number;
  reps?: number;
  weight?: number;
  weightUnit?: 'lb' | 'kg';
  duration?: number;
  note?: string;
};