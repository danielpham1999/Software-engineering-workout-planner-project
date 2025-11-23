import React, { useState } from 'react';
import dayjs from 'dayjs';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Cell {
  date: dayjs.Dayjs;
  inCurrentMonth: boolean;
  isToday: boolean;
}

interface CalendarTabProps {
  workoutsByDate: Record<string, string[]>; // e.g. { "2025-11-16": ["Chest & Triceps"] }
}

function buildCalendarGrid(currentMonth: dayjs.Dayjs): Cell[] {
  const startOfMonth = currentMonth.startOf('month');
  const endOfMonth = currentMonth.endOf('month');
  const today = dayjs();

  const startWeekday = startOfMonth.day(); // 0=Sun..6=Sat
  const daysInMonth = currentMonth.daysInMonth();

  const cells: Cell[] = [];

  // Leading days from previous month
  for (let i = 0; i < startWeekday; i++) {
    const d = startOfMonth.subtract(startWeekday - i, 'day');
    cells.push({
      date: d,
      inCurrentMonth: false,
      isToday: d.isSame(today, 'day'),
    });
  }

  // Current month days
  for (let day = 1; day <= daysInMonth; day++) {
    const d = startOfMonth.date(day);
    cells.push({
      date: d,
      inCurrentMonth: true,
      isToday: d.isSame(today, 'day'),
    });
  }

  // Trailing days from next month to complete the last week
  const endWeekday = endOfMonth.day(); // 0=Sun..6=Sat
  const trailing = 6 - endWeekday;
  for (let i = 1; i <= trailing; i++) {
    const d = endOfMonth.add(i, 'day');
    cells.push({
      date: d,
      inCurrentMonth: false,
      isToday: d.isSame(today, 'day'),
    });
  }

  return cells;
}

export default function CalendarTab({ workoutsByDate }: CalendarTabProps) {
  const [currentMonth, setCurrentMonth] = useState(dayjs());
  const [selectedDay, setSelectedDay] = useState<{ date: string; workouts: string[] } | null>(null);
  const monthName = currentMonth.format('MMMM YYYY');
  const cells = buildCalendarGrid(currentMonth);
  const navigate = useNavigate();

  return (
    <div className="bg-white/5 rounded-xl p-4 border border-white/10">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <button
          onClick={() => setCurrentMonth(currentMonth.subtract(1, 'month'))}
          className="p-2 rounded hover:bg-white/10 transition"
        >
          <ChevronLeft />
        </button>
        <h2 className="text-lg font-bold">{monthName}</h2>
        <button
          onClick={() => setCurrentMonth(currentMonth.add(1, 'month'))}
          className="p-2 rounded hover:bg-white/10 transition"
        >
          <ChevronRight />
        </button>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-2 text-center mb-2">
        {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d) => (
          <div key={d} className="text-gray-400 font-medium">{d}</div>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-7 gap-2 h-[800px]"> 
        {cells.map((cell) => {
          const dateKey = cell.date.format('YYYY-MM-DD');
          const workouts = workoutsByDate[dateKey] || [];

          return (
            <div
              key={dateKey}
              onClick={() => setSelectedDay({ date: dateKey, workouts })}
              className={[
                'flex flex-col',
                'p-4 rounded-lg border border-white/10 text-left',
                'min-h-[120px]',
                cell.inCurrentMonth ? 'bg-white/5' : 'bg-transparent text-gray-500',
                cell.isToday ? 'ring-2 ring-blue-400 font-bold' : '',
                'cursor-pointer' 
              ].join(' ')}
            >
              <div className="text-lg font-semibold">{cell.date.date()}</div>

               {workouts.length > 0 && (
                <div className="text-lg text-blue-400 truncate">
                  {workouts[0]} {/* show workout title */}
                </div>
              )}
            </div>
          );
        })}
      </div>

        
      {selectedDay && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
          <div className="bg-slate-800 p-6 rounded-xl w-96 relative">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">
                {dayjs(selectedDay.date).format('dddd, MMM D')}
              </h2>
              <button
                onClick={() => setSelectedDay(null)}
                className="text-gray-400 hover:text-white text-lg"
              >
                ✕
              </button>
            </div>

            {/* Workout list */}
            {selectedDay.workouts.length > 0 ? (
              <ul className="space-y-2 mb-4">
                {selectedDay.workouts.map((w, idx) => (
                  <li key={idx} className="text-gray-300">{w}</li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-400 mb-4">No workout scheduled.</p>
            )}

            {/* Action buttons */}
            <div className="flex gap-2">
              {/* Workout button */}
              <button
                onClick={() =>
                  navigate('/workout', {
                    state: {
                      date: selectedDay.date,
                      workouts: selectedDay.workouts,
                    },
                  })
                }
                className="flex-1 px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 rounded-lg"
              >
                {selectedDay.workouts.length > 0
                  ? ` Edit ${selectedDay.workouts[0]}`
                  : ' Add Workout'}
              </button>

              {/*meal button*/}
              <button
                onClick={() => navigate('/meal', { state: { date: selectedDay.date } })}
                className="flex-1 px-4 py-2 bg-green-500/20 hover:bg-green-500/30 rounded-lg"
              >
                 Edit Meal
              </button>
            </div>
          </div>
        </div>
      )}


    </div>

  );
}
