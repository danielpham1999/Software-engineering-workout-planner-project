import { collection, getDocs, query, where, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '../firebase';
import type { WorkoutData } from '../types/Types';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';

dayjs.extend(isoWeek);

export interface DashboardMetrics {
  totalVolume: number;
  personalRecords: number;
  workoutsThisWeek: number;
  currentStreak: number;
  caloriesBurned: number;
  activeMinutes: number;
  averageHeartRate: number;
  powerOutput: number;
  recoveryScore: number;
}

/**
 * Calculate total volume (sets × reps × weight) across all workouts
 */
export const calculateTotalVolume = async (userId: string): Promise<number> => {
  try {
    const workoutsRef = collection(db, 'users', userId, 'workouts');
    const workoutsSnap = await getDocs(workoutsRef);
    
    let totalVolume = 0;
    
    for (const workoutDoc of workoutsSnap.docs) {
      const exercisesRef = collection(workoutDoc.ref, 'exerciseItems');
      const exercisesSnap = await getDocs(exercisesRef);
      
      exercisesSnap.docs.forEach(exDoc => {
        const ex = exDoc.data();
        const sets = ex.sets || 0;
        const reps = ex.reps || 0;
        const weight = ex.weight || 0;
        
        // Volume = sets × reps × weight
        totalVolume += sets * reps * weight;
      });
    }
    
    return Math.round(totalVolume);
  } catch (error) {
    console.error('Error calculating total volume:', error);
    return 0;
  }
};

/**
 * Count workouts completed this week (Monday to Sunday)
 */
export const calculateWorkoutsThisWeek = async (userId: string): Promise<number> => {
  try {
    const workoutsRef = collection(db, 'users', userId, 'workouts');
    const workoutsSnap = await getDocs(workoutsRef);
    
    // Get start and end of current week
    const startOfWeek = dayjs().startOf('isoWeek').toDate();
    const endOfWeek = dayjs().endOf('isoWeek').toDate();
    
    let weekCount = 0;
    
    workoutsSnap.docs.forEach(doc => {
      const data = doc.data();
      
      // Check if createdAt exists and is within this week
      if (data.createdAt) {
        const createdDate = data.createdAt.toDate();
        if (createdDate >= startOfWeek && createdDate <= endOfWeek) {
          weekCount++;
        }
      }
    });
    
    return weekCount;
  } catch (error) {
    console.error('Error calculating workouts this week:', error);
    return 0;
  }
};

/**
 * Calculate current workout streak (consecutive days with workouts)
 */
export const calculateStreak = async (userId: string): Promise<number> => {
  try {
    const workoutsRef = collection(db, 'users', userId, 'workouts');
    const workoutsSnap = await getDocs(query(workoutsRef, orderBy('createdAt', 'desc')));
    
    if (workoutsSnap.empty) return 0;
    
    // Get unique workout dates (YYYY-MM-DD format)
    const workoutDates = new Set<string>();
    
    workoutsSnap.docs.forEach(doc => {
      const data = doc.data();
      if (data.createdAt) {
        const date = dayjs(data.createdAt.toDate()).format('YYYY-MM-DD');
        workoutDates.add(date);
      }
    });
    
    // Sort dates in descending order
    const sortedDates = Array.from(workoutDates).sort((a, b) => b.localeCompare(a));
    
    if (sortedDates.length === 0) return 0;
    
    // Check if there's a workout today or yesterday (grace period)
    const today = dayjs().format('YYYY-MM-DD');
    const yesterday = dayjs().subtract(1, 'day').format('YYYY-MM-DD');
    
    if (sortedDates[0] !== today && sortedDates[0] !== yesterday) {
      return 0; // Streak broken
    }
    
    // Count consecutive days
    let streak = 0;
    let currentDate = dayjs(sortedDates[0]);
    
    for (const dateStr of sortedDates) {
      const workoutDate = dayjs(dateStr);
      
      // If this date matches current date, increment streak
      if (workoutDate.format('YYYY-MM-DD') === currentDate.format('YYYY-MM-DD')) {
        streak++;
        currentDate = currentDate.subtract(1, 'day');
      } else {
        // Gap found, break streak
        break;
      }
    }
    
    return streak;
  } catch (error) {
    console.error('Error calculating streak:', error);
    return 0;
  }
};

/**
 * Calculate estimated calories burned based on workout duration
 * Rough estimate: ~5 calories per minute of exercise
 */
export const calculateCaloriesBurned = async (userId: string): Promise<number> => {
  try {
    const workoutsRef = collection(db, 'users', userId, 'workouts');
    const workoutsSnap = await getDocs(workoutsRef);
    
    let totalCalories = 0;
    
    for (const workoutDoc of workoutsSnap.docs) {
      const exercisesRef = collection(workoutDoc.ref, 'exerciseItems');
      const exercisesSnap = await getDocs(exercisesRef);
      
      exercisesSnap.docs.forEach(exDoc => {
        const ex = exDoc.data();
        const duration = ex.duration || 0; // in minutes
        
        // Rough estimate: 5 calories per minute
        totalCalories += duration * 5;
      });
    }
    
    return Math.round(totalCalories);
  } catch (error) {
    console.error('Error calculating calories burned:', error);
    return 0;
  }
};

/**
 * Calculate total active minutes across all workouts
 */
export const calculateActiveMinutes = async (userId: string): Promise<number> => {
  try {
    const workoutsRef = collection(db, 'users', userId, 'workouts');
    const workoutsSnap = await getDocs(workoutsRef);
    
    let totalMinutes = 0;
    
    for (const workoutDoc of workoutsSnap.docs) {
      const exercisesRef = collection(workoutDoc.ref, 'exerciseItems');
      const exercisesSnap = await getDocs(exercisesRef);
      
      exercisesSnap.docs.forEach(exDoc => {
        const ex = exDoc.data();
        totalMinutes += ex.duration || 0;
      });
    }
    
    return Math.round(totalMinutes);
  } catch (error) {
    console.error('Error calculating active minutes:', error);
    return 0;
  }
};

/**
 * Calculate average heart rate (placeholder - requires heart rate tracking)
 * Returns a realistic average for now
 */
export const calculateAverageHeartRate = async (userId: string): Promise<number> => {
  try {
    const workoutsRef = collection(db, 'users', userId, 'workouts');
    const workoutsSnap = await getDocs(workoutsRef);
    
    // Placeholder: returns 0 if no workouts, or a realistic average
    if (workoutsSnap.empty) return 0;
    
    // TODO: Implement actual heart rate tracking
    // For now, return a realistic average (120-140 bpm during exercise)
    return 128;
  } catch (error) {
    console.error('Error calculating average heart rate:', error);
    return 0;
  }
};

/**
 * Calculate power output (placeholder - for athletic performance)
 * Based on volume and time
 */
export const calculatePowerOutput = async (userId: string): Promise<number> => {
  try {
    const totalVolume = await calculateTotalVolume(userId);
    const activeMinutes = await calculateActiveMinutes(userId);
    
    if (activeMinutes === 0) return 0;
    
    // Power = Volume / Time (simplified)
    const power = totalVolume / (activeMinutes / 60); // per hour
    
    return Math.round(power);
  } catch (error) {
    console.error('Error calculating power output:', error);
    return 0;
  }
};

/**
 * Calculate recovery score (placeholder - 0-100 scale)
 * Based on workout frequency and rest days
 */
export const calculateRecoveryScore = async (userId: string): Promise<number> => {
  try {
    const workoutsThisWeek = await calculateWorkoutsThisWeek(userId);
    
    // Optimal: 3-5 workouts per week
    // Score based on how close to optimal
    if (workoutsThisWeek === 0) return 100; // Fully rested
    if (workoutsThisWeek <= 3) return 85;
    if (workoutsThisWeek === 4) return 75;
    if (workoutsThisWeek === 5) return 65;
    if (workoutsThisWeek === 6) return 50;
    return 35; // Overtraining risk
  } catch (error) {
    console.error('Error calculating recovery score:', error);
    return 0;
  }
};
export const calculatePersonalRecords = async (userId: string): Promise<number> => {
  try {
    const workoutsRef = collection(db, 'users', userId, 'workouts');
    const workoutsSnap = await getDocs(workoutsRef);
    
    // Track max weight per exercise
    const exerciseMaxWeight = new Map<string, number>();
    
    for (const workoutDoc of workoutsSnap.docs) {
      const exercisesRef = collection(workoutDoc.ref, 'exerciseItems');
      const exercisesSnap = await getDocs(exercisesRef);
      
      exercisesSnap.docs.forEach(exDoc => {
        const ex = exDoc.data();
        const exerciseName = ex.name || 'Unknown';
        const weight = ex.weight || 0;
        
        if (weight > 0) {
          const currentMax = exerciseMaxWeight.get(exerciseName) || 0;
          if (weight > currentMax) {
            exerciseMaxWeight.set(exerciseName, weight);
          }
        }
      });
    }
    
    // Count unique exercises with PRs
    return exerciseMaxWeight.size;
  } catch (error) {
    console.error('Error calculating personal records:', error);
    return 0;
  }
};

/**
 * Get all dashboard metrics at once
 */
export const getDashboardMetrics = async (userId: string): Promise<DashboardMetrics> => {
  try {
    const [
      totalVolume,
      workoutsThisWeek,
      currentStreak,
      personalRecords,
      caloriesBurned,
      activeMinutes,
      averageHeartRate,
      powerOutput,
      recoveryScore,
    ] = await Promise.all([
      calculateTotalVolume(userId),
      calculateWorkoutsThisWeek(userId),
      calculateStreak(userId),
      calculatePersonalRecords(userId),
      calculateCaloriesBurned(userId),
      calculateActiveMinutes(userId),
      calculateAverageHeartRate(userId),
      calculatePowerOutput(userId),
      calculateRecoveryScore(userId),
    ]);
    
    return {
      totalVolume,
      personalRecords,
      workoutsThisWeek,
      currentStreak,
      caloriesBurned,
      activeMinutes,
      averageHeartRate,
      powerOutput,
      recoveryScore,
    };
  } catch (error) {
    console.error('Error fetching dashboard metrics:', error);
    return {
      totalVolume: 0,
      personalRecords: 0,
      workoutsThisWeek: 0,
      currentStreak: 0,
      caloriesBurned: 0,
      activeMinutes: 0,
      averageHeartRate: 0,
      powerOutput: 0,
      recoveryScore: 0,
    };
  }
};