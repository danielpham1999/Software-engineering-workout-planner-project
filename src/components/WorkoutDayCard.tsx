import React from 'react';
import { useNavigate } from 'react-router-dom';
import type { WorkoutDay } from '../types/Types';

interface WorkoutDayCardProps {
  day: WorkoutDay;
  weekIndex: number;
  dayIndex: number;
  mode?: 'readonly' | 'plan';
}

const WorkoutDayCard: React.FC<WorkoutDayCardProps> = ({ day, weekIndex, dayIndex, mode = 'readonly' }) => {
  const navigate = useNavigate();

  const totalDuration = day.exercises.reduce((sum, ex) => sum + (ex.duration ?? 0), 0);
  const intensity = totalDuration >= 40 ? 'High' : totalDuration >= 20 ? 'Medium' : 'Low';

  const handleClick = () => {
    if (mode === 'readonly') {
      //navigate to read-only page
      navigate('/day', {
        state: { day, weekIndex, dayIndex, exercises: day.exercises },
      })
    } else if (mode === 'plan') {
      //navigate to editable workout plan
      navigate('/workout', {
        state: {
          workoutId: day.id,
          title: day.label,
          weekIndex,
          mode: 'plan',
        },
      });
    }
  };

  return (
    <div
      onClick={handleClick}
      className="p-4 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all group cursor-pointer"
    >
      <div className="flex justify-between items-start mb-2">
        <div>
          <h4 className="font-semibold text-lg group-hover:text-blue-400 transition-colors">
            {day.label}
          </h4>
          <p className="text-sm text-gray-400">Week {weekIndex + 1}, Day {dayIndex + 1}</p>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-xs font-medium ${
            intensity === 'High'
              ? 'bg-red-500/20 text-red-300'
              : intensity === 'Medium'
              ? 'bg-yellow-500/20 text-yellow-300'
              : 'bg-green-500/20 text-green-300'
          }`}
        >
          {intensity}
        </span>
      </div>
      <div className="flex justify-between text-sm text-gray-400">
        <span>⏱️ {totalDuration} min</span>
        <span>🏋️ {day.exercises.length} exercises</span>
      </div>
    </div>
  );
};

export default WorkoutDayCard;
