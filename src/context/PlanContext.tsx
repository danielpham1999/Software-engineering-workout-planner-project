import { createContext, useContext, useState } from "react";
import type { WorkoutPlan } from "../types/Types";

interface PlanContextType {
  plan: WorkoutPlan | null;
  setPlan: (plan: WorkoutPlan | null) => void;
  clearPlan: () => void;
}

const PlanContext = createContext<PlanContextType>({
  plan: null,
  setPlan: () => {},
  clearPlan: () => {},
});

export const PlanProvider = ({ children }: { children: React.ReactNode }) => {
  const [plan, setPlan] = useState<WorkoutPlan | null>(null);

  const clearPlan = () => setPlan(null);

  return (
    <PlanContext.Provider value={{ plan, setPlan, clearPlan }}>
      {children}
    </PlanContext.Provider>
  );
};

export const usePlan = () => useContext(PlanContext);
