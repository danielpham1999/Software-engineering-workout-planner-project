import { db } from '../firebase'
import { collection, doc, setDoc, getDocs, query, getDoc, orderBy, limit, serverTimestamp, deleteDoc, writeBatch, updateDoc} from 'firebase/firestore'
import type { WorkoutData, ExerciseData, WorkoutPlan, WorkoutDay, WorkoutWeek } from '../types/Types'
import type { ExperienceLevel } from '../types/Types';
import dayjs from "dayjs";

// Save a workout to firestore with current user id
export const saveWorkout = async (
  userId: string, 
  workout: WorkoutData,
  exercises: ExerciseData[]
): Promise<void> => {
  // Ensure a stable ID
  const workoutId = workout.id || crypto.randomUUID();
  const workoutRef = doc(db, 'users', userId, 'workouts', workoutId);

  // Prepare summary with defaults and completed flag 
  const summary = {
    id: workoutId,
    name: workout.name ?? 'Workout',
    date: workout.date ?? new Date().toISOString(),
    duration: typeof workout.duration === 'number' ? workout.duration : 0,
    intensity: workout.intensity ?? 'Low',
    exercises: typeof workout.exercises === 'number' ? workout.exercises : exercises.length,
    completed: Boolean(workout.completed), //  keep completed flag
    createdAt: serverTimestamp(),          //  ordering anchor
  };

  // Save workout summary
  await setDoc(workoutRef, summary);

  // Save exercises as subcollection (same as before)
  const exercisesRef = collection(workoutRef, 'exerciseItems');
  for (const ex of exercises) {
    const exerciseId = ex.id || crypto.randomUUID();
    await setDoc(doc(exercisesRef, exerciseId), {
      id: exerciseId,
      name: ex.name ?? 'Unnamed Exercise',
      muscleGroup: Array.isArray(ex.muscleGroup) ? ex.muscleGroup : (ex.muscleGroup ? [ex.muscleGroup] : ['Custom']),
      equipment: Array.isArray(ex.equipment) ? ex.equipment : (ex.equipment ? [ex.equipment] : ['Custom']),
      exerciseType: ex.exerciseType ?? 'Custom',
      instruction: ex.instruction ?? '',
      sets: typeof ex.sets === 'number' ? ex.sets : 1,
      reps: typeof ex.reps === 'number' ? ex.reps : 6,
      weight: typeof ex.weight === 'number' ? ex.weight : 0,
      weightUnit: ex.weightUnit ?? 'lb',
      duration: typeof ex.duration === 'number' ? ex.duration : 0,
      note: ex.note ?? '',
    });
  }
};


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

  const masterExercisesSnap = await getDocs(collection(db, 'exercises'));
  const masterExercisesMap = new Map(
    masterExercisesSnap.docs.map(doc => [doc.id, { id: doc.id, ...doc.data() }])
  );

  const weeks: WorkoutWeek[] = [];

  for (const weekDoc of weeksSnap.docs) {
    const weekId = weekDoc.id;
    const weekData = weekDoc.data();

    const daysRef = collection(weeksRef, weekId, 'days');
    const daysSnap = await getDocs(query(daysRef, orderBy('order', 'asc')));

    const days: WorkoutDay[] = [];

    for (const dayDoc of daysSnap.docs) {
      const dayId = dayDoc.id;
      const dayData = dayDoc.data();

      const exercisesRef = collection(daysRef, dayId, 'exerciseItems');
      const exercisesSnap = await getDocs(exercisesRef);

      const exercises: ExerciseData[] = exercisesSnap.docs.map(exDoc => {
        const data = exDoc.data();
        const masterExercise = masterExercisesMap.get(exDoc.id) as any;
        
        return {
          id: exDoc.id,
          name: (data.name || masterExercise?.name || "Unnamed Exercise") as string,
          exerciseType: (data.exerciseType || masterExercise?.exerciseType || "Custom") as string,
          sets: data.sets ?? 2,
          reps: data.reps ?? 6,
          duration: data.duration ?? 0,
          weight: data.weight ?? 0,
          weightUnit: (data.weightUnit ?? "lb") as "lb" | "kg",
          muscleGroup: (data.muscleGroup || masterExercise?.muscleGroup || ["Custom"]) as string[],
          equipment: (data.equipment || masterExercise?.equipment || ["Custom"]) as string[],
          instruction: (data.instruction || masterExercise?.instruction || "") as string,
          note: (data.note ?? "") as string,
        };
      });

      days.push({
        id: dayId,
        label: dayData.label,
        notes: dayData.notes,
        date: dayData.date,
        order: dayData.order,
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
    name: planData.name ?? 'Untitled Plan',
    goal: planData.goal ?? 'user_created',
    experienceLevel: planData.experienceLevel ?? 'user_created',
    createdBy: planData.createdBy,
    startDate: planData.startDate,
    weeks,
  };
};

// Delete user plan
export const deleteUserPlan = async (userId: string): Promise<void> => {
  try {
    const planRef = doc(db, 'users', userId, 'plans', 'custom');

    // Delete weeks, days, and exercises subcollections
    const weeksRef = collection(planRef, 'weeks');
    const weeksSnap = await getDocs(weeksRef);

    for (const weekDoc of weeksSnap.docs) {
      const daysRef = collection(weekDoc.ref, 'days');
      const daysSnap = await getDocs(daysRef);

      for (const dayDoc of daysSnap.docs) {
        const exercisesRef = collection(dayDoc.ref, 'exerciseItems');
        const exercisesSnap = await getDocs(exercisesRef);

        for (const exDoc of exercisesSnap.docs) {
          await deleteDoc(exDoc.ref);
        }

        await deleteDoc(dayDoc.ref);
      }

      await deleteDoc(weekDoc.ref);
    }

    // Finally delete the plan doc itself
    await deleteDoc(planRef);

    console.log(" User plan deleted from Firestore");
  } catch (error) {
    console.error(" Error deleting user plan:", error);
    throw error;
  }
};


function getCollectionNameFromGoal(goal: string): string {
  const collectionMap: Record<string, string> = {
    'muscle_gain': 'musclegainplans',
    'weight_loss': 'weightlossplans',
    'endurance': 'enduranceplans',
    'general_fitness': 'generalfitnessplans',
  };

  return collectionMap[goal] || 'generalfitnessplans';
}

// Map user goal format to plan type format
function mapGoalToPlanType(goal: string): string {
  const typeMap: Record<string, string> = {
    'muscle_gain': 'musclegain',
    'weight_loss': 'weightloss',
    'endurance': 'endurance',
    'general_fitness': 'generalfitness',
  };
  
  return typeMap[goal] || goal.replace('_', '').toLowerCase();
}

export async function fetchPresetPlans(
  goal: string,
  experienceLevel: ExperienceLevel
): Promise<WorkoutPlan[]> {
  try {
    console.log('🔍 === FETCHING PRESET PLANS ===');
    console.log('User Goal:', goal);
    console.log('User Experience Level:', experienceLevel);
    
    // Search in ALL plan collections since we're filtering by type field now
    const allCollections = [
      'musclegainplans',
      'weightlossplans', 
      'enduranceplans',
      'generalfitnessplans',
      'athleticperformanceplans'
    ];
    
    const planType = mapGoalToPlanType(goal);
    console.log('Mapped plan type:', planType);
    
    const allPlans: WorkoutPlan[] = [];
    let totalDocsChecked = 0;
    
    // Search through all collections
    for (const collectionName of allCollections) {
      console.log(`\n📁 Checking collection: ${collectionName}`);
      const plansRef = collection(db, collectionName);
      const snapshot = await getDocs(plansRef);
      
      console.log(`   Found ${snapshot.size} documents in ${collectionName}`);
      totalDocsChecked += snapshot.size;
      
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        
        console.log(`\n   📄 Document: ${docSnap.id}`);
        console.log('      Full data:', JSON.stringify(data, null, 2));
        
        // Filter by BOTH type (goal) AND level (experience)
        const planType_db = (data.type || '').toLowerCase().trim();
        const planGoal = (data.goal || '').toLowerCase().trim();
        const planLevel = (data.experienceLevel || data.level || '').toLowerCase().trim();
        const userLevel = (experienceLevel || '').toLowerCase().trim();
        const userGoal = planType.toLowerCase().trim();
        
        const typeMatch = planType_db === userGoal || planGoal === userGoal;
        const levelMatch = planLevel === userLevel;
        
        console.log('      Comparison:');
        console.log(`         Plan type: "${planType_db}" vs User goal: "${userGoal}" = ${planType_db === userGoal}`);
        console.log(`         Plan goal: "${planGoal}" vs User goal: "${userGoal}" = ${planGoal === userGoal}`);
        console.log(`         Plan level: "${planLevel}" vs User level: "${userLevel}" = ${levelMatch}`);
        console.log(`         ✅ Type Match: ${typeMatch}, Level Match: ${levelMatch}`);
        
        // Match if type/goal matches AND level matches
        if (typeMatch && levelMatch) {
          console.log('      ⭐ MATCH FOUND! Adding to results');
          allPlans.push({
            id: docSnap.id,
            ...data
          } as WorkoutPlan);
        } else {
          console.log('      ❌ No match');
        }
      });
    }

    console.log(`\n✅ Total documents checked: ${totalDocsChecked}`);
    console.log(`✅ Matching plans found: ${allPlans.length}`);
    
    // If no exact matches, show plans that match just the goal/type
    if (allPlans.length === 0) {
      console.log('\n⚠️ No exact matches, trying fallback (goal-only match)');
      for (const collectionName of allCollections) {
        const plansRef = collection(db, collectionName);
        const snapshot = await getDocs(plansRef);
        
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          const planType_db = (data.type || '').toLowerCase();
          const planGoal = (data.goal || '').toLowerCase();
          const userGoal = planType.toLowerCase();
          
          if (planType_db === userGoal || planGoal === userGoal) {
            console.log(`   📌 Fallback match: ${docSnap.id}`);
            allPlans.push({
              id: docSnap.id,
              ...docSnap.data()
            } as WorkoutPlan);
          }
        });
      }
      console.log(`✅ Fallback plans found: ${allPlans.length}`);
    }
    
    console.log('🏁 === FETCH COMPLETE ===\n');
    return allPlans;
  } catch (error) {
    console.error('❌ Error fetching preset plans:', error);
    return [];
  }
}

