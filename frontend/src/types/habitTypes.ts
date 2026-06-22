export type HabitFrequency = 'daily' | 'weekly' | 'custom';

export type HabitCategory =
  | 'health'
  | 'study'
  | 'work'
  | 'fitness'
  | 'mindfulness'
  | 'other';

export interface Habit {
  id: string;
  title: string;
  description?: string;
  icon: string;           // emoji
  color: string;          // tailwind color key: 'emerald' | 'violet' | 'amber' | 'blue' | 'rose' | 'slate'
  category: HabitCategory;
  frequency: HabitFrequency;
  targetDays?: number[];  // 0=Sun … 6=Sat (for weekly/custom frequencies)
  goal?: number;          // quantified target per day, undefined = yes/no
  goalUnit?: string;      // e.g. 'glasses', 'pages', 'minutes'
  createdAt: string;      // ISO string
}

export interface HabitLog {
  habitId: string;
  date: string;           // YYYY-MM-DD
  completed: boolean;
  count?: number;         // for quantified habits
}

export type HabitColor =
  | 'emerald'
  | 'violet'
  | 'amber'
  | 'blue'
  | 'rose'
  | 'slate';

export const HABIT_COLOR_MAP: Record<HabitColor, { bg: string; border: string; text: string; accent: string; glow: string }> = {
  emerald: {
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
    text: 'text-emerald-400',
    accent: '#10b981',
    glow: 'shadow-emerald-500/20',
  },
  violet: {
    bg: 'bg-violet-500/10',
    border: 'border-violet-500/30',
    text: 'text-violet-400',
    accent: '#8b5cf6',
    glow: 'shadow-violet-500/20',
  },
  amber: {
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
    text: 'text-amber-400',
    accent: '#f59e0b',
    glow: 'shadow-amber-500/20',
  },
  blue: {
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/30',
    text: 'text-blue-400',
    accent: '#3b82f6',
    glow: 'shadow-blue-500/20',
  },
  rose: {
    bg: 'bg-rose-500/10',
    border: 'border-rose-500/30',
    text: 'text-rose-400',
    accent: '#f43f5e',
    glow: 'shadow-rose-500/20',
  },
  slate: {
    bg: 'bg-slate-500/10',
    border: 'border-slate-500/30',
    text: 'text-slate-400',
    accent: '#64748b',
    glow: 'shadow-slate-500/20',
  },
};

export const CATEGORY_META: Record<HabitCategory, { label: string; color: HabitColor; defaultIcon: string }> = {
  health:       { label: 'Health',       color: 'amber',   defaultIcon: 'apple' },
  study:        { label: 'Study',        color: 'emerald', defaultIcon: 'book' },
  work:         { label: 'Work',         color: 'blue',    defaultIcon: 'briefcase' },
  fitness:      { label: 'Fitness',      color: 'rose',    defaultIcon: 'run' },
  mindfulness:  { label: 'Mindfulness',  color: 'violet',  defaultIcon: 'yoga' },
  other:        { label: 'Other',        color: 'slate',   defaultIcon: 'star' },
};
