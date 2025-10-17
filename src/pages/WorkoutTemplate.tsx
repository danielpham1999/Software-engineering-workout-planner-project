import { useState } from 'react'
import TopNavBar from '../components/TopNavBar'
import Exercise from '../components/Exercise'
import SearchPopUp from '../components/SearchPopUp'
import { ExerciseData } from '../data/ExerciseData'
import { useNavigate } from 'react-router-dom'
import ConfirmModal from '../components/ComfirmModal'

export default function WorkoutTemplate() {
  const [query, setQuery] = useState("")
  const navigate = useNavigate();
  const [modalExercise, setModalExercise] = useState<ExerciseData | null>(null)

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
      title="Chest Day"
      onAdd={() => setShowUpop(true)}
      onBack={() => navigate('/dashboard')}
      />
      <main className="relative flex-1 pt-20 px-6 space-y-4 max-w-3xl mx-auto">
        {exercise.map(ex => (
            <Exercise
              key={ex.id}
              name={ex.name}
              onRequestDelete={() => setModalExercise(ex)}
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

      {modalExercise && (
  <ConfirmModal
    show={true}
    message={`Delete ${modalExercise.name}?`}
    onConfirm={() => {
      handleDelete(modalExercise.id)
      setModalExercise(null)
    }}
    onCancel={() => setModalExercise(null)}
  />
)}
    </div>
    )
}
