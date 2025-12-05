import React from "react"

interface ConfirmModalProps {
  show: boolean,
  title?: string,
  message?: string,
  actionType?: 'workout' | 'save' | 'finishWorkout' | 'exercise' | 'saveChanges' | 'savePlan' | 'saveChangesPlan' | 'deletePlan',
  onConfirm: () => void,
  onCancel: () => void,
}
export default function ConfirmModal ({
  show,
  title = "Confirm Action",
  message = "Do you want to delete this?",
  actionType,
  onConfirm,
  onCancel
}: ConfirmModalProps)  {
  if (!show) return null

  const getButtonLabel = () => {
    switch (actionType) {
      case 'workout': return 'Delete';
      case 'exercise': return 'Delete';
      case 'finishWorkout': return 'Finish';
      case 'save': return 'Save';
      case 'saveChanges': return 'Save Changes';
      case 'savePlan': return 'Save Plan';
      case 'saveChangesPlan': return 'Save Changes';
      case 'deletePlan': return 'Delete Plan';
      default: return 'Confirm';
    }
  };

  const getButtonColor = () => {
    switch (actionType) {
      case 'workout': return 'px-3 py-1.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all font-bold text-white';
      case 'exercise': return 'px-3 py-1.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all font-bold text-white';
      case 'finishWorkout': return 'px-3 py-1.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all font-bold text-white';
      case 'save': return 'px-3 py-1.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all font-bold text-white';
      case 'saveChanges': return 'px-3 py-1.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all font-bold text-white';
      case 'savePlan': return 'px-3 py-1.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all font-bold text-white';
      case 'saveChangesPlan': return 'px-3 py-1.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all font-bold text-white';
      case 'deletePlan': return 'px-3 py-1.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all font-bold text-white';
      default: return 'px-3 py-1.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all font-bold text-white';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-black border border-white/10 rounded-xl shadow-lg p-4 w-70 text-white">
        {/* Header */}
        <div className="flex items-center justify-center mb-4">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">{title}</h2>
        </div>    

        <p className="text-medium text-gray-300 text-center mb-6">{message}</p>
        <div className="flex justify-center gap-10"> 
          <button
            onClick={onCancel}
            className="px-5 py-2 rounded-md bg-white/10 text-gray-300 border border-white/10 hover:bg-white/20 transition-all duration-200"
          >Cancel</button>

          <button
            onClick={onConfirm}
            className={`px-5 py-2 rounded-md text-white font-bold ${getButtonColor()}`}
          >
            {getButtonLabel()}
          </button>
        </div>
      </div>
    </div>
  )
}