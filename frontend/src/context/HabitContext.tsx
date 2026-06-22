import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Habit, HabitLog, HabitCategory, HabitColor } from '../types/habitTypes';
import { apiService } from '../service/apiService';


// ── Helpers ──────────────────────────────────────────────────────────────────

export function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

export function dateStr(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function isHabitScheduledOn(habit: Habit, date: Date): boolean {
  if (habit.frequency === 'daily') return true;
  const day = date.getDay(); // 0=Sun
  return (habit.targetDays ?? []).includes(day);
}

function computeStreak(habitId: string, logs: HabitLog[], habit: Habit): number {
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    if (!isHabitScheduledOn(habit, d)) continue;
    const ds = dateStr(d);
    const log = logs.find(l => l.habitId === habitId && l.date === ds);
    if (log && log.completed) {
      streak++;
    } else if (ds !== todayStr()) {
      break;
    }
  }
  return streak;
}

function computeBestStreak(habitId: string, logs: HabitLog[], habit: Habit): number {
  const relevantLogs = logs
    .filter(l => l.habitId === habitId && l.completed)
    .map(l => l.date)
    .sort();

  let best = 0;
  let current = 0;
  let lastDate: string | null = null;

  for (const ds of relevantLogs) {
    const d = new Date(ds);
    if (!isHabitScheduledOn(habit, d)) continue;
    if (!lastDate) {
      current = 1;
    } else {
      const prev = new Date(lastDate);
      const diff = (d.getTime() - prev.getTime()) / 86400000;
      current = diff <= 2 ? current + 1 : 1;
    }
    best = Math.max(best, current);
    lastDate = ds;
  }
  return best;
}

// ── Dummy seed data ────────────────────────────────────────────────────────────

function migrateHabits(habits: Habit[]): Habit[] {
  const emojiToKeyMap: Record<string, string> = {
    '📚': 'book',
    '💧': 'droplet',
    '🏃': 'run',
    '🧘': 'yoga',
    '💻': 'laptop',
    '🍎': 'apple',
    '☕': 'coffee',
    '🎯': 'target',
    '📝': 'journal',
    '💪': 'strength',
    '🎵': 'music',
    '🌿': 'nature',
    '🛌': 'sleep',
    '🥗': 'salad',
    '🔥': 'flame',
    '⭐': 'star',
    '🧠': 'brain',
    '🏋️': 'weight',
    '🚴': 'cycling',
    '🎨': 'art',
    '📖': 'reading',
    '✍️': 'writing',
    '🧹': 'cleaning',
    '💊': 'pill',
    '🌅': 'sunrise',
    '🕐': 'clock',
    '💡': 'idea',
    '🎤': 'mic',
    '🚶': 'walking',
    '🤸': 'stretching',
    '💼': 'briefcase'
  };

  return habits.map(h => {
    if (emojiToKeyMap[h.icon]) {
      return { ...h, icon: emojiToKeyMap[h.icon] };
    }
    return h;
  });
}

// ── Context Interface ─────────────────────────────────────────────────────────

export interface HabitStats {
  currentStreak: number;
  bestStreak: number;
  completionRate30: number; // 0–100
  totalCompletions: number;
}

interface HabitContextType {
  habits: Habit[];
  logs: HabitLog[];
  // CRUD
  addHabit: (h: Omit<Habit, 'id' | 'createdAt'>) => void;
  updateHabit: (h: Habit) => void;
  deleteHabit: (id: string) => void;
  // Log helpers
  toggleLog: (habitId: string, date: string) => void;
  setCount: (habitId: string, date: string, count: number) => void;
  getLog: (habitId: string, date: string) => HabitLog | undefined;
  // Stats helpers
  getStats: (habitId: string) => HabitStats;
  getTodayProgress: () => { done: number; total: number };
  getGlobalStreak: () => number;
}

const HabitContext = createContext<HabitContextType | undefined>(undefined);

// ── Provider ──────────────────────────────────────────────────────────────────

