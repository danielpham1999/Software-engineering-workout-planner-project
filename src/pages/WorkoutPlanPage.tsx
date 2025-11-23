import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import TopNavBar from '../components/TopNavBar';
import WorkoutDayCard from '../components/WorkoutDayCard';
import { fetchExercises, fetchUserPlan, saveUserPlan, deleteUserPlan } from '../firebase/WorkoutService';
import type { WorkoutPlan, ExerciseData, } from '../types/Types';
import TitlePromptModal from '../components/TitlePromptModal';
import { useLocation } from 'react-router-dom';
import { usePlan } from "../context/PlanContext";
import ConfirmModal from '../components/ComfirmModal';


export default function WorkoutPlanPage() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const initialTitle = location.state?.title || 'My Custom Plan';
  const [title, setTitle] = useState(initialTitle);
  const { plan, setPlan } = usePlan();
  const [exerciseMap, setExerciseMap] = useState<{ [id: string]: ExerciseData }>({});
  const [loading, setLoading] = useState(true);
  const [showTitleModal, setShowTitleModal] = useState(false);
  const [targetWeek, setTargetWeek] = useState<number | null>(null);
  const [actionTarget, setActionTarget] = useState<{
  type: 'savePlan' | 'saveChangesPlan' | 'deletePlan'; payload?: any; } | null>(null);


  useEffect(() => {
    const loadPlanAndExercises = async () => {
      const exercises = await fetchExercises();
      const map = Object.fromEntries(exercises.map(ex => [ex.id, ex]));
      setExerciseMap(map);

      if (!plan && currentUser?.uid) {
        const userPlan = await fetchUserPlan(currentUser.uid);
        setPlan(userPlan ?? null);
      }

      setLoading(false);
    };

    loadPlanAndExercises();
  }, [currentUser, plan ,setPlan]);

  useEffect(() => {
    if (plan && plan.name !== title) {
      setTitle(plan.name);
    }
  }, [plan, title]);


const handleCreateNewPlan = () => {
  const emptyPlan: WorkoutPlan = {
    type: 'custom',
    name: title,
    goal: 'custom',
    experienceLevel: 'custom',
    createdBy: currentUser?.uid ?? "unknown",
    startDate: new Date().toISOString(),
    weeks: Array.from({ length: 4 }, (_, weekIndex) => ({
      label: `Week ${weekIndex + 1}`,
      days: [], 
    })),
  };

  setPlan(emptyPlan);
};


  // const handleSavePlan = async () => {
  //   if (!plan || !currentUser) {
  //     console.error("Missing user or plan");
  //     return;
  //   }
    
  //   const safePlan: WorkoutPlan = {
  //     ...plan,
  //     type: plan.type ?? 'custom',
  //     name: plan.name ?? 'Untitle Plan',
  //     createdBy: plan.createdBy ?? currentUser.uid,
  //     startDate: plan.startDate ?? new Date().toISOString(),
  //     weeks: plan.weeks ?? [],
  //   }

  //   try {
  //     await saveUserPlan(currentUser.uid, safePlan);
  //     console.log("Plan saved successfully");
  //     navigate('/dashboard');
  //   } catch (error) {
  //     console.error("Failed to save plan:", error);
  //   }
  // };


  if (loading) return <p className="text-white p-6">Loading your plan...</p>;

  return (
    <div className="min-h-screen bg-slate-900 text-white relative">
      <TopNavBar
        title={title}
        setTitle={setTitle}
        onBack={() => navigate('/dashboard')}
        onAdd={!plan ? handleCreateNewPlan : undefined}
        onSave={() => setActionTarget({type: plan ? 'saveChangesPlan' : 'savePlan'})}
        onDelete={() => setActionTarget({type: 'deletePlan'})}
      />

      <main className="px-6 pt-20">
        {plan ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {plan.weeks.map((week, weekIndex) => (
              <div key={weekIndex} className="space-y-4">
                <h2 className="text-xl font-bold mb-2">{week.label}</h2>

                {/* Existing workouts
               {week.days.length > 0 && (
                <>  */}
                {week.days.map((day, dayIndex) => (
                  <WorkoutDayCard
                    key={day.id || dayIndex}
                    day={day}
                    weekIndex={weekIndex}
                    dayIndex={dayIndex}
                    mode = "plan"
                  />
                ))}
                {/* </>
                )} */}
                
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

      {actionTarget && (
        <ConfirmModal
          show={true}
          title={
            actionTarget.type === 'savePlan'
              ? 'Save Plan'
              : actionTarget.type === 'saveChangesPlan'
              ? 'Save Plan Changes'
              : actionTarget.type === 'deletePlan'
              ? 'Delete Plan'
              : 'Confirm Action'
          }
          message={
            actionTarget.type === 'savePlan'
              ? `Save ${title} plan?`
              : actionTarget.type === 'saveChangesPlan'
              ? `Save changes to ${title} plan?`
              : actionTarget.type === 'deletePlan'
              ? `Delete ${title} plan?`
              : 'Do you want to proceed?'
          }
          actionType={actionTarget.type}
          onConfirm={async () => {
            try {
              if (!currentUser || !plan) return;

              if (actionTarget.type === 'savePlan') {
                await saveUserPlan(currentUser.uid, plan, exerciseMap);
                console.log("Plan saved successfully");
                navigate('/dashboard');
              } else if (actionTarget.type === 'saveChangesPlan') {
                await saveUserPlan(currentUser.uid, plan, exerciseMap);
                console.log("Plan changes saved");
                navigate('/dashboard');
              } else if (actionTarget.type === 'deletePlan') {
                if (plan?.id === 'custom' && currentUser?.uid) {
                  //Existing plan in Firestore
                  await deleteUserPlan(currentUser.uid);
                  setPlan(null);
                  console.log("Plan deleted from Firestore");
                  } else {
                    setPlan(null);
                    console.log("Unsaved plan discarded");
                  }
                navigate('/dashboard');
              } 
            } catch (error) {
              console.error("Action failed:", error);
            } finally {
              setActionTarget(null);
            }
          }}
          onCancel={() => setActionTarget(null)}
        />
      )}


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
