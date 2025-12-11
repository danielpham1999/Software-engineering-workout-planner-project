import React, { useState } from 'react';
import { Zap, Calendar, LogOut, User, Settings, Bell, Dumbbell } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { useFetcher, useNavigate } from 'react-router-dom';
import { auth } from '../firebase';
import { useAuth } from '../context/AuthContext';
import TitlePromptModal from '../components/TitlePromptModal';
import { useEffect } from 'react';
import { goalConfigs } from '../config/goalConfigs';
import ProfileModal from '../components/ProfileModal';
import SettingsModal from '../components/SettingsModal';
import WorkoutsTabContent from '../components/WorkoutsTabContent';
import { getUserProfile } from '../firebase/UserService';
import type { UserProfile, WorkoutData, WorkoutPlan, WorkoutDay } from '../types/Types';
import PlanSelectorModal from '../components/PlanSelectorModal';
import { fetchUserPlan } from '../firebase/WorkoutService';
import CalendarTab from '../components/CalendarTab';
import UserSchedule from '../components/UserSchedule';
import WorkoutDayCard from '../components/WorkoutDayCard';
import dayjs from "dayjs"
import { getDashboardMetrics, type DashboardMetrics } from '../firebase/AnalyticsService';
import { usePlan } from '../context/PlanContext';

