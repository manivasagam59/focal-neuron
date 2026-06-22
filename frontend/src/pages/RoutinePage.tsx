import React, { useState, useMemo } from 'react';
import { Plus, CheckCircle2, Target, Sparkles, ChevronLeft, ChevronRight, Flame, Trophy, TrendingUp, BarChart2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useHabitContext, todayStr } from '../context/HabitContext';
import { HabitCard } from '../components/habits/HabitCard';
import { CreateHabitModal } from '../components/habits/CreateHabitModal';
import { ConfirmationModal } from '../components/ConfirmationModal';
import type { Habit } from '../types/habitTypes';
import { CATEGORY_META, HABIT_COLOR_MAP } from '../types/habitTypes';
import type { HabitColor } from '../types/habitTypes';
import { getHabitIcon } from '../utils/habitIconHelper';
import { StreakBadge } from '../components/habits/StreakBadge';



// ── Progress Bar SVG ──────────────────────────────────────────────────────────
const ProgressBar: React.FC<{ pct: number; color: string }> = ({ pct, color }) => (
  <div className="h-1.5 bg-[#2b2c2f] rounded-full overflow-hidden w-full">
    <motion.div
      className="h-full rounded-full"
      style={{ backgroundColor: color }}
      initial={{ width: 0 }}
      animate={{ width: `${pct}%` }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    />
  </div>
);

// ── Stat Card Component ───────────────────────────────────────────────────────
const StatCard: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string | number;
  sub?: string;
  accent: string;
  children?: React.ReactNode;
}> = ({ icon, label, value, sub, accent, children }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className="flex flex-col gap-2 p-5 rounded-2xl bg-[#131314] border border-[#2b2c2f] hover:border-[#3c4043] transition-colors"
  >
    <div className="flex items-center justify-between">
      <span className="text-[11px] font-bold uppercase tracking-widest text-gray-500">{label}</span>
      <span style={{ color: accent }}>{icon}</span>
    </div>
    <span className="text-3xl font-bold text-white leading-none">{value}</span>
    {children}
    {sub && <span className="text-xs text-gray-500 mt-1">{sub}</span>}
  </motion.div>
);

// ── Week date strip ───────────────────────────────────────────────────────────
function getWeekDates(referenceDate: Date): Date[] {
  const dow = referenceDate.getDay();
  const monday = new Date(referenceDate);
  monday.setDate(referenceDate.getDate() - ((dow + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });
}

const DAY_SHORT = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];

