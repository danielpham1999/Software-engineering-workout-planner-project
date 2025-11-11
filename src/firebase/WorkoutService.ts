import { db } from '../firebase'
import { collection, doc, setDoc, getDocs, query, getDoc, orderBy, limit, serverTimestamp, deleteDoc, writeBatch, updateDoc} from 'firebase/firestore'
import type { WorkoutData, ExerciseData, WorkoutPlan, WorkoutDay, WorkoutWeek } from '../types/Types'

// Save a workout to firestore with current user id
export const saveWorkout = async (
  userId: string, 
  workout: WorkoutData,
  exercises: ExerciseData[]
): Promise<void> => {
  const workoutId = workout.id || crypto.randomUUID();
  const workoutRef = doc(db, 'users', userId, 'workouts', workoutId)

  // save workout summary
  await setDoc(workoutRef, {
    ...workout,
    createdAt: serverTimestamp()
  })

  // save exercises as subcollection
  const exercisesRef = collection(workoutRef, 'exerciseItems')
  for (const exercise of exercises) {
    const exerciseId = exercise.id || crypto.randomUUID()
    await setDoc( doc(exercisesRef, exerciseId), {
      id: exerciseId,
      name: exercise.name,
      muscleGroup: exercise.muscleGroup ?? ["Custom"],
      equipment: exercise.equipment ?? ["Custom"],
      exerciseType: exercise.exerciseType ?? "Custom",
      instruction: exercise.instruction ?? "",
      sets: exercise.sets ?? 2,
      reps: exercise.reps ?? 6,
      weight: exercise.weight ?? 0,
      weightUnit: exercise.weightUnit ?? "lb",
      duration: exercise.duration ?? 0,
      note: exercise.note ?? "",
    })
  }
}

// Delete workout with all exercises inside
export const deleteWorkoutWithExercises = async (userId: string, workoutId: string) => {
  const workoutRef = doc(db, 'users', userId, 'workouts', workoutId)
  const exercisesRef = collection(workoutRef, 'exerciseItems')
  const exercisesSnap = await getDocs(exercisesRef)

  const deletePromises = exercisesSnap.docs.map((docSnap) =>
    deleteDoc(docSnap.ref)
  )

  await Promise.all(deletePromises)
  await deleteDoc(workoutRef)
}

export const deleteWorkout = async (workoutId: string, userId: string): Promise<void> => {
  await deleteWorkoutWithExercises(userId, workoutId)
}

export const updateWorkoutName = async (workoutId: string, userId: string, newName: string): Promise<void> => {
  try {
    const workoutRef = doc(db, 'users', userId, 'workouts', workoutId)
    await updateDoc(workoutRef, {
      name: newName,
      updatedAt: serverTimestamp()
    })
    console.log('Workout renamed successfully:', workoutId, newName)
  } catch (error) {
    console.error('Error renaming workout:', error)
    throw new Error('Failed to rename workout')
  }
}
// Get or fetch the most 3 recent workouts from user
export const getRecentWorkouts = async (userId: string): Promise<WorkoutData[]> => {
  const workoutsRef = collection(db, 'users', userId, 'workouts')
  const recentQuery = query(workoutsRef, orderBy('createdAt', 'desc'), limit(3))
  const snapshot = await getDocs(recentQuery)

  const workouts: WorkoutData[] = []
  
  for(const docSnap of snapshot.docs) {
    const workout = docSnap.data() as WorkoutData
    const workoutId = docSnap.id
    const exercisesRef = collection(db, 'users', userId, 'workouts', workoutId, 'exerciseItems')
    const exercisesSnap = await getDocs(exercisesRef)
    const totalDuration = exercisesSnap.docs.reduce((sum, exDoc) => {
      const ex = exDoc.data();
      const duration = typeof ex.duration === "number" ? ex.duration : 0;
      return sum + duration;
    }, 0)

    workouts.push({
      ...workout,
      id: workoutId,
      duration: totalDuration,
      exercises: exercisesSnap.size
    })
  } 
  return workouts
}

// Fetch all workouts for a user (used by analytics)
export const getAllWorkouts = async (userId: string): Promise<WorkoutData[]> => {
  const workoutsRef = collection(db, 'users', userId, 'workouts')
  const snapshot = await getDocs(query(workoutsRef, orderBy('createdAt', 'desc')))

  const workouts: WorkoutData[] = []
  for (const docSnap of snapshot.docs) {
    const workout = docSnap.data() as WorkoutData
    const workoutId = docSnap.id
    const exercisesRef = collection(db, 'users', userId, 'workouts', workoutId, 'exerciseItems')
    const exercisesSnap = await getDocs(exercisesRef)
    const totalDuration = exercisesSnap.docs.reduce((sum, exDoc) => {
      const ex = exDoc.data();
      const duration = typeof ex.duration === 'number' ? ex.duration : 0;
      return sum + duration;
    }, 0)

    workouts.push({
      ...workout,
      id: workoutId,
      duration: totalDuration,
      exercises: exercisesSnap.size
    })
  }

  return workouts
}

