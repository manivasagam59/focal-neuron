import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotebookContext } from '../context/NotebookContext';
import { ActivitySubpage } from './health/ActivitySubpage';
import type { ActivityLog } from '../types/healthTypes';

export const ActivityPage: React.FC = () => {
  const { setPageTitle } = useNotebookContext();
  const navigate = useNavigate();

  useEffect(() => {
    setPageTitle("Somatic Activity");
  }, [setPageTitle]);

  // Somatic Activities state
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(() => {
    const saved = localStorage.getItem('fn_health_new_activities');
    return saved ? JSON.parse(saved) : [
      { id: 'ac_1', name: 'Morning Cardio Run', duration: 35, caloriesBurned: 320, steps: 5200, date: new Date().toISOString().slice(0, 10) }
    ];
  });

  useEffect(() => {
    localStorage.setItem('fn_health_new_activities', JSON.stringify(activityLogs));
  }, [activityLogs]);

  const handleLogActivity = (name: string, type: 'Cardio' | 'Strength' | 'Flexibility' | 'Other', duration: number, caloriesBurned: number, steps?: number) => {
    const newActivity: ActivityLog = {
      id: 'ac_' + Date.now(),
      name,
      duration,
      caloriesBurned,
      steps,
      date: new Date().toISOString().slice(0, 10)
    };
    setActivityLogs(prev => [...prev, newActivity]);
  };

  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar bg-[#0e0e11] w-full">
      <div className="max-w-6xl mx-auto px-4 md:px-10 py-8 w-full">
        <ActivitySubpage 
          activityLogs={activityLogs}
          onLogActivity={handleLogActivity}
          setCurrentTab={() => navigate('/health')}
        />
      </div>
    </div>
  );
};
