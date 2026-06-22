import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotebookContext } from '../context/NotebookContext';
import { ReportsSubpage } from './health/ReportsSubpage';
import type { 
  BiometricsData, SleepEntry, WaterLog, MealLog, ActivityLog, HabitDef 
} from '../types/healthTypes';

export const ReportsPage: React.FC = () => {
  const { setPageTitle } = useNotebookContext();
  const navigate = useNavigate();

  useEffect(() => {
    setPageTitle("Health Reports");
  }, [setPageTitle]);

  // Biometrics
  const [biometrics] = useState<BiometricsData>(() => {
    const saved = localStorage.getItem('fn_health_new_biometrics');
    return saved ? JSON.parse(saved) : {
      height: 178,
      weight: 74.5,
      dob: '1998-05-27',
      gender: 'Male',
      targetWeight: 70.0,
      bodyFat: 17.5,
      muscleMass: 58.2
    };
  });

  // Sleep
  const [sleepEntries] = useState<SleepEntry[]>(() => {
    const saved = localStorage.getItem('fn_health_new_sleep');
    return saved ? JSON.parse(saved) : [
      { id: 'sl_1', day: 'Mon', hours: 7.2, quality: 'Good', date: '2026-05-25', bedtime: '23:00', wakeup: '06:12' },
      { id: 'sl_2', day: 'Tue', hours: 6.8, quality: 'Restless', date: '2026-05-26', bedtime: '23:30', wakeup: '06:18' },
      { id: 'sl_3', day: 'Wed', hours: 7.8, quality: 'Good', date: '2026-05-27', bedtime: '22:45', wakeup: '06:33' },
      { id: 'sl_4', day: 'Thu', hours: 8.2, quality: 'Deep', date: '2026-05-28', bedtime: '22:15', wakeup: '06:27' },
      { id: 'sl_5', day: 'Fri', hours: 7.5, quality: 'Good', date: '2026-05-29', bedtime: '22:50', wakeup: '06:20' }
    ];
  });

  // Hydration
  const [waterLogs] = useState<WaterLog[]>(() => {
    const saved = localStorage.getItem('fn_health_new_water');
    return saved ? JSON.parse(saved) : [
      { id: 'wt_1', amount: 500, date: new Date().toISOString().slice(0, 10) },
      { id: 'wt_2', amount: 250, date: new Date().toISOString().slice(0, 10) }
    ];
  });

  // Nutrition
  const [mealLogs] = useState<MealLog[]>(() => {
    const saved = localStorage.getItem('fn_health_new_nutrition');
    return saved ? JSON.parse(saved) : [
      { id: 'ml_1', name: 'Avocado Toast & Egg scramble', slot: 'Breakfast', calories: 420, protein: 22, carbs: 30, fat: 18, completed: true, date: new Date().toISOString().slice(0, 10) },
      { id: 'ml_2', name: 'Grilled Herb Chicken Bowl', slot: 'Lunch', calories: 580, protein: 48, carbs: 45, fat: 15, completed: false, date: new Date().toISOString().slice(0, 10) },
      { id: 'ml_3', name: 'Pan-Seared Salmon & Greens', slot: 'Dinner', calories: 520, protein: 42, carbs: 10, fat: 24, completed: false, date: new Date().toISOString().slice(0, 10) },
      { id: 'ml_4', name: 'Greek Yogurt & Honey Parfait', slot: 'Snack', calories: 180, protein: 15, carbs: 20, fat: 2, completed: false, date: new Date().toISOString().slice(0, 10) }
    ];
  });

  // Somatic Activities
  const [activityLogs] = useState<ActivityLog[]>(() => {
    const saved = localStorage.getItem('fn_health_new_activities');
    return saved ? JSON.parse(saved) : [
      { id: 'ac_1', name: 'Morning Cardio Run', duration: 35, caloriesBurned: 320, steps: 5200, date: new Date().toISOString().slice(0, 10) }
    ];
  });

  // Habits
  const [habits] = useState<HabitDef[]>(() => {
    const saved = localStorage.getItem('fn_health_new_habits');
    return saved ? JSON.parse(saved) : [
      { id: 'hb_1', name: 'Drink 2.5L Pure Water', isCompletedToday: false, iconName: 'droplet', streak: 8 },
      { id: 'hb_2', name: 'Somatic Weight Lifting', isCompletedToday: true, iconName: 'dumbbell', streak: 4 },
      { id: 'hb_3', name: '7.5 Hrs Sleep Continuity', isCompletedToday: true, iconName: 'moon', streak: 12 },
      { id: 'hb_4', name: '10 Mins Mindful Meditation', isCompletedToday: false, iconName: 'brain', streak: 2 }
    ];
  });

  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar bg-[#0e0e11] w-full">
      <div className="max-w-6xl mx-auto px-4 md:px-10 py-8 w-full">
        <ReportsSubpage 
          biometrics={biometrics}
          sleepEntries={sleepEntries}
          waterLogs={waterLogs}
          mealLogs={mealLogs}
          activityLogs={activityLogs}
          habits={habits}
          setCurrentTab={() => navigate('/health')}
        />
      </div>
    </div>
  );
};