/**
 * Assigns a workout plan to a user based on their goal and experience level
 */
export async function assignWorkoutPlan(
  uid: string,
  goal: string,
  experienceLevel: ExperienceLevel
): Promise<void> {
  try {
    console.log('=== Starting assignWorkoutPlan ===');
    console.log('User ID:', uid);
    console.log('Goal:', goal);
    console.log('Experience Level:', experienceLevel);

    // Step 1: Fetch matching preset plans
    const presetPlans = await fetchPresetPlans(goal, experienceLevel);

    if (presetPlans.length > 0) {
      console.log('Found preset plan:', presetPlans[0].name);
      
      const selectedPlan = presetPlans[0];
      
      // Step 2: Create user's custom plan from preset
      const userPlan: WorkoutPlan = {
        ...selectedPlan,
        id: 'custom', // Important: set ID to 'custom'
        type: 'custom',
        createdBy: uid,
        startDate: new Date().toISOString(),
      };

      // Step 3: Save to user's plans subcollection
      await saveUserPlan(uid, userPlan);
      console.log('User plan saved successfully');

      // Step 4: Update user document with assigned plan reference
      const userRef = doc(db, 'users', uid);
      await setDoc(userRef, { 
        assignedPlanId: selectedPlan.id,
        activePlanId: 'custom', // Reference to the saved plan
        planAssignedAt: new Date().toISOString()
      }, { merge: true });
      
      console.log('User document updated with plan reference');
    } else {
      console.warn('No preset plan found, creating empty plan');
      
      // Create empty plan structure if no preset found
      const emptyPlan: WorkoutPlan = {
        id: 'custom', // Important: set ID to 'custom'
        type: 'custom',
        name: `My ${goal.replace('_', ' ')} Plan`,
        goal,
        experienceLevel,
        createdBy: uid,
        startDate: new Date().toISOString(),
        weeks: Array.from({ length: 4 }, (_, i) => ({
          id: `week-${i + 1}`,
          label: `Week ${i + 1}`,
          days: [],
        })),
      };

      await saveUserPlan(uid, emptyPlan);
      console.log('Empty plan created');
    }
    
    console.log('=== assignWorkoutPlan completed ===');
  } catch (error) {
    console.error('❌ Error in assignWorkoutPlan:', error);
    throw error;
  }
}

