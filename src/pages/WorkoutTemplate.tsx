  import { useEffect, useState } from 'react'
  import TopNavBar from '../components/TopNavBar'
  import Exercise from '../components/Exercise'
  import SearchPopUp from '../components/SearchPopUp'
  import type { WorkoutData, ExerciseData, WorkoutDay, WorkoutPlan } from '../types/Types'
  import { useNavigate } from 'react-router-dom'
  import ConfirmModal from '../components/ComfirmModal'
  import { useLocation } from 'react-router-dom'
  import { deleteWorkoutWithExercises, saveWorkout } from '../firebase/WorkoutService'
  import { useAuth } from '../context/AuthContext'
  import { doc, getDoc, collection, getDocs } from 'firebase/firestore';
  import { db } from '../firebase';
  import { usePlan } from "../context/PlanContext";
  import { fetchExercises } from '../firebase/WorkoutService';



  export default function WorkoutTemplate() {
    const {currentUser} = useAuth()
    const location = useLocation()
    const mode = location.state?.mode || 'standalone'; 
    const weekIndex = location.state?.weekIndex;
    const initialTitle = location.state?.title || 'New Workout';
    const initialExercisesFromState = location.state?.exercises || [];
    const { plan, setPlan } = usePlan();
    const [title, setTitle] = useState(initialTitle);
    const [query, setQuery] = useState("")
    const navigate = useNavigate();
    const workoutId = location.state?.workoutId;
    const isNewWorkout = !workoutId;
    const [actionTarget, setActionTarget] = useState<{ 
      type: 'exercise' | 'workout' | 'save' | 'duplicate' | 'saveChanges' ; payload: any } | null>(null)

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

    //open saved workout  
    useEffect(() => {
      if (!workoutId || !currentUser) return;

      const fetchWorkout = async() => {
        try {
          const workoutRef = doc(db, 'users', currentUser.uid, 'workouts', workoutId)
          const workoutSnap = await getDoc(workoutRef)

          if(!workoutSnap.exists()) {
            console.error('Workout not found')
            return
          }

          const workoutData = workoutSnap.data()
          setTitle(workoutData.name || 'Workout');
          const exercisesRef = collection(workoutRef, 'exerciseItems')
          const exercisesSnap = await getDocs(exercisesRef)
          const loadedExercises: ExerciseData[] = exercisesSnap.docs.map(doc => {
            const data = doc.data();
            return {
              id: doc.id,
              name: data.name,
              muscleGroup: Array.isArray(data.muscleGroup) ? data.muscleGroup : [data.muscleGroup],
              equipment: Array.isArray(data.equipment) ? data.equipment : [data.equipment],
              exerciseType: data.exerciseType,
              instruction: data.instruction ?? '',
              sets: data.sets ?? 2,
              reps: data.reps ?? 6,
              weight: data.weight ?? 0,
              weightUnit: data.weightUnit ?? 'lb',
              duration: data.duration ?? 0,
              note: data.note ?? '',
            };
          });

          setExercise(loadedExercises)
        } catch (error) {
          console.error('Failed to load workout:', error)
        }
      };

      fetchWorkout();
    }, [workoutId, currentUser]);
    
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
      date: new Date().toLocaleDateString(),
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

        setPlan(updatedPlan);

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
            navigate('/plan');
          } else {
            navigate('/dashboard');
          }
        }}
        onSave={() => {
          if (mode === 'plan' && workoutId) {
            //Editing existing workout in plan -> confirm overwrite
            setActionTarget({type: 'saveChanges', payload: null});
          } else if (mode === 'plan'){
            setActionTarget({type: 'save', payload: null});
          } else {
            //New workout or standalone -> normal save/duplicate flow 
            setActionTarget({type: isNewWorkout ? 'save' : 'duplicate', payload: null})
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
              : actionTarget.type === 'duplicate'
              ? 'Duplicate Workout'
              : actionTarget.type === 'saveChanges'
              ? 'Save Changes'
              : 'Save Workout'
            }
            message={
              actionTarget.type === 'exercise' 
              ? `Delete ${actionTarget.payload.name} exercise?` 
              : actionTarget.type === 'workout'
              ? `Delete ${title} workout?`
              : actionTarget.type === 'duplicate'
              ? `Save ${title} as a new workout?`
              : actionTarget.type === 'saveChanges'
              ? `Save ${title} workout new changes?`
              : `Save ${title} workout?`
            }
            actionType={actionTarget.type}
            onConfirm={async () => {
              try {
                if (actionTarget.type === 'exercise') {
                  handleDelete(actionTarget.payload.id);
                
                } else if (actionTarget.type === 'workout') {
                  //temporary plan delete: remove from context only  
                  if (mode === 'plan') {
                    if(plan && typeof weekIndex === 'number') {
                      const updatedPlan: WorkoutPlan = {
                        ...plan,
                        type: plan.type ?? 'custom',
                        name: plan.name ?? 'New Plan',
                        createdBy: plan.createdBy ?? currentUser?.uid ?? 'admin',
                        startDate: plan.startDate ?? new Date().toISOString(),
                        weeks: plan.weeks.map((week, i) =>
                          i === weekIndex
                          ? { ...week, days: week.days.filter(day => day.id !== workoutId)}
                          : week
                        ),
                      };
                    
                      setPlan(updatedPlan)
                    }
                    navigate('/plan');
                  } else {
                  //standalone delete
                    if (!currentUser || !workoutId) {
                    console.error('Missing user or workout ID');
                    return;
                    }
                    await deleteWorkoutWithExercises(currentUser.uid, workoutId);
                    navigate('/dashboard');
                     
                  }; 
                } else if (actionTarget.type === 'save' || actionTarget.type === 'duplicate') {
                    await handleSaveWorkout();
                    if (mode === 'plan') {
                      navigate('/plan');
                    } else {
                      navigate('/dashboard');
                    }
                } else if (actionTarget.type === 'saveChanges') {
                  await handleSaveWorkout();
                  navigate('/plan');
                }

              } catch (error) {
                console.error('Action failed:', error);
              } finally {
                  setActionTarget(null);
              }

            }}
            onCancel={() => setActionTarget(null)}
          />
        )}
      </div>
    )
  }
