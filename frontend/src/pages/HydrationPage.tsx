import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotebookContext } from '../context/NotebookContext';
import { HydrationSubpage } from './health/HydrationSubpage';
import type { WaterLog } from '../types/healthTypes';

export const HydrationPage: React.FC = () => {
  const { setPageTitle } = useNotebookContext();
  const navigate = useNavigate();

  useEffect(() => {
    setPageTitle("Hydration Tracker");
  }, [setPageTitle]);

  // Hydration state
  const [waterLogs, setWaterLogs] = useState<WaterLog[]>(() => {
    const saved = localStorage.getItem('fn_health_new_water');
    return saved ? JSON.parse(saved) : [
      { id: 'wt_1', amount: 500, date: new Date().toISOString().slice(0, 10) },
      { id: 'wt_2', amount: 250, date: new Date().toISOString().slice(0, 10) }
    ];
  });

  useEffect(() => {
    localStorage.setItem('fn_health_new_water', JSON.stringify(waterLogs));
  }, [waterLogs]);

  const handleAddWater = (amount: number) => {
    const newLog: WaterLog = {
      id: 'wt_' + Date.now(),
      amount,
      date: new Date().toISOString().slice(0, 10)
    };
    setWaterLogs(prev => [...prev, newLog]);
  };

  const handleResetWater = () => {
    setWaterLogs([]);
  };

  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar bg-[#0e0e11] w-full">
      <div className="max-w-6xl mx-auto px-4 md:px-10 py-8 w-full">
        <HydrationSubpage 
          waterLogs={waterLogs}
          onAddWater={handleAddWater}
          onResetWater={handleResetWater}
          setCurrentTab={() => navigate('/health')}
        />
      </div>
    </div>
  );
};
