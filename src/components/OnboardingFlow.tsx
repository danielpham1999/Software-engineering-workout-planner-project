import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import type { ExperienceLevel, HeightUnit, WeightUnit } from '../types/Types';

export default function OnboardingFlow() {
  const navigate = useNavigate();
  const location = useLocation();

  const preSelectedGoal = location.state?.selectedGoal || '';

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    height: '',
    heightUnit: 'cm' as HeightUnit,
    weight: '',
    weightUnit: 'kg' as WeightUnit,
    goal: preSelectedGoal,
    experienceLevel: '' as ExperienceLevel | '',
  });
  const [error, setError] = useState('');

  const experienceLevels = [
    {
      id: 'beginner',
      label: 'Beginner',
      description: 'New to working out or returning after a long break',
    },
    {
      id: 'intermediate',
      label: 'Intermediate',
      description: '6+ months of consistent training experience',
    },
    {
      id: 'advanced',
      label: 'Advanced',
      description: '2+ years of consistent training experience',
    },
  ];

  const handleNext = () => {
    if (step === 1 && !formData.experienceLevel) {
      setError('Please select your experience level');
      return;
    }
    if (step === 2 && (!formData.name || !formData.height || !formData.weight)) {
      setError('Please fill in all fields');
      return;
    }
    setError('');
    setStep(step + 1);
  };

  const handleCompleteSetup = () => {
    // Validate all data
    if (!formData.name || !formData.height || !formData.weight) {
      setError('Please fill in all fields');
      return;
    }
    
    if (!formData.goal) {
      setError('Goal is missing. Please start from goal selection.');
      return;
    }

    // Navigate to signup with all the collected data
    navigate('/signup', {
      state: {
        onboardingData: formData
      }
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-slate-800/50 backdrop-blur-lg rounded-2xl shadow-2xl p-8">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Step {step} of 2</span>
            <span className="text-sm text-gray-400">{Math.round((step / 2) * 100)}%</span>
          </div>
          <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-300"
              style={{ width: `${(step / 2) * 100}%` }}
            />
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200">
            {error}
          </div>
        )}

        {/* Step 1: Experience Level */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">Experience Level 💪</h2>
              <p className="text-gray-400">Help us match you with the right plan</p>
            </div>

            <div className="space-y-4">
              {experienceLevels.map((level) => (
                <button
                  key={level.id}
                  onClick={() =>
                    setFormData({ ...formData, experienceLevel: level.id as ExperienceLevel })
                  }
                  className={`w-full p-6 rounded-xl border-2 transition-all text-left ${
                    formData.experienceLevel === level.id
                      ? 'border-purple-500 bg-purple-500/20'
                      : 'border-slate-600 bg-slate-700/30 hover:border-slate-500'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="text-4xl">{level.icon}</div>
                    <div className="flex-1">
                      <div className="text-xl font-semibold text-white mb-1">{level.label}</div>
                      <div className="text-gray-400 text-sm">{level.description}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Personal Info */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">Let's get to know you! 👋</h2>
              <p className="text-gray-400">Tell us a bit about yourself</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                What's your name?
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Enter your name"
              />
            </div>

            {/* Height with unit selector */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Height</label>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  value={formData.height}
                  onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                  className="col-span-2 px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder={formData.heightUnit === 'cm' ? '170' : '5.7'}
                  step={formData.heightUnit === 'cm' ? '1' : '0.1'}
                />
                <select
                  value={formData.heightUnit}
                  onChange={(e) =>
                    setFormData({ ...formData, heightUnit: e.target.value as HeightUnit, height: '' })
                  }
                  className="px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="cm">cm</option>
                  <option value="ft">ft</option>
                </select>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {formData.heightUnit === 'cm' ? 'Example: 170 cm' : 'Example: 5.7 ft'}
              </p>
            </div>

            {/* Weight with unit selector */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Weight</label>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  value={formData.weight}
                  onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                  className="col-span-2 px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder={formData.weightUnit === 'kg' ? '70' : '154'}
                  step="0.1"
                />
                <select
                  value={formData.weightUnit}
                  onChange={(e) =>
                    setFormData({ ...formData, weightUnit: e.target.value as WeightUnit, weight: '' })
                  }
                  className="px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="kg">kg</option>
                  <option value="lbs">lbs</option>
                </select>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {formData.weightUnit === 'kg' ? 'Example: 70 kg' : 'Example: 154 lbs'}
              </p>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="mt-8 flex gap-4">
          {step > 1 && (
            <button
              onClick={() => setStep(step - 1)}
              className="px-6 py-3 rounded-lg border border-slate-600 text-white hover:bg-slate-700 transition-colors"
            >
              Back
            </button>
          )}

          {step < 2 ? (
            <button
              onClick={handleNext}
              className="flex-1 px-6 py-3 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold hover:opacity-90 transition-opacity"
            >
              Continue
            </button>
          ) : (
            <button
              onClick={handleCompleteSetup}
              className="flex-1 px-6 py-3 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold hover:opacity-90 transition-opacity"
            >
              Complete Setup 🚀
            </button>
          )}
        </div>
      </div>
    </div>
  );
}