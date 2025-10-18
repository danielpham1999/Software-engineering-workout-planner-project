import { useState } from 'react'
import TopNavBar from '../components/TopNavBar'
import Exercise from '../components/Exercise'
import SearchPopUp from '../components/SearchPopUp'
import { ExerciseData } from '../data/ExerciseData'
import { useNavigate } from 'react-router-dom'
import ConfirmModal from '../components/ComfirmModal'
import { useLocation } from 'react-router-dom'

export default function WorkoutTemplate() {
  const location = useLocation()
  const title = location.state?.title || 'New Workout'
  const [query, setQuery] = useState("")
  const navigate = useNavigate();
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'exercise' | 'workout'; payload: any } | null>(null)

  //handle save button
  const handleSaveWorkout= () => {

  }

  //create new exercise
  const handleCreateExercise = () =>{
    const newExercise: ExerciseData = {
      id: crypto.randomUUID(),
      name: query || "New Exercise",
      muscleGroup: "Custom",
      equipment: "Custom",
      exerciseType: "Custom",
      instruction: "Custom"
    }
    handleAddExercise(newExercise)
  }
  
  //empty list of exercise  
  const [exercise,setExercise] = useState<ExerciseData[]>([])
  const [showPopup, setShowUpop] = useState(false)

  //Delete exercise
  const handleDelete = (id: string) => {
    setExercise(prev => prev.filter(ex => ex.id !== id))
  }

  //add new exercise 
  const handleAddExercise = (newExercise: ExerciseData) => {
      setExercise(prev => {
        if (!prev.some(e => e.name === newExercise.name)) {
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
      onAdd={() => setShowUpop(true)}
      onBack={() => navigate('/dashboard')}
      onSave={handleSaveWorkout}
      onDelete={() => setDeleteTarget({ type: 'workout', payload: null})}
      />
      <main className="relative flex-1 pt-20 px-6 space-y-4 max-w-3xl mx-auto">
        {exercise.map(ex => (
            <Exercise
              key={ex.id}
              name={ex.name}
              onRequestDelete={() => setDeleteTarget({ type: 'exercise', payload: ex})}
            />
        ))}
      </main>

      <SearchPopUp
        show={showPopup}
        onClose={() => setShowUpop(false)}
        onSelectExercise={handleAddExercise}
        onCreateExercise={handleCreateExercise}
        query={query}
        setQuery={setQuery}
      />

      {deleteTarget && (
        <ConfirmModal
          show={true}
          message={deleteTarget.type === 'exercise' ? `Delete ${deleteTarget.payload.name} exercise?` : `Delete ${title} workout?`}
          onConfirm={() => {
            if (deleteTarget.type === 'exercise') {
              handleDelete(deleteTarget.payload.id)
            } else {
              setExercise([])
              navigate('/dashboard')
            }
            setDeleteTarget(null)
          }}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  )
}
