import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { LogOut } from 'lucide-react'; // Import LogOut icon
import { signOut } from 'firebase/auth'; // Import signOut

// Define the key for Local Storage
const MEALS_STORAGE_KEY = 'userMeals';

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

const MealsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  // Initialize meals state with data loaded from Local Storage
  const [meals, setMeals] = useState<Meal[]>(() => {
    try {
      const storedMeals = localStorage.getItem(MEALS_STORAGE_KEY);
      return storedMeals ? JSON.parse(storedMeals) : [];
    } catch (error) {
      console.error("Could not load meals from storage", error);
      return [];
    }
  });

  const [newMeal, setNewMeal] = useState({
    mealType: '',
    food: '',
    calories: 0,
    protein: 0,
    carbs: 0,
    fats: 0,
    date: new Date().toISOString().split('T')[0],
  });

  // --- Persistence Effect ---
  // Save meals to Local Storage whenever the 'meals' state changes
  useEffect(() => {
    try {
      localStorage.setItem(MEALS_STORAGE_KEY, JSON.stringify(meals));
    } catch (error) {
      console.error("Could not save meals to storage", error);
    }
  }, [meals]);


  const addMeal = (e: React.FormEvent) => {
    e.preventDefault();
    const mealId = Date.now();
    // Use the functional form of setMeals to ensure we have the latest state
    setMeals(prevMeals => [...prevMeals, { ...newMeal, id: mealId }]);
    
    // Reset form inputs after successful addition
    setNewMeal({ 
        mealType: '', 
        food: '', 
        calories: 0, 
        protein: 0, 
        carbs: 0, 
        fats: 0, 
        date: new Date().toISOString().split('T')[0] 
    });
  };

  const deleteMeal = (id: number) => {
    setMeals(prevMeals => prevMeals.filter(meal => meal.id !== id));
  };

  const handleLogout = async () => {
    try {
      await signOut(auth); 
      navigate('/auth');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  // ... (Daily Totals calculation remains the same) ...
  const dailyTotals = meals.reduce((acc, meal) => ({
    calories: acc.calories + meal.calories,
    protein: acc.protein + meal.protein,
    carbs: acc.carbs + meal.carbs,
    fats: acc.fats + meal.fats,
  }), { calories: 0, protein: 0, carbs: 0, fats: 0 });

  const timeOptions: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'shortOffset'
  };
  const currentDateTime = new Date().toLocaleString(undefined, timeOptions);


  return (
    // Apply Dashboard's dark gradient background and text color
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-black text-white overflow-hidden">
      {/* Animated background from Dashboard.tsx for visual effect */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
      </div>
      
      {/* Header */}
      <header className="relative backdrop-blur-md bg-black/30 border-b border-white/10 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-green-400 to-teal-400 bg-clip-text text-transparent">
                Meal Tracker
            </h1>
            <p className="text-xs text-gray-400">Track your daily nutrition</p>
          </div>
          <div className="flex items-center gap-4">
             {currentUser?.email && (
                <span className="text-sm text-gray-400 hidden sm:inline">
                    Logged in as: {currentUser.email.split('@')[0]}
                </span>
             )}
            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 rounded-lg transition-all border border-red-500/30"
            >
              <LogOut size={18} />
              <span className="text-sm">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="relative max-w-7xl mx-auto px-6 py-8">
        
        {/* Add Meal Form */}
        <form 
            onSubmit={addMeal} 
            className="rounded-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 p-6 backdrop-blur-sm mb-8"
        >
          <h2 className="text-2xl font-bold mb-6 text-blue-400">Log New Meal</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <input
              type="date"
              value={newMeal.date}
              onChange={(e) => setNewMeal({ ...newMeal, date: e.target.value })}
              className="border border-white/20 bg-slate-700 text-white p-2 rounded-lg focus:ring-blue-500 focus:border-blue-500"
              required
            />
            <select
              value={newMeal.mealType}
              onChange={(e) => setNewMeal({ ...newMeal, mealType: e.target.value })}
              className="border border-white/20 bg-slate-700 text-white p-2 rounded-lg focus:ring-blue-500 focus:border-blue-500"
              required
            >
              <option value="" className="bg-slate-700 text-gray-400">Select Meal Type</option>
              <option value="Breakfast" className="bg-slate-700">Breakfast</option>
              <option value="Lunch" className="bg-slate-700">Lunch</option>
              <option value="Dinner" className="bg-slate-700">Dinner</option>
              <option value="Snack" className="bg-slate-700">Snack</option>
            </select>
            <input
              type="text"
              placeholder="Food (e.g., Chicken Salad)"
              value={newMeal.food}
              onChange={(e) => setNewMeal({ ...newMeal, food: e.target.value })}
              className="border border-white/20 bg-slate-700 text-white p-2 rounded-lg focus:ring-blue-500 focus:border-blue-500 col-span-1 md:col-span-2 lg:col-span-2"
              required
            />
            <input
              type="number"
              placeholder="Calories"
              value={newMeal.calories || ''}
              onChange={(e) => setNewMeal({ ...newMeal, calories: Number(e.target.value) })}
              className="border border-white/20 bg-slate-700 text-white p-2 rounded-lg focus:ring-blue-500 focus:border-blue-500"
              required
            />
            <input
              type="number"
              placeholder="Protein (g)"
              value={newMeal.protein || ''}
              onChange={(e) => setNewMeal({ ...newMeal, protein: Number(e.target.value) })}
              className="border border-white/20 bg-slate-700 text-white p-2 rounded-lg focus:ring-blue-500 focus:border-blue-500"
              required
            />
            <input
              type="number"
              placeholder="Carbs (g)"
              value={newMeal.carbs || ''}
              onChange={(e) => setNewMeal({ ...newMeal, carbs: Number(e.target.value) })}
              className="border border-white/20 bg-slate-700 text-white p-2 rounded-lg focus:ring-blue-500 focus:border-blue-500"
              required
            />
            <input
              type="number"
              placeholder="Fats (g)"
              value={newMeal.fats || ''}
              onChange={(e) => setNewMeal({ ...newMeal, fats: Number(e.target.value) })}
              className="border border-white/20 bg-slate-700 text-white p-2 rounded-lg focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>
          <button 
            type="submit" 
            className="mt-6 w-full md:w-auto bg-gradient-to-r from-blue-500 to-purple-500 text-white px-6 py-2 rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all font-medium"
          >
            Add Meal
          </button>
        </form>

        {/* Daily Totals */}
        <div className="rounded-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 p-6 backdrop-blur-sm mb-8">
          <h2 className="text-xl font-bold mb-4 bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">Daily Totals ({currentDateTime})</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-3 bg-white/5 rounded-lg border border-white/10">
              <p className="text-sm text-gray-400">Calories</p>
              <p className="text-2xl font-semibold text-orange-300">{dailyTotals.calories}</p>
            </div>
            <div className="p-3 bg-white/5 rounded-lg border border-white/10">
              <p className="text-sm text-gray-400">Protein</p>
              <p className="text-2xl font-semibold text-green-300">{dailyTotals.protein}g</p>
            </div>
            <div className="p-3 bg-white/5 rounded-lg border border-white/10">
              <p className="text-sm text-gray-400">Carbs</p>
              <p className="text-2xl font-semibold text-blue-300">{dailyTotals.carbs}g</p>
            </div>
            <div className="p-3 bg-white/5 rounded-lg border border-white/10">
              <p className="text-sm text-gray-400">Fats</p>
              <p className="text-2xl font-semibold text-pink-300">{dailyTotals.fats}g</p>
            </div>
          </div>
        </div>

        {/* Meals List Table */}
        <div className="rounded-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 backdrop-blur-sm overflow-x-auto">
          <h3 className="text-xl font-bold p-6 text-purple-400">Logged Meals</h3>
          <table className="min-w-full table-auto">
            <thead className="bg-white/10 border-b border-white/20">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">Date</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">Meal Type</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">Food</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">Calories</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">Protein (g)</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">Carbs (g)</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">Fats (g)</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {meals.map((meal, index) => (
                <tr 
                  key={meal.id} 
                  className={`border-t border-white/10 ${index % 2 === 0 ? 'bg-white/5' : 'bg-transparent'} hover:bg-white/10 transition-colors`}
                >
                  <td className="px-4 py-2 text-sm text-gray-300">{meal.date}</td>
                  <td className="px-4 py-2 text-sm font-medium">{meal.mealType}</td>
                  <td className="px-4 py-2 text-sm text-gray-300">{meal.food}</td>
                  <td className="px-4 py-2 text-sm text-yellow-300">{meal.calories}</td>
                  <td className="px-4 py-2 text-sm text-green-300">{meal.protein}</td>
                  <td className="px-4 py-2 text-sm text-blue-300">{meal.carbs}</td>
                  <td className="px-4 py-2 text-sm text-pink-300">{meal.fats}</td>
                  <td className="px-4 py-2">
                    <button
                      onClick={() => deleteMeal(meal.id)}
                      className="text-red-400 hover:text-red-300 transition-colors text-sm"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {meals.length === 0 && (
            <p className="p-6 text-center text-gray-400">No meals logged yet. Add one above!</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default MealsPage;