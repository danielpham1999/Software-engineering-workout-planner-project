import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import TopNavBar from '../components/TopNavBar';
import WorkoutDayCard from '../components/WorkoutDayCard';
import { fetchExercises, fetchUserPlan, saveUserPlan } from '../firebase/WorkoutService';
import type { WorkoutPlan, ExerciseData, } from '../types/Types';
import TitlePromptModal from '../components/TitlePromptModal';
import { useLocation } from 'react-router-dom';
import Exercise from '../components/Exercise';



export default function WorkoutPlanPage() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const initialTitle = location.state?.title || 'My Custom Plan';
  const [title, setTitle] = useState(initialTitle);
  const [plan, setPlan] = useState<WorkoutPlan | null>(null);
  const [exerciseMap, setExerciseMap] = useState<{ [id: string]: ExerciseData }>({});
  const [loading, setLoading] = useState(true);
  const [showTitleModal, setShowTitleModal] = useState(false);
  const [targetWeek, setTargetWeek] = useState<number | null>(null);

  useEffect(() => {
    const loadPlanAndExercises = async () => {
      const exercises = await fetchExercises();
      const map = Object.fromEntries(exercises.map(ex => [ex.id, ex]));
      setExerciseMap(map);

      if (currentUser?.uid) {
        const userPlan = await fetchUserPlan(currentUser.uid);
        setPlan(userPlan ?? null);
      }

      setLoading(false);
    };

    loadPlanAndExercises();
  }, [currentUser]);

 useEffect(() => {
  const newWorkout = location.state?.newWorkout;
  const weekIndex = location.state?.weekIndex;

  if (newWorkout && typeof weekIndex === 'number' && plan) {
    const updatedPlan: WorkoutPlan = {
      ...plan,
      weeks: plan.weeks.map((week, i) =>
        i === weekIndex
          ? { ...week, 
            days: [
               ...week.days,
                {
                  id: newWorkout.id,
                  label: newWorkout.label,
                  exerciseIds: newWorkout.exerciseIds,
                  notes: newWorkout.notes,
                  completed: false,
                  exercises: [], // or preload if available
                },
              ],
            }
          : week
      ),
    };

    setPlan(updatedPlan);

    if (currentUser?.uid) {
      saveUserPlan(currentUser.uid, updatedPlan);
    }

    navigate('/plan', { replace: true, state: null });
  }}, [location.state, navigate, currentUser, plan]);



  useEffect(() => {
    if (plan && plan.name !== title) {
      setTitle(plan.name);
    }
  }, [plan, title]);


const handleCreateNewPlan = () => {
  const emptyPlan: WorkoutPlan = {
    type: 'custom',
    name: title,
    createdBy: currentUser?.uid ?? "unknown",
    startDate: new Date().toISOString(),
    weeks: Array.from({ length: 4 }, (_, weekIndex) => ({
      label: `Week ${weekIndex + 1}`,
      days: [], 
    })),
  };

  setPlan(emptyPlan);
};


  const handleSavePlan = async () => {
    if (!plan || !currentUser) return;
    await saveUserPlan(currentUser.uid, plan);
  };


  if (loading) return <p className="text-white p-6">Loading your plan...</p>;

  return (
    <div className="min-h-screen bg-slate-900 text-white relative">
      <TopNavBar
        title={title}
        setTitle={setTitle}
        onBack={() => navigate('/dashboard')}
        onAdd={!plan ? handleCreateNewPlan : undefined}
        onSave={handleSavePlan}
        onDelete={undefined}
      />

      <main className="px-6 pt-20">
        {plan ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {plan.weeks.map((week, weekIndex) => (
              <div key={weekIndex} className="space-y-4">
                <h2 className="text-xl font-bold mb-2">{week.label}</h2>

                {/* Existing workouts */}
               {week.days.length > 0 && (
                <> 
                {week.days.map((day, dayIndex) => (
                  <WorkoutDayCard
                    key={day.id || dayIndex}
                    day={day}
                    weekIndex={weekIndex}
                    dayIndex={dayIndex}
                  />
                ))}
                </>
                )}
                
                {/* Add workout card */}
                <div
                  onClick={() => {
                  setTargetWeek(weekIndex);
                  setShowTitleModal(true);
                  }}
                  className="p-4 rounded-lg bg-white/5 border border-white/10 hover:border-white/20 transition-all group cursor-pointer flex items-center justify-center"
                >
                  <span className="text-3xl text-white/30">+</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center mt-20">
            <p className="text-lg text-gray-300 mb-4">No plan found. Let make a new plan!</p>
          </div>
        )}
      </main>

      <TitlePromptModal
        show={showTitleModal}
        onClose={() => setShowTitleModal(false)}
        onConfirm={(title) => {
          setShowTitleModal(false);
          navigate('/workout', {
            state: {
              title: title || 'New workout',
              weekIndex: targetWeek,
              mode: 'plan',
            },
          });
        }}
      />

    </div>    
  );
}
