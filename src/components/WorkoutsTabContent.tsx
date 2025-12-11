    import React, { useState, useEffect } from 'react';
    import { useAuth } from '../context/AuthContext';
    import { useNavigate } from 'react-router-dom';
    import { collection, getDocs, orderBy, query, where } from 'firebase/firestore';
    import { db } from '../firebase'; 
    import type { WorkoutData, ExerciseData } from '../types/Types';

    export default function WorkoutsTabContent() {
      const { currentUser } = useAuth();
      const [allWorkouts, setAllWorkouts] = useState<(WorkoutData & { exerciseItems: ExerciseData[] })[]> ([]);
      const [searchQuery, setSearchQuery] = useState('');
      const [filterIntensity, setFilterIntensity] = useState<'All' | 'Low' | 'Medium' | 'High'>('All');
      const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');
      const [loading, setLoading] = useState(true);
      const navigate = useNavigate();

      useEffect(() => {
      const fetchAllWorkouts = async () => {
        if (!currentUser) return;

        setLoading(true);
        try {
          const workoutsRef = collection(db, 'users', currentUser.uid, 'workouts');
            const q = query(workoutsRef, orderBy('createdAt', sortBy === 'newest' ? 'desc' : 'asc'));
            const snapshot = await getDocs(q);

            const fetchedWorkouts: (WorkoutData & { exerciseItems: ExerciseData[] })[] = [];

            for (const docSnap of snapshot.docs) {
              const workout = docSnap.data() as WorkoutData;
              const workoutId = docSnap.id;

              // 🔑 Fetch exercises subcollection
              const exercisesRef = collection(db, 'users', currentUser.uid, 'workouts', workoutId, 'exerciseItems');
              const exercisesSnap = await getDocs(exercisesRef);
              const exerciseItems: ExerciseData[] = exercisesSnap.docs.map(exDoc => exDoc.data() as ExerciseData);

              fetchedWorkouts.push({
                ...workout,
                id: workoutId,
                exerciseItems, 
              });
            }
          
          setAllWorkouts(fetchedWorkouts);
        } catch (error) {
          console.error('Error fetching workouts:', error);
        } finally {
          setLoading(false);
        }
      };
      
      fetchAllWorkouts();
    }, [currentUser, sortBy]);

      // Filter workouts based on search and intensity
      const filteredWorkouts = allWorkouts.filter(workout => {
        const matchesSearch = workout.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesIntensity = filterIntensity === 'All' || workout.intensity === filterIntensity;
        return matchesSearch && matchesIntensity;
      });

      // Calculate statistics
      const totalWorkouts = allWorkouts.length;
      const avgDuration = totalWorkouts > 0
        ? Math.round(allWorkouts.reduce((sum, w) => sum + w.duration, 0) / totalWorkouts)
        : 0;
      const totalExercises = allWorkouts.reduce((sum, w) => sum + w.exercises, 0);

      if (loading) {
        return (
          <div className="text-center py-12">
            <div className="text-gray-400">Loading workouts...</div>
          </div>
        );
      }

      return (
        <div className="space-y-6">
          {/* Statistics Card */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-gradient-to-br from-blue-500/10 to-blue-500/5 border border-blue-400/30">
              <div className="text-sm text-gray-400">Total Workouts</div>
              <div className="text-3xl font-bold text-white">{totalWorkouts}</div>
            </div>
            <div className="p-4 rounded-lg bg-gradient-to-br from-purple-500/10 to-purple-500/5 border border-purple-400/30">
              <div className="text-sm text-gray-400">Avg Duration</div>
              <div className="text-3xl font-bold text-white">{avgDuration} min</div>
            </div>
            <div className="p-4 rounded-lg bg-gradient-to-br from-pink-500/10 to-pink-500/5 border border-pink-400/30">
              <div className="text-sm text-gray-400">Total Exercises</div>
              <div className="text-3xl font-bold text-white">{totalExercises}</div>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Search workouts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 pl-10 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                🔍
              </div>
            </div>

            {/* Intensity Filter */}
            <select
              value={filterIntensity}
              onChange={(e) => setFilterIntensity(e.target.value as any)}
              className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="All" className="bg-gray-800">All Intensities</option>
              <option value="Low" className="bg-gray-800">Low</option>
              <option value="Medium" className="bg-gray-800">Medium</option>
              <option value="High" className="bg-gray-800">High</option>
            </select>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="newest" className="bg-gray-800">Newest First</option>
              <option value="oldest" className="bg-gray-800">Oldest First</option>
            </select>
          </div>

          {/* Workout List */}
          <div className="space-y-3">
            {filteredWorkouts.length === 0 ? (
              <div className="text-center py-12 ">
                <div className="text-6xl mb-4">🏋️</div>
                {searchQuery || filterIntensity !== 'All' ? (
                  <p>No workouts found matching your filters</p>
                ) : (
                  <div>
                    <p className="mb-4 text-gray-400">No workouts yet. Start your fitness journey!</p>
                    <button
                      onClick={() => navigate('/workout')}
                      className="px-3 py-3 text-white-400 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all font-semibold"
                    >
                    ➕ Create First Workout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              filteredWorkouts.map((workout) => (
                <div
                  key={workout.id}
                  onClick={() => navigate('/workout', { state: { workoutId: workout.id, exercises: workout.exerciseItems, title: workout.name } })}
                  className="p-4 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all cursor-pointer group"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-semibold text-lg group-hover:text-blue-400 transition-colors">
                        {workout.name}
                      </h4>
                      <p className="text-sm text-gray-400">{workout.date}</p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        workout.intensity === 'High'
                          ? 'bg-red-500/20 text-red-300'
                          : workout.intensity === 'Medium'
                          ? 'bg-yellow-500/20 text-yellow-300'
                          : 'bg-green-500/20 text-green-300'
                      }`}
                    >
                      {workout.intensity}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-400">
                    <span>⏱️ {workout.duration} min</span>
                    <span>🏋️ {workout.exercises} exercises</span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Show count */}
          {filteredWorkouts.length > 0 && (
            <div className="text-center text-gray-400 text-sm">
              Showing {filteredWorkouts.length} of {totalWorkouts} workouts
            </div>
          )}
        </div>
      );
    }