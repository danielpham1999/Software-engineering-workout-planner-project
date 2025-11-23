import React, { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { useAuth } from '../context/AuthContext';
import { fetchUserPlan, getAllWorkouts } from '../firebase/WorkoutService';
import type { WorkoutPlan, WorkoutData } from '../types/Types';

interface UserScheduleProps {
  children: (data: {
    workoutsByDate: Record<string, string[]>;
    upcomingWorkouts: { name: string; date: string }[];
  }) => React.ReactNode;
}

// Map weeks/days into calendar dates starting from plan.startDate
function mapPlanWeeksToDates(plan: WorkoutPlan): Record<string, string[]> {
  const workoutsByDate: Record<string, string[]> = {};
  if (!plan.startDate) return workoutsByDate;

  const start = dayjs(plan.startDate);

  plan.weeks.forEach((week, weekIndex) => {
    week.days.forEach((day, dayIndex) => {
      if (day.exercises && day.exercises.length > 0) {
        const dateKey = start.add(weekIndex * 7 + dayIndex, 'day').format('YYYY-MM-DD');
        workoutsByDate[dateKey] = [day.label || 'Workout Day'];
      }
    });
  });

  return workoutsByDate;
}

// Map standalone workouts by their createdAt date
function mapWorkoutsToCalendar(workouts: WorkoutData[]): Record<string, string[]> {
  const workoutsByDate: Record<string, string[]> = {};
  workouts.forEach(w => {
    if (w.createdAt) {
      const dateKey = dayjs(w.createdAt.toDate()).format('YYYY-MM-DD');
      if (!workoutsByDate[dateKey]) workoutsByDate[dateKey] = [];
      workoutsByDate[dateKey].push(w.name);
    }
  });
  return workoutsByDate;
}

export default function UserSchedule({ children }: UserScheduleProps) {
  const { currentUser } = useAuth();
  const [workoutsByDate, setWorkoutsByDate] = useState<Record<string, string[]>>({});
  const [upcomingWorkouts, setUpcomingWorkouts] = useState<{ name: string; date: string }[]>([]);

  useEffect(() => {
    const loadSchedule = async () => {
      if (!currentUser) return;

      let mapped: Record<string, string[]> = {};
      const plan = await fetchUserPlan(currentUser.uid);

      if (plan) {
        mapped = mapPlanWeeksToDates(plan);
      } else {
        const workouts = await getAllWorkouts(currentUser.uid);
        mapped = mapWorkoutsToCalendar(workouts);
      }

      setWorkoutsByDate(mapped);

      // Build upcoming workouts (next 3 after today)
      const today = dayjs();
      const upcoming: { name: string; date: string }[] = [];

      Object.entries(mapped)
        .sort(([a], [b]) => dayjs(a).unix() - dayjs(b).unix())
        .forEach(([date, names]) => {
          if (dayjs(date).isAfter(today)) {
            names.forEach(name => {
              if (upcoming.length < 3) {
                upcoming.push({ name, date: dayjs(date).format('dddd, MMM D') });
              }
            });
          }
        });

      setUpcomingWorkouts(upcoming);
    };

    loadSchedule();
  }, [currentUser]);

  return <>{children({ workoutsByDate, upcomingWorkouts })}</>;
}