export const HabitProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [habits, setHabits] = useState<Habit[]>(() => {
    const stored = localStorage.getItem('study_board_habits');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        return migrateHabits(parsed);
      } catch (e) {
        console.error(e);
      }
    }
    return [];
  });

  const [logs, setLogs] = useState<HabitLog[]>(() => {
    const stored = localStorage.getItem('study_board_habit_logs');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.error(e);
      }
    }
    return [];
  });

  // Load from backend on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const [fetchedHabits, fetchedLogs] = await Promise.all([
          apiService.getHabits(),
          apiService.getHabitLogs(),
        ]);
        setHabits(fetchedHabits);
        setLogs(fetchedLogs);
        localStorage.setItem('study_board_habits', JSON.stringify(fetchedHabits));
        localStorage.setItem('study_board_habit_logs', JSON.stringify(fetchedLogs));
      } catch (error) {
        console.error('Failed to fetch habits and logs from backend, falling back to cache:', error);
      }
    };
    loadData();
  }, []);

  // ── CRUD ────────────────────────────────────────────────────────────────────

  const addHabit = useCallback(async (h: Omit<Habit, 'id' | 'createdAt'>) => {
    // Optimistic UI update
    const tempId = 'h_temp_' + Date.now();
    const tempHabit: Habit = {
      ...h,
      id: tempId,
      createdAt: new Date().toISOString(),
    };
    setHabits(prev => [tempHabit, ...prev]);

    try {
      const savedHabit = await apiService.createHabit(h);
      setHabits(prev => {
        const updated = prev.map(x => x.id === tempId ? savedHabit : x);
        localStorage.setItem('study_board_habits', JSON.stringify(updated));
        return updated;
      });
    } catch (err) {
      console.error('Failed to create habit in backend:', err);
      // Revert optimistic update
      setHabits(prev => prev.filter(x => x.id !== tempId));
    }
  }, []);

  const updateHabit = useCallback(async (h: Habit) => {
    // Optimistic UI update
    const previousHabits = [...habits];
    setHabits(prev => {
      const updated = prev.map(x => x.id === h.id ? h : x);
      localStorage.setItem('study_board_habits', JSON.stringify(updated));
      return updated;
    });

    try {
      const updated = await apiService.updateHabit(h.id, h);
      setHabits(prev => {
        const upToDate = prev.map(x => x.id === h.id ? updated : x);
        localStorage.setItem('study_board_habits', JSON.stringify(upToDate));
        return upToDate;
      });
    } catch (err) {
      console.error('Failed to update habit in backend:', err);
      // Revert optimistic update
      setHabits(previousHabits);
    }
  }, [habits]);

  const deleteHabit = useCallback(async (id: string) => {
    // Optimistic UI update
    const previousHabits = [...habits];
    const previousLogs = [...logs];
    
    setHabits(prev => {
      const filtered = prev.filter(h => h.id !== id);
      localStorage.setItem('study_board_habits', JSON.stringify(filtered));
      return filtered;
    });
    setLogs(prev => {
      const filtered = prev.filter(l => l.habitId !== id);
      localStorage.setItem('study_board_habit_logs', JSON.stringify(filtered));
      return filtered;
    });

    try {
      await apiService.deleteHabit(id);
    } catch (err) {
      console.error('Failed to delete habit in backend:', err);
      // Revert optimistic update
      setHabits(previousHabits);
      setLogs(previousLogs);
    }
  }, [habits, logs]);

  // ── Log helpers ─────────────────────────────────────────────────────────────

  const getLog = useCallback((habitId: string, date: string): HabitLog | undefined => {
    return logs.find(l => l.habitId === habitId && l.date === date);
  }, [logs]);

  const toggleLog = useCallback(async (habitId: string, date: string) => {
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;

    const existingLog = logs.find(l => l.habitId === habitId && l.date === date);
    const completed = existingLog ? !existingLog.completed : true;
    const count = completed ? (habit.goal ?? 1) : undefined;

    // Optimistic UI update
    const previousLogs = [...logs];
    setLogs(prev => {
      const existing = prev.find(l => l.habitId === habitId && l.date === date);
      let updated;
      if (existing) {
        updated = prev.map(l =>
          l.habitId === habitId && l.date === date
            ? { ...l, completed, count }
            : l
        );
      } else {
        updated = [
          ...prev,
          {
            habitId,
            date,
            completed,
            count,
          },
        ];
      }
      localStorage.setItem('study_board_habit_logs', JSON.stringify(updated));
      return updated;
    });

    try {
      const upserted = await apiService.upsertHabitLog({
        habitId,
        date,
        completed,
        count,
      });
      setLogs(prev => {
        const otherLogs = prev.filter(l => !(l.habitId === habitId && l.date === date));
        const updated = [...otherLogs, upserted];
        localStorage.setItem('study_board_habit_logs', JSON.stringify(updated));
        return updated;
      });
    } catch (err) {
      console.error('Failed to upsert habit log:', err);
      // Revert optimistic update
      setLogs(previousLogs);
    }
  }, [habits, logs]);

  const setCount = useCallback(async (habitId: string, date: string, count: number) => {
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;
    const completed = habit.goal ? count >= habit.goal : count > 0;

    // Optimistic UI update
    const previousLogs = [...logs];
    setLogs(prev => {
      const existing = prev.find(l => l.habitId === habitId && l.date === date);
      let updated;
      if (existing) {
        updated = prev.map(l =>
          l.habitId === habitId && l.date === date ? { ...l, count, completed } : l
        );
      } else {
        updated = [...prev, { habitId, date, completed, count }];
      }
      localStorage.setItem('study_board_habit_logs', JSON.stringify(updated));
      return updated;
    });

    try {
      const upserted = await apiService.upsertHabitLog({
        habitId,
        date,
        completed,
        count,
      });
      setLogs(prev => {
        const otherLogs = prev.filter(l => !(l.habitId === habitId && l.date === date));
        const updated = [...otherLogs, upserted];
        localStorage.setItem('study_board_habit_logs', JSON.stringify(updated));
        return updated;
      });
    } catch (err) {
      console.error('Failed to set habit log count:', err);
      // Revert optimistic update
      setLogs(previousLogs);
    }
  }, [habits, logs]);

  // ── Stats ───────────────────────────────────────────────────────────────────

  const getStats = useCallback((habitId: string): HabitStats => {
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return { currentStreak: 0, bestStreak: 0, completionRate30: 0, totalCompletions: 0 };

    const currentStreak = computeStreak(habitId, logs, habit);
    const bestStreak = computeBestStreak(habitId, logs, habit);

    // Last 30 days completion rate
    let scheduled = 0;
    let done = 0;
    for (let i = 0; i < 30; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      if (!isHabitScheduledOn(habit, d)) continue;
      scheduled++;
      const ds = dateStr(d);
      const log = logs.find(l => l.habitId === habitId && l.date === ds);
      if (log?.completed) done++;
    }

    const completionRate30 = scheduled === 0 ? 0 : Math.round((done / scheduled) * 100);
    const totalCompletions = logs.filter(l => l.habitId === habitId && l.completed).length;

    return { currentStreak, bestStreak, completionRate30, totalCompletions };
  }, [habits, logs]);

  const getTodayProgress = useCallback((): { done: number; total: number } => {
    const today = new Date();
    const ds = todayStr();
    const scheduled = habits.filter(h => isHabitScheduledOn(h, today));
    const done = scheduled.filter(h => {
      const log = logs.find(l => l.habitId === h.id && l.date === ds);
      return log?.completed;
    }).length;
    return { done, total: scheduled.length };
  }, [habits, logs]);

  const getGlobalStreak = useCallback((): number => {
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < 365; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const ds = dateStr(d);
      const scheduledHabits = habits.filter(h => isHabitScheduledOn(h, d));
      if (scheduledHabits.length === 0) continue;
      const allDone = scheduledHabits.every(h => {
        const log = logs.find(l => l.habitId === h.id && l.date === ds);
        return log?.completed;
      });
      if (allDone) {
        streak++;
      } else if (ds !== todayStr()) {
        break;
      }
    }
    return streak;
  }, [habits, logs]);

  return (
    <HabitContext.Provider
      value={{
        habits,
        logs,
        addHabit,
        updateHabit,
        deleteHabit,
        toggleLog,
        setCount,
        getLog,
        getStats,
        getTodayProgress,
        getGlobalStreak,
      }}
    >
      {children}
    </HabitContext.Provider>
  );
};

// ── Hook ──────────────────────────────────────────────────────────────────────

export const useHabitContext = () => {
  const ctx = useContext(HabitContext);
  if (!ctx) throw new Error('useHabitContext must be used within HabitProvider');
  return ctx;
};

// Re-export for convenience
export type { Habit, HabitLog, HabitCategory, HabitColor };
