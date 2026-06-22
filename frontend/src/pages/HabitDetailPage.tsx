import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, 
  Flame, 
  Trophy, 
  Calendar, 
  CheckCircle, 
  Percent, 
  Goal, 
  Edit3, 
  Trash2, 
  Clock,
  Sparkles,
  CheckCircle2,
  XCircle,
  MinusCircle
} from 'lucide-react';
import { useHabitContext, todayStr } from '../context/HabitContext';
import { CalendarHeatmap } from '../components/habits/CalendarHeatmap';
import { CreateHabitModal } from '../components/habits/CreateHabitModal';
import { ConfirmationModal } from '../components/ConfirmationModal';
import { StreakBadge } from '../components/habits/StreakBadge';
import { CATEGORY_META, HABIT_COLOR_MAP } from '../types/habitTypes';
import type { HabitCategory, HabitColor } from '../types/habitTypes';
import { getHabitIcon } from '../utils/habitIconHelper';

// Helper for checking if habit is scheduled on a given date
function isScheduledOn(habit: any, date: Date): boolean {
  if (habit.frequency === 'daily') return true;
  const day = date.getDay(); // 0 = Sunday
  return (habit.targetDays ?? []).includes(day);
}

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const HabitDetailPage: React.FC = () => {
  const { habitId } = useParams<{ habitId: string }>();
  const navigate = useNavigate();
  const { habits, logs, getStats, updateHabit, deleteHabit } = useHabitContext();

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const currentYear = useMemo(() => new Date().getFullYear(), []);
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);

  const yearsList = useMemo(() => {
    const list = [];
    const cYear = new Date().getFullYear();
    for (let y = cYear; y >= cYear - 4; y--) {
      list.push(y);
    }
    return list;
  }, []);

  // Find the current habit
  const habit = useMemo(() => habits.find(h => h.id === habitId), [habits, habitId]);

  // Navigate back to stats if habit deleted or not found
  if (!habit) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-[#0e0e11] text-center">
        <Sparkles size={40} className="text-gray-700 mb-3" />
        <h2 className="text-lg font-bold text-white">Habit not found</h2>
        <p className="text-sm text-gray-500 mt-1 mb-4">This habit may have been deleted or is unavailable.</p>
        <button
          onClick={() => navigate('/stats')}
          className="px-5 py-2.5 bg-[#1e1f20] border border-[#2b2c2f] rounded-xl text-xs font-semibold text-[#e3e3e3] hover:bg-[#28292a]"
        >
          Back to Analytics
        </button>
      </div>
    );
  }

  const colors = HABIT_COLOR_MAP[habit.color as HabitColor] ?? HABIT_COLOR_MAP.slate;
  const catMeta = CATEGORY_META[habit.category as HabitCategory];
  const stats = getStats(habit.id);
  const habitLogs = logs.filter(l => l.habitId === habit.id);

  // Compile history logs for the last 14 days
  const recentLogsHistory = useMemo(() => {
    const list = [];
    const today = new Date();
    for (let i = 0; i < 14; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const ds = d.toISOString().slice(0, 10);
      const log = logs.find(l => l.habitId === habit.id && l.date === ds);
      const isScheduled = isScheduledOn(habit, d);
      
      list.push({
        date: d,
        dateStr: ds,
        completed: log?.completed ?? false,
        count: log?.count,
        isScheduled,
      });
    }
    return list;
  }, [logs, habit]);

  const handleSaveHabit = (data: Omit<any, 'id' | 'createdAt'>) => {
    updateHabit({
      ...habit,
      ...data
    });
  };

  const handleDeleteConfirm = () => {
    deleteHabit(habit.id);
    navigate('/stats');
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#0e0e11] custom-scrollbar">
      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-6 w-full">
        
        {/* Back Link */}
        <button
          onClick={() => navigate('/stats')}
          className="flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-white transition-colors cursor-pointer group uppercase tracking-widest"
        >
          <ChevronLeft size={16} className="transform transition-transform duration-200 group-hover:-translate-x-0.5" />
          Back to Analytics
        </button>

        {/* Dynamic Accent Header Card */}
        <div 
          className="p-6 sm:p-8 rounded-3xl border relative overflow-hidden flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
          style={{ 
            backgroundColor: '#131314', 
            borderColor: colors.accent + '25',
            boxShadow: `0 8px 30px ${colors.accent}05`
          }}
        >
          {/* Subtle colored mesh background glow */}
          <div 
            className="absolute -right-24 -top-24 w-48 h-48 rounded-full blur-[100px] pointer-events-none opacity-40"
            style={{ backgroundColor: colors.accent }}
          />

          <div className="flex items-center gap-4 min-w-0">
            {/* Accented Icon container */}
            <div 
              className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border shadow-lg"
              style={{ 
                backgroundColor: colors.accent + '15', 
                borderColor: colors.accent + '35',
                boxShadow: `0 4px 15px ${colors.accent}12`
              }}
            >
              {getHabitIcon(habit.icon, 26, colors.text)}
            </div>
            
            <div className="min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl font-semibold text-white leading-tight truncate">{habit.title}</h1>
                <span className={`text-[10px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded-full border shrink-0 ${colors.bg} ${colors.border} ${colors.text}`}>
                  {catMeta.label}
                </span>
                {stats.currentStreak > 0 && <StreakBadge streak={stats.currentStreak} size="sm" />}
              </div>
              {habit.description ? (
                <p className="text-xs text-gray-400 mt-1">{habit.description}</p>
              ) : (
                <p className="text-xs text-gray-500 mt-1 italic">No description provided</p>
              )}
            </div>
          </div>

          {/* Header Action Modals triggers */}
          <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
            <button
              onClick={() => setIsEditOpen(true)}
              className="p-2.5 rounded-xl bg-[#1e1f20] hover:bg-[#28292a] border border-[#2b2c2f] hover:border-[#3c4043] transition-colors cursor-pointer text-gray-400 hover:text-white"
              title="Edit Habit Settings"
            >
              <Edit3 size={15} />
            </button>
            <button
              onClick={() => setIsDeleteOpen(true)}
              className="p-2.5 rounded-xl bg-[#1e1f20] hover:bg-red-500/10 border border-[#2b2c2f] hover:border-red-500/20 text-gray-400 hover:text-red-400 transition-colors cursor-pointer"
              title="Delete Habit Permanently"
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>

        {/* Stats Metrics Cards Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          
          {/* Current Streak */}
          <div className="bg-[#131314] border border-[#2b2c2f] p-4 rounded-2xl flex flex-col gap-1.5 relative overflow-hidden">
            <div className="flex items-center justify-between text-gray-500">
              <span className="text-[10px] font-bold uppercase tracking-wider">Current Streak</span>
              <Flame size={14} className={stats.currentStreak > 0 ? 'text-[#f59e0b]' : 'text-gray-600'} />
            </div>
            <span className="text-2xl font-semibold text-white">{stats.currentStreak}d</span>
            <span className="text-[10px] text-gray-500">keep it up!</span>
          </div>

          {/* Best Streak */}
          <div className="bg-[#131314] border border-[#2b2c2f] p-4 rounded-2xl flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-gray-500">
              <span className="text-[10px] font-bold uppercase tracking-wider">Best Streak</span>
              <Trophy size={14} className={stats.bestStreak > 0 ? 'text-violet-400' : 'text-gray-600'} />
            </div>
            <span className="text-2xl font-semibold text-white">{stats.bestStreak}d</span>
            <span className="text-[10px] text-gray-500">personal best</span>
          </div>

          {/* Completion Rate */}
          <div className="bg-[#131314] border border-[#2b2c2f] p-4 rounded-2xl flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-gray-500">
              <span className="text-[10px] font-bold uppercase tracking-wider">30d Rate</span>
              <Percent size={14} className="text-emerald-400" />
            </div>
            <span className="text-2xl font-semibold text-white">{stats.completionRate30}%</span>
            <span className="text-[10px] text-gray-500">last 30 days scheduled</span>
          </div>

          {/* Total Completions */}
          <div className="bg-[#131314] border border-[#2b2c2f] p-4 rounded-2xl flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-gray-500">
              <span className="text-[10px] font-bold uppercase tracking-wider">Total Done</span>
              <CheckCircle size={14} className="text-blue-400" />
            </div>
            <span className="text-2xl font-semibold text-white">{stats.totalCompletions}</span>
            <span className="text-[10px] text-gray-500">all-time logs count</span>
          </div>
        </div>

        {/* Schedule & Habit Config Details */}
        <div className="bg-[#131314] border border-[#2b2c2f] p-5 sm:p-6 rounded-3xl space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-500">Target Settings</h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            {/* Frequency Schedule */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400">
                <Clock size={14} />
                <span>Frequency & Schedule</span>
              </div>
              <p className="text-sm font-bold text-white capitalize">{habit.frequency} routine</p>
              
              {/* Target days selector visualisation */}
              {habit.frequency !== 'daily' && habit.targetDays && (
                <div className="flex gap-1.5 mt-2">
                  {DAY_LABELS.map((d, i) => {
                    const isScheduled = (habit.targetDays ?? []).includes(i);
                    return (
                      <div
                        key={i}
                        title={`${d} is ${isScheduled ? 'scheduled' : 'not scheduled'}`}
                        className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-bold border transition-colors
                          ${isScheduled 
                            ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400' 
                            : 'bg-[#18181a] border-[#222225] text-gray-600'
                          }`}
                      >
                        {d[0]}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Habit Goal Target */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400">
                <Goal size={14} />
                <span>Metric Goal Targets</span>
              </div>
              {habit.goal ? (
                <div>
                  <p className="text-sm font-bold text-white">
                    {habit.goal} {habit.goalUnit}
                  </p>
                  <p className="text-[10px] text-gray-500 mt-1 leading-normal">
                    This is a quantified habit. progress bars and completed parameters calculate against this absolute goal target.
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-sm font-bold text-white">Yes / No Habit</p>
                  <p className="text-[10px] text-gray-500 mt-1 leading-normal">
                    This is a standard binomial check-in habit. Tap to log as completed or missed. No numerical parameters are tracked.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* spacious Calendar Heatmap Card */}
        <div className="bg-[#131314] border border-[#2b2c2f] p-5 sm:p-6 rounded-3xl space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="space-y-1">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-500">Yearly Analytics Heatmap</h2>
              <div className="flex items-center gap-1.5 text-[10px] text-gray-500">
                <Calendar size={12} />
                <span>Full-Year Contribution Grid</span>
              </div>
            </div>

            {/* Year Dropdown Select */}
            <div className="flex items-center gap-2 bg-[#1e1f20]/50 border border-[#2b2c2f] rounded-xl px-2.5 py-1 z-10">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Year</span>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                className="bg-transparent text-xs text-white focus:outline-none font-semibold cursor-pointer border-none p-0 pr-1"
              >
                {yearsList.map((y) => (
                  <option key={y} value={y} className="bg-[#131318] text-white">
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          {/* Scroll wrapper to keep it highly responsive on smaller screens */}
          <div className="overflow-x-auto custom-scrollbar pb-2 pt-1 -mx-2 px-2">
            <div className="min-w-[780px]">
              <CalendarHeatmap
                habitId={habit.id}
                logs={habitLogs}
                color={habit.color as HabitColor}
                goal={habit.goal}
                year={selectedYear}
              />
            </div>
          </div>
          <div className="flex items-center justify-between text-[10px] text-gray-600 border-t border-[#1a1b1e] pt-3.5">
            <span>Grid displays daily logs where higher intensity indicates closer to target goal</span>
            <div className="flex items-center gap-1">
              <span>Less</span>
              <div className="w-2.5 h-2.5 bg-[#2a2b2f] rounded-[2px]" />
              <div className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: colors.accent + '33' }} />
              <div className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: colors.accent + '66' }} />
              <div className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: colors.accent + 'cc' }} />
              <span>More</span>
            </div>
          </div>
        </div>

        {/* chronological Logs History Feed */}
        <div className="bg-[#131314] border border-[#2b2c2f] p-5 sm:p-6 rounded-3xl space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-500">Recent logs (Last 14 Days)</h2>
          
          <div className="divide-y divide-[#1e1f20] border-t border-[#1e1f20]">
            {recentLogsHistory.map((item) => {
              const formattedDate = item.date.toLocaleDateString('en-IN', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
              });

              return (
                <div key={item.dateStr} className="flex items-center justify-between py-3.5 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-white">{formattedDate}</span>
                    {item.dateStr === todayStr() && (
                      <span className="text-[9px] font-bold uppercase tracking-wider bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded-full shrink-0">
                        Today
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Value label for quantified habits */}
                    {item.completed && habit.goal && item.count !== undefined && (
                      <span className="text-[11px] font-bold text-gray-500">
                        {item.count} / {habit.goal} {habit.goalUnit}
                      </span>
                    )}

                    {/* Check status badge */}
                    {item.completed ? (
                      <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full font-bold text-[10px] select-none">
                        <CheckCircle2 size={12} className="shrink-0" />
                        <span>Completed</span>
                      </div>
                    ) : item.isScheduled ? (
                      <div className="flex items-center gap-1.5 px-3 py-1 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-full font-bold text-[10px] select-none">
                        <XCircle size={12} className="shrink-0" />
                        <span>Missed</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 px-3 py-1 bg-[#1e1f20] border border-[#2b2c2f] text-gray-500 rounded-full font-bold text-[10px] select-none">
                        <MinusCircle size={12} className="shrink-0" />
                        <span>Unscheduled</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* CRUD Actions confirmation and edit modals */}
      <CreateHabitModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onSave={handleSaveHabit}
        editing={habit}
      />

      <ConfirmationModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Permanently Delete Habit"
        message={`Are you sure you want to delete "${habit.title}"? This will permanently erase the habit configuration, all logged history, and active streaks. This action cannot be undone.`}
        confirmText="Delete Habit"
        danger
        requireCode={false}
      />

    </div>
  );
};