export const clearAllWorkouts = async (userId: string) => {
  try {
    const workoutsRef = collection(db, 'users', userId, 'workouts');
    const workoutsSnapshot = await getDocs(workoutsRef);
    
    const batch = writeBatch(db);
    
    // Delete each workout and its exercises subcollection
    for (const workoutDoc of workoutsSnapshot.docs) {
      // Delete exercises subcollection
      const exercisesRef = collection(workoutDoc.ref, 'exerciseItems');
      const exercisesSnapshot = await getDocs(exercisesRef);
      
      exercisesSnapshot.docs.forEach((exerciseDoc) => {
        batch.delete(exerciseDoc.ref);
      });
      
      // Delete the workout document
      batch.delete(workoutDoc.ref);
    }
    
    await batch.commit();
    console.log('All workouts cleared successfully');
  } catch (error) {
    console.error('Error clearing workouts:', error);
    throw error;
  }
};
// get or fetch exercises from 'exercises' collection in database
export async function fetchExercises() : Promise<ExerciseData[]> {
  const snapshot = await getDocs(collection(db,"exercises"));
  const exercises: ExerciseData[] = snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as ExerciseData[];
  return exercises;
}

// get or fetch user plan
export const fetchUserPlan = async (userId: string): Promise<WorkoutPlan | null> => {
  const planDocRef = doc(db, 'users', userId, 'plans', 'custom');
  const planSnap = await getDoc(planDocRef);
  if (!planSnap.exists()) return null;

  const planData = planSnap.data();

  const weeksRef = collection(planDocRef, 'weeks');
  const weeksSnap = await getDocs(weeksRef);

  const weeks: WorkoutWeek[] = [];

  for (const weekDoc of weeksSnap.docs) {
    const weekId = weekDoc.id;
    const weekData = weekDoc.data();

    const daysRef = collection(weeksRef, weekId, 'days');
    const daysSnap = await getDocs(daysRef);

    const days: WorkoutDay[] = [];

    for (const dayDoc of daysSnap.docs) {
      const dayId = dayDoc.id;
      const dayData = dayDoc.data();

      const exercisesRef = collection(daysRef, dayId, 'exerciseItems');
      const exercisesSnap = await getDocs(exercisesRef);

      const exercises: ExerciseData[] = exercisesSnap.docs.map(exDoc => {
        const data = exDoc.data();
        return {
          id: exDoc.id,
          name: data.name ?? "Unnamed Exercise",
          exerciseType: data.exerciseType ?? "Custom",
          sets: data.sets ?? 2,
          reps: data.reps ?? 6,
          duration: data.duration ?? 0,
          weight: data.weight ?? 0,
          weightUnit: data.weightUnit ?? "lb",
          muscleGroup: data.muscleGroup ?? ["Custom"],
          equipment: data.equipment ?? ["Custom"],
          instruction: data.instruction ?? "",
          note: data.note ?? "",
        };
      });


      days.push({
        id: dayId,
        label: dayData.label,
        notes: dayData.notes,
        completed: dayData.completed,
        exercises,
      });
    }

    weeks.push({
      id: weekId,
      label: weekData.label,
      days,
    });
  }

  return {
    id: planDocRef.id,
    type: 'custom',
    name: planData.name,
    createdBy: planData.createdBy,
    startDate: planData.startDate,
    weeks,
  };
};


// save user created plan
export const saveUserPlan = async (userId: string, plan: WorkoutPlan) => {
  const planId = plan.id || crypto.randomUUID();
  const planRef = doc(db, 'users', userId, 'plans/custom', planId);

  // Save plan metadata
  await setDoc(planRef, {
    name: plan.name,
    type: plan.type,
    createdBy: plan.createdBy,
    startDate: plan.startDate,
    createdAt: serverTimestamp(),
  });

  // Save each week
  for (let weekIndex = 0; weekIndex < plan.weeks.length; weekIndex++) {
    const week = plan.weeks[weekIndex];
    const weekRef = doc(collection(planRef, 'weeks'), `week-${weekIndex + 1}`);
    await setDoc(weekRef, {
      label: week.label,
    });

    // Save each day in the week
    for (let dayIndex = 0; dayIndex < week.days.length; dayIndex++) {
      const day = week.days[dayIndex];
      const dayRef = doc(collection(weekRef, 'days'), day.id);
      await setDoc(dayRef, {
        label: day.label,
        notes: day.notes,
        completed: day.completed,
        exerciseIds: day.exerciseIds,
      });

      // Save exercises for the day
      for (const exercise of day.exercises) {
        const exerciseRef = doc(collection(dayRef, 'exerciseItems'), exercise.id);
        await setDoc(exerciseRef, {
          ...exercise,
        });
      }
    }
  }
};
