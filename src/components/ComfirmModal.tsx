import React from "react"
import { AlertTriangle } from "lucide-react";

interface ConfirmModalProps {
    show: boolean
    title?: string
    message?: string
    onConfirm: () => void
    onCancel: () => void
}
export default function ConfirmModal ({
    show,
    title = "Confirm Delete",
    message = "Do you want to delete this?",
    onConfirm,
    onCancel
}: ConfirmModalProps)  {
    if (!show) return null

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
            <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-black border border-white/10 rounded-xl shadow-lg p-4 w-70 text-white">
                {/* Header */}
            <div className="flex items-center justify-center mb-4">
                <div className="p-2 bg-red-500/20 rounded-full mr-2">
                <AlertTriangle className="text-red-400" size={20} />
                </div>
                <h2 className="text-lg font-semibold text-red-400">{title}</h2>
            </div>
                
                <p className="text-medium text-gray-300 text-center mb-6">{message}</p>
                
                <div className="flex justify-center gap-10"> 
                    <button
                        onClick={onCancel}
                        className="px-5 py-2 rounded-md bg-white/10 text-gray-300 border border-white/10 hover:bg-white/20 transition-all duration-200"
                    >Cancel</button>

                    <button
                        onClick={onConfirm}
                        className="px-5 py-2 rounded-md bg-white/10 text-gray-300 border border-white/10 hover:bg-red-500/20 transition-all duration-200"
                    >Delete</button>
                </div>
            </div>
        </div>
    )
}