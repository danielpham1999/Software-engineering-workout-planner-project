import React, { useState, useRef, useEffect } from 'react'
import { TrendingUp, Plus, Edit2, Trash2 } from 'lucide-react'
import { FormatDuration } from '../utils/FormatDuration'
import { useNavigate } from 'react-router-dom'
import { deleteWorkout, updateWorkoutName } from '../firebase/WorkoutService'
import { useAuth } from '../context/AuthContext'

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
  onWorkoutsChange?: () => void
}

interface ContextMenuPosition {
  x: number
  y: number
  workoutId: string
  workoutName: string
}

const RecentWorkouts: React.FC<RecentWorkoutsProps> = ({ workouts, onNewWorkout }) => {
  const navigate = useNavigate()
  const { currentUser } = useAuth()
  const [contextMenu, setContextMenu] = useState<ContextMenuPosition | null>(null)
  const [showRenameModal, setShowRenameModal] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [selectedWorkout, setSelectedWorkout] = useState<{ id: string; name: string } | null>(null)
  const [newName, setNewName] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const contextMenuRef = useRef<HTMLDivElement>(null)

  // Close context menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (contextMenuRef.current && !contextMenuRef.current.contains(event.target as Node)) {
        setContextMenu(null)
      }
    }

    if (contextMenu) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [contextMenu])

  // Handle right-click on workout card
  const handleContextMenu = (e: React.MouseEvent, workout: Workout) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (!workout.id) return

    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      workoutId: workout.id,
      workoutName: workout.name
    })
  }

  // Handle rename
  const handleRename = () => {
    if (!contextMenu) return
    
    setSelectedWorkout({
      id: contextMenu.workoutId,
      name: contextMenu.workoutName
    })
    setNewName(contextMenu.workoutName)
    setShowRenameModal(true)
    setContextMenu(null)
  }

  const confirmRename = async () => {
    if (!selectedWorkout || !newName.trim() || !currentUser) return

    setIsProcessing(true)
    try {
      await updateWorkoutName(selectedWorkout.id, currentUser.uid, newName.trim())
      // Refresh the page to show updated name
      window.location.reload()
    } catch (error) {
      console.error('Failed to rename workout:', error)
      alert('Failed to rename workout. Please try again.')
    } finally {
      setIsProcessing(false)
      setShowRenameModal(false)
    }
  }

  // Handle delete
  const handleDelete = () => {
    if (!contextMenu) return
    
    setSelectedWorkout({
      id: contextMenu.workoutId,
      name: contextMenu.workoutName
    })
    setShowDeleteConfirm(true)
    setContextMenu(null)
  }

  const confirmDelete = async () => {
    if (!selectedWorkout || !currentUser) return

    setIsProcessing(true)
    try {
      await deleteWorkout(selectedWorkout.id, currentUser.uid)
      // Refresh the page to show updated list
      window.location.reload()
    } catch (error) {
      console.error('Failed to delete workout:', error)
      alert('Failed to delete workout. Please try again.')
    } finally {
      setIsProcessing(false)
      setShowDeleteConfirm(false)
    }
  }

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
          <Plus size={18} />
          New Workout 
        </button>
      </div>

      <div className="space-y-3">
        {workouts.map((workout) => (
          <div
            key={workout.id || workout.name}
            onClick={() => navigate('/workout', { state: { workoutId: workout.id } })}
            onContextMenu={(e) => handleContextMenu(e, workout)}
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

      {/* Context Menu */}
      {contextMenu && (
        <div
          ref={contextMenuRef}
          style={{
            position: 'fixed',
            top: `${contextMenu.y}px`,
            left: `${contextMenu.x}px`,
            zIndex: 1000
          }}
          className="bg-slate-900 border border-white/20 rounded-lg shadow-2xl overflow-hidden min-w-[180px]"
        >
          <button
            onClick={handleRename}
            className="w-full px-4 py-3 text-left hover:bg-white/10 transition-all flex items-center gap-3 text-white"
          >
            <Edit2 size={16} className="text-blue-400" />
            <span>Rename</span>
          </button>
          <div className="h-px bg-white/10" />
          <button
            onClick={handleDelete}
            className="w-full px-4 py-3 text-left hover:bg-red-500/20 transition-all flex items-center gap-3 text-red-300"
          >
            <Trash2 size={16} />
            <span>Delete</span>
          </button>
        </div>
      )}

      {/* Rename Modal */}
      {showRenameModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
          <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-black border border-white/20 rounded-xl shadow-2xl max-w-md w-full p-6">
            <h3 className="text-2xl font-bold text-white mb-4">Rename Workout</h3>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') confirmRename()
                if (e.key === 'Escape') setShowRenameModal(false)
              }}
              placeholder="Enter new name"
              autoFocus
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-4"
            />
            <div className="flex gap-3">
              <button
                onClick={() => setShowRenameModal(false)}
                disabled={isProcessing}
                className="flex-1 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg font-semibold transition-all border border-white/20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={confirmRename}
                disabled={isProcessing || !newName.trim()}
                className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProcessing ? 'Renaming...' : 'Rename'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
          <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-black border-2 border-red-500/50 rounded-xl shadow-2xl max-w-md w-full p-6">
            <div className="text-center mb-4">
              <div className="text-6xl mb-3">⚠️</div>
              <h3 className="text-2xl font-bold text-red-400 mb-2">Delete Workout?</h3>
              <p className="text-gray-300">
                Are you sure you want to delete <strong>"{selectedWorkout?.name}"</strong>?
              </p>
              <p className="text-red-400 font-semibold mt-2">
                This action cannot be undone!
              </p>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isProcessing}
                className="flex-1 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg font-semibold transition-all border border-white/20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={isProcessing}
                className="flex-1 px-4 py-2 bg-red-500 hover:bg-red-600 rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProcessing ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default RecentWorkouts