"use client";

import { ArrowLeft, Trash2 } from "lucide-react";
import HabitTracker from "./HabitTracker";
import ThemeToggle from "./ThemeToggle";

interface HabitDetailProps {
  habit: {
    id: string;
    name: string;
    color: string;
    completions: { date: string }[];
  };
  onBack: () => void;
  onToggleDay: (date: string) => void;
  onDelete: () => void;
}

export default function HabitDetail({ habit, onBack, onToggleDay, onDelete }: HabitDetailProps) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Header */}
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-lg mx-auto flex items-center justify-between px-4 py-4">
          <button
            onClick={onBack}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-700 dark:text-gray-300" />
          </button>
          <h1 className="text-lg font-bold text-gray-900 dark:text-white">{habit.name}</h1>
          <div className="flex items-center gap-1">
            <button
              onClick={onDelete}
              className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
            >
              <Trash2 className="w-5 h-5 text-gray-400 hover:text-red-500" />
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Tracker */}
      <div className="max-w-lg mx-auto p-4">
        <HabitTracker habit={habit} onToggleDay={onToggleDay} />
      </div>
    </div>
  );
}
