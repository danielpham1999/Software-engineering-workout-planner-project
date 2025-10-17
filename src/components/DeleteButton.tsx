import { Trash2 } from "lucide-react"

interface DeleteButtonProps {
    onRequestDelete: () => void
}

export default function DeleteButton({
    onRequestDelete
}: DeleteButtonProps) {
    return (
        <button 
            onClick={onRequestDelete}
            className="p-2 rounded-lg bg-red-500/10 border border-red-400/30 text-red-400 
                hover:bg-red-500/20 hover:border-red-400/50 hover:text-red-300 
                transition-all duration-200 shadow-sm backdrop-blur-sm"
            title="Delete"
        ><Trash2 className="w-4 h-4" /></button>
    )
}
