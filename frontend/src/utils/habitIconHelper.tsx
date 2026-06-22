import React from 'react';
import { 
  Book, 
  Droplet, 
  Activity, 
  Laptop, 
  Apple, 
  Coffee, 
  Target, 
  FileText, 
  Dumbbell, 
  Music, 
  Leaf, 
  Bed, 
  Utensils, 
  Flame, 
  Star, 
  Brain, 
  Bike, 
  Palette, 
  BookOpen, 
  PenTool, 
  Brush, 
  Pill, 
  Sun, 
  Clock, 
  Lightbulb, 
  Mic, 
  Footprints, 
  Briefcase, 
  Compass, 
  Heart, 
  Smile
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export const habitIconsMap: Record<string, LucideIcon> = {
  book: Book,
  droplet: Droplet,
  run: Activity,
  yoga: Compass,
  laptop: Laptop,
  apple: Apple,
  coffee: Coffee,
  target: Target,
  journal: FileText,
  strength: Dumbbell,
  music: Music,
  nature: Leaf,
  sleep: Bed,
  salad: Utensils,
  flame: Flame,
  star: Star,
  brain: Brain,
  weight: Dumbbell,
  cycling: Bike,
  art: Palette,
  reading: BookOpen,
  writing: PenTool,
  cleaning: Brush,
  pill: Pill,
  sunrise: Sun,
  clock: Clock,
  idea: Lightbulb,
  mic: Mic,
  walking: Footprints,
  stretching: Activity,
  briefcase: Briefcase,
  heart: Heart,
  smile: Smile
};

export const emojiToKeyMap: Record<string, string> = {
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

/**
 * Renders a crisp Lucide vector icon given an icon string key or legacy emoji.
 */
export const getHabitIcon = (iconKey: string, size = 18, className = ''): React.ReactNode => {
  // Resolve legacy emoji names to clean string keys
  const resolvedKey = emojiToKeyMap[iconKey] || iconKey;
  const IconComponent = habitIconsMap[resolvedKey];
  
  if (IconComponent) {
    return <IconComponent size={size} className={`${className} shrink-0`} />;
  }
  return <Star size={size} className={`${className} shrink-0`} />;
};

export interface HabitIconInfo {
  key: string;
  label: string;
}

export const availableHabitIconsList: HabitIconInfo[] = [
  { key: 'book', label: 'Study / Book' },
  { key: 'droplet', label: 'Hydration / Water' },
  { key: 'run', label: 'Running / Cardio' },
  { key: 'yoga', label: 'Yoga / Meditation' },
  { key: 'laptop', label: 'Coding / Laptop' },
  { key: 'apple', label: 'Apple / Health' },
  { key: 'coffee', label: 'Coffee / Break' },
  { key: 'target', label: 'Focus / Target' },
  { key: 'journal', label: 'Writing / Journal' },
  { key: 'strength', label: 'Strength / Gym' },
  { key: 'music', label: 'Music / Audio' },
  { key: 'nature', label: 'Outdoors / Nature' },
  { key: 'sleep', label: 'Sleep / Rest' },
  { key: 'salad', label: 'Healthy Eating' },
  { key: 'flame', label: 'Energy / Passion' },
  { key: 'star', label: 'Favorite / Star' },
  { key: 'brain', label: 'Mental / Focus' },
  { key: 'cycling', label: 'Cycling / Bike' },
  { key: 'art', label: 'Creativity / Art' },
  { key: 'reading', label: 'Reading Book' },
  { key: 'writing', label: 'Writing / Pen' },
  { key: 'cleaning', label: 'Chores / Clean' },
  { key: 'pill', label: 'Supplement / Pill' },
  { key: 'sunrise', label: 'Morning / Sun' },
  { key: 'clock', label: 'Routine / Clock' },
  { key: 'idea', label: 'Ideas / Light' },
  { key: 'mic', label: 'Voice / Mic' },
  { key: 'walking', label: 'Walking / Pedometer' },
  { key: 'briefcase', label: 'Office / Business' },
  { key: 'heart', label: 'Love / Heart' }
];
