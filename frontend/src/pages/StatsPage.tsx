import React, { useState, useEffect, useMemo } from 'react';
import { 
  Flame, 
  Trophy, 
  Target, 
  TrendingUp, 
  CheckCircle2, 
  BarChart2, 
  BookOpen, 
  Brain, 
  CheckSquare, 
  ChevronRight,
  ListOrdered,
  FileText,
  Award
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useNotebookContext } from '../context/NotebookContext';
import { useHabitContext } from '../context/HabitContext';
import { apiService } from '../service/apiService';

// ── Local Progress Bar ────────────────────────────────────────────────────────
const LocalProgressBar: React.FC<{ pct: number; color: string }> = ({ pct, color }) => (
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

// ── Overall Stat Card ─────────────────────────────────────────────────────────
const OverallStatCard: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string | number;
  sub?: string;
  accent: string;
  onClick?: () => void;
}> = ({ icon, label, value, sub, accent, onClick }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    onClick={onClick}
    className={`flex flex-col gap-2 p-5 rounded-2xl bg-[#131314] border border-[#2b2c2f] hover:border-[#3c4043] transition-all ${
      onClick ? 'cursor-pointer hover:bg-[#1a1b1e] hover:scale-[1.01]' : ''
    }`}
  >
    <div className="flex items-center justify-between">
      <span className="text-[11px] font-bold uppercase tracking-widest text-gray-500">{label}</span>
      <span style={{ color: accent }}>{icon}</span>
    </div>
    <span className="text-3xl font-bold text-white">{value}</span>
    {sub && <span className="text-xs text-gray-400 font-medium leading-relaxed">{sub}</span>}
  </motion.div>
);

