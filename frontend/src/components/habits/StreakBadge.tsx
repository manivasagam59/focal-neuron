import React from 'react';
import { Flame } from 'lucide-react';
import { motion } from 'framer-motion';

interface StreakBadgeProps {
  streak: number;
  size?: 'sm' | 'md' | 'lg';
}

export const StreakBadge: React.FC<StreakBadgeProps> = ({ streak, size = 'md' }) => {
  if (streak === 0) return null;

  const isHot = streak >= 7;

  const sizeClasses = {
    sm: 'px-1.5 py-0.5 text-[10px] gap-1',
    md: 'px-2.5 py-1 text-xs gap-1.5',
    lg: 'px-3 py-1.5 text-sm gap-2',
  };

  const iconSize = { sm: 10, md: 13, lg: 16 };

  return (
    <motion.div
      initial={{ scale: 0.85, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`inline-flex items-center font-bold rounded-full select-none
        ${sizeClasses[size]}
        ${isHot
          ? 'bg-amber-500/15 border border-amber-500/30 text-amber-400'
          : 'bg-orange-500/10 border border-orange-500/20 text-orange-400'
        }`}
    >
      <Flame
        size={iconSize[size]}
        className={`shrink-0 ${isHot ? 'fill-amber-400/30 animate-pulse' : 'fill-orange-400/20'}`}
      />
      <span>{streak}d</span>
    </motion.div>
  );
};
