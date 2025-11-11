import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, BarChart3 } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth, db } from '../firebase';
import { getDoc, doc as docRef } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
// Import mock workout data (will be replaced later)
// We'll fetch real workouts for burned-calorie calculations
import type { WorkoutData } from '../types/Types';
import { getAllWorkouts } from '../firebase/WorkoutService';
// Import chart components
import CalorieChart from '../components/CalorieChart'; 
// import VolumeChart from '../components/VolumeChart'; // Uncomment when ready

// Key used to store meals in Local Storage (must match MealsPage.tsx)
const MEALS_STORAGE_KEY = 'userMeals';

// Define the Meal interface (same as in MealsPage.tsx)
interface Meal {
    id: number;
    mealType: string;
    food: string;
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
    date: string;
}

// Utility function to safely get meals from Local Storage
const getMealsFromLocalStorage = (): Meal[] => {
    try {
        const storedMeals = localStorage.getItem(MEALS_STORAGE_KEY);
        return storedMeals ? JSON.parse(storedMeals) : [];
    } catch (error) {
        console.error("Error reading meal data from Local Storage", error);
        return [];
    }
};


const AnalyticsPage: React.FC = () => {
    const { currentUser } = useAuth();
    const navigate = useNavigate();
    const handleLogout = async () => {
        try {
            await signOut(auth);
            navigate('/auth');
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };
    
    // ----------------------------------------------------
    // --- Data Source: Use REAL Meal Data from Storage ---
    // ----------------------------------------------------
    const realMealLogs = getMealsFromLocalStorage();

    // --- Analytics Logic ---
    // We'll fetch real workouts for burned calories and compute per-workout calories
    const [workoutLogs, setWorkoutLogs] = React.useState<Array<{ date: string; totalWorkoutCaloriesBurned: number; durationMinutes: number }>>([]);
    const [loadingWorkouts, setLoadingWorkouts] = React.useState(true);

    React.useEffect(() => {
        let mounted = true;
        const loadWorkouts = async () => {
            if (!currentUser) {
                setLoadingWorkouts(false);
                return;
            }

            try {
                // fetch all workouts
                const all = await getAllWorkouts(currentUser.uid);

                // attempt to read user weight from profile, fallback to 70kg
                let weightKg = 70;
                try {
                    const uDoc = await getDoc(docRef(db, 'users', currentUser.uid));
                    if (uDoc.exists()) {
                        const data = uDoc.data() as any;
                        // support multiple possible fields (weightKg, weight (kg or lbs), bodyWeight)
                        if (typeof data.weightKg === 'number' && data.weightKg > 0) {
                            weightKg = data.weightKg;
                        } else if (typeof data.weight === 'number' && data.weight > 0) {
                            // assume weight is in kg if weightUnit not specified; if stored in lb we can't reliably know — keep as kg
                            weightKg = data.weight;
                        } else if (typeof data.bodyWeight === 'number' && data.bodyWeight > 0) {
                            weightKg = data.bodyWeight;
                        }
                    }
                } catch (e) {
                    // ignore and use fallback
                }

                // Map intensity to MET values (approximate). Use duration to compute hours.
                const intensityToMET: Record<string, number> = { Low: 3, Medium: 6, High: 8 };

                const computed = all.map(w => {
                    const durationMinutes = typeof w.duration === 'number' ? w.duration : 0;
                    const hours = Math.max(0, durationMinutes) / 60;
                    const met = intensityToMET[(w.intensity as string) || 'Medium'] || 5;
                    const calories = Math.round(met * weightKg * hours);
                    // ensure ISO-date-like string for grouping
                    const date = w.date || new Date().toISOString().split('T')[0];
                    return { date, totalWorkoutCaloriesBurned: calories, durationMinutes };
                });

                if (mounted) {
                    setWorkoutLogs(computed);
                    setLoadingWorkouts(false);
                }
            } catch (error) {
                console.error('Failed to load workouts for analytics:', error);
                if (mounted) setLoadingWorkouts(false);
            }
        };

        loadWorkouts();
        return () => { mounted = false; };
    }, [currentUser]);

    // Derived workout aggregates
    const totalWorkoutCaloriesBurned = workoutLogs.reduce((sum, log) => sum + log.totalWorkoutCaloriesBurned, 0);
    const averageDuration = workoutLogs.reduce((sum, log) => sum + log.durationMinutes, 0) / (workoutLogs.length || 1);
    const totalWorkouts = workoutLogs.length;

    // 2. Process Meals & Workouts to Daily Data Structure
    const dailyDataMap = new Map<string, { burned: number, consumed: number }>();

    // Process Burned Calories (from user workouts)
    workoutLogs.forEach(log => {
        // normalize date to ISO yyyy-mm-dd so sorting works reliably
        const iso = (() => {
            try { return new Date(log.date).toISOString().split('T')[0]; } catch { return log.date; }
        })();
        const current = dailyDataMap.get(iso) || { burned: 0, consumed: 0 };
        current.burned += log.totalWorkoutCaloriesBurned;
        dailyDataMap.set(iso, current);
    });

    // Process Consumed Calories (from REAL meal logs)
    realMealLogs.forEach(meal => {
        const iso = (() => {
            try { return new Date(meal.date).toISOString().split('T')[0]; } catch { return meal.date; }
        })();
        const current = dailyDataMap.get(iso) || { burned: 0, consumed: 0 };
        current.consumed += meal.calories;
        dailyDataMap.set(iso, current);
    });

    // Extract data for the chart (Sort by date key)
    // Sort chronologically (oldest -> newest) so chart goes left->right in time
    const sortedDates = Array.from(dailyDataMap.keys()).sort((a, b) => {
        const ta = new Date(a).getTime();
        const tb = new Date(b).getTime();
        return (isNaN(ta) || isNaN(tb)) ? String(a).localeCompare(String(b)) : ta - tb;
    });
    const chartConsumedCalories = sortedDates.map(date => dailyDataMap.get(date)!.consumed);
    const chartBurnedCalories = sortedDates.map(date => dailyDataMap.get(date)!.burned);
    const formattedDates = sortedDates.map(date => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
    
    // Total Consumed for Net Calorie Delta
    const REAL_TOTAL_CALORIES_CONSUMED = chartConsumedCalories.reduce((a, b) => a + b, 0);
    const netCalorieDelta = totalWorkoutCaloriesBurned - REAL_TOTAL_CALORIES_CONSUMED;


    // ----------------------------------------------------
    // --- UI Structure (The rest of the page remains the same) ---
    // ----------------------------------------------------

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-black relative text-white overflow-hidden">
            {/* Animated background & Header (omitted for brevity) */}
            {/* ... */}
            
            <main className="relative max-w-7xl mx-auto px-6 py-8">
                <h2 className="text-3xl font-bold mb-4">Key Metrics Overview</h2>
                
                {/* Key Metrics Grid - Net Calorie Delta now uses REAL meal data */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {/* Total Workouts */}
                    <MetricCard 
                        icon="🏋️" 
                        label="Total Workouts Logged" 
                        value={totalWorkouts} 
                        color="from-blue-500 to-cyan-500" 
                    />
                    {/* Total Calories Burned */}
                    <MetricCard 
                        icon="🔥" 
                        label="Total Calories Burned" 
                        value={`${totalWorkoutCaloriesBurned} kcal`} 
                        color="from-red-500 to-orange-500" 
                    />
                    {/* Avg Duration */}
                    <MetricCard 
                        icon="⏱️" 
                        label="Average Workout Duration" 
                        value={`${averageDuration.toFixed(0)} min`} 
                        color="from-yellow-500 to-green-500" 
                    />
                    {/* Net Calories */}
                    <MetricCard 
                        icon={netCalorieDelta > 0 ? '⬇️' : '⬆️'} 
                        label="Net Calorie Balance (Period)" 
                        value={`${netCalorieDelta > 0 ? '+' : ''}${netCalorieDelta} kcal`} 
                        color={netCalorieDelta > 0 ? "from-green-500 to-teal-500" : "from-pink-500 to-red-500"} 
                    />
                </div>

                {/* Main Charts Section */}
                <div className="grid grid-cols-1 gap-6">
                    {/* Calorie Comparison Chart */}
                    <div className="rounded-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 p-6 backdrop-blur-sm">
                        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                            <BarChart3 className="text-blue-400" size={20} />
                            Calorie Flow: Burned vs. Consumed
                        </h3>
                        <div className="h-72">
                            <CalorieChart 
                                dates={formattedDates} 
                                consumedCalories={chartConsumedCalories} 
                                burnedCalories={chartBurnedCalories} 
                            />
                        </div>
                    </div>

                    {/* Removed: Total Lifting Volume Trend (user requested deletion) */}
                </div>
            </main>
        </div>
    );
};

// Reusable component for the metric cards (omitted for brevity)
const MetricCard: React.FC<{ icon: string; label: string; value: string | number; color: string }> = ({ icon, label, value, color }) => (
    <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 p-5">
        <div className="relative z-10">
            <div className="text-3xl mb-2">{icon}</div>
            <p className="text-gray-400 text-sm mb-1">{label}</p>
            <p className={`text-3xl font-bold bg-gradient-to-r ${color} bg-clip-text text-transparent`}>
                {value}
            </p>
        </div>
    </div>
);

export default AnalyticsPage;