
export type GoalConfig = {
  primaryMetrics: string[];
  recommendedExercises: string[];
  workoutFocus: string;
  restDayRecommendation: number;
  setsRangeRecommendation: { min: number; max: number };
  repsRangeRecommendation: { min: number; max: number };
  motivationalMessage: string;
  tips: string[];
  suggestedPrograms: string[];
};

export const goalConfigs: Record<string, GoalConfig> = {
  weight_loss: {
    primaryMetrics: ['Calories Burned', 'Workouts This Week', 'Streak', 'Active Minutes'],
    recommendedExercises: ['cardio', 'hiit', 'circuit_training'],
    workoutFocus: 'High-intensity cardio and circuit training',
    restDayRecommendation: 1,
    setsRangeRecommendation: { min: 3, max: 4 },
    repsRangeRecommendation: { min: 12, max: 20 },
    motivationalMessage: 'Keep burning those calories! 🔥',
    tips: [
      'Focus on calorie deficit',
      'Mix cardio with strength training',
      'Stay hydrated',
      'Track your nutrition'
    ],
    suggestedPrograms: ['HIIT Blast', 'Fat Burn Circuit', 'Cardio & Core']
  },
  
  muscle_gain: {
    primaryMetrics: ['Total Volume', 'Personal Records', 'Workouts This Week', 'Streak'],
    recommendedExercises: ['bench_press', 'barbell_squat', 'deadlift', 'shoulder_press'],
    workoutFocus: 'Progressive overload with compound movements',
    restDayRecommendation: 2,
    setsRangeRecommendation: { min: 3, max: 5 },
    repsRangeRecommendation: { min: 6, max: 12 },
    motivationalMessage: 'Build that strength! 💪',
    tips: [
      'Progressive overload is key',
      'Eat in calorie surplus',
      'Get 7-9 hours of sleep',
      'Focus on compound movements'
    ],
    suggestedPrograms: ['5x5 Strength', 'Push Pull Legs', 'Upper Lower Split']
  },
  
  endurance: {
    primaryMetrics: ['Active Minutes', 'Workouts This Week', 'Streak', 'Average Heart Rate'],
    recommendedExercises: ['running', 'cycling', 'swimming', 'rowing'],
    workoutFocus: 'Sustained cardio and stamina building',
    restDayRecommendation: 1,
    setsRangeRecommendation: { min: 2, max: 3 },
    repsRangeRecommendation: { min: 15, max: 25 },
    motivationalMessage: 'Build that stamina! ❤️',
    tips: [
      'Gradually increase duration',
      'Monitor your heart rate',
      'Mix steady-state and intervals',
      'Stay consistent'
    ],
    suggestedPrograms: ['Couch to 5K', 'Endurance Builder', 'Cardio Progression']
  },
  
  general_fitness: {
    primaryMetrics: ['Workouts This Week', 'Streak', 'Calories Burned', 'Total Volume'],
    recommendedExercises: ['full_body_workout', 'functional_training'],
    workoutFocus: 'Balanced mix of strength and cardio',
    restDayRecommendation: 2,
    setsRangeRecommendation: { min: 3, max: 4 },
    repsRangeRecommendation: { min: 10, max: 15 },
    motivationalMessage: 'Stay active and healthy! 🎯',
    tips: [
      'Mix strength and cardio',
      'Focus on consistency',
      'Try different activities',
      'Listen to your body'
    ],
    suggestedPrograms: ['Full Body 3x Week', 'Balanced Routine', 'General Fitness']
  },
  
  athletic_performance: {
    primaryMetrics: ['Personal Records', 'Power Output', 'Total Volume', 'Recovery Score'],
    recommendedExercises: ['plyometrics', 'olympic_lifts', 'agility_drills'],
    workoutFocus: 'Power, speed, and sport-specific training',
    restDayRecommendation: 2,
    setsRangeRecommendation: { min: 3, max: 6 },
    repsRangeRecommendation: { min: 3, max: 8 },
    motivationalMessage: 'Peak performance awaits! 📈',
    tips: [
      'Focus on explosive movements',
      'Prioritize recovery',
      'Sport-specific training',
      'Track performance metrics'
    ],
    suggestedPrograms: ['Athletic Power', 'Speed & Agility', 'Performance Training']
  }
};