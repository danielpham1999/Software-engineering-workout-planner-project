import { db } from '../firebase'
import { collection, doc, setDoc, getDocs, query, orderBy, limit, serverTimestamp, deleteDoc,} from 'firebase/firestore'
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