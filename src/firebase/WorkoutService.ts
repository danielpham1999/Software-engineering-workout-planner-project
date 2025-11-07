import { db } from '../firebase'
import { collection, doc, setDoc, getDocs, query, orderBy, limit, serverTimestamp, deleteDoc, writeBatch, updateDoc} from 'firebase/firestore'
import type { WorkoutData, ExerciseData } from '../types/Types'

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
