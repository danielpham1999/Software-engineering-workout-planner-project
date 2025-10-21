import { useState, ChangeEvent } from 'react'
import { Pencil} from 'lucide-react' 

interface NoteToggleProps {
  note: string,
  onChange: (note: string) => void;
}

export default function NoteToggle({ note, onChange }: NoteToggleProps) {
    const [showNote, setShowNote] = useState<boolean>(false);

    const handleNoteChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
        onChange(e.target.value)
    }

    return(
        <div  className="relative flex items-center gap-1">
            <span className="text-sm text-gray-300">Note</span>
            <button 
                onClick={() => setShowNote(!showNote)}
                className="p-2 rounded-lg bg-blue-500/10 border border-blue-400/30 text-blue-400 hover:bg-blue-500/20 
                    hover:border-blue-400/50 hover:text-blue-300 transition-all duration-200 shadow-sm backdrop-blur-sm"
                aria-label="Edit Note"
                title="Edit Note"
            >
                <Pencil className="w-4 h-4" />
            </button>
            
            {showNote && (
                <div className="absolute top-full left-0 mt-2 w-64 z-40">
                    <textarea 
                    rows={3} 
                    value={note}
                    onChange={handleNoteChange}
                    className="w-full bg-white/10 border border-white/20 rounded-md px-3 py-2 text-sm text-white 
                        placeholder-gray-400 resize-none focus:ring-2 focus:ring-blue-500 outline-none backdrop-blur-sm"
                    placeholder="Write your note..." 
                    />
                </div>
            )}
        </div>
    )
}