export default function Dashboard() {
  const { currentUser, goal}= useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [showTitleModal, setShowTitleModal] = useState(false);
  const navigate = useNavigate();
  const config = goalConfigs[goal || 'general_fitness'] || goalConfigs.general_fitness;
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showPlanSelector, setShowPlanSelector] = useState(false);
  const [hasActivePlan, setHasActivePlan] = useState<boolean | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [todayWorkouts, setTodayWorkouts] = useState<WorkoutDay[]>([]);
  const [upcomingWorkouts, setUpcomingWorkouts] = useState<WorkoutDay[]>([]);
  
  const { plan, setPlan } = usePlan(); 
  const todayKey = dayjs().format("YYYY-MM-DD");  
  const allDays: WorkoutDay[] = plan?.weeks.flatMap((w) => w.days) || [];
  const todayPlanDay = allDays.find((d) => d.date === todayKey) || null;
  const [metrics, setMetrics] = useState<DashboardMetrics>({
  totalVolume: 0,
  personalRecords: 0,
  workoutsThisWeek: 0,
  currentStreak: 0,
  caloriesBurned: 0,
  activeMinutes: 0,
  averageHeartRate: 0,
  powerOutput: 0,
  recoveryScore: 0,
  });

  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!currentUser) return;
      try {
        const profile = await getUserProfile(currentUser.uid);
        setUserProfile(profile);
      } catch (error) {
        console.error('Failed to fetch user profile:', error);
      }
    };
    fetchUserProfile();
  }, [currentUser]);

  useEffect(() => {
    const checkPlan = async () => {
      if (!currentUser) return;
      try {
        const plan = await fetchUserPlan(currentUser.uid);
        setHasActivePlan(plan !== null);
      } catch (error) {
        console.error('Failed to check plan:', error);
        setHasActivePlan(false);
      }
    };
    checkPlan();
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) return;
    (async () => {
      const plan = await fetchUserPlan(currentUser.uid);
      if (!plan) {
        setTodayWorkouts([]);
        setUpcomingWorkouts([]);
        return;
      }

      const todayKey = dayjs().format("YYYY-MM-DD");
      const allDays: WorkoutDay[] = plan?.weeks.flatMap((w) => w.days) || [];

     // Filter: only days with a valid date and exercises
      const activeDays = allDays.filter((d) => d.date && d.exercises && d.exercises.length > 0);

      const today = activeDays.filter((d) => d.date === todayKey);

      const upcoming = activeDays
        .filter((d) => d.date! > todayKey)
        .sort((a, b) => a.date!.localeCompare(b.date!))
        .slice(0, 3);

      setTodayWorkouts(today);
      setUpcomingWorkouts(upcoming);
    })();
  }, [currentUser, plan]);

  useEffect(() => {
  const fetchMetrics = async () => {
    if (!currentUser) return;
    try {
      const dashboardMetrics = await getDashboardMetrics(currentUser.uid);
      setMetrics(dashboardMetrics);
    } catch (error) {
      console.error('Failed to fetch dashboard metrics:', error);
    }
  };
  
  fetchMetrics();
}, [currentUser]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

const handleNewWorkout = () => {
    setShowTitleModal(true);
  };

  const handleConfirmTitle = (title: string) => {
    setShowTitleModal(false);
    if (title) {
      navigate('/workout', { state: { workoutName: title } });
    }
  };

  const getGoalName = (goalId: string | null) => {
  const names: Record<string, string> = {
    'weight_loss': 'Weight Loss',
    'muscle_gain': 'Muscle Gain',
    'endurance': 'Endurance',
    'general_fitness': 'General Fitness',
    'athletic_performance': 'Athletic Performance'
  };
  return names[goalId || 'general_fitness'] || 'Your Goal';
};

const getMetricIcon = (metric: string) => {
  const icons: Record<string, string> = {
    'Calories Burned': '⚡',
    'Workouts This Week': '🔥',
    'Streak': '🔥',
    'Total Volume': '💪',
    'Personal Records': '🏆',
    'Active Minutes': '⏱️',
    'Average Heart Rate': '❤️',
    'Power Output': '⚡',
    'Recovery Score': '🌟'
  };
  return icons[metric] || '📊';
};

const getMetricValue = (metric: string) => {
  switch (metric) {
    case 'Total Volume':
      return metrics.totalVolume.toLocaleString() + ' lbs';
    case 'Personal Records':
      return metrics.personalRecords.toString();
    case 'Workouts This Week':
      return metrics.workoutsThisWeek.toString();
    case 'Streak':
      return metrics.currentStreak.toString() + ' days';
    case 'Calories Burned':
      return metrics.caloriesBurned.toLocaleString() + ' cal';
    case 'Active Minutes':
      return metrics.activeMinutes.toLocaleString() + ' min';
    case 'Average Heart Rate':
      return metrics.averageHeartRate > 0 ? metrics.averageHeartRate + ' bpm' : 'N/A';
    case 'Power Output':
      return metrics.powerOutput.toLocaleString() + ' W';
    case 'Recovery Score':
      return metrics.recoveryScore + '/100';
    default:
      return '0';
  }
};

const capitalizeFirstLetter = (name: string) => {
    if (!name) return '';
    return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
  };

  // Get display name
  const getDisplayName = () => {
    if (userProfile?.name) {
      return capitalizeFirstLetter(userProfile.name);
    }
    return currentUser?.email?.split('@')[0] || 'User';
  };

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
            <button 
              onClick={() => setShowSettingsModal(true)}
              className="p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all"
              title="Settings"
            >
              <Settings size={20} />
            </button>
            <button 
              onClick={() => setShowProfileModal(true)}
              className="p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all"
              title="Profile"
            >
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
          <h2 className="text-4xl font-bold mb-2">Welcome, {getDisplayName()}! </h2>
          <p className="text-gray-400">{config.motivationalMessage}</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {config.primaryMetrics.map((metric) => (
            <div
              key={metric}
              className="rounded-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 p-6 backdrop-blur-sm hover:from-white/15 hover:to-white/10 transition-all"
            >
              <div className="text-4xl mb-2">
                {getMetricIcon(metric)}
              </div>
              <h3 className="text-sm font-medium text-gray-300 mb-1">{metric}</h3>
              <p className="text-3xl font-bold">{getMetricValue(metric)}</p>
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

        {/* ADDED: Tab Content - Overview Tab */}
        {activeTab === 'overview' && (
          <>
            {/* Row 1: Today Workout | Today Meal */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Today’s Workout Section */}
              <div className="p-6 rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-400/30 backdrop-blur-sm">
                <h3 className="flex items-center gap-2 text-2xl font-bold mb-4">
                  <span className="text-2xl">🌞</span>
                  <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                    Today's Workout
                  </span>
                </h3>

                {todayWorkouts.length > 0 ? (
                  todayWorkouts[0].completed ? (
                    // case 1 finished
                    <p className="text-green-400 font-semibold text-lg">
                      🎉 You finished today’s workout!
                    </p>
                  ) : (
                    // Case 2: Exists but not finished
                    <WorkoutDayCard
                      key={todayWorkouts[0].id}
                      day={todayWorkouts[0]}
                      weekIndex={0}  
                      dayIndex={0}
                      mode="active"
                    /> 
                  )
                ) : (
                    // case 3: no plan workout today
                  <div className="flex flex-col space-y-4">
                    <p className="text-gray-400">No workout scheduled today</p>
                    <div className="flex justify-center">
                      <button
                        onClick={handleNewWorkout}
                        className="px-3 py-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all font-semibold"
                      >
                        ➕ Create New Workout
                      </button>
                    </div>
                  </div>
                )}
              </div>
              {/** Today Meal */}
              <div className="p-6 rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-400/30 backdrop-blur-sm">
                <h3 className="flex items-center gap-2 text-2xl font-bold mb-4">
                  <span className="text-2xl">🍽️</span>
                  <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                    Today's Meal
                  </span>
                </h3>
                  <p className="text-gray-400">No meal for today yet</p>
              </div>
            </div>

            {/* Row 2: Coming up | Quick action */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Coming Up */}
              <div className="p-6 rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-400/30 backdrop-blur-sm">
                <h3 className="flex items-center gap-2 text-2xl font-bold mb-4">
                  <span className="text-2xl">📆</span>
                  <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                    Upcoming Workouts
                  </span>
                </h3>
                {upcomingWorkouts.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                    {upcomingWorkouts.map((day, idx) => (
                      <WorkoutDayCard
                        key={day.id}
                        day={day}
                        weekIndex={0}
                        dayIndex={idx}
                        mode="plan"
                      />
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400">No upcoming workouts scheduled</p>
                )}
              </div>

               {/* Workout Focus */}
              <div className="p-6 rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-400/30 backdrop-blur-sm">
                <h3 className="flex items-center gap-2 text-2xl font-bold mb-4">
                  <span className="text-2xl">◎</span>
                  <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                    Workout Focus
                  </span>
                </h3>     
                <p className="text-gray-300 mb-4 text-lg">{config.workoutFocus}</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white/5 rounded-lg p-3 border border-white/10">
                    <span className="text-gray-400 text-sm">Recommended Sets</span>
                    <p className="text-2xl font-bold text-blue-400">
                      {config.setsRangeRecommendation.min}-{config.setsRangeRecommendation.max}
                    </p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-3 border border-white/10">
                    <span className="text-gray-400 text-sm">Recommended Reps</span>
                    <p className="text-2xl font-bold text-purple-400">
                      {config.repsRangeRecommendation.min}-{config.repsRangeRecommendation.max}
                    </p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-3 border border-white/10">
                    <span className="text-gray-400 text-sm">Rest Days/Week</span>
                    <p className="text-2xl font-bold text-pink-400">
                      {config.restDayRecommendation}
                    </p>
                  </div>
                </div>
              </div>

            </div>

            {/* Row 3: Workout Focus | Tips */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

{/* Quick Actions */}
              <div className="p-6 rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-400/30 backdrop-blur-sm">
                <h3 className="flex items-center gap-2 text-2xl font-bold mb-4">
                  <span className="text-2xl">🚀</span>
                  <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                    Quick Actions
                  </span>
                </h3>     
                <div className="space-y-2">
                  <button
                    onClick={() => navigate('/analytics')}
                    className="w-full px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 rounded-lg transition-all text-sm font-medium border border-blue-500/30"
                  >
                    📊 View Analytics
                  </button>
                  <button
                    onClick={() => navigate('/plan')}
                    className="w-full px-4 py-2 bg-purple-500/20 hover:bg-purple-500/30 rounded-lg transition-all text-sm font-medium border border-purple-500/30"
                  >
                    {hasActivePlan ? '🎯 Manage Plan' : '🎯 Create Plan'}
                  </button>
                  <button
                    onClick={() => navigate('/meals')}
                    className="w-full px-4 py-2 bg-green-500/20 hover:bg-green-500/30 rounded-lg transition-all text-sm font-medium border border-green-500/30"
                  >
                    📋 Meal Tracker
                  </button>
                  {hasActivePlan ? (
                    <button
                      onClick={() => setShowPlanSelector(true)}
                      className="w-full px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 rounded-lg transition-all text-sm font-medium border border-blue-500/30"
                    >
                      🔄 Switch Plan
                    </button>
                  ) : (
                    <button
                      onClick={() => setShowPlanSelector(true)}
                      className="w-full px-4 py-2 bg-purple-500/20 hover:bg-purple-500/30 rounded-lg transition-all text-sm font-medium border border-purple-500/30"
                    >
                      📋 Choose Workout Plan
                    </button>
                  )}
                </div>
              </div>  

             

              {/* Tips */}
              <div className="p-6 rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-400/30 backdrop-blur-sm">
                <h3 className="flex items-center gap-2 text-2xl font-bold mb-4">
                  <span className="text-2xl">💡</span>
                  <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                    Tips for {getGoalName(goal)}
                  </span>
                </h3>

                <ul className="space-y-3">
                  {config.tips.map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="text-blue-400 text-xl mt-0.5">•</span>
                      <span className="text-gray-300 text-lg">{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </>
        )}


        {/* ADDED: Workouts Tab */}
        {activeTab === 'workouts' && (
          <WorkoutsTabContent />
        )}

        {/* ADDED: Schedule Tab */}
        {activeTab === 'schedule' && (
          <UserSchedule>
            {({ workoutsByDate}) => (
              <CalendarTab workoutsByDate={workoutsByDate}/>
            )}
           </UserSchedule>
        )}
      </main>

      {/* MOVED: Modals outside tab content */}
      <ProfileModal
        show={showProfileModal}
        onClose={() => setShowProfileModal(false)}
      />

      <SettingsModal
        show={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
      />

      {/* UPDATED: Use handleConfirmTitle for consistency */}
      <TitlePromptModal
        show={showTitleModal}
        onClose={() => setShowTitleModal(false)}
        onConfirm={handleConfirmTitle}
      />
      <PlanSelectorModal
        show={showPlanSelector}
        onClose={() => setShowPlanSelector(false)}
        onPlanSelected={async() => {
          setShowPlanSelector(false);
          setHasActivePlan(true);

          if (currentUser?.uid) {
            // Fetch the plan just saved
            const userPlan = await fetchUserPlan(currentUser.uid);
            // Update PlanContext immediately
            setPlan(userPlan);
            console.log("✅ Plan context updated after choosing plan");
          }

          // Optionally refresh the page or show a success message
          alert('Workout plan assigned successfully!');
        }}
      />
    </div>
  );
}