// ── Routine Page ──────────────────────────────────────────────────────────────
export const RoutinePage: React.FC = () => {
  const { habits, toggleLog, setCount, getLog, getStats, getTodayProgress, getGlobalStreak, addHabit, updateHabit, deleteHabit } = useHabitContext();
  const [activeTab, setActiveTab] = useState<'routine' | 'analytics'>('routine');
  const navigate = useNavigate();

  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [weekOffset, setWeekOffset] = useState(0);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const selectedDateStr = selectedDate.toISOString().slice(0, 10);
  const isToday = selectedDateStr === todayStr();

  // Memoized stats for Tab 2
  const { done: todayDone, total: todayTotal } = getTodayProgress();
  const globalStreak = getGlobalStreak();

  const allStats = useMemo(() =>
    habits.map(h => ({ habit: h, stats: getStats(h.id) })),
    [habits, getStats]
  );

  const bestOverall = useMemo(() =>
    allStats.reduce((best, cur) =>
      cur.stats.bestStreak > (best?.stats.bestStreak ?? -1) ? cur : best
    , allStats[0]),
    [allStats]
  );

  const totalCompletionsAll = useMemo(() =>
    allStats.reduce((sum, x) => sum + x.stats.totalCompletions, 0),
    [allStats]
  );

  const categoryDist = useMemo(() => {
    const dist: Record<string, number> = {};
    for (const h of habits) {
      dist[h.category] = (dist[h.category] ?? 0) + 1;
    }
    return dist;
  }, [habits]);

  // Reference date for week strip
  const refDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + weekOffset * 7);
    return d;
  }, [weekOffset]);

  const weekDates = useMemo(() => getWeekDates(refDate), [refDate]);

  // Habits scheduled for the selected date
  const scheduledHabits = useMemo(() => {
    return habits.filter(h => {
      if (h.frequency === 'daily') return true;
      const dow = selectedDate.getDay();
      return (h.targetDays ?? []).includes(dow);
    });
  }, [habits, selectedDate]);

  const filteredHabits = useMemo(() => {
    if (filterCategory === 'all') return scheduledHabits;
    return scheduledHabits.filter(h => h.category === filterCategory);
  }, [scheduledHabits, filterCategory]);

  const done = scheduledHabits.filter(h => getLog(h.id, selectedDateStr)?.completed).length;
  const total = scheduledHabits.length;

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const handleSaveHabit = (data: Omit<Habit, 'id' | 'createdAt'>) => {
    if (editingHabit) {
      updateHabit({ ...editingHabit, ...data });
      setEditingHabit(null);
    } else {
      addHabit(data);
    }
  };

  const handleDeleteConfirm = () => {
    if (deleteTarget) {
      deleteHabit(deleteTarget);
      setDeleteTarget(null);
    }
  };

  const categories = useMemo(() => {
    const cats = new Set(habits.map(h => h.category));
    return ['all', ...Array.from(cats)];
  }, [habits]);

  return (
    <div className="flex-1 overflow-y-auto bg-[#0e0e11] custom-scrollbar">
      <div className="max-w-5xl mx-auto px-4 md:px-10 py-8 w-full">

        {/* ── Header ── */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">{greeting()} 👋</h1>
            <p className="text-sm text-gray-400 mt-1">
              Your habits and daily tracker dashboard
            </p>
          </div>

          {/* Tabs switch */}
          <div className="flex p-1 bg-[#131314] border border-[#2b2c2f] rounded-2xl w-fit shrink-0">
            <button
              onClick={() => setActiveTab('routine')}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                activeTab === 'routine'
                  ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-950/20'
                  : 'text-gray-400 hover:text-white hover:bg-[#1e1f20]'
              }`}
            >
              Daily Routine
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                activeTab === 'analytics'
                  ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-950/20'
                  : 'text-gray-400 hover:text-white hover:bg-[#1e1f20]'
              }`}
            >
              Analytics & Stats
            </button>
          </div>
        </div>

        {/* ── Tab 1: Routine Checklist ── */}
        {activeTab === 'routine' && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            

            {/* ── Weekly Calendar Card ── */}
            <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-5 shadow-lg space-y-4">
              {/* Navigation Header */}
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setWeekOffset(v => v - 1)}
                  className="p-1.5 hover:bg-[#28292a] border border-[#2b2c2f] rounded-xl transition-colors text-gray-400 hover:text-white cursor-pointer"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="text-xs font-bold text-gray-300">
                  {weekDates[0].toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                  {' – '}
                  {weekDates[6].toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
                <button
                  onClick={() => setWeekOffset(v => v + 1)}
                  disabled={weekOffset >= 0}
                  className="p-1.5 hover:bg-[#28292a] border border-[#2b2c2f] rounded-xl transition-colors text-gray-400 hover:text-white cursor-pointer disabled:opacity-30"
                >
                  <ChevronRight size={16} />
                </button>
              </div>

              {/* Weekly Calendar Days Strip */}
              <div className="grid grid-cols-7 gap-1.5">
                {weekDates.map((d, i) => {
                  const ds = d.toISOString().slice(0, 10);
                  const isSelected = ds === selectedDateStr;
                  const isTd = ds === todayStr();
                  const dayDone = habits.filter(h => getLog(h.id, ds)?.completed).length;
                  const dayTotal = habits.filter(h => {
                    if (h.frequency === 'daily') return true;
                    return (h.targetDays ?? []).includes(d.getDay());
                  }).length;
                  const pct = dayTotal === 0 ? 0 : dayDone / dayTotal;

                  return (
                    <button
                      key={ds}
                      onClick={() => setSelectedDate(d)}
                      className={`flex flex-col items-center gap-1 py-2 rounded-2xl border transition-all cursor-pointer
                        ${isSelected
                          ? 'bg-emerald-500/15 border-emerald-500/40'
                          : isTd
                            ? 'border-emerald-500/20 bg-[#131314]'
                            : 'border-[#2b2c2f] bg-[#131314] hover:bg-[#1a1b1e]'
                        }`}
                    >
                      <span className="text-[10px] font-semibold text-gray-500 uppercase">{DAY_SHORT[i][0]}</span>
                      <span className={`text-sm font-bold ${isSelected ? 'text-emerald-400' : isTd ? 'text-white' : 'text-gray-300'}`}>
                        {d.getDate()}
                      </span>
                      {/* Mini completion dots */}
                      <div className="flex gap-0.5">
                        {dayTotal > 0 && (
                          <div
                            className="w-4 h-1 rounded-full"
                            style={{ background: `linear-gradient(to right, #10b981 ${pct * 100}%, #2b2c2f ${pct * 100}%)` }}
                          />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Linear Horizontal Progress Bar for Selected Day */}
              <div className="pt-3.5 border-t border-[#1e1f20] space-y-2">
                <div className="flex justify-between items-center text-[10px] font-bold text-gray-500 uppercase tracking-wide">
                  <span>Day Completion</span>
                  <span className="text-emerald-400">
                    {done}/{total} Habits ({total === 0 ? 0 : Math.round((done / total) * 100)}%)
                  </span>
                </div>
                <ProgressBar pct={total === 0 ? 0 : Math.round((done / total) * 100)} color="#10b981" />
              </div>
            </div>

            {/* ── Category filter ── */}
            {categories.length > 2 && (
              <div className="flex gap-2 overflow-x-auto pb-1 custom-scrollbar">
                {categories.map(cat => {
                  const meta = cat !== 'all' ? CATEGORY_META[cat as keyof typeof CATEGORY_META] : null;
                  return (
                    <button
                      key={cat}
                      onClick={() => setFilterCategory(cat)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border whitespace-nowrap shrink-0 transition-all cursor-pointer
                        ${filterCategory === cat
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                          : 'bg-[#131314] border-[#2b2c2f] text-gray-400 hover:border-[#3c4043]'
                        }`}
                    >
                      {meta ? (
                        <span className="flex shrink-0">
                          {getHabitIcon(meta.defaultIcon, 12, filterCategory === cat ? 'text-emerald-400' : 'text-gray-400')}
                        </span>
                      ) : (
                        <Target size={12} className="shrink-0" />
                      )}
                      <span className="capitalize">{cat === 'all' ? 'All Habits' : meta?.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* ── Habits List ── */}
            <div className="space-y-3">
              <AnimatePresence mode="popLayout">
                {filteredHabits.length === 0 ? (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-20 border border-dashed border-[#2b2c2f] rounded-2xl"
                  >
                    <Sparkles size={40} className="mx-auto text-gray-700 mb-3" />
                    <p className="text-sm font-semibold text-white">No habits for this day</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {habits.length === 0
                        ? 'Start building your routine by adding your first habit'
                        : 'No habits are scheduled for this day'}
                    </p>
                    {habits.length === 0 && (
                      <button
                        onClick={() => setIsCreateOpen(true)}
                        className="mt-4 px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl transition-all cursor-pointer"
                      >
                        Add First Habit
                      </button>
                    )}
                  </motion.div>
                ) : (
                  filteredHabits.map(habit => (
                    <HabitCard
                      key={habit.id}
                      habit={habit}
                      log={getLog(habit.id, selectedDateStr)}
                      streak={getStats(habit.id).currentStreak}
                      date={selectedDateStr}
                      onToggle={() => toggleLog(habit.id, selectedDateStr)}
                      onSetCount={count => setCount(habit.id, selectedDateStr, count)}
                      onEdit={() => { setEditingHabit(habit); setIsCreateOpen(true); }}
                      onDelete={() => setDeleteTarget(habit.id)}
                    />
                  ))
                )}
              </AnimatePresence>
            </div>

            {/* ── Completion Banner ── */}
            <AnimatePresence>
              {done === total && total > 0 && isToday && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="mt-6 flex items-center gap-4 p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30"
                >
                  <CheckCircle2 size={32} className="text-emerald-400 shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-white">All done for today! 🎉</p>
                    <p className="text-xs text-emerald-400/80 mt-0.5">Amazing work — you completed all your habits!</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* ── Tab 2: Analytics Dashboard ── */}
        {activeTab === 'analytics' && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            {/* Overview cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                icon={<Flame size={18} />}
                label="Global Streak"
                value={globalStreak}
                sub={globalStreak === 1 ? 'day' : 'days'}
                accent="#f59e0b"
              />
              <StatCard
                icon={<CheckCircle2 size={18} />}
                label="Today's Progress"
                value={`${todayDone}/${todayTotal}`}
                accent="#10b981"
              >
                <div className="w-full mt-2">
                  <ProgressBar pct={todayTotal === 0 ? 0 : Math.round((todayDone / todayTotal) * 100)} color="#10b981" />
                </div>
                <span className="text-[10px] text-emerald-400/80 font-bold block mt-1">
                  {todayTotal === 0 ? 'No habits scheduled' : `${Math.round((todayDone / todayTotal) * 100)}% completed`}
                </span>
              </StatCard>
              <StatCard
                icon={<Trophy size={18} />}
                label="Best Streak"
                value={bestOverall?.stats.bestStreak ?? 0}
                sub={bestOverall ? bestOverall.habit.title : '—'}
                accent="#8b5cf6"
              />
              <StatCard
                icon={<TrendingUp size={18} />}
                label="All-time Completions"
                value={totalCompletionsAll}
                sub="across all habits"
                accent="#3b82f6"
              />
            </div>

            {/* Category distribution */}
            {Object.keys(categoryDist).length > 0 && (
              <div>
                <h2 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">By Category</h2>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(categoryDist).map(([cat, count]) => {
                    const meta = CATEGORY_META[cat as keyof typeof CATEGORY_META];
                    const clr = HABIT_COLOR_MAP[meta?.color as HabitColor ?? 'slate'];
                    return (
                      <div
                        key={cat}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold ${clr.bg} ${clr.border} ${clr.text}`}
                      >
                        <span className="flex shrink-0">
                          {meta && getHabitIcon(meta.defaultIcon, 12, clr.text)}
                        </span>
                        <span>{meta?.label}</span>
                        <span className="ml-1 opacity-70">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Per-habit stats list */}
            <div>
              <h2 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-4">Per-Habit Breakdown</h2>

              {habits.length === 0 ? (
                <div className="text-center py-16 border border-dashed border-[#2b2c2f] rounded-2xl bg-[#131314]/10">
                  <Target size={40} className="mx-auto text-gray-700 mb-3" />
                  <p className="text-sm font-semibold text-white">No habits defined yet</p>
                  <p className="text-xs text-gray-500 mt-1">Go to Daily Routine to schedule your first habit</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {allStats.map(({ habit, stats }) => {
                    const colors = HABIT_COLOR_MAP[habit.color as HabitColor] ?? HABIT_COLOR_MAP.slate;

                    return (
                      <motion.div
                        key={habit.id}
                        layout
                        className="bg-[#131314] border border-[#2b2c2f] hover:border-[#3c4043] rounded-2xl overflow-hidden transition-colors animate-fade-in"
                      >
                        <button
                          onClick={() => navigate(`/habits/${habit.id}`)}
                          className="w-full flex items-center gap-4 px-5 py-4 text-left cursor-pointer group"
                        >
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border transition-transform duration-200 group-hover:scale-105"
                            style={{ backgroundColor: colors.accent + '18', borderColor: colors.accent + '40' }}
                          >
                            <span className="flex shrink-0">
                              {getHabitIcon(habit.icon, 18, colors.text)}
                            </span>
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-semibold text-white truncate">{habit.title}</span>
                              <StreakBadge streak={stats.currentStreak} size="sm" />
                            </div>
                            <div className="mt-2.5">
                              <ProgressBar pct={stats.completionRate30} color={colors.accent} />
                            </div>
                            <div className="flex items-center gap-3 mt-1.5 text-[11px] text-gray-500">
                              <span>{stats.completionRate30}% last 30d</span>
                              <span>·</span>
                              <span>Best: {stats.bestStreak}d</span>
                              <span>·</span>
                              <span>{stats.totalCompletions} total</span>
                            </div>
                          </div>

                          <ChevronRight 
                            size={16} 
                            className="text-gray-500 shrink-0 transform transition-transform duration-200 group-hover:translate-x-0.5" 
                          />
                        </button>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </div>

      {/* ── FAB ── */}
      <motion.button
        whileHover={{ scale: 1.07 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => { setEditingHabit(null); setIsCreateOpen(true); }}
        className="fixed bottom-6 right-6 w-14 h-14 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl shadow-2xl shadow-emerald-900/40 flex items-center justify-center transition-colors cursor-pointer z-30"
        title="Add new habit"
      >
        <Plus size={24} />
      </motion.button>

      {/* ── Modals ── */}
      <CreateHabitModal
        isOpen={isCreateOpen}
        onClose={() => { setIsCreateOpen(false); setEditingHabit(null); }}
        onSave={handleSaveHabit}
        editing={editingHabit}
      />

      <ConfirmationModal
        isOpen={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Habit"
        message={`Are you sure you want to delete "${habits.find(h => h.id === deleteTarget)?.title || 'this habit'}"? All logs and streaks will be permanently lost.`}
        confirmText="Delete Habit"
        danger
        requireCode={false}
      />
    </div>
  );
};
