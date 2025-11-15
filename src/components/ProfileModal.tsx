import React, { useState, useEffect } from 'react';
import { X, TrendingUp, Award, Calendar, Check, User, Scale, Ruler } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { getUserProfile } from '../firebase/UserService';
import { calculateBMI, getBMICategory, unitConversions } from '../utils/unitConversions';
import type { UserProfile } from '../types/Types';

interface ProfileModalProps {
  show: boolean;
  onClose: () => void;
}

interface UserStats {
  workoutsCompleted: number;
  totalVolume: number;
  caloriesBurned: number;
  streak: number;
  memberSince: string;
  avatarStyle?: string;
  avatarSeed?: string;
}

export default function ProfileModal({ show, onClose }: ProfileModalProps) {
  const { currentUser, goal } = useAuth();
  const [userStats, setUserStats] = useState<UserStats>({
    workoutsCompleted: 0,
    totalVolume: 0,
    caloriesBurned: 0,
    streak: 0,
    memberSince: 'N/A',
    avatarStyle: 'bottts',
    avatarSeed: ''
  });
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAvatarSelector, setShowAvatarSelector] = useState(false);
  const [selectedStyle, setSelectedStyle] = useState('bottts');
  const [selectedSeed, setSelectedSeed] = useState('');

  // Avatar styles available
  const avatarStyles = [
    { id: 'bottts', name: 'Robots', emoji: '🤖' },
    { id: 'avataaars', name: 'Cartoon', emoji: '😊' },
    { id: 'personas', name: 'Abstract', emoji: '🎨' },
    { id: 'pixel-art', name: 'Pixel Art', emoji: '👾' },
    { id: 'fun-emoji', name: 'Fun Emoji', emoji: '😎' },
    { id: 'adventurer', name: 'Adventurer', emoji: '🧑‍🚀' },
    { id: 'big-smile', name: 'Big Smile', emoji: '😁' },
    { id: 'lorelei', name: 'Lorelei', emoji: '👨' },
  ];

  // Generate random seeds for preview
  const getRandomSeeds = () => {
    return Array.from({ length: 8 }, (_, i) => `seed${i}${Date.now()}`);
  };

  const [previewSeeds, setPreviewSeeds] = useState(getRandomSeeds());

  // Generate avatar URL
  const getAvatarUrl = (style: string, seed: string) => {
    return `https://api.dicebear.com/7.x/${style}/svg?seed=${seed}`;
  };

  useEffect(() => {
    const fetchUserStats = async () => {
      if (!currentUser) return;

      try {
        const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          const avatarStyle = data.avatarStyle || 'bottts';
          const avatarSeed = data.avatarSeed || currentUser.email;
          
          setUserStats({
            workoutsCompleted: data.workoutsCompleted || 0,
            totalVolume: data.totalVolume || 0,
            caloriesBurned: data.caloriesBurned || 0,
            streak: data.streak || 0,
            avatarStyle,
            avatarSeed,
            memberSince: data.createdAt 
              ? new Date(data.createdAt).toLocaleDateString('en-US', { 
                  month: 'long', 
                  year: 'numeric' 
                })
              : 'N/A'
          });
          setSelectedStyle(avatarStyle);
          setSelectedSeed(avatarSeed);
        }
        const userProfile = await getUserProfile(currentUser.uid);
        setProfile(userProfile);
        
      } catch (error) {
        console.error('Error fetching user stats:', error);
      } finally {
        setLoading(false);
      }
    };

    if (show) {
      fetchUserStats();
    }
  }, [currentUser, show]);

  const handleSaveAvatar = async () => {
    if (!currentUser) return;

    try {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        avatarStyle: selectedStyle,
        avatarSeed: selectedSeed,
        avatarUpdatedAt: new Date().toISOString(),
      });

      setUserStats(prev => ({ 
        ...prev, 
        avatarStyle: selectedStyle,
        avatarSeed: selectedSeed 
      }));
      setShowAvatarSelector(false);
      alert('Avatar updated successfully!');
    } catch (error) {
      console.error('Error updating avatar:', error);
      alert('Failed to update avatar');
    }
  };

  if (!show) return null;

  const getGoalDisplay = () => {
    const goals: Record<string, { name: string; emoji: string }> = {
      'weight_loss': { name: 'Weight Loss', emoji: '🔥' },
      'muscle_gain': { name: 'Muscle Gain', emoji: '💪' },
      'endurance': { name: 'Endurance', emoji: '❤️' },
      'general_fitness': { name: 'General Fitness', emoji: '🎯' },
      'athletic_performance': { name: 'Athletic Performance', emoji: '📈' }
    };
    return goals[goal || 'general_fitness'] || goals['general_fitness'];
  };

  const goalDisplay = getGoalDisplay();

  const bmi = profile
    ? calculateBMI(profile.weight, profile.weightUnit, profile.height, profile.heightUnit)
    : null;
  const bmiInfo = bmi ? getBMICategory(bmi) : null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-black border border-white/20 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-br from-slate-900 via-slate-800 to-black border-b border-white/10 p-6 flex items-center justify-between z-10">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Your Profile
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all text-gray-300"
            aria-label="Close profile"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {loading ? (
            <div className="text-center py-12">
              <div className="text-gray-400">Loading profile...</div>
            </div>
          ) : (
            <>
              {/* Profile Header */}
              <div className="flex flex-col items-center text-center space-y-4">
                {/* Avatar */}
                <div className="relative">
                  <div 
                    onClick={() => setShowAvatarSelector(!showAvatarSelector)}
                    className="w-24 h-24 rounded-full border-4 border-blue-500/50 bg-white cursor-pointer hover:border-blue-500 transition-all overflow-hidden"
                  >
                    <img
                      src={getAvatarUrl(userStats.avatarStyle || 'bottts', userStats.avatarSeed || currentUser?.email || '')}
                      alt="Profile"
                      className="w-full h-full"
                    />
                  </div>
                  <button
                    onClick={() => setShowAvatarSelector(!showAvatarSelector)}
                    className="absolute bottom-0 right-0 p-2 bg-blue-500 rounded-full border-4 border-slate-900 hover:bg-blue-600 transition-all text-white text-xs font-bold"
                    title="Change avatar"
                  >
                    ✏️
                  </button>
                </div>

                {/* User Info */}
                <div>
                  <h3 className="text-2xl font-bold text-white mb-1">
                    {currentUser?.email?.split('@')[0]}
                  </h3>
                  <p className="text-gray-400">{currentUser?.email}</p>
                </div>

                {/* Goal Badge */}
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-400/30 rounded-full">
                  <span className="text-2xl">{goalDisplay.emoji}</span>
                  <span className="text-white font-medium">{goalDisplay.name}</span>
                </div>

                {/* Member Since */}
                <div className="flex items-center gap-2 text-gray-400 text-sm">
                  <Calendar size={16} />
                  <span>Member since {userStats.memberSince}</span>
                </div>
              </div>

              {profile && (
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                    <User className="text-blue-400" size={20} />
                    Physical Stats
                  </h3>

                  <div className="grid grid-cols-2 gap-3">
                    {/* Height */}
                    <div className="p-4 rounded-lg bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-400/30">
                      <div className="flex items-center gap-2 mb-2">
                        <Ruler className="text-blue-400" size={18} />
                        <span className="text-sm text-gray-400">Height</span>
                      </div>
                      <div className="text-2xl font-bold text-white">
                        {unitConversions.formatHeight(profile.height, profile.heightUnit)}
                      </div>
                    </div>

                    {/* Weight */}
                    <div className="p-4 rounded-lg bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-400/30">
                      <div className="flex items-center gap-2 mb-2">
                        <Scale className="text-purple-400" size={18} />
                        <span className="text-sm text-gray-400">Weight</span>
                      </div>
                      <div className="text-2xl font-bold text-white">
                        {unitConversions.formatWeight(profile.weight, profile.weightUnit)}
                      </div>
                    </div>
                  </div>

                  {/* BMI Card */}
                  {bmi && bmiInfo && (
                    <div className="p-4 rounded-lg bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-400/30">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm text-gray-400 mb-1">Body Mass Index</div>
                          <div className="text-3xl font-bold text-white">{bmi.toFixed(1)}</div>
                        </div>
                        <div className={`text-xl font-semibold ${bmiInfo.color}`}>
                          {bmiInfo.category}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Experience Level */}
                  {profile.experienceLevel && (
                    <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                      <div className="text-sm text-gray-400 mb-1">Experience Level</div>
                      <div className="text-lg font-semibold text-white capitalize">
                        {profile.experienceLevel}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Avatar Selector Modal */}
              {showAvatarSelector && (
                <div className="border border-white/20 rounded-xl p-6 bg-slate-800/50 space-y-4">
                  <h3 className="text-xl font-bold text-white mb-4">Choose Your Avatar</h3>
                  
                  {/* Style Selector */}
                  <div>
                    <p className="text-sm text-gray-400 mb-3">Select Style:</p>
                    <div className="grid grid-cols-4 gap-2">
                      {avatarStyles.map((style) => (
                        <button
                          key={style.id}
                          onClick={() => {
                            setSelectedStyle(style.id);
                            setPreviewSeeds(getRandomSeeds());
                          }}
                          className={`p-3 rounded-lg border-2 transition-all ${
                            selectedStyle === style.id
                              ? 'border-blue-500 bg-blue-500/20'
                              : 'border-white/10 bg-white/5 hover:border-white/30'
                          }`}
                        >
                          <div className="text-2xl mb-1">{style.emoji}</div>
                          <div className="text-xs text-white">{style.name}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Avatar Preview Grid */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm text-gray-400">Pick an avatar:</p>
                      <button
                        onClick={() => setPreviewSeeds(getRandomSeeds())}
                        className="text-xs px-3 py-1 bg-white/10 rounded-lg hover:bg-white/20 text-white transition-all"
                      >
                        🔄 More Options
                      </button>
                    </div>
                    <div className="grid grid-cols-4 gap-3">
                      {previewSeeds.map((seed) => (
                        <button
                          key={seed}
                          onClick={() => setSelectedSeed(seed)}
                          className={`relative aspect-square rounded-lg border-2 overflow-hidden transition-all hover:scale-105 ${
                            selectedSeed === seed
                              ? 'border-blue-500 ring-2 ring-blue-500/50'
                              : 'border-white/20 hover:border-white/40'
                          }`}
                        >
                          <img
                            src={getAvatarUrl(selectedStyle, seed)}
                            alt="Avatar option"
                            className="w-full h-full bg-white"
                          />
                          {selectedSeed === seed && (
                            <div className="absolute inset-0 bg-blue-500/20 flex items-center justify-center">
                              <Check className="text-white" size={24} />
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-4">
                    <button
                      onClick={() => setShowAvatarSelector(false)}
                      className="flex-1 px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10 transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSaveAvatar}
                      className="flex-1 px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-semibold transition-all"
                    >
                      Save Avatar
                    </button>
                  </div>
                </div>
              )}

              {/* Achievements Section */}
              <div className="space-y-3">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Award className="text-yellow-400" size={20} />
                  Recent Achievements
                </h3>
                
                <div className="space-y-2">
                  {userStats.workoutsCompleted >= 1 && (
                    <div className="flex items-center gap-3 p-3 bg-white/5 border border-white/10 rounded-lg">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center text-2xl">
                        🎯
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-white">First Workout</h4>
                        <p className="text-sm text-gray-400">Completed your first workout</p>
                      </div>
                    </div>
                  )}

                  {userStats.workoutsCompleted >= 10 && (
                    <div className="flex items-center gap-3 p-3 bg-white/5 border border-white/10 rounded-lg">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-2xl">
                        💪
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-white">Dedicated</h4>
                        <p className="text-sm text-gray-400">Completed 10 workouts</p>
                      </div>
                    </div>
                  )}

                  {userStats.streak >= 7 && (
                    <div className="flex items-center gap-3 p-3 bg-white/5 border border-white/10 rounded-lg">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center text-2xl">
                        🔥
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-white">Week Warrior</h4>
                        <p className="text-sm text-gray-400">7 day workout streak</p>
                      </div>
                    </div>
                  )}

                  {userStats.workoutsCompleted < 1 && (
                    <div className="text-center py-6 text-gray-400">
                      <Award size={48} className="mx-auto mb-2 opacity-30" />
                      <p>Complete workouts to unlock achievements!</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Activity Summary */}
              <div className="space-y-3">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <TrendingUp className="text-green-400" size={20} />
                  Activity Summary
                </h3>
                
                <div className="bg-white/5 border border-white/10 rounded-lg p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Average Workout Duration</span>
                    <span className="text-white font-semibold">
                      {userStats.workoutsCompleted > 0 ? '58 min' : 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Most Active Day</span>
                    <span className="text-white font-semibold">Monday</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Favorite Exercise</span>
                    <span className="text-white font-semibold">
                      {userStats.workoutsCompleted > 0 ? 'Bench Press' : 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Total Training Time</span>
                    <span className="text-white font-semibold">
                      {userStats.workoutsCompleted > 0 
                        ? `${(userStats.workoutsCompleted * 58 / 60).toFixed(0)} hrs` 
                        : 'N/A'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Close Button */}
              <div className="flex justify-center pt-4 border-t border-white/10">
                <button
                  onClick={onClose}
                  className="px-8 py-3 rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-semibold transition-all"
                >
                  Close Profile
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}