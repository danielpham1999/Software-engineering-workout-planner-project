import NoteToggle from "./NoteToggle"
import DeleteButton from "./DeleteButton"
import type { ExerciseData } from "../types/Types";

interface ExerciseProps {
    exercise: ExerciseData;
    onChange: (updated: ExerciseData) => void;
    onRequestDelete: () => void
}
export default function Exercise({ exercise, onChange, onRequestDelete }:ExerciseProps) {
    return (
        <div className="w-full md:w-[800px] rounded-xl bg-white/5 border border-white/20 p-4 
             flex flex-wrap md:flex-nowrap items-center justify-between gap-3 
             hover:bg-white/10 hover:border-white/30 transition-all duration-200 backdrop-blur-sm">
            {/*checkbox and name*/}    
            <div className="flex items-center gap-3 flex-1 min-w-[180px]">
                <input type="checkbox" className="w-5 h-5 accent-blue-500 rounded-md border border-white/30 bg-transparent"/>
                <div>
                  <p className="text-base md:text-lg font-medium text-white">{exercise.name}</p>
                  <p className="text-sm text-gray-400">
                    {exercise.muscleGroup.join(", ")}
                  </p>
                </div>
            </div>
            
            {/*sets*/}    
            <div className="flex items-center gap-1">
                <p className="text-sm text-gray-300">Sets</p>
                <select 
                  value={exercise.sets ?? "--"}
                  onChange={(e) => onChange({ ...exercise, sets: Number(e.target.value) })}
                  className="bg-white/10 border border-white/20 rounded-md px-1 py-1 text-sm text-white focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  {["--",1,2, 3, 4, 5].map((n) => (
                    <option key={n} value={n} className="bg-gray-800 text-white">
                      {n}
                    </option>
                  ))}
                </select>
            </div>

            {/*reps*/}    
            <div className="flex items-center gap-1">
              <p className="text-sm text-gray-300">Reps</p>
              <select 
                value={exercise.reps ?? "--"}
                onChange={(e) => onChange({ ...exercise, reps: Number(e.target.value)})}
                className="bg-white/10 border border-white/20 rounded-md px-1 py-1 text-sm text-white focus:ring-2 focus:ring-blue-500 outline-none"
              >
                {["--",6, 8, 10, 12, 15].map((n) => (
                  <option key={n} value={n} className="bg-gray-800 text-white">
                    {n}
                  </option>
                ))}
              </select>
            </div>

            {/*weight*/}    
            <div className="flex items-center gap-1">
                <p className="text-sm text-gray-300">Weight</p>
                <input
                    type="number"
                    className="no-spinner w-10 bg-white/10 border border-white/20 rounded-md px-1 py-1 text-sm text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 outline-none"
                    value={exercise.weight ?? ''}
                    onChange={(e) => onChange({ ...exercise, weight: Number(e.target.value)})}
                />
                <select
                  value={exercise.weightUnit ?? '--'}
                  onChange={(e) => onChange({ ...exercise, weightUnit: e.target.value as 'lb' | 'kg'})}
                  className="bg-white/10 border border-white/20 rounded-md px-1  py-1 text-sm text-white focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  {["--", "lb", "kg"].map((n) => (
                  <option key={n} value={n} className="bg-gray-800 text-white">
                    {n}
                  </option>
                ))}
                </select>
            </div>

            {/*duration*/}    
          <div className="flex items-center gap-1">
            <p className="text-sm text-gray-300">Time</p>
            <input
              type="number"
              min={0}
              value={exercise.duration ?? ''}
              onChange={(e) => {onChange({ ...exercise, duration: Number(e.target.value) || 0});}}
              placeholder="min"
              className="no-spinner w-9 bg-white/10 border border-white/20 rounded-md px-1 py-1 text-sm text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
      
            {/*note and delete*/}
            <div className="flex items-center gap-3">
              <NoteToggle
                note={exercise.note ?? ''}
                onChange={(newNote) => onChange({ ...exercise, note: newNote})}
              />

                <DeleteButton 
                    className="p-2 rounded-lg bg-red-500/10 border border-red-400/30 text-red-400 hover:bg-red-500/20 hover:border-red-400/50 hover:text-red-300 transition-all duration-200 shadow-sm backdrop-blur-sm"
                    iconsize={4}
                    onRequestDelete={onRequestDelete}
                />
            </div>
        </div>
    )
}