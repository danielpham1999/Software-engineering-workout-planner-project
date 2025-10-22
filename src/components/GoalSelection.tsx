import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, Target, Flame, Heart, TrendingUp, Dumbbell } from 'lucide-react';

const goals = [
  {
    id: 'weight_loss',
    title: 'Weight Loss',
    description: 'Burn fat and get lean',
    icon: Flame,
    color: 'from-red-500 to-orange-500',
    bgColor: 'bg-red-500/20',
    borderColor: 'border-red-500/50',
  },
  {
    id: 'muscle_gain',
    title: 'Muscle Gain',
    description: 'Build strength and size',
    icon: Dumbbell,
    color: 'from-blue-500 to-cyan-500',
    bgColor: 'bg-blue-500/20',
    borderColor: 'border-blue-500/50',
  },
  {
    id: 'endurance',
    title: 'Endurance',
    description: 'Boost stamina and cardio',
    icon: Heart,
    color: 'from-pink-500 to-rose-500',
    bgColor: 'bg-pink-500/20',
    borderColor: 'border-pink-500/50',
  },
  {
    id: 'general_fitness',
    title: 'General Fitness',
    description: 'Stay active and healthy',
    icon: Target,
    color: 'from-green-500 to-emerald-500',
    bgColor: 'bg-green-500/20',
    borderColor: 'border-green-500/50',
  },
  {
    id: 'athletic_performance',
    title: 'Athletic Performance',
    description: 'Peak performance training',
    icon: TrendingUp,
    color: 'from-purple-500 to-violet-500',
    bgColor: 'bg-purple-500/20',
    borderColor: 'border-purple-500/50',
  },
];

const GoalSelection: React.FC = () => {
  const [selectedGoal, setSelectedGoal] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleContinue = () => {
    if (selectedGoal) {
      // Navigate to auth page with selected goal
      navigate('/auth', { state: { selectedGoal } });
    }
  };

  return (
    <div className="relative w-full min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-black text-white overflow-hidden">
      {/* Animated background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl">
              <Zap size={32} className="text-white" />
            </div>
          </div>
          <h1 className="text-5xl font-black mb-3 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            FitTrack
          </h1>
          <h2 className="text-3xl font-bold mb-2">What's Your Fitness Goal?</h2>
          <p className="text-gray-400 max-w-md mx-auto">
            Choose your primary goal to get personalized workout plans and recommendations
          </p>
        </div>

        {/* Goal Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl w-full mb-8">
          {goals.map((goal) => {
            const Icon = goal.icon;
            const isSelected = selectedGoal === goal.id;
            
            return (
              <button
                key={goal.id}
                onClick={() => setSelectedGoal(goal.id)}
                className={`group relative p-6 rounded-2xl backdrop-blur-md transition-all duration-300 ${
                  isSelected
                    ? `${goal.bgColor} border-2 ${goal.borderColor} scale-105`
                    : 'bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20'
                }`}
              >
                <div className="flex flex-col items-center text-center">
                  <div
                    className={`p-4 rounded-xl mb-4 transition-all ${
                      isSelected
                        ? `bg-gradient-to-br ${goal.color}`
                        : 'bg-white/10 group-hover:bg-white/20'
                    }`}
                  >
                    <Icon size={32} className="text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{goal.title}</h3>
                  <p className="text-sm text-gray-400">{goal.description}</p>
                  
                  {isSelected && (
                    <div className="absolute top-3 right-3">
                      <div className={`w-6 h-6 rounded-full bg-gradient-to-br ${goal.color} flex items-center justify-center`}>
                        <span className="text-white text-xs">✓</span>
                      </div>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Continue Button */}
        <button
          onClick={handleContinue}
          disabled={!selectedGoal}
          className={`px-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 ${
            selectedGoal
              ? 'bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 hover:scale-105 shadow-lg shadow-blue-500/50'
              : 'bg-gray-700 text-gray-500 cursor-not-allowed'
          }`}
        >
          Continue to Sign Up
        </button>

        {/* Skip option */}
        <button
          onClick={() => navigate('/auth')}
          className="mt-4 text-gray-400 hover:text-white transition-colors text-sm underline"
        >
          Skip for now
        </button>
      </div>
    </div>
  );
};

export default GoalSelection;