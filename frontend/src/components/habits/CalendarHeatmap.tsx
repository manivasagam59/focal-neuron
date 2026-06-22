import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { HABIT_COLOR_MAP } from '../../types/habitTypes';
import type { HabitColor } from '../../types/habitTypes';

interface CalendarHeatmapProps {
  habitId: string;
  logs: Array<{ date: string; completed: boolean; count?: number }>;
  color: HabitColor;
  goal?: number;
  year: number;
}

export const CalendarHeatmap: React.FC<CalendarHeatmapProps> = ({
  habitId,
  logs,
  color,
  goal,
  year,
}) => {
  const accent = HABIT_COLOR_MAP[color].accent;

  // Build a map: date -> intensity 0..3
  const logMap = useMemo(() => {
    const m: Record<string, number> = {};
    for (const log of logs) {
      if (!log.completed) { m[log.date] = 0; continue; }
      if (goal && log.count !== undefined) {
        const ratio = log.count / goal;
        m[log.date] = ratio >= 1 ? 3 : ratio >= 0.5 ? 2 : 1;
      } else {
        m[log.date] = 3;
      }
    }
    return m;
  }, [logs, goal, habitId]);

  // Build grid: Jan 1st to Dec 31st of selected year aligned to Sunday-Saturday
  const cells = useMemo(() => {
    const arr: { date: string; intensity: number; col: number; row: number }[] = [];

    const jan1 = new Date(year, 0, 1);
    const startDay = jan1.getDay(); // 0=Sun
    const startDate = new Date(jan1);
    startDate.setDate(jan1.getDate() - startDay); // Go back to Sunday

    const dec31 = new Date(year, 11, 31);
    const endDay = dec31.getDay(); // 6=Sat
    const endDate = new Date(dec31);
    endDate.setDate(dec31.getDate() + (6 - endDay)); // Go forward to Saturday

    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    for (let i = 0; i < totalDays; i++) {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + i);
      const ds = d.toISOString().slice(0, 10);
      const dayOfWeek = d.getDay(); // 0=Sun
      const week = Math.floor(i / 7);
      arr.push({ date: ds, intensity: logMap[ds] ?? -1, col: week, row: dayOfWeek });
    }
    return arr;
  }, [year, logMap]);

  const cols = Math.ceil(cells.length / 7);

  const intensityColor = (intensity: number) => {
    if (intensity === -1) return '#1e1f20'; // no data (future/not scheduled)
    if (intensity === 0)  return '#2a2b2f'; // scheduled but missed
    const opacities = ['', '33', '66', 'cc'];
    return accent + opacities[intensity];
  };

  const dayLabels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="overflow-x-auto pb-1">
      <div className="flex gap-0.5 min-w-max">
        {/* Day labels column */}
        <div className="flex flex-col gap-0.5 mr-1">
          <div className="h-3" /> {/* spacer for month label row */}
          {dayLabels.map((d, i) => (
            <div key={i} className="h-3 w-3 flex items-center justify-center text-[9px] text-gray-600 font-medium">
              {i % 2 === 1 ? d : ''}
            </div>
          ))}
        </div>

        {/* Week columns */}
        {Array.from({ length: cols }).map((_, col) => {
          const cellsInCol = cells.filter(c => c.col === col);
          return (
            <div key={col} className="flex flex-col gap-0.5">
              {/* Month label on first cell of month */}
              <div className="h-3 text-[9px] text-gray-600 font-medium flex items-center">
                {col === 0
                  ? 'Jan'
                  : (cellsInCol[0] && new Date(cellsInCol[0].date + 'T00:00').getDate() <= 7
                      ? new Date(cellsInCol[0].date + 'T00:00').toLocaleString('default', { month: 'short' }).slice(0, 3)
                      : '')}
              </div>
              {/* 7 rows per column */}
              {Array.from({ length: 7 }).map((_, row) => {
                const cell = cellsInCol.find(c => c.row === row);
                if (!cell) {
                  return <div key={row} className="w-3 h-3" />;
                }
                return (
                  <motion.div
                    key={row}
                    whileHover={{ scale: 1.4 }}
                    title={`${cell.date}: ${cell.intensity > 0 ? 'Completed' : cell.intensity === 0 ? 'Missed' : 'No data'}`}
                    className="w-3 h-3 rounded-[2px] cursor-default transition-colors duration-100"
                    style={{
                      backgroundColor: intensityColor(cell.intensity),
                      boxShadow: cell.date === today ? `0 0 0 1px ${accent}` : undefined,
                    }}
                  />
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
};
