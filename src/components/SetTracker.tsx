import React, { useState } from 'react';
// Correctly defined all imports needed for SetTracker and icons
import { ChevronDown, ChevronUp, Trash2 } from 'lucide-react'; 
import SetTracker, { SetInput } from './SetTracker'; 

// Assuming existence of these from your previous snippet:
import NoteToggle from "./NoteToggle"; 
import DeleteButton from "./DeleteButton";
import type { ExerciseData } from "../types/Types"; 


// Interface that WorkoutTemplate uses to track data
export interface ExerciseLogData {
  id: string;
  name: string;
  sets: SetInput[];
}

interface ExerciseProps {
  // We use the simpler props needed for the logging approach:
  id: string; // The ID of the base exercise
  name: string;
  onRequestDelete: () => void;
  onLogChange: (data: ExerciseLogData) => void; // Prop to pass detailed set data up
  
  // Assuming these props are still needed for NoteToggle/DeleteButton:
  exercise: ExerciseData;
  onChange: (updated: ExerciseData) => void;
}

const Exercise: React.FC<ExerciseProps> = ({ id, name, onRequestDelete, onLogChange, exercise, onChange }) => {
  const [isOpen, setIsOpen] = useState(true);
  const [loggedSets, setLoggedSets] = useState<SetInput[]>([]);

  const handleSetsChange = (newSets: SetInput[]) => {
    setLoggedSets(newSets);
    // Pass the detailed set data up to the parent (WorkoutTemplate)
    onLogChange({ id, name: exercise.name, sets: newSets });
  };

  return (
    <div className="rounded-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 backdrop-blur-sm shadow-lg overflow-hidden">
      
      {/* Exercise Header */}
      <div className="p-4 flex justify-between items-center cursor-pointer" onClick={() => setIsOpen(!isOpen)}>
        
        {/* Name and Muscle Group */}
        <div className="flex items-center gap-3">
            <input type="checkbox" className="w-5 h-5 accent-blue-500 rounded-md border border-white/30 bg-transparent"/>
            <div>
              <p className="text-base md:text-lg font-semibold text-blue-300">{name}</p>
              <p className="text-sm text-gray-400">
                {exercise.muscleGroup.join(", ")}
              </p>
            </div>
        </div>
        
        {/* Note Toggle and Delete Button (from your original code) */}
        <div className="flex items-center space-x-3">
          <NoteToggle
            note={exercise.note ?? ''}
            onChange={(newNote) => onChange({ ...exercise, note: newNote})}
          />
          <DeleteButton 
            className="p-2 rounded-lg bg-red-500/10 border border-red-400/30 text-red-400 hover:bg-red-500/20 hover:border-red-400/50 hover:text-red-300 transition-all duration-200 shadow-sm backdrop-blur-sm"
            iconsize={4}
            onRequestDelete={onRequestDelete}
          />
          
          {/* Accordion Toggle */}
          {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </div>
      </div>
      
      {/* Set Tracker Content */}
      {isOpen && (
        <div className="p-4 border-t border-white/10">
          <SetTracker 
            initialSets={loggedSets}
            onSetsChange={handleSetsChange} // This is where user input is captured
          />
        </div>
      )}
    </div>
  );
};

export default Exercise;