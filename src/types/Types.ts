export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced' | 'custom';

export type WeightUnit = 'kg' | 'lbs';
export type HeightUnit = 'cm' | 'ft';

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  height: number;
  heightUnit: HeightUnit; // 'cm' or 'ft'
  weight: number;
  weightUnit: WeightUnit; // 'kg' or 'lbs'
  goal: string;
  experienceLevel: ExperienceLevel;
  createdAt: string;
  assignedPlanId?: string;
}

// a single exercise inside a workout day
export type ExerciseData = {
  id: string;
  name: string;
  sets?: number;
  reps?: number;
  duration?: number;
  weight?: number;
  weightUnit?: 'lb' | 'kg';
  muscleGroup?: string[];
  equipment?: string[];
  exerciseType?: string;
  instruction?: string;
  note?: string;
};

// a single day in a workout week
export type WorkoutDay = {
  id?: string;
  label: string;         
  exercises: ExerciseData[];  
  exerciseIds?: string[],
  completed?: boolean;
  notes?:string;
  date?: string | null;
  order?: number,
}

// a week in a workout plan
export type WorkoutWeek = {
  id?:string;
  label: string;          
  days: WorkoutDay[]; 
}

// a full workout plan
export type WorkoutPlan = {
  id?: string;
  type: 'custom' | 'preset'; // Add 'preset' option
  name: string;
  description?: string; // Add description
  goal?: string; // Add goal
  experienceLevel?: ExperienceLevel;
  createdBy: string;
  startDate: string;
  weeks: WorkoutWeek[];
};

export type WorkoutData = {
  id?: string;
  name: string;
  date: string;
  duration: number;
  intensity: 'Low' | 'Medium' | 'High';
  exercises: number;
  createdAt?: any;
  completed?: boolean;
};

export type GoalType = 'weightloss' | 'musclegain' | 'endurance' | 'generalfitness' | 'athletic';
export type PlanLevel = 'beginner' | 'intermediate' | 'advanced';





