import { useState, useEffect } from 'react';
import { fetchPresetPlans, switchToPresetPlan } from '../firebase/WorkoutService';
import { getUserProfile } from '../firebase/UserService';
import { useAuth } from '../context/AuthContext';
import type { WorkoutPlan } from '../types/Types';

interface PlanSelectorModalProps {
  show: boolean;
  onClose: () => void;
  onPlanSelected: () => void;
}

export default function PlanSelectorModal({
  show,
  onClose,
  onPlanSelected,
}: PlanSelectorModalProps) {
  const { currentUser } = useAuth();
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [switching, setSwitching] = useState(false);

  useEffect(() => {
    const loadPlans = async () => {
      if (!currentUser || !show) return;

      setLoading(true);
      const profile = await getUserProfile(currentUser.uid);

      if (profile) {
        // Fetch plans matching user's goal and experience level
        const presetPlans = await fetchPresetPlans(profile.goal, profile.experienceLevel);
        setPlans(presetPlans);
      }

      setLoading(false);
    };

    loadPlans();
  }, [currentUser, show]);

  const handleSelectPlan = async (planId: string) => {
    if (!currentUser) return;

    setSwitching(true);
    try {
      await switchToPresetPlan(currentUser.uid, planId);
      onPlanSelected();
      onClose();
    } catch (error) {
      console.error('Error switching plan:', error);
      alert('Failed to switch plan');
    } finally {
      setSwitching(false);
    }
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-slate-800 rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Choose a Workout Plan</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            ✕
          </button>
        </div>

        {loading ? (
          <div className="text-center py-8 text-gray-400">Loading plans...</div>
        ) : plans.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            No preset plans available for your goal and experience level.
          </div>
        ) : (
          <div className="space-y-4">
            {plans.map((plan) => (
              <button
                key={plan.id}
                onClick={() => handleSelectPlan(plan.id!)}
                disabled={switching}
                className="w-full p-6 rounded-xl bg-slate-700/50 border border-slate-600 hover:border-purple-500 transition-all text-left group disabled:opacity-50"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-purple-400 transition-colors">
                      {plan.name}
                    </h3>
                    {plan.description && (
                      <p className="text-gray-400 mb-3">{plan.description}</p>
                    )}
                    <div className="flex gap-2">
                      <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-sm">
                        {plan.experienceLevel}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-sm">
                        {plan.weeks.length} weeks
                      </span>
                    </div>
                  </div>
                  <div className="text-2xl opacity-0 group-hover:opacity-100 transition-opacity">
                    →
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}

        <div className="mt-6 pt-6 border-t border-slate-700">
          <button
            onClick={onClose}
            className="w-full py-3 rounded-lg border border-slate-600 text-white hover:bg-slate-700 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}