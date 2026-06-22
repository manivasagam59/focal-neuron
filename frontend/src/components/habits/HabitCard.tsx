import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Minus, Plus, Trash2, Edit3 } from 'lucide-react';
import type { Habit, HabitLog } from '../../types/habitTypes';
import { HABIT_COLOR_MAP, CATEGORY_META } from '../../types/habitTypes';
import { StreakBadge } from './StreakBadge';
import { getHabitIcon } from '../../utils/habitIconHelper';

interface HabitCardProps {
  habit: Habit;
  log: HabitLog | undefined;
  streak: number;
  date: string;
  onToggle: () => void;
  onSetCount: (count: number) => void;
  onEdit: () => void;
  onDelete: () => void;
}

export const HabitCard: React.FC<HabitCardProps> = ({
  habit,
  log,
  streak,
  date,
  onToggle,
  onSetCount,
  onEdit,
  onDelete,
}) => {
  const colors = HABIT_COLOR_MAP[habit.color as keyof typeof HABIT_COLOR_MAP] ?? HABIT_COLOR_MAP.slate;
  const catMeta = CATEGORY_META[habit.category];
  const isCompleted = log?.completed ?? false;
  const currentCount = log?.count ?? 0;
  const isQuantified = !!habit.goal;
  const isToday = date === new Date().toISOString().slice(0, 10);

  const handleIncrement = () => {
    const next = Math.min((currentCount) + 1, (habit.goal ?? 99));
    onSetCount(next);
  };

  const handleDecrement = () => {
    const next = Math.max(0, currentCount - 1);
    onSetCount(next);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className={`group relative flex items-center gap-4 px-4 py-4 rounded-2xl border transition-all duration-200
        ${isCompleted
          ? `${colors.bg} ${colors.border} shadow-lg ${colors.glow}`
          : 'bg-[#131314]/70 border-[#2b2c2f] hover:border-[#3c4043] hover:bg-[#1a1b1e]'
        }`}
    >
      {/* Left accent bar */}
      <div
        className="absolute left-0 top-3 bottom-3 w-[3px] rounded-full transition-all duration-300"
        style={{ backgroundColor: isCompleted ? colors.accent : '#2b2c2f' }}
      />

      {/* Icon */}
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-all duration-200
        ${isCompleted ? colors.bg : 'bg-[#1e1f20]'} border ${isCompleted ? colors.border : 'border-[#2b2c2f]'}`}>
        <span className="flex shrink-0">
          {getHabitIcon(habit.icon, 20, isCompleted ? colors.text : 'text-gray-400')}
        </span>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className={`text-sm font-semibold truncate transition-colors duration-200 ${isCompleted ? 'text-white' : 'text-[#c4c7c5]'}`}>
            {habit.title}
          </h3>
          <span className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full border shrink-0
            ${colors.bg} ${colors.border} ${colors.text}`}>
            {catMeta.label}
          </span>
          {streak > 0 && <StreakBadge streak={streak} size="sm" />}
        </div>

        {habit.description && (
          <p className="text-[11px] text-gray-500 mt-0.5 truncate">{habit.description}</p>
        )}

        {/* Quantified progress bar */}
        {isQuantified && habit.goal && (
          <div className="mt-2 flex items-center gap-2">
            <div className="flex-1 h-1 bg-[#2b2c2f] rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: colors.accent }}
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, (currentCount / habit.goal) * 100)}%` }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
              />
            </div>
            <span className="text-[11px] text-gray-500 shrink-0">
              {currentCount}/{habit.goal} {habit.goalUnit}
            </span>
          </div>
        )}
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Edit / Delete — visible on hover */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <button
            onClick={onEdit}
            className="p-1.5 rounded-lg text-gray-600 hover:text-gray-300 hover:bg-[#28292a] transition-all cursor-pointer"
            title="Edit habit"
          >
            <Edit3 size={13} />
          </button>
          <button
            onClick={onDelete}
            className="p-1.5 rounded-lg text-gray-600 hover:text-red-400 hover:bg-[#28292a] transition-all cursor-pointer"
            title="Delete habit"
          >
            <Trash2 size={13} />
          </button>
        </div>

        {/* Quantified counter or simple toggle */}
        {isQuantified && isToday ? (
          <div className="flex items-center gap-1">
            <button
              onClick={handleDecrement}
              disabled={currentCount === 0}
              className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#1e1f20] border border-[#2b2c2f] hover:border-[#3c4043] text-gray-400 hover:text-white transition-all cursor-pointer disabled:opacity-30"
            >
              <Minus size={12} />
            </button>
            <span className={`text-sm font-bold w-6 text-center ${colors.text}`}>{currentCount}</span>
            <button
              onClick={handleIncrement}
              disabled={currentCount >= (habit.goal ?? 99)}
              className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#1e1f20] border border-[#2b2c2f] hover:border-[#3c4043] text-gray-400 hover:text-white transition-all cursor-pointer disabled:opacity-30"
            >
              <Plus size={12} />
            </button>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.button
              key={isCompleted ? 'done' : 'todo'}
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={onToggle}
              className={`w-9 h-9 rounded-xl border-2 flex items-center justify-center transition-all duration-200 cursor-pointer
                ${isCompleted
                  ? `border-transparent shadow-lg`
                  : 'border-[#3c4043] hover:border-gray-400 bg-[#1e1f20]'
                }`}
              style={isCompleted ? { backgroundColor: colors.accent } : {}}
              title={isCompleted ? 'Mark as incomplete' : 'Mark as complete'}
            >
              {isCompleted && (
                <Check size={16} className="text-white" strokeWidth={3} />
              )}
            </motion.button>
          </AnimatePresence>
        )}
      </div>
    </motion.div>
  );
};
