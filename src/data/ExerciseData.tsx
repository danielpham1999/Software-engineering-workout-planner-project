export interface ExerciseData {
    id: string
    name: string
    muscleGroup: string
    equipment: string
    exerciseType: string
    instruction: string
    image?: string
}

export const exerciseData: ExerciseData[] = [
    {   id: "bench_press",
        name: "Bench Press",
        muscleGroup: "Chest",
        equipment: "Barbell",
        exerciseType: "Strength",
        instruction: "Lie on a flat bench, gripping the barbell, lowering it to your chest, and pressing it back up while maintaining proper posture and control."
    },
    {   id: "barbell_squat",
        name: "Barbell Squat",
        muscleGroup: "Legs",
        equipment: "Barbell",
        exerciseType: "Strength",
        instruction: "Bend your knee and pushing your hips back from a standing position while holding a barbell across your upper back, then return to standing while keeping proper form to strengthen legs, glutes, and core."
    },
    {   id: "deadlift",
        name: "Deadlift",
        muscleGroup: "Back",
        equipment: "Barbell",
        exerciseType: "Strength",
        instruction: "Stand with feet shoulder-width apart, lift the barbell from the ground to your hips, keeping your back straight and core tight."
    }
]