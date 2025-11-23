import { useEffect, useState } from "react";
import DeleteButton from "./DeleteButton"
import { Save } from 'lucide-react'
import { Plus } from 'lucide-react'
import { ArrowLeft } from 'lucide-react'


interface TopNavBarProps {
    title: string
    setTitle: (newTitle: string) => void
    onBack: () => void
    onAdd?: () => void
    onSave?: () => void //workout-level save
    onDelete?:() => void
}

export default function TopNavBar({ 
    title = '',
    setTitle,
    onBack,
    onAdd,
    onSave,
    onDelete,
}: TopNavBarProps) {
    const [isEditing, setIsEditing] = useState(false)

    return (
        <div className="fixed top-0 left-0 right-0 z-50 bg-black/30 backdrop-blur-md border-b border-white/10 px-2 sm:px-4">
            <div className="grid grid-cols-6 items-center gap-4 w-full max-w-5xl mx-auto py-3">
            
                {/*back button */}
                <div className="flex justify-center col-span-1">
                    {onBack && (
                        <button 
                            className="px-3 py-1.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all font-bold text-white"
                            onClick={onBack}
                            aria-label="Go back"
                        >
                            <ArrowLeft className="w-5 h-5"/>
                        </button>
                    )}
                </div>

                {/*add button */}
                <div className="flex justify-center col-span-1">
                    {onAdd && ( 
                        <button 
                            className="px-3 py-1.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all font-bold text-white"
                            onClick={onAdd}
                            aria-label="Add exercise"
                        >   
                            <Plus className="w-5 h-5"/>
                        </button> 
                    )}  
                </div>

                {/*Title */}
                <div className="text-center col-span-2">
                {isEditing ? (
                    <input  
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        onBlur={(e) => setIsEditing(false)}
                        className="text-xl sm:text-2xl font-semibold bg-transparent text-white border-b border-white/20 focus:outline-none w-full text-center"
                        autoFocus
                    />) : (
                    <h1 
                        className="text-xl sm:text-2xl font-semibold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent cursor-pointer"
                        onClick={() => setIsEditing(true)}
                        title="Click to edit"
                    >{title}</h1>
                    )
                }
                </div>

                {/*save button*/}
                <div className="flex justify-center col-span-1">
                    {onSave && (
                        <button
                            onClick={onSave}
                            className="px-3 py-1.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all font-bold text-white"
                            aria-label="Save"
                        > 
                            <Save className="w-5 h-5"/>
                        </button>
                    )}
                </div>

                {/*delete button */}
                <div className="flex justify-center col-span-1">
                    {onDelete && (
                        <DeleteButton 
                        className="px-3 py-1.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all font-bold text-white"
                        iconsize={5}
                        onRequestDelete={onDelete}/>
                    )}
                </div>        
            </div>
        </div>
    )
}