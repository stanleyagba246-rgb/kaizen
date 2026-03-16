import fs from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

export interface Habit {
  id: string;
  name: string;
  color: string;
  createdAt: string;
}

export interface HabitCompletion {
  id: string;
  habitId: string;
  date: string; // YYYY-MM-DD
  createdAt: string;
}

interface Database {
  habits: Habit[];
  completions: HabitCompletion[];
}

function ensureDb(): Database {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial: Database = { habits: [], completions: [] };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2));
    return initial;
  }
  const data = JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
  // Migrate from old schema if needed
  if (!data.habits) data.habits = [];
  if (!data.completions) data.completions = [];
  return data;
}

function saveDb(db: Database) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

export function getAllHabits(): Habit[] {
  const db = ensureDb();
  return db.habits.sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );
}

export function getHabit(id: string): Habit | undefined {
  const db = ensureDb();
  return db.habits.find((h) => h.id === id);
}

export function createHabit(habit: Habit): Habit {
  const db = ensureDb();
  db.habits.push(habit);
  saveDb(db);
  return habit;
}

export function deleteHabit(id: string): boolean {
  const db = ensureDb();
  const index = db.habits.findIndex((h) => h.id === id);
  if (index === -1) return false;
  db.habits.splice(index, 1);
  db.completions = db.completions.filter((c) => c.habitId !== id);
  saveDb(db);
  return true;
}

export function getCompletions(habitId: string): HabitCompletion[] {
  const db = ensureDb();
  return db.completions.filter((c) => c.habitId === habitId);
}

export function toggleCompletion(habitId: string, date: string): boolean {
  const db = ensureDb();
  const existing = db.completions.findIndex(
    (c) => c.habitId === habitId && c.date === date
  );
  if (existing !== -1) {
    db.completions.splice(existing, 1);
    saveDb(db);
    return false; // removed
  } else {
    db.completions.push({
      id: crypto.randomUUID(),
      habitId,
      date,
      createdAt: new Date().toISOString(),
    });
    saveDb(db);
    return true; // added
  }
}
