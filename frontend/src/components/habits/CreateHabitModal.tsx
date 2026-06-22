import React, { useState, useEffect } from 'react';
import { X, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Habit, HabitCategory, HabitColor, HabitFrequency } from '../../types/habitTypes';
import { CATEGORY_META, HABIT_COLOR_MAP } from '../../types/habitTypes';
import { getHabitIcon, availableHabitIconsList } from '../../utils/habitIconHelper';

const DAY_LABELS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

interface CreateHabitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (habit: Omit<Habit, 'id' | 'createdAt'>) => void;
  editing?: Habit | null;
}

export const CreateHabitModal: React.FC<CreateHabitModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editing,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('star');
  const [color, setColor] = useState<HabitColor>('emerald');
  const [category, setCategory] = useState<HabitCategory>('other');
  const [frequency, setFrequency] = useState<HabitFrequency>('daily');
  const [targetDays, setTargetDays] = useState<number[]>([1,2,3,4,5]);
  const [isQuantified, setIsQuantified] = useState(false);
  const [goal, setGoal] = useState(5);
  const [goalUnit, setGoalUnit] = useState('times');

  // Populate fields when editing
  useEffect(() => {
    if (editing) {
      setTitle(editing.title);
      setDescription(editing.description ?? '');
      setIcon(editing.icon);
      setColor(editing.color as HabitColor);
      setCategory(editing.category);
      setFrequency(editing.frequency);
      setTargetDays(editing.targetDays ?? [1,2,3,4,5]);
      setIsQuantified(!!editing.goal);
      setGoal(editing.goal ?? 5);
      setGoalUnit(editing.goalUnit ?? 'times');
    } else {
      setTitle(''); setDescription(''); setIcon('star'); setColor('emerald');
      setCategory('other'); setFrequency('daily'); setTargetDays([1,2,3,4,5]);
      setIsQuantified(false); setGoal(5); setGoalUnit('times');
    }
  }, [editing, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      title: title.trim(),
      description: description.trim() || undefined,
      icon,
      color,
      category,
      frequency,
      targetDays: frequency !== 'daily' ? targetDays : undefined,
      goal: isQuantified ? goal : undefined,
      goalUnit: isQuantified ? goalUnit : undefined,
    });
    onClose();
  };

  const toggleDay = (d: number) => {
    setTargetDays(prev =>
      prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d]
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#060608]/80 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ type: 'spring', duration: 0.35, bounce: 0.12 }}
            className="relative z-10 w-full max-w-xl bg-[#0e0e11] border border-[#2b2c2f] rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-7 py-5 border-b border-[#1e1f20] shrink-0">
              <div className="flex items-center gap-2.5">
                <Sparkles size={18} className="text-emerald-400" />
                <h2 className="text-base font-bold text-white">
                  {editing ? 'Edit Habit' : 'Create New Habit'}
                </h2>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 hover:bg-[#28292a] rounded-xl text-gray-400 hover:text-white transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Scrollable body */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto custom-scrollbar px-7 py-6 space-y-5">

              {/* Icon picker */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Icon</label>
                <div className="grid grid-cols-6 sm:grid-cols-10 gap-2">
                  {availableHabitIconsList.map(ico => (
                    <button
                      key={ico.key}
                      type="button"
                      title={ico.label}
                      onClick={() => setIcon(ico.key)}
                      className={`aspect-square rounded-xl border flex items-center justify-center transition-all cursor-pointer
                        ${icon === ico.key 
                          ? 'border-emerald-500 bg-[#0e1f18] scale-105 shadow-md shadow-emerald-950/20' 
                          : 'border-[#2b2c2f] bg-[#1e1f20] hover:border-[#3c4043]'}`}
                    >
                      {getHabitIcon(ico.key, 20, icon === ico.key ? 'text-emerald-400' : 'text-[#c4c7c5]')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Title *</label>
                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. Morning Jog"
                  required
                  className="w-full bg-[#131314] border border-[#2b2c2f] focus:border-emerald-500 rounded-2xl px-4 py-3 text-sm text-white focus:outline-none placeholder-gray-600 transition-all"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Description</label>
                <input
                  type="text"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Optional short note"
                  className="w-full bg-[#131314] border border-[#2b2c2f] focus:border-emerald-500 rounded-2xl px-4 py-3 text-sm text-white focus:outline-none placeholder-gray-600 transition-all"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Category</label>
                <div className="flex flex-wrap gap-2">
                  {(Object.entries(CATEGORY_META) as [HabitCategory, typeof CATEGORY_META[HabitCategory]][]).map(([key, meta]) => {
                    const clr = HABIT_COLOR_MAP[meta.color];
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => { setCategory(key); setColor(meta.color); }}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer
                          ${category === key ? `${clr.bg} ${clr.border} ${clr.text}` : 'bg-[#1e1f20] border-[#2b2c2f] text-gray-400 hover:border-[#3c4043]'}`}
                      >
                        <span className="flex shrink-0">{getHabitIcon(meta.defaultIcon, 14, category === key ? clr.text : 'text-gray-400')}</span>
                        <span>{meta.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Color accent */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Color</label>
                <div className="flex gap-2">
                  {(Object.keys(HABIT_COLOR_MAP) as HabitColor[]).map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      title={c}
                      className={`w-7 h-7 rounded-full border-2 transition-all cursor-pointer ${color === c ? 'scale-125 border-white' : 'border-transparent opacity-70 hover:opacity-100'}`}
                      style={{ backgroundColor: HABIT_COLOR_MAP[c].accent }}
                    />
                  ))}
                </div>
              </div>

              {/* Frequency */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Frequency</label>
                <div className="flex gap-2">
                  {(['daily','weekly','custom'] as HabitFrequency[]).map(f => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setFrequency(f)}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold border capitalize transition-all cursor-pointer
                        ${frequency === f ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400' : 'bg-[#1e1f20] border-[#2b2c2f] text-gray-400 hover:border-[#3c4043]'}`}
                    >
                      {f}
                    </button>
                  ))}
                </div>

                {frequency !== 'daily' && (
                  <div className="flex gap-1.5 mt-3">
                    {DAY_LABELS.map((d, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => toggleDay(i)}
                        className={`flex-1 py-1.5 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer
                          ${targetDays.includes(i) ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400' : 'bg-[#1e1f20] border-[#2b2c2f] text-gray-500 hover:border-[#3c4043]'}`}
                      >
                        {d[0]}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Quantified goal */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Quantified Goal</label>
                  <button
                    type="button"
                    onClick={() => setIsQuantified(v => !v)}
                    className={`relative w-10 h-5 rounded-full transition-colors cursor-pointer ${isQuantified ? 'bg-emerald-500' : 'bg-[#2b2c2f]'}`}
                  >
                    <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${isQuantified ? 'left-5' : 'left-0.5'}`} />
                  </button>
                </div>
                {isQuantified && (
                  <div className="flex gap-2 mt-2">
                    <input
                      type="number"
                      min={1}
                      value={goal}
                      onChange={e => setGoal(Number(e.target.value))}
                      className="w-20 bg-[#131314] border border-[#2b2c2f] focus:border-emerald-500 rounded-xl px-3 py-2 text-sm text-white focus:outline-none text-center"
                    />
                    <input
                      type="text"
                      value={goalUnit}
                      onChange={e => setGoalUnit(e.target.value)}
                      placeholder="unit (glasses, pages…)"
                      className="flex-1 bg-[#131314] border border-[#2b2c2f] focus:border-emerald-500 rounded-xl px-3 py-2 text-sm text-white focus:outline-none placeholder-gray-600"
                    />
                  </div>
                )}
              </div>
            </form>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 px-7 py-4 border-t border-[#1e1f20] shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-xs font-semibold text-gray-400 hover:text-white hover:bg-[#1c1d22] rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form=""
                onClick={handleSubmit}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-900/30"
              >
                {editing ? 'Save Changes' : 'Create Habit'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
