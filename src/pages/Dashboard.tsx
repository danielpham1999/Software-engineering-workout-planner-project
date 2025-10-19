import React, { useState } from 'react';
import { Zap, TrendingUp, Calendar, Plus, LogOut, User, Settings, Bell } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { auth } from '../firebase';
import { useAuth } from '../context/AuthContext';
import TitlePromptModal from '../components/TitlePromptModal';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [showTitleModal, setShowTitleModal] = useState(false);
  const navigate = useNavigate();

  const { currentUser } = useAuth();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/auth');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const stats = [
    { label: 'Workouts This Week', icon: '🔥', color: 'from-red-500 to-orange-500' },
    { label: 'Total Volume', icon: '💪', color: 'from-blue-500 to-cyan-500' },
    { label: 'Calories Burned', icon: '⚡', color: 'from-yellow-500 to-orange-500' },
    { label: 'Streak', icon: '🔥', color: 'from-pink-500 to-red-500' },
  ];

  const recentWorkouts = [
    { name: 'Chest & Triceps', date: 'Today', duration: '1h 15m', intensity: 'High', exercises: 8 },
  ];

  const upcomingWorkouts = [
    { name: 'Cardio & Core', day: 'Monday', time: '6:00 AM' },
    { name: 'Full Body', day: 'Wednesday', time: '7:00 PM' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-black text-white overflow-hidden">
      {/* Animated background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
      </div>

      {/* Header */}
      <header className="relative backdrop-blur-md bg-black/30 border-b border-white/10 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg">
              <Zap size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                FitTrack
              </h1>
              <p className="text-xs text-gray-400">Legendary Gains Await</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="p-2 hover:bg-white/10 rounded-lg transition-all">
              <Bell size={20} />
            </button>
            <button className="p-2 hover:bg-white/10 rounded-lg transition-all">
              <Settings size={20} />
            </button>
            <button className="p-2 hover:bg-white/10 rounded-lg transition-all">
              <User size={20} />
            </button>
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

      {/* Main Content */}
      <main className="relative max-w-7xl mx-auto px-6 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-4xl font-bold mb-2">Welcome, {currentUser?.email?.split('@')[0]}! </h2>
          <p className="text-gray-400">Keep crushing your fitness goals!</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, idx) => (
            <div
              key={idx}
              className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 p-6 hover:border-white/40 transition-all cursor-pointer"
            >
              <div className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{
                backgroundImage: `linear-gradient(to bottom right, var(--tw-gradient-stops))`
              }}></div>
              <div className="relative z-10">
                <div className="text-3xl mb-2">{stat.icon}</div>
                <p className="text-gray-400 text-sm mb-1">{stat.label}</p>
                <p className={`text-3xl font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-white/10">
          {['overview', 'workouts', 'schedule'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 font-medium transition-all capitalize ${
                activeTab === tab
                  ? 'text-blue-400 border-b-2 border-blue-400'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Workouts */}
          <div className="lg:col-span-2">
            <div className="rounded-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 p-6 backdrop-blur-sm">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <TrendingUp className="text-blue-400" size={20} />
                  Recent Workouts
                </h3>
                <button
                  onClick={() => setShowTitleModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all font-medium"
                >
                  <Plus size={18} />
                  New Workout 
                </button>
              </div>

              <div className="space-y-3">
                {recentWorkouts.map((workout, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all group cursor-pointer"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-semibold text-lg group-hover:text-blue-400 transition-colors">{workout.name}</h4>
                        <p className="text-sm text-gray-400">{workout.date}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        workout.intensity === 'High' ? 'bg-red-500/20 text-red-300' :
                        workout.intensity === 'Intense' ? 'bg-orange-500/20 text-orange-300' :
                        'bg-yellow-500/20 text-yellow-300'
                      }`}>
                        {workout.intensity}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-400">
                      <span>⏱️ {workout.duration}</span>
                      <span>🏋️ {workout.exercises} exercises</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Wire new workout to TitlePromptModal */}
          <TitlePromptModal
            show={showTitleModal}
            onClose={() => setShowTitleModal(false)}
            onConfirm={(title) => {
              setShowTitleModal(false);
              navigate('/workout', { state: { title: title || 'New Workout' } });
            }}
          />

          {/* Upcoming & Progress */}
          <div className="space-y-6">
            {/* Upcoming Workouts */}
            <div className="rounded-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 p-6 backdrop-blur-sm">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Calendar className="text-purple-400" size={20} />
                Coming Up
              </h3>
              <div className="space-y-3">
                {upcomingWorkouts.map((workout, idx) => (
                  <div key={idx} className="p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all">
                    <p className="font-medium text-sm">{workout.name}</p>
                    <p className="text-xs text-gray-400 mt-1">{workout.day} at {workout.time}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="rounded-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 p-6 backdrop-blur-sm">
              <h3 className="text-lg font-bold mb-4">Quick Actions</h3>
              <div className="space-y-2">
                <button className="w-full px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 rounded-lg transition-all text-sm font-medium border border-blue-500/30">
                  📊 View Analytics
                </button>
                <button className="w-full px-4 py-2 bg-purple-500/20 hover:bg-purple-500/30 rounded-lg transition-all text-sm font-medium border border-purple-500/30">
                  🎯 Create Plan
                </button>
                <button
                  onClick={() => navigate('/meals')}
                  className="w-full px-4 py-2 bg-green-500/20 hover:bg-green-500/30 rounded-lg transition-all text-sm font-medium border border-green-500/30"
                >
                  🍽️ Meal Tracker
                </button>
                <button className="w-full px-4 py-2 bg-pink-500/20 hover:bg-pink-500/30 rounded-lg transition-all text-sm font-medium border border-pink-500/30">
                  🏆 View Goals
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
