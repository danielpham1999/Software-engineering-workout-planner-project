import { Trash2 } from "lucide-react"

interface DeleteButtonProps {
    onRequestDelete: () => void
    className?: string
    iconsize?: number
}

export default function DeleteButton({
    onRequestDelete,
    className,
    iconsize
}: DeleteButtonProps) {
    return (
        <button 
            onClick={onRequestDelete}
            className={className}
            title="Delete"
        >
            <Trash2 className={`w-${iconsize} h-${iconsize}`} />
        </button>
    )
}
