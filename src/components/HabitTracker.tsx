"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Check, Flame } from "lucide-react";

interface HabitTrackerProps {
  habit: {
    id: string;
    name: string;
    color: string;
    completions: { date: string }[];
  };
  onToggleDay: (date: string) => void;
}

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function formatDate(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function getStreak(completedDates: Set<string>): number {
  let streak = 0;
  const today = new Date();
  const d = new Date(today);
  // Check if today is completed; if not, start from yesterday
  const todayStr = formatDate(d.getFullYear(), d.getMonth(), d.getDate());
  if (!completedDates.has(todayStr)) {
    d.setDate(d.getDate() - 1);
  }
  while (true) {
    const dateStr = formatDate(d.getFullYear(), d.getMonth(), d.getDate());
    if (completedDates.has(dateStr)) {
      streak++;
      d.setDate(d.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function HabitTracker({ habit, onToggleDay }: HabitTrackerProps) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());

  const completedDates = new Set(habit.completions.map((c) => c.date));
  const daysInMonth = getDaysInMonth(year, month);
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const todayStr = formatDate(now.getFullYear(), now.getMonth(), now.getDate());
  const streak = getStreak(completedDates);

  const totalCompleted = habit.completions.length;
  const monthCompleted = habit.completions.filter((c) =>
    c.date.startsWith(`${year}-${String(month + 1).padStart(2, "0")}`)
  ).length;

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(year - 1); }
    else setMonth(month - 1);
  };

  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(year + 1); }
    else setMonth(month + 1);
  };

  const goToToday = () => {
    setYear(now.getFullYear());
    setMonth(now.getMonth());
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Habit Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-3">
          <span
            className="w-4 h-4 rounded-full"
            style={{ backgroundColor: habit.color }}
          />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {habit.name}
          </h2>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Flame className="w-4 h-4 text-orange-500" />
              <span className="text-xl font-bold text-gray-900 dark:text-white">{streak}</span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Current Streak</p>
          </div>
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 text-center">
            <span className="text-xl font-bold text-gray-900 dark:text-white">{monthCompleted}</span>
            <p className="text-xs text-gray-500 dark:text-gray-400">This Month</p>
          </div>
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 text-center">
            <span className="text-xl font-bold text-gray-900 dark:text-white">{totalCompleted}</span>
            <p className="text-xs text-gray-500 dark:text-gray-400">All Time</p>
          </div>
        </div>
      </div>

      {/* Calendar Navigation */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={prevMonth}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
        </button>
        <div className="text-center">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {MONTH_NAMES[month]} {year}
          </h3>
          <button
            onClick={goToToday}
            className="text-xs text-blue-500 hover:text-blue-600 transition-colors"
          >
            Today
          </button>
        </div>
        <button
          onClick={nextMonth}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-300" />
        </button>
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1">
        {/* Day headers */}
        {DAY_LABELS.map((day) => (
          <div key={day} className="text-center text-xs font-medium text-gray-400 dark:text-gray-500 py-2">
            {day}
          </div>
        ))}

        {/* Empty cells for offset */}
        {Array.from({ length: firstDayOfWeek }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}

        {/* Day cells */}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const dateStr = formatDate(year, month, day);
          const isCompleted = completedDates.has(dateStr);
          const isToday = dateStr === todayStr;
          const isFuture = new Date(year, month, day) > now;

          return (
            <button
              key={day}
              onClick={() => !isFuture && onToggleDay(dateStr)}
              disabled={isFuture}
              className={`
                relative aspect-square rounded-lg flex items-center justify-center text-sm font-medium
                transition-all duration-150
                ${isFuture
                  ? "text-gray-300 dark:text-gray-600 cursor-not-allowed"
                  : isCompleted
                    ? "text-white hover:opacity-80"
                    : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                }
                ${isToday && !isCompleted ? "ring-2 ring-blue-400 dark:ring-blue-500" : ""}
              `}
              style={isCompleted ? { backgroundColor: habit.color } : undefined}
            >
              {isCompleted ? (
                <Check className="w-4 h-4" />
              ) : (
                day
              )}
              {isToday && (
                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-blue-500" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
