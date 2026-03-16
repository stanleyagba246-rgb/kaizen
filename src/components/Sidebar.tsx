"use client";

import { Trash2, Plus, Target } from "lucide-react";
import { useState } from "react";

interface HabitItem {
  id: string;
  name: string;
  color: string;
}

interface SidebarProps {
  habits: HabitItem[];
  selectedId?: string;
  onSelect: (id: string) => void;
  onAdd: (name: string, color: string) => void;
  onDelete: (id: string) => void;
}

const COLORS = [
  "#3b82f6", "#10b981", "#f59e0b", "#ef4444",
  "#8b5cf6", "#ec4899", "#06b6d4", "#f97316",
];

export default function Sidebar({ habits, selectedId, onSelect, onAdd, onDelete }: SidebarProps) {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [color, setColor] = useState(COLORS[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd(name.trim(), color);
    setName("");
    setColor(COLORS[0]);
    setShowForm(false);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2 mb-1">
          <Target className="w-5 h-5 text-blue-500" />
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Habit Tracker</h1>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400">Build better habits, one day at a time</p>
      </div>

      {/* Add Habit Button */}
      <div className="p-3">
        <button
          onClick={() => setShowForm(!showForm)}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg
            bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors text-sm"
        >
          <Plus className="w-4 h-4" />
          Add Habit
        </button>
      </div>

      {/* Add Habit Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="px-3 pb-3 space-y-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Habit name..."
            autoFocus
            className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600
              bg-white dark:bg-gray-800 text-gray-900 dark:text-white
              focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="flex gap-1.5 flex-wrap">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`w-6 h-6 rounded-full transition-transform ${
                  color === c ? "ring-2 ring-offset-2 ring-gray-400 dark:ring-offset-gray-900 scale-110" : ""
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 px-3 py-1.5 text-sm rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-3 py-1.5 text-sm rounded-lg border border-gray-300 dark:border-gray-600
                hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Habit List */}
      <div className="flex-1 overflow-y-auto px-3 pb-3">
        {habits.length === 0 ? (
          <p className="text-center text-gray-400 dark:text-gray-500 text-sm py-8">
            No habits yet. Add one to get started!
          </p>
        ) : (
          <div className="space-y-1">
            {habits.map((habit) => (
              <div
                key={habit.id}
                onClick={() => onSelect(habit.id)}
                className={`group flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all
                  ${selectedId === habit.id
                    ? "bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                    : "hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 border border-transparent"
                  }`}
              >
                <span
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: habit.color }}
                />
                <p className="text-sm font-medium truncate flex-1">{habit.name}</p>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(habit.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30
                    text-gray-400 hover:text-red-500 transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
