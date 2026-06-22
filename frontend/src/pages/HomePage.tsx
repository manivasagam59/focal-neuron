import React, { useMemo } from 'react';
import { 
  BookOpen, 
  CheckCircle2, 
  Flame, 
  Plus, 
  ArrowRight, 
  ChevronRight,
  Calendar,
  Sparkles,
  Award,
  Settings
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useNotebookContext } from '../context/NotebookContext';
import { useHabitContext } from '../context/HabitContext';
import { getNotebookIcon } from '../utils/iconHelper';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { notebooks } = useNotebookContext();
  const { getTodayProgress, getGlobalStreak, getStats, habits } = useHabitContext();

  const todayProgress = getTodayProgress();
  const globalStreak = getGlobalStreak();

  // Dynamic greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning, Mani';
    if (hour < 17) return 'Good Afternoon, Mani';
    return 'Good Evening, Mani';
  };

  // Formatted date string
  const formattedDate = useMemo(() => {
    return new Date().toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }, []);

  // Compute total pages across all notebooks
  const totalPages = useMemo(() => {
    return notebooks.reduce((sum, nb) => sum + (nb.pages || []).length, 0);
  }, [notebooks]);

  // Find the 3 most recently updated notebooks
  const recentNotebooks = useMemo(() => {
    return [...notebooks]
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 3);
  }, [notebooks]);

  // Find the best streak overall
  const bestStreak = useMemo(() => {
    if (habits.length === 0) return 0;
    return habits.reduce((best, h) => {
      const s = getStats(h.id).bestStreak;
      return s > best ? s : best;
    }, 0);
  }, [habits, getStats]);

  return (
    <div className="flex-1 overflow-y-auto px-4 md:px-12 py-10 bg-[#0e0e11] text-[#e3e3e3] custom-scrollbar">
      
      {/* ── Dynamic Cockpit Header ── */}
      <div className="max-w-4xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6 mt-4 mb-10 pb-6 border-b border-[#1e1f20]">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase tracking-wider mb-3">
            <Sparkles size={11} className="animate-pulse" />
            <span>Workstation Cockpit Active</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-semibold text-white tracking-tight leading-tight">
            {getGreeting()}
          </h1>
          <p className="text-xs text-gray-400 mt-1.5 flex items-center gap-1.5 font-medium">
            <Calendar size={13} className="text-emerald-400" />
            <span>{formattedDate}</span>
          </p>
        </div>

        {/* Global Streak Mini Badge in Header */}
        {globalStreak > 0 && (
          <div className="flex items-center gap-2 px-4 py-2.5 bg-[#f59e0b]/10 border border-[#f59e0b]/20 rounded-2xl shrink-0 self-start md:self-center">
            <Flame size={20} className="fill-[#f59e0b]/20 text-[#f59e0b]" />
            <div className="text-left leading-tight">
              <p className="text-xs text-[#f59e0b] font-semibold">{globalStreak} Day Streak</p>
              <p className="text-[9px] text-gray-500">Workspace is humming!</p>
            </div>
          </div>
        )}
      </div>

      {/* ── Cockpit Summary Cards Grid ── */}
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        
        {/* Notebooks Hub Widget */}
        <div className="p-5 rounded-2xl bg-[#131314] border border-[#2b2c2f] hover:border-[#3c4043] flex flex-col justify-between h-44 transition-all duration-200 shadow-md">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Notebook Hub</span>
              <BookOpen size={16} className="text-blue-400" />
            </div>
            <div className="pt-2">
              <span className="text-3xl font-semibold text-white">{notebooks.length}</span>
              <span className="text-sm text-gray-500 ml-1.5">rooms active</span>
            </div>
            <p className="text-[10px] text-gray-500 leading-relaxed pt-0.5">
              Structured into <strong>{totalPages}</strong> note sheets.
            </p>
          </div>
          <button 
            onClick={() => navigate('/notebooks')}
            className="flex items-center gap-1 text-[11px] font-bold text-blue-400 hover:text-blue-300 transition-colors uppercase tracking-widest cursor-pointer mt-3"
          >
            Manage Notebooks <ChevronRight size={12} />
          </button>
        </div>

        {/* Daily Habits Checklist Widget */}
        <div className="p-5 rounded-2xl bg-[#131314] border border-[#2b2c2f] hover:border-[#3c4043] flex flex-col justify-between h-44 transition-all duration-200 shadow-md">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Today's Habits</span>
              <CheckCircle2 size={16} className="text-emerald-400" />
            </div>
            <div className="pt-2">
              <span className="text-3xl font-semibold text-white">{todayProgress.done}</span>
              <span className="text-sm text-gray-500 ml-1">/ {todayProgress.total}</span>
            </div>
            {/* Completion Percentage Bar */}
            <div className="pt-2">
              <div className="h-1 bg-[#2b2c2f] rounded-full overflow-hidden">
                <div 
                  className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                  style={{ width: `${todayProgress.total > 0 ? (todayProgress.done / todayProgress.total) * 100 : 0}%` }}
                />
              </div>
              <p className="text-[9px] text-gray-500 mt-1 font-medium">
                {todayProgress.total > 0 ? Math.round((todayProgress.done / todayProgress.total) * 100) : 0}% of scheduled routines completed
              </p>
            </div>
          </div>
          <button 
            onClick={() => navigate('/routines')}
            className="flex items-center gap-1 text-[11px] font-bold text-emerald-400 hover:text-emerald-300 transition-colors uppercase tracking-widest cursor-pointer mt-3"
          >
            Check-in Habits <ChevronRight size={12} />
          </button>
        </div>

        {/* Retention Analytics Widget */}
        <div className="p-5 rounded-2xl bg-[#131314] border border-[#2b2c2f] hover:border-[#3c4043] flex flex-col justify-between h-44 transition-all duration-200 shadow-md">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Retention Analytics</span>
              <Award size={16} className="text-amber-400" />
            </div>
            <div className="pt-2">
              <span className="text-3xl font-semibold text-white">{bestStreak}d</span>
              <span className="text-sm text-gray-500 ml-1.5">best streak</span>
            </div>
            <p className="text-[10px] text-gray-500 leading-relaxed pt-0.5">
              Active tracking across multiple study categories.
            </p>
          </div>
          <button 
            onClick={() => navigate('/stats')}
            className="flex items-center gap-1 text-[11px] font-bold text-amber-400 hover:text-amber-300 transition-colors uppercase tracking-widest cursor-pointer mt-3"
          >
            View Analytics <ChevronRight size={12} />
          </button>
        </div>
      </div>

      {/* ── Recent Activity / Active Feeds ── */}
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        
        {/* Left Col: Pick up where you left off */}
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center justify-between border-b border-[#1e1f20] pb-2">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-500">Pick up where you left off</h2>
          </div>

          <div className="space-y-3">
            {recentNotebooks.length === 0 ? (
              <div 
                onClick={() => navigate('/new-notebook')}
                className="border border-dashed border-[#2b2c2f] rounded-2xl p-8 text-center bg-[#131314]/30 hover:border-emerald-500/50 cursor-pointer transition-colors"
              >
                <BookOpen size={30} className="mx-auto text-gray-700 mb-2" />
                <p className="text-xs font-semibold text-[#e3e3e3]">No study notebooks yet</p>
                <p className="text-[10px] text-gray-500 mt-0.5">Create your first study notebook to begin</p>
              </div>
            ) : (
              recentNotebooks.map((nb) => (
                <div 
                  key={nb.id}
                  onClick={() => navigate(`/notebook/${nb.id}`)}
                  className="p-4 rounded-xl bg-[#131314] hover:bg-[#1a1b1e] border border-[#2b2c2f] hover:border-[#3c4043] transition-all duration-200 cursor-pointer flex items-center justify-between gap-4 group"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-[#1e1f20] border border-[#2b2c2f] flex items-center justify-center shrink-0">
                      {getNotebookIcon(nb.icon, 18)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors truncate">
                        {nb.title}
                      </h3>
                      <p className="text-[10px] text-gray-500 mt-1">
                        <strong>{nb.pages.length}</strong> sheets • Updated {new Date(nb.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <ArrowRight size={13} className="text-gray-600 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all shrink-0" />
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Col: Shortcuts Panel */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-[#1e1f20] pb-2">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-500">Shortcut Actions</h2>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            {/* Create notebook action */}
            <button
              onClick={() => navigate('/new-notebook')}
              className="w-full flex items-center justify-between p-4 bg-[#131314] hover:bg-emerald-500/10 border border-[#2b2c2f] hover:border-emerald-500/20 text-[#c4c7c5] hover:text-emerald-400 rounded-xl text-left transition-all duration-200 cursor-pointer group"
            >
              <div className="flex items-center gap-2">
                <Plus size={16} />
                <span className="text-xs font-semibold">Create Study Notebook</span>
              </div>
              <ChevronRight size={14} className="text-gray-600 group-hover:text-emerald-400 transition-colors" />
            </button>

            {/* Check-in habits action */}
            <button
              onClick={() => navigate('/routines')}
              className="w-full flex items-center justify-between p-4 bg-[#131314] hover:bg-emerald-500/10 border border-[#2b2c2f] hover:border-emerald-500/20 text-[#c4c7c5] hover:text-emerald-400 rounded-xl text-left transition-all duration-200 cursor-pointer group"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} />
                <span className="text-xs font-semibold">Log Daily Habits</span>
              </div>
              <ChevronRight size={14} className="text-gray-600 group-hover:text-emerald-400 transition-colors" />
            </button>

            {/* Account settings action */}
            <button
              onClick={() => navigate('/settings')}
              className="w-full flex items-center justify-between p-4 bg-[#131314] hover:bg-[#1a1b1e] border border-[#2b2c2f] hover:border-[#3c4043] text-[#c4c7c5] hover:text-white rounded-xl text-left transition-all duration-200 cursor-pointer group"
            >
              <div className="flex items-center gap-2">
                <Settings size={16} />
                <span className="text-xs font-semibold">Workstation Settings</span>
              </div>
              <ChevronRight size={14} className="text-gray-600 group-hover:text-white transition-colors" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
