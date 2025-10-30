import React from 'react'
import { TrendingUp, Plus } from 'lucide-react'
import { FormatDuration } from '../utils/FormatDuration'
import { useNavigate } from 'react-router-dom'

export type Workout = {
  id?: string
  name: string
  date: string
  duration: number
  intensity: 'Low' | 'Medium' | 'High'
  exercises: number
}

interface RecentWorkoutsProps {
  workouts: Workout[]
  onNewWorkout: () => void
}

const RecentWorkouts: React.FC<RecentWorkoutsProps> = ({ workouts, onNewWorkout }) => {

  const navigate = useNavigate()

  return (
    <div className="rounded-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 p-6 backdrop-blur-sm">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <TrendingUp className="text-blue-400" size={20} />
            Recent Workouts
        </h3>
				<button
          onClick={onNewWorkout}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all font-medium"
        >
        	<Plus size={18} />New Workout 
        </button>
      </div>

			<div className="space-y-3">
        {workouts.map((workout) => (
          <div
            key={workout.id || workout.name}
            onClick={() => navigate('/workout', { state: { workoutId: workout.id } })}
            className="p-4 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all group cursor-pointer"
          >
            <div className="flex justify-between items-start mb-2">
              <div>
                <h4 className="font-semibold text-lg group-hover:text-blue-400 transition-colors">{workout.name}</h4>
                <p className="text-sm text-gray-400">{workout.date}</p>
              </div>
            	<span className={`px-3 py-1 rounded-full text-xs font-medium ${
  							workout.intensity === 'High' ? 'bg-red-500/20 text-red-300'
    						: workout.intensity === 'Medium' ? 'bg-yellow-500/20 text-yellow-300'
    						: workout.intensity === 'Low' ? 'bg-green-500/20 text-green-300'
    						: 'bg-gray-500/20 text-gray-300'
							}`}>
  							{workout.intensity}
							</span>
            </div>
            <div className="flex justify-between text-sm text-gray-400">
              <span>⏱️ {FormatDuration(workout.duration) ?? 0}</span>
              <span>🏋️ {workout.exercises} exercises</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentWorkouts;