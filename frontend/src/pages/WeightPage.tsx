import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotebookContext } from '../context/NotebookContext';
import { WeightSubpage } from './health/WeightSubpage';
import type { BiometricsData } from '../types/healthTypes';

export const WeightPage: React.FC = () => {
  const { setPageTitle } = useNotebookContext();
  const navigate = useNavigate();

  useEffect(() => {
    setPageTitle("Weight Journey");
  }, [setPageTitle]);

  // Sync state with the same localStorage key as HealthNewPage
  const [biometrics, setBiometrics] = useState<BiometricsData>(() => {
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

  useEffect(() => {
    localStorage.setItem('fn_health_new_biometrics', JSON.stringify(biometrics));
  }, [biometrics]);

  const handleUpdateWeight = (weight: number, target: number) => {
    setBiometrics(prev => ({ ...prev, weight, targetWeight: target }));
  };

  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar bg-[#0e0e11] w-full">
      <div className="max-w-6xl mx-auto px-4 md:px-10 py-8 w-full">
        <WeightSubpage 
          biometrics={biometrics}
          onUpdateWeight={handleUpdateWeight}
          setCurrentTab={() => navigate('/health')}
        />
      </div>
    </div>
  );
};
