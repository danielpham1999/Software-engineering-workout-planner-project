import { useEffect, useState } from "react";
import { ExerciseData } from "../types/Types";
import { fetchExercises } from "../firebase/WorkoutService";

interface SearchPopUpProps {
    show: boolean
    onClose: () => void
    onSelectExercise: (exercise: ExerciseData) => void;
    onCreateExercise: () => void;
    query: string;
    setQuery: (value:string) => void
}

export default function SearchPopUp({ show, onClose, onSelectExercise, onCreateExercise, query, setQuery}: SearchPopUpProps) {
    const [filterOpen, setFilterOpen] = useState(false)
    const [muscleGroup, setMuscleGroup] = useState("Muscle group")
    const [equipment, setEquipment] = useState("Machine")
    const [exerciseType, setExerciseType] = useState("Type")
    const [exerciseList, setExerciseList ] = useState<ExerciseData[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if(show) {
            fetchExercises().then(data => {
                setExerciseList(data);
                setLoading(false)
            })
        }
    }, [show]);

    if(!show) return null;
    
    const muscleOptions = [
        "Muscle group",
        "Full Body",
        // Chest muscle group
        "Middle Chest", 
        "Outer Chest",
        "Lower Chest",
        "Upper Chest",
        "Inner Chest",
        // Shoulders and arms
        "Shoulders", 
        "Biceps", 
        "Triceps", 
        "Forearms",
        // Back muscle group
        "Middle Back",
        "Lower Back",
        "Upper Back",
        "Lats",
        "Traps",
        "Rear Delts",
        // Core
        "Hip Flexors",
        "Core", 
        // Legs muscle group
        "Glutes", 
        "Hamstrings", 
        "Quads", 
        "Calves", 
        ]
    const equipmentOptions = [
        "Machine", 

        "Bodyweight", 
        "Dumbbell", 
        "Barbell", 
        "Bench",
        "Resistance Band", 
        "Exercise Mat",

        "Cable Machine",
        "Chest Press Machine", 

        "Smith Machine", 
        "Leg Press", 
        "Hack Squat",
        "Leg Curl", 
        "Leg Extension",

        "Cardio Machine", 
        "Kettlebell", 
        "Ankle Station",
        "Plate",
        "Landmine Base",
        "Medicine Ball",
        "Dip Bars",
        "Abs Wheel",
        "Foam Roller",
        "Treadmill",
        "StairMaster",
        "Battle Ropes",
        "Pull-Up Bars",
    ]
    const exerciseTypeOptions = ["Type", "Strength", "Endurance", "Mobility"]

     const matchesValue = (value: string | string[] | undefined, filter: string): boolean => {
        if (!value) return false;
        if (Array.isArray(value)) {
            return value.includes(filter);
        }
        return value === filter || (typeof value === 'string' && value.includes(filter));
    };

    // Helper function to display value (handles both arrays and strings)
    const displayValue = (value: string | string[] | undefined): string => {
        if (!value) return "-";
        if (Array.isArray(value)) {
            return value.join(", ");
        }
        return value;
    };

    const filtered = exerciseList.filter((e) => {
        const matchesQuery = e.name.toLocaleLowerCase().includes(query.toLowerCase())
        const matchesMuscle = muscleGroup === "Muscle group" || matchesValue(e.muscleGroup, muscleGroup);
        const matchesEquipment = equipment === "Machine" || matchesValue(e.equipment, equipment);
        const matchesExerciseType = exerciseType === "Type" || e.exerciseType === exerciseType;
        return matchesQuery && matchesMuscle && matchesEquipment && matchesExerciseType
    })

    const showResult = query.length > 0 || muscleGroup !== "Muscle group" || equipment !== "Machine"  || exerciseType !== "Type"

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-50 p-4">
            <div className="bg-gradient-to-b from-black/40 to-black/70 text-white w-full max-w-lg rounded-2xl p-5 shadow-2xl border border-white/10 relative">
                
                {/* search input + filter + close */}
                <div className="flex items-center gap-3 mb-4">
                    <input
                    type="text"
                    placeholder="Search exercises..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-lg bg-white/10 border border-white/20 placeholder-gray-400 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                    />

                    <button 
                        onClick={() => setFilterOpen(!filterOpen)} 
                        className={`px-3 py-2 rounded-lg bg-gradient-to-r ${
                            filterOpen
                            ? "from-purple-500 to-blue-500"
                            : "from-blue-500 to-purple-500"
                            } hover:opacity-90 transition-all text-white font-bold`}
                        aria-label="Filter exercises"
                    >≔</button>

                    <button 
                        onClick={onClose} 
                        className="text-2xl leading-none text-gray-300 hover:text-red-400 transition-all"
                        aria-label="Close search"
                    >&times;</button> 
                </div>

                {/*filter options */}
                {filterOpen && (
                    <div className="flex flex-wrap gap-3 mb-4">
                        {/*muscle group*/}
                        <select
                            value={muscleGroup}
                            onChange={(e) => setMuscleGroup(e.target.value)}
                            className="flex-1 min-w-[30%] bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 transition-all"
                        >
                            {muscleOptions.map((m) => (
                                <option 
                                key={m}
                                className="bg-gray-900 text-white"
                                >{m}</option>
                            ))}
                        </select>

                        {/*equiptment*/}
                        <select
                            value={equipment}
                            onChange={(e) => setEquipment(e.target.value)}
                            className="flex-1 min-w-[30%] bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 transition-all"
                        >
                            {equipmentOptions.map((m) => (
                                <option 
                                key={m}
                                className="bg-gray-900 text-white"
                                >{m}</option>
                            ))}
                        </select>

                        {/*exercise type*/}
                        <select
                            value={exerciseType}
                            onChange={(e) => setExerciseType(e.target.value)}
                            className="flex-1 min-w-[30%] bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 transition-all"
                        >
                            {exerciseTypeOptions.map((m) => (
                                <option 
                                key={m}
                                className="bg-gray-900 text-white"
                                >{m}</option>
                            ))}
                        </select>
                    </div>
                )}

                {/*result*/}
                {loading ? (
                    <div className="text-center py-3">
                        <p className="text-gray-400">Loading exercises...</p>
                    </div>
                ) : showResult && (
                    <div className="max-h-72 overflow-y-auto space-y-2 scrollbar-thin scrollbar-thumb-white/20">
                        {filtered.length === 0 ? (
                          <div className="text-center py-3 space-y-3">
                            <p className="text-gray-400">No exercises found</p>
                            <button
                                onClick={onCreateExercise}
                                className="px-3 py-1.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all font-bold text-white"                        
                            >Create</button>
                          </div>
                        ) : (
                        filtered.map((exercise) => (
                            <button
                                key={exercise.id}
                                onClick={() => {
                                    onSelectExercise(exercise)
                                    onClose()
                                }}
                                className="w-full text-left bg-white/5 hover:bg-gradient-to-r hover:from-blue-500/20 hover:to-purple-500/20 border border-white/10 rounded-lg p-3 transition-all"
                            >
                            <p className="font-semibold">{exercise.name}</p>
                            <p className="text-sm text-gray-400">
                                {displayValue(exercise.muscleGroup)} • {displayValue(exercise.equipment)} • {exercise.exerciseType || "-"}
                            </p>
                            </button>
                        ))
                    )}
                    </div>
                )}   
            </div>
        </div>
    )
}