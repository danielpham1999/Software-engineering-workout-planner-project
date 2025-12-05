  import { useEffect, useState } from 'react'
  import TopNavBar from '../components/TopNavBar'
  import Exercise from '../components/Exercise'
  import SearchPopUp from '../components/SearchPopUp'
  import type { WorkoutData, ExerciseData, WorkoutDay, WorkoutPlan } from '../types/Types'
  import { useNavigate } from 'react-router-dom'
  import ConfirmModal from '../components/ComfirmModal'
  import { useLocation } from 'react-router-dom'
  import { deleteWorkoutWithExercises, saveUserPlan, saveWorkout } from '../firebase/WorkoutService'
  import { useAuth } from '../context/AuthContext'
  import { doc, getDoc, collection, getDocs } from 'firebase/firestore';
  import { db } from '../firebase';
  import { usePlan } from "../context/PlanContext";
  import { fetchExercises } from '../firebase/WorkoutService'
  import dayjs from 'dayjs'
  


  export default function WorkoutTemplate() {
    const {currentUser} = useAuth()
    const location = useLocation()
    const mode = location.state?.mode || 'standalone'; 
    const weekIndex = location.state?.weekIndex;
    const initialTitle = location.state?.title || location.state?.workoutName || 'New Workout';
    const initialExercisesFromState = location.state?.exercises || [];
    const { plan, setPlan } = usePlan();
    const [title, setTitle] = useState(initialTitle);
    const [query, setQuery] = useState("")
    const navigate = useNavigate();
    const workoutId = location.state?.workoutId;
    const [actionTarget, setActionTarget] = useState<{ 
      type: 'exercise' | 'workout' | 'save' | 'finishWorkout' | 'saveChanges' ; payload: any } | null>(null)

    let initialExercises: ExerciseData[] = initialExercisesFromState;

    if ((!initialExercises || initialExercises.length === 0) && plan && typeof weekIndex === 'number') {
      const workoutFromPlan = plan.weeks[weekIndex]?.days.find(day => day.id === workoutId);
      if (workoutFromPlan) {
        initialExercises = workoutFromPlan.exercises;
      }
    }
      
    //empty list of exercise  
    const [exercise,setExercise] = useState<ExerciseData[]>(initialExercises);
    const [showPopup, setShowUpop] = useState(false)

     useEffect(() => {
          const enrichExercises = async () => {
            if (exercise.length === 0) return;
            
            const needsEnrichment = exercise.some(ex => 
              !ex.name || 
              ex.name === "Unnamed Exercise" || 
              ex.name === "New Exercise"
            );
            
            if (!needsEnrichment) return;
            
            try {
              const masterExercises = await fetchExercises();
              const masterMap = new Map(masterExercises.map(ex => [ex.id, ex]));
              
              const enrichedExercises = exercise.map(ex => {
                const master = masterMap.get(ex.id);
                return master ? {
                  ...ex,
                  name: master.name,
                  muscleGroup: ex.muscleGroup && ex.muscleGroup[0] !== "Custom" ? ex.muscleGroup : master.muscleGroup,
                  equipment: ex.equipment && ex.equipment[0] !== "Custom" ? ex.equipment : master.equipment,
                  exerciseType: ex.exerciseType !== "Custom" ? ex.exerciseType : master.exerciseType,
                  instruction: ex.instruction || master.instruction,
                } : ex;
              });
              
              setExercise(enrichedExercises);
            } catch (error) {
              console.error('Failed to enrich exercises:', error);
            }
          };
          enrichExercises();
          // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [exercise.length]);

    //handle save workout
    const handleSaveWorkout = async () => {
    if (!currentUser) return;

    const totalDuration = exercise.reduce((sum, ex) => sum + (ex.duration ?? 0), 0);

    const workoutData: WorkoutData = {
      id: workoutId,
      name: title,
      date: dayjs().format("YYYY-MM-DD"),
      duration: totalDuration,
      intensity: exercise.length > 6 ? 'High' : exercise.length > 3 ? 'Medium' : 'Low',
      exercises: exercise.length,
    };

    try {
      if (mode === 'standalone') {
        // standalone mode: if new -> save, if exist -> duplicate
        if (!workoutId) {
          await saveWorkout(currentUser.uid, workoutData, exercise);
        } else {
          await saveWorkout(currentUser.uid, { ...workoutData, id: crypto.randomUUID() }, exercise);
        }
      } else if (mode === 'plan' && typeof weekIndex === 'number' && plan) {
        // plan mode: if new -> add, if exist -> overwrite
        const newWorkout: WorkoutDay = {
          id: workoutId || crypto.randomUUID(),
          label: title,
          exerciseIds: exercise.map(ex => ex.id),
          notes: '',
          completed: false,
          exercises: exercise,
          date: location.state?.date || dayjs().format("YYYY-MM-DD"),
        };

        const updatedPlan: WorkoutPlan = {
          ...plan,
          weeks: plan.weeks.map((week, i) =>
            i === weekIndex ? {
                ...week,
                days: week.days.some((day) => day.id === newWorkout.id)
                 //If workout exists, replace it
                 ? week.days.map((day) =>
                  day.id === newWorkout.id ? newWorkout : day
                  )
                  //Otherwise, add new workout
                 : [...week.days, newWorkout],
            } : week
          )
        }
        // Update local context
        setPlan(updatedPlan);

        // Build exerciseMap from curret exercises
        const exerciseMap: Record<string, ExerciseData> ={};
        exercise.forEach(ex => {
          exerciseMap[ex.id] =ex;
        })

        // Persist to Firestore from UpcomingWorkout save changes
        await saveUserPlan(currentUser.uid, updatedPlan, exerciseMap)

        navigate('/plan'); 
      }

    } catch (error) {
      console.error('Failed to save workout:', error);
    }
  };


    //create new exercise
    const handleCreateExercise = () =>{
      const newExercise: ExerciseData = {
        id: crypto.randomUUID(),
        name: query || "New Exercise",
        muscleGroup: ["Custom"],
        equipment: ["Custom"],
        exerciseType: "Custom",
        instruction: "Custom",
        sets: 2,
        reps: 6,
        weight: 0,
        weightUnit: 'lb',
        duration: 0,
        note: '',
      }
      handleAddExercise(newExercise)
    }
  
    //Delete exercise
    const handleDelete = (id: string) => {
      setExercise(prev => prev.filter(ex => ex.id !== id))
    }

    //add new exercise 
    const handleAddExercise = (newExercise: ExerciseData) => {
        setExercise(prev => {
          if (!prev.some(e => e.id === newExercise.id)) {
            return [...prev, newExercise]
          }
          return prev
        })  
      setShowUpop(false)
    }

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-black text-white relative overflow-hidden">
        
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
        </div>
        
        <TopNavBar 
        title={title}
        setTitle={setTitle}
        onAdd={() => setShowUpop(true)}
        onBack={() => {
          if (mode === 'plan') {
            navigate('/plan');  // editing plan 
          } else {
            navigate('/dashboard'); // active workout or standalone
          }
        }}
        onSave={() => {
          if (mode === 'plan' && workoutId) {
            //Editing existing workout in plan -> confirm overwrite
            setActionTarget({type: 'saveChanges', payload: null});
          } else if (mode === 'active' || mode === 'standalone'){
            setActionTarget({type: 'finishWorkout', payload: null});
          } else {
            // active or standalone 
            setActionTarget({type: 'save', payload: null})
          }
        }}
        onDelete={() => setActionTarget({ type: 'workout', payload: null})}
        />

        <main className="grid place-items-center pt-20 px-6">
          <div className="w-full max-w-[800px] space-y-4">
            {exercise.map(ex => (
              <Exercise
              key={ex.id}
              exercise={ex}
              onChange={(updated) => setExercise((prev) => prev.map((e) => (e.id === updated.id ? updated : e)))}
              onRequestDelete={() => setActionTarget({ type: 'exercise', payload: ex })}
            />
            ))}
          </div>
        </main>


        <SearchPopUp
          show={showPopup}
          onClose={() => setShowUpop(false)}
          onSelectExercise={handleAddExercise}
          onCreateExercise={handleCreateExercise}
          query={query}
          setQuery={setQuery}
        />

        {actionTarget && (
          <ConfirmModal
            show={true}
            title={
              actionTarget.type === 'exercise'
              ? 'Delete Exercise'
              : actionTarget.type === 'workout'
              ? 'Delete Workout'
              : actionTarget.type === 'finishWorkout'
              ? 'Finish Workout'
              : actionTarget.type === 'saveChanges'
              ? 'Save Changes'
              : 'Save Workout'
            }
            message={
              actionTarget.type === 'exercise' 
              ? `Delete ${actionTarget.payload.name} exercise?` 
              : actionTarget.type === 'workout'
              ? `Delete ${title} workout?`
              : actionTarget.type === 'finishWorkout'
              ? `Save ${title} as a finished workout?`
              : actionTarget.type === 'saveChanges'
              ? `Save ${title} workout new changes?`
              : `Save ${title} workout?`
            }
            actionType={actionTarget.type}
            onCancel={() => setActionTarget(null)}
            onConfirm={async () => {
              try {
                if (actionTarget.type === 'exercise') {
                  // Delete a single exercise from the local list
                  handleDelete(actionTarget.payload.id);

                } else if (actionTarget.type === 'workout') {
                  // Delete the whole workout
                  if (!currentUser || !workoutId) {
                    console.error('Missing user or workout ID');
                    return;
                  }

                  if (mode === 'plan') {
                    // Remove from plan context (no Firestore write here)
                    if (plan && typeof weekIndex === 'number') {
                      const updatedPlan: WorkoutPlan = {
                        ...plan,
                        weeks: plan.weeks.map((week, i) =>
                          i === weekIndex
                            ? { ...week, days: week.days.filter(day => day.id !== workoutId) }
                            : week
                        ),
                      };
                      setPlan(updatedPlan);
                    }
                    navigate('/plan');
                  } else {
                    // active or standalone -> delete from Firestore and return to dashboard
                    await deleteWorkoutWithExercises(currentUser.uid, workoutId);
                    navigate('/dashboard');
                  }

                } else if (actionTarget.type === 'save') {
                  // A simple save (non-finish) — used for new/standalone drafts or plan add/overwrite
                  await handleSaveWorkout();
                  if (mode === 'plan') {
                    navigate('/plan');  // plan builder flow
                  } else {
                    navigate('/dashboard'); // active or standalone flow
                  }

                } else if (actionTarget.type === 'saveChanges') {
                  // Overwrite the plan's day content or overwrite an existing workout
                  await handleSaveWorkout();
                  if (mode === 'plan') {
                    navigate('/plan');
                  } else {
                    navigate('/dashboard');
                  }

                } else if (actionTarget.type === 'finishWorkout') {
                  // Finalize today’s workout: mark completed and save to users/{uid}/workouts
                  if (!currentUser) {
                    console.error('No authenticated user found');
                    return;
                  }

                  // Compute summary fields
                  const totalDuration = exercise.reduce((sum, ex) => sum + (ex.duration ?? 0), 0);
                  const intensity = exercise.length > 6 ? 'High' : exercise.length > 3 ? 'Medium' : 'Low';

                  // Build the summary (WorkoutData) with completed flag
                  const finishedWorkout: WorkoutData = {
                    id: workoutId || crypto.randomUUID(),        // Ensure an ID exists
                    name: title,                                 // Title from the page
                    date: dayjs().format("YYYY-MM-DD"),          // Human-readable display date
                    duration: totalDuration,                     // Aggregated from exercises
                    intensity,                                   // Derived from number of exercises
                    exercises: exercise.length,                  // Count
                    completed: true,                             // Mark finished
                  };

                  // 1) Save to Firestore: users/{uid}/workouts/{id} and subcollection exerciseItems
                  await saveWorkout(currentUser.uid, finishedWorkout, exercise);

                  // If launched from a plan context, also mark that plan day as completed
                  if (plan && typeof weekIndex === "number") {
                    const updatedPlan: WorkoutPlan = {
                      ...plan,
                      weeks: plan.weeks.map((week,i) => 
                        i === weekIndex
                          ? {
                            ...week,
                            days: week.days.map(day =>
                              day.id === finishedWorkout.id
                              ? { ...day, completed: true, exercises: exercise }
                            : day
                            ),
                          }
                          : week
                      ),
                    };

                    setPlan(updatedPlan);

                    // Persist plan changes
                    const exerciseMap: Record<string, ExerciseData> = {};
                    exercise.forEach(ex => { exerciseMap[ex.id] = ex; });

                    await saveUserPlan(currentUser.uid, updatedPlan, exerciseMap);
                  } else {
                    console.warn('Finish flow: no plan in context; skipping plan update');
                  }

                  // 3) Go back to Dashboard
                  navigate('/dashboard');
                }

              } catch (error) {
                console.error('Action failed:', error);
              } finally {
                setActionTarget(null); // Always clear modal state
              }
            }}

            
          />
        )}
      </div>
    )
  }
