import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotebookContext } from '../context/NotebookContext';
import { SleepSubpage } from './health/SleepSubpage';
import type { SleepEntry } from '../types/healthTypes';

export const SleepPage: React.FC = () => {
  const { setPageTitle } = useNotebookContext();
  const navigate = useNavigate();

  useEffect(() => {
    setPageTitle("Sleep Analytics");
  }, [setPageTitle]);

  // Sync state with the same localStorage key as HealthNewPage
  const [sleepEntries, setSleepEntries] = useState<SleepEntry[]>(() => {
    const saved = localStorage.getItem('fn_health_new_sleep');
    return saved ? JSON.parse(saved) : [
      { id: 'sl_1', day: 'Mon', hours: 7.2, quality: 'Good', date: '2026-05-25', bedtime: '23:00', wakeup: '06:12' },
      { id: 'sl_2', day: 'Tue', hours: 6.8, quality: 'Restless', date: '2026-05-26', bedtime: '23:30', wakeup: '06:18' },
      { id: 'sl_3', day: 'Wed', hours: 7.8, quality: 'Good', date: '2026-05-27', bedtime: '22:45', wakeup: '06:33' },
      { id: 'sl_4', day: 'Thu', hours: 8.2, quality: 'Deep', date: '2026-05-28', bedtime: '22:15', wakeup: '06:27' },
      { id: 'sl_5', day: 'Fri', hours: 7.5, quality: 'Good', date: '2026-05-29', bedtime: '22:50', wakeup: '06:20' }
    ];
  });

  useEffect(() => {
    localStorage.setItem('fn_health_new_sleep', JSON.stringify(sleepEntries));
  }, [sleepEntries]);

  const handleLogSleep = (hours: number, quality: 'Restless' | 'Good' | 'Deep', bedtime: string, wakeup: string) => {
    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const currentDay = weekdays[new Date().getDay()];
    const newEntry: SleepEntry = {
      id: 'sl_' + Date.now(),
      day: currentDay,
      hours,
      quality,
      date: new Date().toISOString().slice(0, 10),
      bedtime,
      wakeup
    };
    setSleepEntries(prev => {
      const filtered = prev.filter(s => s.day !== currentDay);
      return [...filtered, newEntry];
    });
  };

  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar bg-[#0e0e11] w-full">
      <div className="max-w-6xl mx-auto px-4 md:px-10 py-8 w-full">
        <SleepSubpage 
          sleepEntries={sleepEntries}
          onLogSleep={handleLogSleep}
          setCurrentTab={() => navigate('/health')}
        />
      </div>
    </div>
  );
};
