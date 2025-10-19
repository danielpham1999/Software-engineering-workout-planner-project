import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../firebase';
import { useAuth } from '../context/AuthContext';
import TopNavbar from '../components/TopNavbar';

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
  const [meals, setMeals] = useState<Meal[]>([]);
  const [newMeal, setNewMeal] = useState({
    mealType: '',
    food: '',
    calories: 0,
    protein: 0,
    carbs: 0,
    fats: 0,
    date: new Date().toISOString().split('T')[0],
  });

  const addMeal = (e: React.FormEvent) => {
    e.preventDefault();
    const mealId = Date.now();
    setMeals([...meals, { ...newMeal, id: mealId }]);
    setNewMeal({ mealType: '', food: '', calories: 0, protein: 0, carbs: 0, fats: 0, date: new Date().toISOString().split('T')[0] });
  };

  const deleteMeal = (id: number) => {
    setMeals(meals.filter(meal => meal.id !== id));
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/auth');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const dailyTotals = meals.reduce((acc, meal) => ({
    calories: acc.calories + meal.calories,
    protein: acc.protein + meal.protein,
    carbs: acc.carbs + meal.carbs,
    fats: acc.fats + meal.fats,
  }), { calories: 0, protein: 0, carbs: 0, fats: 0 });

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Top Navbar */}
      <TopNavbar currentUser={currentUser} onLogout={handleLogout} />

      <div className="p-6">
        {/* Add Meal Form */}
        <form onSubmit={addMeal} className="bg-white p-4 rounded-lg shadow-md mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="date"
              value={newMeal.date}
              onChange={(e) => setNewMeal({ ...newMeal, date: e.target.value })}
              className="border p-2 rounded"
              required
            />
            <select
              value={newMeal.mealType}
              onChange={(e) => setNewMeal({ ...newMeal, mealType: e.target.value })}
              className="border p-2 rounded"
              required
            >
              <option value="">Select Meal Type</option>
              <option value="Breakfast">Breakfast</option>
              <option value="Lunch">Lunch</option>
              <option value="Dinner">Dinner</option>
              <option value="Snack">Snack</option>
            </select>
            <input
              type="text"
              placeholder="Food (e.g., Chicken Salad)"
              value={newMeal.food}
              onChange={(e) => setNewMeal({ ...newMeal, food: e.target.value })}
              className="border p-2 rounded"
              required
            />
            <input
              type="number"
              placeholder="Calories"
              value={newMeal.calories}
              onChange={(e) => setNewMeal({ ...newMeal, calories: Number(e.target.value) })}
              className="border p-2 rounded"
              required
            />
            <input
              type="number"
              placeholder="Protein (g)"
              value={newMeal.protein}
              onChange={(e) => setNewMeal({ ...newMeal, protein: Number(e.target.value) })}
              className="border p-2 rounded"
              required
            />
            <input
              type="number"
              placeholder="Carbs (g)"
              value={newMeal.carbs}
              onChange={(e) => setNewMeal({ ...newMeal, carbs: Number(e.target.value) })}
              className="border p-2 rounded"
              required
            />
            <input
              type="number"
              placeholder="Fats (g)"
              value={newMeal.fats}
              onChange={(e) => setNewMeal({ ...newMeal, fats: Number(e.target.value) })}
              className="border p-2 rounded"
              required
            />
          </div>
          <button type="submit" className="mt-4 bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600">
            Add Meal
          </button>
        </form>

        {/* Daily Totals */}
        <div className="bg-white p-4 rounded-lg shadow-md mb-6">
          <h2 className="text-xl font-semibold mb-2">Daily Totals (Oct 18, 2025, 09:13 PM CDT)</h2>
          <p>Calories: {dailyTotals.calories}</p>
          <p>Protein: {dailyTotals.protein}g</p>
          <p>Carbs: {dailyTotals.carbs}g</p>
          <p>Fats: {dailyTotals.fats}g</p>
        </div>

        {/* Meals List Table */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="min-w-full table-auto">
            <thead className="bg-gray-200">
              <tr>
                <th className="px-4 py-2 text-left">Date</th>
                <th className="px-4 py-2 text-left">Meal Type</th>
                <th className="px-4 py-2 text-left">Food</th>
                <th className="px-4 py-2 text-left">Calories</th>
                <th className="px-4 py-2 text-left">Protein (g)</th>
                <th className="px-4 py-2 text-left">Carbs (g)</th>
                <th className="px-4 py-2 text-left">Fats (g)</th>
                <th className="px-4 py-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {meals.map((meal) => (
                <tr key={meal.id} className="border-t">
                  <td className="px-4 py-2">{meal.date}</td>
                  <td className="px-4 py-2">{meal.mealType}</td>
                  <td className="px-4 py-2">{meal.food}</td>
                  <td className="px-4 py-2">{meal.calories}</td>
                  <td className="px-4 py-2">{meal.protein}</td>
                  <td className="px-4 py-2">{meal.carbs}</td>
                  <td className="px-4 py-2">{meal.fats}</td>
                  <td className="px-4 py-2">
                    <button
                      onClick={() => deleteMeal(meal.id)}
                      className="text-red-500 hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {meals.length === 0 && (
            <p className="p-4 text-center text-gray-500">No meals logged yet. Add one above!</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default MealsPage;