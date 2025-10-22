import React, {useState} from "react";

interface TitlePromptModalProps {
    show: boolean
    onClose:() => void
    onConfirm:(title: string) => void
    defaultTilte?: string 
}

export default function TitlePromptModal({
    show,
    onClose,
    onConfirm,
    defaultTilte = '',
}: TitlePromptModalProps) {
   const [input, setInput] = useState(defaultTilte);

   if(!show) return null;

   return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-50 p-4">
        <div className="bg-gradient-to-b from-black/40 to-black/70 text-white w-full max-w-xs rounded-2xl p-5 shadow-2xl border border-white/10 relative space-y-4">
            <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Name your workout"
                className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 placeholder-gray-400 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            />
            <div className="flex justify-center gap-10 pt-2">
                <button
                    onClick={() => onConfirm(input.trim())}
                    className="px-3 py-1.5 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 rounded-lg text-white font-bold transition-all"
                >Confirm
                </button>
                <button
                    onClick={onClose}
                    className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-lg text-white transition-all"
                >Cancel
                </button>
            </div>
        </div>
    </div>
   )
}