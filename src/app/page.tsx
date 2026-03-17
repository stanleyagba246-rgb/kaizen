"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, LogOut } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import AddHabitModal from "@/components/AddHabitModal";
import HabitDetail from "@/components/HabitDetail";
import { Habit, HabitCompletion } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";

interface HabitWithCompletions extends Habit {
  completions: HabitCompletion[];
}

function getRecentDates(count: number) {
  const dates: { dateStr: string; day: number; label: string }[] = [];
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  for (let i = 0; i < count; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dates.push({
      dateStr: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
      day: d.getDate(),
      label: dayNames[d.getDay()],
    });
  }
  return dates;
}

function getCompletionRate(completions: HabitCompletion[], totalDays: number): number {
  const dates = getRecentDates(totalDays);
  const completedDates = new Set(completions.map((c) => c.date));
  let count = 0;
  for (const d of dates) {
    if (completedDates.has(d.dateStr)) count++;
  }
  return totalDays > 0 ? Math.round((count / totalDays) * 100) : 0;
}

export default function Home() {
  const [habits, setHabits] = useState<HabitWithCompletions[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedHabitId, setSelectedHabitId] = useState<string | null>(null);
  const recentDates = getRecentDates(5);

  // Client-side auth guard
  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) window.location.href = "/login";
    });
  }, []);

  const fetchHabits = useCallback(async () => {
    try {
      const res = await fetch("/api/habits");
      if (!res.ok) return;
      const habitList: Habit[] = await res.json();
      // Fetch completions for each habit
      const habitsWithCompletions = await Promise.all(
        habitList.map(async (h) => {
          const r = await fetch(`/api/habits/${h.id}`);
          if (r.ok) return r.json();
          return { ...h, completions: [] };
        })
      );
      setHabits(habitsWithCompletions);
    } catch (error) {
      console.error("Failed to fetch habits:", error);
    }
  }, []);

  useEffect(() => {
    fetchHabits();
  }, [fetchHabits]);

  const addHabit = async (name: string, color: string) => {
    try {
      const res = await fetch("/api/habits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, color }),
      });
      const data = await res.json();
      if (res.ok) {
        setHabits((prev) => [...prev, { ...data, completions: [] }]);
        setShowAddModal(false);
      } else {
        console.error("API error:", data);
        alert(data.error || "Failed to add habit");
      }
    } catch (error) {
      console.error("Failed to add habit:", error);
      alert("Failed to add habit. Check console for details.");
    }
  };

  const deleteHabit = async (id: string) => {
    try {
      await fetch(`/api/habits/${id}`, { method: "DELETE" });
      setHabits((prev) => prev.filter((h) => h.id !== id));
    } catch (error) {
      console.error("Failed to delete habit:", error);
    }
  };

  const toggleDay = async (habitId: string, date: string) => {
    try {
      const res = await fetch(`/api/habits/${habitId}/completions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date }),
      });
      if (res.ok) {
        const { completed } = await res.json();
        setHabits((prev) =>
          prev.map((h) => {
            if (h.id !== habitId) return h;
            const completions = completed
              ? [...h.completions, { id: "", habitId, date, createdAt: new Date().toISOString() }]
              : h.completions.filter((c) => c.date !== date);
            return { ...h, completions };
          })
        );
      }
    } catch (error) {
      console.error("Failed to toggle day:", error);
    }
  };

  const selectedHabit = habits.find((h) => h.id === selectedHabitId) || null;

  // Detail view
  if (selectedHabit) {
    return (
      <HabitDetail
        habit={selectedHabit}
        onBack={() => setSelectedHabitId(null)}
        onToggleDay={(date: string) => toggleDay(selectedHabit.id, date)}
        onDelete={() => {
          deleteHabit(selectedHabit.id);
          setSelectedHabitId(null);
        }}
      />
    );
  }

  // Main list view
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Header */}
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-lg mx-auto grid grid-cols-3 items-center px-4 py-4">
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <button
              type="button"
              onClick={async () => {
                const supabase = createClient();
                await supabase.auth.signOut();
                window.location.href = "/login";
              }}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              title="Sign out"
            >
              <LogOut className="w-5 h-5 text-gray-500" />
            </button>
          </div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white text-center">Habits</h1>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors cursor-pointer"
            >
              <Plus className="w-5 h-5 text-gray-700 dark:text-gray-300" />
            </button>
          </div>
        </div>
      </header>

      {/* Date columns header */}
      <div className="max-w-lg mx-auto">
        <div className="flex items-center justify-end px-4 py-3 gap-1">
          {recentDates.map((d) => (
            <div key={d.dateStr} className="w-11 text-center">
              <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">{d.day}</p>
              <p className="text-xs text-gray-400 dark:text-gray-500">{d.label}</p>
            </div>
          ))}
        </div>

        {/* Habit rows */}
        <div className="border-t border-gray-200 dark:border-gray-800">
          {habits.length === 0 ? (
            <div className="text-center py-20 px-4">
              <p className="text-gray-400 dark:text-gray-500 mb-2">No habits yet</p>
              <p className="text-sm text-gray-400 dark:text-gray-600">
                Tap the + button to add your first habit
              </p>
            </div>
          ) : (
            habits.map((habit) => {
              const completedDates = new Set(habit.completions.map((c) => c.date));
              const rate = getCompletionRate(habit.completions, 30);

              return (
                <div
                  key={habit.id}
                  className="flex items-center px-4 py-3 border-b border-gray-100 dark:border-gray-800/50 bg-white dark:bg-gray-900"
                >
                  {/* Progress ring + habit name */}
                  <button
                    onClick={() => setSelectedHabitId(habit.id)}
                    className="flex items-center gap-3 flex-1 min-w-0 text-left group"
                  >
                    {/* Mini progress ring */}
                    <div className="relative w-9 h-9 flex-shrink-0">
                      <svg className="w-9 h-9 -rotate-90" viewBox="0 0 36 36">
                        <circle
                          cx="18" cy="18" r="14"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3"
                          className="text-gray-200 dark:text-gray-700"
                        />
                        <circle
                          cx="18" cy="18" r="14"
                          fill="none"
                          stroke={habit.color}
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeDasharray={`${(rate / 100) * 88} 88`}
                        />
                      </svg>
                    </div>
                    <span className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate group-hover:text-blue-500 transition-colors">
                      {habit.name}
                    </span>
                  </button>

                  {/* Day toggles */}
                  <div className="flex items-center gap-1">
                    {recentDates.map((d) => {
                      const done = completedDates.has(d.dateStr);
                      return (
                        <button
                          key={d.dateStr}
                          onClick={() => toggleDay(habit.id, d.dateStr)}
                          className="w-11 h-11 flex items-center justify-center rounded-lg transition-all"
                        >
                          {done ? (
                            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
                              <path
                                d="M5 13l4 4L19 7"
                                stroke={habit.color}
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          ) : (
                            <span className="text-gray-300 dark:text-gray-600 text-lg">✕</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Add Habit Modal */}
      {showAddModal && (
        <AddHabitModal
          onAdd={addHabit}
          onClose={() => setShowAddModal(false)}
        />
      )}
    </div>
  );
}
