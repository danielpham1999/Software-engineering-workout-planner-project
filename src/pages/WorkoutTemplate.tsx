  import { useEffect, useState } from 'react'
  import TopNavBar from '../components/TopNavBar'
  import Exercise from '../components/Exercise'
  import SearchPopUp from '../components/SearchPopUp'
  import type { WorkoutData, ExerciseData, WorkoutDay } from '../types/Types'
  import { useNavigate } from 'react-router-dom'
  import ConfirmModal from '../components/ComfirmModal'
  import { useLocation } from 'react-router-dom'
  import { deleteWorkoutWithExercises, saveWorkout } from '../firebase/WorkoutService'
  import { useAuth } from '../context/AuthContext'
  import { doc, getDoc, collection, getDocs } from 'firebase/firestore';
  import { db } from '../firebase';


  export default function WorkoutTemplate() {
    const {currentUser} = useAuth()
    const location = useLocation()
    const mode = location.state?.mode || 'standalone'; 
    const weekIndex = location.state?.weekIndex;
    const initialTitle = location.state?.title || 'New Workout'
    const [title, setTitle] = useState(initialTitle);
    const [query, setQuery] = useState("")
    const navigate = useNavigate();
    const workoutId = location.state?.workoutId;
    const isNewWorkout = !workoutId;
    const onWorkoutSaved = location.state?.onWorkoutSaved;
    const [actionTarget, setActionTarget] = useState<{ 
      type: 'exercise' | 'workout' | 'save' | 'duplicate'; payload: any } | null>(null)

      
    //empty list of exercise  
    const [exercise,setExercise] = useState<ExerciseData[]>([])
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
        await saveWorkout(currentUser.uid, workoutData, exercise);
      } else if (mode === 'plan' && typeof weekIndex === 'number') {
        const newWorkout: WorkoutDay = {
          id: crypto.randomUUID(),
          label: title,
          exerciseIds: exercise.map(ex => ex.id),
          notes: '',
          completed: false,
          exercises: exercise,
        };

        if (typeof onWorkoutSaved === 'function') {
          onWorkoutSaved(newWorkout); 
        }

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
        onSave={() => setActionTarget({ 
          type: isNewWorkout ? 'save' : 'duplicate', payload: null})}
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
              : 'Save Workout'
            }
            message={
              actionTarget.type === 'exercise' 
              ? `Delete ${actionTarget.payload.name} exercise?` 
              : actionTarget.type === 'workout'
              ? `Delete ${title} workout?`
              : actionTarget.type === 'duplicate'
              ? `Save ${title} as a new workout?`
              : `Save ${title} workout?`
            }
            actionType={actionTarget.type}
            onConfirm={async () => {
              try {
                if (actionTarget.type === 'exercise') {
                  handleDelete(actionTarget.payload.id);
                
                } else if (actionTarget.type === 'workout') {
                    if (!currentUser || !workoutId) {
                    console.error('Missing user or workout ID');
                    return;
                    }
                    
                    await deleteWorkoutWithExercises(currentUser.uid, workoutId);
                    
                    if (mode === 'plan') {
                      navigate('/plan');
                    } else {
                      navigate('/dashboard');
                    };

                } else if (actionTarget.type === 'save' || actionTarget.type === 'duplicate') {
                    await handleSaveWorkout();
                    if (mode === 'plan') {
                      navigate('/plan');
                    } else {
                      navigate('/dashboard');
                    }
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
