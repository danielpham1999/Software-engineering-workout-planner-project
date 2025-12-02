import React, { useState } from 'react';
import { X, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { doc, updateDoc, getDoc, setDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { updatePassword, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth';
import { clearAllWorkouts } from '../firebase/WorkoutService';
import { Trash2 } from 'lucide-react';

interface SettingsModalProps {
  show: boolean;
  onClose: () => void;
}

const goals = [
  {
    id: 'weight_loss',
    title: 'Weight Loss',
    description: 'Burn fat and get lean',
    emoji: '🔥',
  },
  {
    id: 'muscle_gain',
    title: 'Muscle Gain',
    description: 'Build strength and size',
    emoji: '💪',
  },
  {
    id: 'endurance',
    title: 'Endurance',
    description: 'Boost stamina and cardio',
    emoji: '❤️',
  },
  {
    id: 'general_fitness',
    title: 'General Fitness',
    description: 'Stay active and healthy',
    emoji: '🎯',
  },
];

const experienceLevels = [
  {
    id: 'beginner',
    title: 'Beginner',
    description: 'New to fitness training',
    emoji: '🌱',
  },
  {
    id: 'intermediate',
    title: 'Intermediate',
    description: '6+ months of training',
    emoji: '💪',
  },
  {
    id: 'advanced',
    title: 'Advanced',
    description: '2+ years of training',
    emoji: '🔥',
  },
];

export default function SettingsModal({ show, onClose }: SettingsModalProps) {
  const { currentUser, goal, setGoal } = useAuth();
  const [selectedGoal, setSelectedGoal] = useState<string>(goal || 'general_fitness');
  const [selectedExperience, setSelectedExperience] = useState<string>('beginner');
  const [initialExperience, setInitialExperience] = useState<string>('beginner');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showConfirmClear, setShowConfirmClear] = useState(false);
   const [clearingWorkouts, setClearingWorkouts] = useState(false);

  // Password change states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

   React.useEffect(() => {
    const loadUserData = async () => {
      if (!currentUser) return;
      
      try {
        const userRef = doc(db, 'users', currentUser.uid);
        const userDoc = await getDoc(userRef);
        
        if (userDoc.exists()) {
          const userData = userDoc.data();
          if (userData.experienceLevel) {
            setSelectedExperience(userData.experienceLevel);
            setInitialExperience(userData.experienceLevel);
          }
        }
      } catch (error) {
        console.error('Error loading user data:', error);
      }
    };

    if (show) {
      loadUserData();
    }
  }, [currentUser, show]);

  if (!show) return null;

 const handleSaveGoal = async () => {
  if (!currentUser) {
    setMessage({ type: 'error', text: 'No user logged in.' });
    return;
  }

  setSaving(true);
  setMessage(null);

  try {
    const userRef = doc(db, 'users', currentUser.uid);
    
    // Check if document exists first
    const userDoc = await getDoc(userRef);
    
    if (userDoc.exists()) {
      // Update existing document
      await updateDoc(userRef, {
        goal: selectedGoal,
        experienceLevel: selectedExperience,
        goalUpdatedAt: new Date().toISOString(),
      });
    } else {
      // Create document if it doesn't exist
      await setDoc(userRef, {
        email: currentUser.email,
        goal: selectedGoal,
        experienceLevel: selectedExperience, 
        goalUpdatedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        workoutsCompleted: 0,
        totalVolume: 0,
        caloriesBurned: 0,
        streak: 0,
      });
    }

    // Update goal in context
    setGoal(selectedGoal);

    // Update initial experience to new value
    setInitialExperience(selectedExperience);

    setMessage({ type: 'success', text: 'Settings updated successfully!' });
    
    // Close modal after 1.5 seconds
    setTimeout(() => {
      onClose();
      setMessage(null);
    }, 1500);
  } catch (error: any) {
    console.error('Error updating goal:', error);
    console.error('Error details:', error.code, error.message);
    
    // Show more specific error
    if (error.code === 'permission-denied') {
      setMessage({ type: 'error', text: 'Permission denied. Check Firestore rules.' });
    } else if (error.code === 'not-found') {
      setMessage({ type: 'error', text: 'User document not found.' });
    } else {
      setMessage({ type: 'error', text: `Failed to update goal: ${error.message}` });
    }
  } finally {
    setSaving(false);
  }
}

  const handleChangePassword = async () => {
    if (!currentUser || !currentUser.email) return;

    // Validation
    if (!currentPassword || !newPassword || !confirmPassword) {
      setMessage({ type: 'error', text: 'Please fill in all password fields.' });
      return;
    }

    if (newPassword.length < 6) {
      setMessage({ type: 'error', text: 'New password must be at least 6 characters.' });
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    setChangingPassword(true);
    setMessage(null);

    try {
      // Re-authenticate user before changing password (Firebase security requirement)
      const credential = EmailAuthProvider.credential(
        currentUser.email,
        currentPassword
      );
      await reauthenticateWithCredential(currentUser, credential);

      // Update password
      await updatePassword(currentUser, newPassword);

      setMessage({ type: 'success', text: 'Password changed successfully!' });
      
      // Clear password fields
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');

      // Close modal after 2 seconds
      setTimeout(() => {
        onClose();
        setMessage(null);
      }, 2000);
    } catch (error: any) {
      console.error('Error changing password:', error);
      
      // Handle specific Firebase errors
      if (error.code === 'auth/wrong-password') {
        setMessage({ type: 'error', text: 'Current password is incorrect.' });
      } else if (error.code === 'auth/weak-password') {
        setMessage({ type: 'error', text: 'New password is too weak.' });
      } else if (error.code === 'auth/requires-recent-login') {
        setMessage({ type: 'error', text: 'Please log out and log back in to change your password.' });
      } else {
        setMessage({ type: 'error', text: 'Failed to change password. Please try again.' });
      }
    } finally {
      setChangingPassword(false);
    }
  };

  const handleClearAllWorkouts = async () => {
  if (!currentUser) return;
  
  try {
    await clearAllWorkouts(currentUser.uid);
    setShowConfirmClear(false);
    // Optionally reload the page or update state
    window.location.reload(); // or use a callback to refresh data
  } catch (error) {
    console.error('Failed to clear workouts:', error);
    alert('Failed to clear workout history');
  }
};

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-black border border-white/20 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-br from-slate-900 via-slate-800 to-black border-b border-white/10 p-6 flex items-center justify-between z-10">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Settings
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all text-gray-300"
            aria-label="Close settings"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Account Info Section */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-white">Account Information</h3>
            <div className="bg-white/5 rounded-lg p-4 border border-white/10">
              <p className="text-sm text-gray-400">Email</p>
              <p className="text-white font-medium">{currentUser?.email}</p>
            </div>
          </div>

          {/* Password Change Section */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-white">Change Password</h3>
            <p className="text-sm text-gray-400">
              Update your password to keep your account secure
            </p>

            <div className="space-y-3">
              {/* Current Password */}
              <div>
                <label className="block text-sm text-gray-300 mb-1">Current Password</label>
                <div className="relative">
                  <input
                    type={showCurrentPassword ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full px-4 py-2 pr-10 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300"
                  >
                    {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div>
                <label className="block text-sm text-gray-300 mb-1">New Password</label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password (min 6 characters)"
                    className="w-full px-4 py-2 pr-10 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300"
                  >
                    {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Confirm New Password */}
              <div>
                <label className="block text-sm text-gray-300 mb-1">Confirm New Password</label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    className="w-full px-4 py-2 pr-10 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300"
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Change Password Button */}
              <button
                onClick={handleChangePassword}
                disabled={changingPassword || !currentPassword || !newPassword || !confirmPassword}
                className={`w-full px-4 py-2 rounded-lg font-semibold transition-all ${
                  changingPassword || !currentPassword || !newPassword || !confirmPassword
                    ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white'
                }`}
              >
                {changingPassword ? 'Changing Password...' : 'Change Password'}
              </button>
            </div>
          </div>

          {/* Goal Selection Section */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-white">Your Fitness Goal</h3>
            <p className="text-sm text-gray-400">
              Change your goal to get personalized workout recommendations
            </p>
            
            {/* Goal Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {goals.map((goalOption) => (
                <button
                  key={goalOption.id}
                  onClick={() => setSelectedGoal(goalOption.id)}
                  className={`text-left p-4 rounded-xl border-2 transition-all ${
                    selectedGoal === goalOption.id
                      ? 'bg-blue-500/20 border-blue-400/50 scale-[1.02]'
                      : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="text-3xl">{goalOption.emoji}</div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-white mb-1">{goalOption.title}</h4>
                      <p className="text-sm text-gray-400">{goalOption.description}</p>
                    </div>
                    {selectedGoal === goalOption.id && (
                      <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center">
                        <span className="text-white text-xs">✓</span>
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-white">Experience Level</h3>
            <p className="text-sm text-gray-400">
              Select your current fitness experience to get appropriate workout intensity
            </p>
            
            {/* Experience Level Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {experienceLevels.map((level) => (
                <button
                  key={level.id}
                  onClick={() => setSelectedExperience(level.id)}
                  className={`text-left p-4 rounded-xl border-2 transition-all ${
                    selectedExperience === level.id
                      ? 'bg-purple-500/20 border-purple-400/50 scale-[1.02]'
                      : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex flex-col items-center text-center gap-2">
                    <div className="text-3xl">{level.emoji}</div>
                    <div>
                      <h4 className="font-semibold text-white mb-1">{level.title}</h4>
                      <p className="text-xs text-gray-400">{level.description}</p>
                    </div>
                    {selectedExperience === level.id && (
                      <div className="w-5 h-5 rounded-full bg-purple-500 flex items-center justify-center">
                        <span className="text-white text-xs">✓</span>
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
              <h3 className="text-lg font-semibold text-red-400">⚠️ Danger Zone</h3>
              <div className="bg-red-500/5 rounded-lg p-4 border-2 border-red-500/30">
                <div className="flex items-start gap-3 mb-3">
                  <Trash2 size={20} className="text-red-400 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-semibold text-red-300 mb-1">Clear All Workout History</h4>
                    <p className="text-sm text-gray-400">
                      This will permanently delete all your workouts and exercises. This action cannot be undone.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowConfirmClear(true)}
                  className="w-full px-4 py-2 bg-red-500/20 hover:bg-red-500/30 rounded-lg transition-all text-sm font-semibold border border-red-500/40 text-red-300 hover:text-red-200"
                >
                  Clear All Workout History
                </button>
              </div>
            </div>

          {/* Message Display */}
          {message && (
            <div
              className={`p-4 rounded-lg border ${
                message.type === 'success'
                  ? 'bg-green-500/20 border-green-400/50 text-green-300'
                  : 'bg-red-500/20 border-red-400/50 text-red-300'
              }`}
            >
              {message.text}
            </div>
          )}

          {/* Save Goal Button */}
          <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
            <button
              onClick={onClose}
              className="px-6 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10 hover:border-white/20 transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveGoal}
              disabled={saving || (selectedGoal === goal && selectedExperience === initialExperience)}
              className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                saving || (selectedGoal === goal && selectedExperience === initialExperience)
                  ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white'
              }`}
            >
              {saving ? 'Saving Changes...' : 'Save Changes'}
            </button>
          </div>
        </div>

        {/* Clear Workouts Confirmation Modal */}
        {showConfirmClear && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
            <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-black border-2 border-red-500/50 rounded-xl shadow-2xl max-w-md w-full p-6">
              <div className="text-center mb-4">
                <div className="text-6xl mb-3">⚠️</div>
                <h3 className="text-2xl font-bold text-red-400 mb-2">Clear All Workouts?</h3>
                <p className="text-gray-300">
                  This will permanently delete <strong>all your workout history</strong>, including all exercises and progress data.
                </p>
                <p className="text-red-400 font-semibold mt-2">
                  This action cannot be undone!
                </p>
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={() => setShowConfirmClear(false)}
                  disabled={clearingWorkouts}
                  className="flex-1 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg font-semibold transition-all border border-white/20 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                <button
                  onClick={handleClearAllWorkouts}
                  disabled={clearingWorkouts}
                  className="flex-1 px-4 py-2 bg-red-500 hover:bg-red-600 rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {clearingWorkouts ? 'Clearing...' : 'Yes, Delete All'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}