/**
 * Get a specific preset plan by ID
 */
export async function getPresetPlan(goal: string, planId: string): Promise<WorkoutPlan | null> {
  try {
    const collectionName = getCollectionNameFromGoal(goal);
    const planRef = doc(db, collectionName, planId);
    const planSnap = await getDoc(planRef);

    if (planSnap.exists()) {
      return { id: planSnap.id, ...planSnap.data() } as WorkoutPlan;
    }
    return null;
  } catch (error) {
    console.error('Error fetching preset plan:', error);
    return null;
  }
}

/**
 * Switch user to a different preset plan
 */
export async function switchToPresetPlan(uid: string, planId: string): Promise<void> {
  try {
    console.log('🔄 Switching to preset plan:', planId);
    
    // First get user's goal to know which collection to look in
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);
    
    if (!userSnap.exists()) {
      throw new Error('User not found');
    }
    
    const userData = userSnap.data();
    const goal = userData.goal;
    
    console.log('User goal:', goal);

    const presetPlan = await getPresetPlan(goal, planId);

    if (!presetPlan) {
      throw new Error('Preset plan not found');
    }
    
    console.log('Found preset plan:', presetPlan.name);

    const userPlan: WorkoutPlan = {
      ...presetPlan,
      id: 'custom', // Important: set ID to 'custom'
      type: 'custom',
      createdBy: uid,
      startDate: new Date().toISOString(),
    };

    await saveUserPlan(uid, userPlan);
    
    console.log('✅ Plan saved to user');

    await setDoc(userRef, { 
      assignedPlanId: planId,
      activePlanId: 'custom',
      planAssignedAt: new Date().toISOString()
    }, { merge: true });
    
    console.log('✅ User document updated');
  } catch (error) {
    console.error('❌ Error switching preset plan:', error);
    throw error;
  }
}
// save user created plan
export const saveUserPlan = async (
  userId: string, 
  plan: WorkoutPlan,
  exerciseMap?: Record<string, ExerciseData> //pass in from WorkoutPlanPage
) => {
  try {
    console.log('💾 Saving plan for user:', userId);
    console.log('Plan data:', plan);
    
    // IMPORTANT: Path should be users/{userId}/plans/custom (4 segments)
    const planRef = doc(db, 'users', userId, 'plans', 'custom');

    // Save plan metadata
    await setDoc(planRef, {
      name: plan.name ?? 'Untitled Plan',
      type: plan.type ?? 'custom',
      goal: plan.goal ?? 'user_created',
      experienceLevel: plan.experienceLevel ?? 'user_created',
      createdBy: plan.createdBy,
      startDate: plan.startDate,
      createdAt: serverTimestamp(),
    });
    
    console.log('✅ Plan metadata saved');
    const startDate = dayjs(plan.startDate);

    // Check if weeks exist
    if (!plan.weeks || plan.weeks.length === 0) {
      console.log('⚠️ No weeks data to save');
      return;
    }

    // Save each week
    for (let weekIndex = 0; weekIndex < plan.weeks.length; weekIndex++) {
      const week = plan.weeks[weekIndex];
      const weekRef = doc(collection(planRef, 'weeks'), `week-${weekIndex + 1}`);
      await setDoc(weekRef, {
        label: week.label || `Week ${weekIndex + 1}`,
      });
      
      console.log(`✅ Week ${weekIndex + 1} saved`);

      // Check if days exist
      if (!week.days || week.days.length === 0) {
        console.log(`⚠️ No days in week ${weekIndex + 1}`);
        continue;
      }

      // Calculate the start date for this week
      const weekStartDate = startDate.add(weekIndex, "week");

      // Save each day in the week
      for (let dayIndex = 0; dayIndex < week.days.length; dayIndex++) {
        const day = week.days[dayIndex];
        const dayRef = doc(collection(weekRef, 'days'), day.id || `day-${dayIndex + 1}`);
        
        // Calculate the calendar date for this day
        const dayDate = weekStartDate.add(dayIndex, "day").format("YYYY-MM-DD");

        // Skip rest/empty days
        const isRestDay = !day.exercises || day.exercises.length === 0;
        
        await setDoc(dayRef, {
          label: day.label || `Day ${dayIndex + 1}`,
          notes: day.notes || "",
          completed: day.completed || false,
          exerciseIds: day.exerciseIds || [],
          date: isRestDay ? null : dayDate, // null if rest, otherwise real date
          order: dayIndex,
        });
        
        console.log(`✅ Day ${dayIndex + 1} saved`);

        // Save exercises for the day with full metadata
        if (!isRestDay && day.exercises.length > 0) {
          for (const exercise of day.exercises) {
            // Merge minimal present data with full metadata from exerciseMap
            const fullExercise = exerciseMap?.[exercise.id]
              ? { ...exerciseMap[exercise.id], ...exercise}
              : {
                  id: exercise.id || crypto.randomUUID(),
                  name: exercise.name ?? "Unnamed Exercise",
                  muscleGroup: exercise.muscleGroup ?? ["Custom"],
                  equipment: exercise.equipment ?? ["Custom"],
                  exerciseType: exercise.exerciseType ?? "Custom",
                  instruction: exercise.instruction ?? "",
                  sets: exercise.sets ?? 1,
                  reps: exercise.reps ?? 6,
                  weight: exercise.weight ?? 0,
                  weightUnit: exercise.weightUnit ?? "lb",
                  duration: exercise.duration ?? 0,
                  note: exercise.note ?? "",  
                };

            const exerciseRef = doc(collection(dayRef, 'exerciseItems'), exercise.id || crypto.randomUUID());
            await setDoc(exerciseRef, fullExercise);
          }
          console.log(`✅ ${day.exercises.length} exercises saved for day ${dayIndex + 1}`);
        }
      }
    }
    
    console.log('🎉 Plan saved successfully!');
  } catch (error) {
    console.error('❌ Error saving plan:', error);
    throw error;
  }
};
