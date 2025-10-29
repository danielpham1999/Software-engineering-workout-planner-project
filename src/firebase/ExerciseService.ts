import { collection, getDocs } from "firebase/firestore"
import { db } from "../firebase"
import { ExerciseData } from "../types/Types"

// get or fetch exercises from 'exercises' collection in database
export async function fetchExercises() : Promise<ExerciseData[]> {
  const snapshot = await getDocs(collection(db,"exercises"));
  const exercises: ExerciseData[] = snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as ExerciseData[];
  return exercises;
}