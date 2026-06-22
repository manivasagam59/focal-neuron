import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  ShieldCheck, RotateCcw, ChevronLeft, Save, Scale,
  Heart, Info, Clock, Award, Sparkles, User
} from 'lucide-react';
import type { BiometricsData } from '../../types/healthTypes';

interface ProfileSubpageProps {
  biometrics: BiometricsData;
  onSaveBiometrics: (data: BiometricsData) => void;
  setCurrentTab: (tab: string) => void;
}

export const ProfileSubpage: React.FC<ProfileSubpageProps> = ({
  biometrics,
  onSaveBiometrics,
  setCurrentTab
}) => {
  const [height, setHeight] = useState(biometrics.height);
  const [weight, setWeight] = useState(biometrics.weight);
  const [dob, setDob] = useState(biometrics.dob);
  const [gender, setGender] = useState(biometrics.gender);
  const [targetWeight, setTargetWeight] = useState(biometrics.targetWeight);
  const [bodyFat, setBodyFat] = useState(biometrics.bodyFat || 18);
  const [muscle, setMuscle] = useState(biometrics.muscleMass || 55);

  const calculatedAge = useMemo(() => {
    if (!dob) return 28;
    const today = new Date();
    const birth = new Date(dob);
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  }, [dob]);

  // Automated BMR & TDEE Calculations
  const calculators = useMemo(() => {
    // Mifflin-St Jeor Equation
    const bmrVal = Math.round(10 * weight + 6.25 * height - 5 * calculatedAge + (gender === 'Male' ? 5 : -161));
    const tdeeVal = Math.round(bmrVal * 1.375); // moderate activity scale multiplier
    return { bmr: bmrVal, tdee: tdeeVal };
  }, [weight, height, calculatedAge, gender]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveBiometrics({
      height,
      weight,
      dob,
      gender,
      targetWeight,
      bodyFat,
      muscleMass: muscle
    });
  };

  return (
    <div className="space-y-6">
      
      {/* Top sticky bar */}
      <div className="flex items-center justify-between pb-3 border-b border-[#1e1f20]">
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setCurrentTab('dashboard')}
            className="p-2 hover:bg-[#18191c] rounded-xl text-gray-400 hover:text-white transition-all cursor-pointer"
          >
            <ChevronLeft size={16} />
          </button>
          <div>
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <ShieldCheck size={18} className="text-blue-400 shrink-0" />
              <span>Biometric Health Profile</span>
            </h2>
            <p className="text-[10px] text-gray-500 mt-0.5">Control biometric inputs and calibrate daily macro estimators</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Profile biometrics form */}
        <div className="lg:col-span-2 bg-[#131314] border border-[#2b2c2f] rounded-3xl p-6 shadow-xl space-y-5">
          <div className="flex justify-between items-center pb-2 border-b border-[#1e1f20]">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <User size={14} className="text-blue-400" />
              <span>Calibrate Biometrics Parameters</span>
            </h3>
            <span className="text-[9px] font-bold text-gray-500 uppercase">Calculates dynamic age</span>
          </div>

          <form onSubmit={handleSave} className="space-y-5 text-xs font-semibold">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Height */}
              <div className="space-y-1.5">
                <span className="block text-[9px] font-extrabold text-gray-500 uppercase tracking-wider">Height (cm)</span>
                <input type="number" value={height} onChange={e => setHeight(Number(e.target.value))} className="w-full bg-[#18191c] border border-[#2b2c2f] focus:border-blue-500 rounded-xl px-3 py-2 text-white focus:outline-none" required />
              </div>

              {/* Current Weight */}
              <div className="space-y-1.5">
                <span className="block text-[9px] font-extrabold text-gray-500 uppercase tracking-wider">Current Weight (kg)</span>
                <input type="number" value={weight} onChange={e => setWeight(Number(e.target.value))} className="w-full bg-[#18191c] border border-[#2b2c2f] focus:border-blue-500 rounded-xl px-3 py-2 text-white focus:outline-none" required />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* DOB */}
              <div className="space-y-1.5">
                <span className="block text-[9px] font-extrabold text-gray-500 uppercase tracking-wider">Date of Birth (DOB)</span>
                <input type="date" value={dob} onChange={e => setDob(e.target.value)} className="w-full bg-[#18191c] border border-[#2b2c2f] focus:border-blue-500 rounded-xl px-3 py-2 text-white focus:outline-none" required />
              </div>

              {/* Target Weight */}
              <div className="space-y-1.5">
                <span className="block text-[9px] font-extrabold text-gray-500 uppercase tracking-wider">Target Weight Goal (kg)</span>
                <input type="number" value={targetWeight} onChange={e => setTargetWeight(Number(e.target.value))} className="w-full bg-[#18191c] border border-[#2b2c2f] focus:border-blue-500 rounded-xl px-3 py-2 text-white focus:outline-none" required />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Body Fat */}
              <div className="space-y-1.5">
                <span className="block text-[9px] font-extrabold text-gray-500 uppercase tracking-wider">Body Fat (%)</span>
                <input type="number" value={bodyFat} onChange={e => setBodyFat(Number(e.target.value))} className="w-full bg-[#18191c] border border-[#2b2c2f] focus:border-blue-500 rounded-xl px-3 py-2 text-white focus:outline-none" />
              </div>

              {/* Muscle Mass */}
              <div className="space-y-1.5">
                <span className="block text-[9px] font-extrabold text-gray-500 uppercase tracking-wider">Skeletal Muscle (kg)</span>
                <input type="number" value={muscle} onChange={e => setMuscle(Number(e.target.value))} className="w-full bg-[#18191c] border border-[#2b2c2f] focus:border-blue-500 rounded-xl px-3 py-2 text-white focus:outline-none" />
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-[9px] font-extrabold text-gray-500 uppercase tracking-wider">Gender Orientation</span>
              <div className="grid grid-cols-3 gap-2">
                {['Male', 'Female', 'Other'].map(g => {
                  const isSel = gender === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGender(g)}
                      className={`py-2 rounded-xl border font-bold cursor-pointer transition-all select-none text-center ${
                        isSel
                          ? 'bg-blue-500/10 border-blue-500 text-blue-400'
                          : 'bg-[#18191c] border-[#2b2c2f] text-gray-400 hover:text-white'
                      }`}
                    >
                      {g}
                    </button>
                  );
                })}
              </div>
            </div>

            <button 
              type="submit"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow active:scale-95 text-center shrink-0 flex items-center justify-center gap-1.5"
            >
              <Save size={14} />
              <span>Save Calibrated Parameters</span>
            </button>
          </form>
        </div>

        {/* Target calculators widget */}
        <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-6 shadow-xl space-y-4 flex flex-col justify-between h-[30.5rem]">
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles size={14} className="text-blue-400" />
              <span>Automated Macro Recommendations</span>
            </h3>
            <p className="text-[9px] text-gray-500 mt-0.5">Estimated values computed based on biometrics inputs</p>
          </div>

          <div className="space-y-4 my-auto">
            <div className="p-3 bg-[#18191c] rounded-2xl border border-[#222225] text-center">
              <span className="text-[9px] font-extrabold uppercase text-gray-500">Basal Metabolic Rate (BMR)</span>
              <span className="text-xl font-black text-white block mt-1.5">{calculators.bmr} kcal/day</span>
              <span className="text-[8px] text-gray-500 font-bold block mt-1">Skeletal cellular energy limit</span>
            </div>

            <div className="p-3 bg-[#18191c] rounded-2xl border border-[#222225] text-center">
              <span className="text-[9px] font-extrabold uppercase text-gray-500">Total Daily Energy Expenditure</span>
              <span className="text-xl font-black text-blue-400 block mt-1.5">{calculators.tdee} kcal/day</span>
              <span className="text-[8px] text-gray-500 font-bold block mt-1">Moderate activity exercise multiplier</span>
            </div>
          </div>

          <div className="bg-[#18191c] border border-[#222225] rounded-2xl p-3 flex gap-2.5 items-start select-none">
            <Info size={14} className="text-blue-400 shrink-0 mt-0.5" />
            <span className="text-[9px] text-gray-400 leading-relaxed font-semibold">
              Daily recommended calorie target is estimated at <strong>{calculators.tdee} kcal</strong>. Target protein density is <strong>140g</strong>.
            </span>
          </div>
        </div>

      </div>

    </div>
  );
};
