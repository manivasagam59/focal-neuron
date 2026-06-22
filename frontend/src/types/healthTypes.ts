export interface BiometricsData {
  height: number;      // in cm
  weight: number;      // in kg
  dob: string;         // YYYY-MM-DD
  gender: string;
  targetWeight: number; // target weight in kg
}

export interface SleepEntry {
  id: string;
  day: string;         // e.g. "Mon"
  hours: number;       // e.g. 7.5
  quality: 'Restless' | 'Good' | 'Deep';
  date?: string;       // YYYY-MM-DD
  bedtime?: string;    // HH:MM
  wakeup?: string;     // HH:MM
}

export interface WaterLog {
  id: string;
  amount: number;      // in ml, e.g. 250
  date: string;        // YYYY-MM-DD
}

export interface MealLog {
  id: string;
  name: string;        // Description of food item
  slot: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';
  calories: number;    // in kcal
  protein: number;     // in grams
  carbs: number;       // in grams
  fat: number;         // in grams
  completed: boolean;
  date?: string;       // YYYY-MM-DD
}

export interface ActivityLog {
  id: string;
  name: string;        // Activity type/name, e.g., "Strength training"
  duration: number;    // duration in minutes
  caloriesBurned: number;
  steps?: number;      // steps taken (optional)
  date: string;        // YYYY-MM-DD
}

export interface HabitDef {
  id: string;
  name: string;        // e.g., "Drink 2L Water"
  isCompletedToday: boolean;
  iconName: string;    // e.g. "droplet", "moon", "dumbbell", "brain"
  streak: number;      // current completion streak
}

export interface HealthGoal {
  id: string;
  type: string;        // e.g., "Weight loss", "Sleep"
  target: number;
  current: number;
  deadline: string;    // YYYY-MM-DD
  unit: string;        // e.g. "kg", "hrs", "ml"
}

export interface HealthInsight {
  id: string;
  type: 'success' | 'warning' | 'info';
  text: string;        // recommendation details
}

export interface HealthNotification {
  id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
}