export const StatsPage: React.FC = () => {
  const navigate = useNavigate();
  const { notebooks } = useNotebookContext();
  const { habits, getStats, getGlobalStreak } = useHabitContext();

  const [tasks, setTasks] = useState<any[]>([]);
  const [prepCollections, setPrepCollections] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStatsData = async () => {
      setIsLoading(true);
      try {
        const [fetchedTasks, fetchedPrep] = await Promise.all([
          apiService.getTasks(),
          apiService.getPrepCollections()
        ]);
        setTasks(fetchedTasks || []);
        setPrepCollections(fetchedPrep || []);
      } catch (err) {
        console.error('Failed to load application dashboard statistics:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStatsData();
  }, []);

  // Notebooks Calculations
  const pagesCount = useMemo(() => 
    notebooks.reduce((sum, nb) => sum + (nb.pages?.length || 0), 0),
    [notebooks]
  );
  const flashcardsCount = useMemo(() => 
    notebooks.reduce((sum, nb) => sum + (nb.flashcards?.length || 0), 0),
    [notebooks]
  );

  // Prep Collections Calculations
  const prepQuestionsCount = useMemo(() => 
    prepCollections.reduce((sum, col) => sum + (col.questions?.length || 0), 0),
    [prepCollections]
  );

  // Habits Streak Calculations
  const globalStreak = getGlobalStreak();
  const totalCompletionsAll = useMemo(() =>
    habits.reduce((sum, h) => sum + getStats(h.id).totalCompletions, 0),
    [habits, getStats]
  );

  // Tasks Calculations
  const completedTasksCount = useMemo(() => 
    tasks.filter(t => t.completed).length,
    [tasks]
  );
  const taskCompletionRate = useMemo(() => {
    if (tasks.length === 0) return 0;
    return Math.round((completedTasksCount / tasks.length) * 100);
  }, [tasks, completedTasksCount]);

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[#0e0e11] text-gray-500">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs mt-4 font-medium">Assembling application metrics...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-[#0e0e11] custom-scrollbar">
      <div className="max-w-5xl mx-auto px-4 md:px-10 py-8 w-full">

        {/* ── Page Header ── */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
            <BarChart2 size={20} className="text-emerald-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Application Control Stats</h1>
            <p className="text-xs text-gray-400 mt-0.5">Overall analytics and workspace telemetry</p>
          </div>
        </div>

        {/* ── Overview Dashboard Cards ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          <OverallStatCard
            icon={<BookOpen size={18} />}
            label="Study Hub"
            value={notebooks.length}
            sub={`${pagesCount} topics · ${flashcardsCount} flashcards`}
            accent="#3b82f6"
            onClick={() => navigate('/notebooks')}
          />
          <OverallStatCard
            icon={<CheckSquare size={18} />}
            label="Tasks Board"
            value={`${completedTasksCount}/${tasks.length}`}
            sub={`${taskCompletionRate}% task completion rate`}
            accent="#f59e0b"
            onClick={() => navigate('/tasks')}
          />
          <OverallStatCard
            icon={<Brain size={18} />}
            label="Mock Prep"
            value={prepCollections.length}
            sub={`${prepQuestionsCount} questions configured`}
            accent="#8b5cf6"
            onClick={() => navigate('/preparation')}
          />
          <OverallStatCard
            icon={<Flame size={18} />}
            label="Routines & Habits"
            value={habits.length}
            sub={`Streak: ${globalStreak}d · ${totalCompletionsAll} completions`}
            accent="#10b981"
            onClick={() => navigate('/routines')}
          />
        </div>

        {/* ── Detailed Breakdown Sections ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* Notebooks & Topics Section */}
          <div className="bg-[#131314]/40 border border-[#2b2c2f] rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-[#222225] pb-3 mb-1">
              <BookOpen size={16} className="text-blue-400" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-white">Notebooks Summary</h2>
            </div>

            {notebooks.length === 0 ? (
              <p className="text-xs text-gray-500 py-4">No notebooks created yet.</p>
            ) : (
              <div className="space-y-3.5 max-h-[300px] overflow-y-auto custom-scrollbar pr-1">
                {notebooks.map(nb => (
                  <div key={nb.id} className="flex items-center justify-between border-b border-[#1c1d20]/50 pb-2.5 last:border-0 last:pb-0">
                    <div>
                      <span className="text-xs font-semibold text-gray-300 block">{nb.title}</span>
                      <span className="text-[10px] text-gray-500 block mt-0.5">
                        {nb.pages?.length || 0} pages · {nb.flashcards?.length || 0} cards
                      </span>
                    </div>
                    <button
                      onClick={() => navigate(`/notebook/${nb.id}`)}
                      className="p-1 hover:bg-[#1e1f20] rounded text-gray-500 hover:text-white transition-colors cursor-pointer"
                    >
                      <ChevronRight size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Tasks Progress Board */}
          <div className="bg-[#131314]/40 border border-[#2b2c2f] rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-2 border-b border-[#222225] pb-3 mb-1">
              <CheckSquare size={16} className="text-amber-400" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-white">Tasks Completion Board</h2>
            </div>

            {tasks.length === 0 ? (
              <p className="text-xs text-gray-500 py-4">No tasks found in your Todo board.</p>
            ) : (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-bold text-gray-500 uppercase tracking-wide">
                    <span>Task Completion</span>
                    <span className="text-amber-400">{taskCompletionRate}%</span>
                  </div>
                  <LocalProgressBar pct={taskCompletionRate} color="#f59e0b" />
                </div>

                <div className="grid grid-cols-2 gap-4 py-2 text-center bg-[#0e0e11]/50 rounded-xl border border-[#222225]">
                  <div>
                    <span className="text-xl font-bold text-white">{completedTasksCount}</span>
                    <span className="text-[9px] text-gray-500 uppercase font-bold tracking-wider block mt-0.5">Completed</span>
                  </div>
                  <div className="border-l border-[#222225]">
                    <span className="text-xl font-bold text-white">{tasks.length - completedTasksCount}</span>
                    <span className="text-[9px] text-gray-500 uppercase font-bold tracking-wider block mt-0.5">Pending</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Mock Prep Collections Section */}
          <div className="bg-[#131314]/40 border border-[#2b2c2f] rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-[#222225] pb-3 mb-1">
              <Brain size={16} className="text-purple-400" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-white">Mock Exams summary</h2>
            </div>

            {prepCollections.length === 0 ? (
              <p className="text-xs text-gray-500 py-4">No question bank collections created yet.</p>
            ) : (
              <div className="space-y-3.5 max-h-[300px] overflow-y-auto custom-scrollbar pr-1">
                {prepCollections.map(col => {
                  const mcq = (col.questions || []).filter((q: any) => q.type === 'mcq').length;
                  const qa = (col.questions || []).filter((q: any) => q.type === 'qa').length;
                  return (
                    <div key={col.id} className="flex items-center justify-between border-b border-[#1c1d20]/50 pb-2.5 last:border-0 last:pb-0">
                      <div>
                        <span className="text-xs font-semibold text-gray-300 block">{col.name}</span>
                        <span className="text-[10px] text-gray-500 block mt-0.5">
                          {col.questions?.length || 0} questions · {mcq} MCQs · {qa} Q&As
                        </span>
                      </div>
                      <button
                        onClick={() => navigate(`/preparation/${col.id}`)}
                        className="p-1 hover:bg-[#1e1f20] rounded text-gray-500 hover:text-white transition-colors cursor-pointer"
                      >
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Habit Streak Summary */}
          <div className="bg-[#131314]/40 border border-[#2b2c2f] rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-[#222225] pb-3 mb-1">
              <Flame size={16} className="text-emerald-400" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-white">Routines Analytics</h2>
            </div>

            {habits.length === 0 ? (
              <p className="text-xs text-gray-500 py-4">No habits defined in your routines planner.</p>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div className="p-3 bg-[#0e0e11]/50 border border-[#222225] rounded-xl">
                    <span className="text-xl font-bold text-orange-400 block">{globalStreak}d</span>
                    <span className="text-[9px] text-gray-500 uppercase font-bold tracking-wider block mt-0.5">Global Streak</span>
                  </div>
                  <div className="p-3 bg-[#0e0e11]/50 border border-[#222225] rounded-xl">
                    <span className="text-xl font-bold text-emerald-400 block">{totalCompletionsAll}</span>
                    <span className="text-[9px] text-gray-500 uppercase font-bold tracking-wider block mt-0.5">Total Logs</span>
                  </div>
                </div>

                <div className="border border-[#222225] rounded-xl p-3.5 bg-[#0e0e11]/30">
                  <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest block mb-2">Tracked Habits defined</span>
                  <div className="flex flex-wrap gap-2">
                    {habits.map(h => {
                      const stats = getStats(h.id);
                      return (
                        <div key={h.id} className="text-[10px] font-semibold bg-[#131314] px-2.5 py-1 rounded-lg border border-[#2b2c2f] text-gray-300">
                          {h.title} <span className="text-emerald-400 font-bold ml-1">{stats.currentStreak}d</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
