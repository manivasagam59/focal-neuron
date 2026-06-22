import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Trash2, 
  Edit3, 
  ArrowLeft, 
  Flame,
  BookMarked,
  Settings,
  HelpCircle,
  ChevronDown,
  LogOut,
  LogIn,
  Cloud,
  User as UserIcon,
  Menu,
  CheckSquare,
  FileText,
  Calendar,
  TrendingUp,
  MessageSquare
} from 'lucide-react';
import type { Notebook } from '../types';
import { getNotebookIcon } from '../utils/iconHelper';
import { useNotebookContext } from '../context/NotebookContext';
import { getFullUrl } from '../service/apiInstance';

interface HeaderProps {
  activeNotebook: Notebook | null;
  onBackToHome: () => void;
  onDeleteNotebook?: (id: string) => void;
  onEditNotebook?: (nb: Notebook) => void;
  onToggleMobileSidebar?: () => void;
  studyStreak?: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeNotebook,
  onBackToHome,
  onDeleteNotebook,
  onEditNotebook,
  onToggleMobileSidebar,
  studyStreak = 0
}) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { user, logout, pageTitle } = useNotebookContext();
  const navigate = useNavigate();
  const location = useLocation();
  const path = location.pathname;

  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogoutClick = () => {
    logout();
    setIsProfileOpen(false);
  };

  return (
    <header className="h-16 border-b border-[#222225] bg-[#0e0e11]/85 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between sticky top-0 z-40 select-none">
      {/* Left section: Breadcrumbs / Title */}
      <div className="flex items-center gap-2.5 min-w-0">
        {/* Hamburger Menu Toggle on Mobile */}
        <button
          onClick={onToggleMobileSidebar}
          className="p-1.5 hover:bg-[#28292a] rounded-lg transition-colors cursor-pointer text-[#c4c7c5] md:hidden shrink-0"
          title="Open menu"
        >
          <Menu size={18} />
        </button>

        {activeNotebook ? (
          <>
            <button 
              onClick={onBackToHome}
              className="p-1.5 hover:bg-[#28292a] rounded-lg transition-colors cursor-pointer text-[#c4c7c5] mr-1 md:hidden shrink-0"
              title="Back to Home"
            >
              <ArrowLeft size={18} />
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <span className="shrink-0 flex items-center justify-center p-2 border rounded-xl border-emerald-400/20 bg-emerald-500/10">
                {getNotebookIcon(activeNotebook.icon, 16, true)}
              </span>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-semibold text-emerald-500 tracking-wide leading-none max-w-[100px] sm:max-w-[200px] md:max-w-none truncate">
                  {activeNotebook.title}
                </h1>
                <p className="text-xs text-gray-400 mt-1 hidden md:block">
                  Last updated {new Date(activeNotebook.updatedAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2.5">
            {/* Dynamic Page Icon */}
            {path === '/tasks' ? (
              <span className="shrink-0 flex items-center justify-center p-2 border rounded-xl border-emerald-400/20 bg-emerald-500/10">
                <CheckSquare size={16} className="text-emerald-400 shrink-0" />
              </span>
            ) : path === '/notes' ? (
              <span className="shrink-0 flex items-center justify-center p-2 border rounded-xl border-amber-400/20 bg-amber-500/10">
                <FileText size={16} className="text-amber-400 shrink-0" />
              </span>
            ) : path === '/routines' ? (
              <span className="shrink-0 flex items-center justify-center p-2 border rounded-xl border-blue-400/20 bg-blue-500/10">
                <Calendar size={16} className="text-blue-400 shrink-0" />
              </span>
            ) : path === '/stats' || path.startsWith('/habits/') ? (
              <span className="shrink-0 flex items-center justify-center p-2 border rounded-xl border-rose-400/20 bg-rose-500/10">
                <TrendingUp size={16} className="text-rose-400 shrink-0" />
              </span>
            ) : path === '/settings' ? (
              <span className="shrink-0 flex items-center justify-center p-2 border rounded-xl border-slate-400/20 bg-slate-500/10">
                <Settings size={16} className="text-slate-400 shrink-0" />
              </span>
            ) : path === '/drive' ? (
              <span className="shrink-0 flex items-center justify-center p-2 border rounded-xl border-emerald-400/20 bg-emerald-500/10">
                <Cloud size={16} className="text-emerald-400 shrink-0" />
              </span>
            ) : (
              <BookMarked size={20} className="text-emerald-400 shrink-0" />
            )}

            {/* Dynamic Page Title */}
            <h1 className="text-sm sm:text-base font-bold text-white tracking-wide truncate">
              {pageTitle}
            </h1>
          </div>
        )}
      </div>

      {/* Right section: Global Actions */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Study Streak Visual Badge */}
        {studyStreak > 0 && (
          <div 
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#f59e0b]/10 border border-[#f59e0b]/20 hover:border-[#f59e0b]/40 rounded-2xl text-[#f59e0b] font-bold text-xs select-none transition-all duration-300"
            title={`${studyStreak} Day Study Streak! Keep it going!`}
          >
            <Flame size={14} className="fill-[#f59e0b]/20 animate-pulse shrink-0" />
            <span>{studyStreak} Day Streak</span>
          </div>
        )}

        {activeNotebook && (
          <div className="flex items-center gap-1">
            {onEditNotebook && (
              <button
                onClick={() => onEditNotebook(activeNotebook)}
                className="p-2 hover:bg-[#28292a] rounded-lg transition-colors text-gray-400 hover:text-white cursor-pointer"
                title="Edit Notebook Metadata"
              >
                <Edit3 size={18} />
              </button>
            )}

            {onDeleteNotebook && (
              <button
                onClick={() => onDeleteNotebook(activeNotebook.id)}
                className="p-2 hover:bg-[#28292a] hover:text-red-400 rounded-lg transition-colors text-gray-400 cursor-pointer"
                title="Delete Notebook"
              >
                <Trash2 size={18} />
              </button>
            )}

           
          </div>
        )}

        {/* Sync Status Button - Cloud Sync indicator */}
        {!user && (
          <button
            onClick={() => navigate('/login')}
            className="hidden sm:flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl hover:bg-emerald-500/20 transition-all cursor-pointer shadow-sm animate-pulse"
            title="Sync with Cloud DB"
          >
            <Cloud size={12} />
            Sync Cloud
          </button>
        )}

      

        {/* Premium User Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="flex items-center gap-2 p-1 bg-[#1e1f20] hover:bg-[#28292a] border border-[#2b2c2f] rounded-2xl transition-colors cursor-pointer pr-3"
            title="User Profile"
          >
            {user ? (
              user.avatar && (user.avatar.startsWith('/') || user.avatar.startsWith('http')) ? (
                <div className="w-8 h-8 rounded-xl overflow-hidden border border-emerald-400/20 shadow-md">
                  <img src={getFullUrl(user.avatar)} alt="Avatar" className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-600 to-cyan-500 flex items-center justify-center font-bold text-white shadow-md border border-emerald-400/20 text-sm">
                  {user.username[0].toUpperCase()}
                </div>
              )
            ) : (
              <div className="w-8 h-8 rounded-xl bg-[#2a2b2f] flex items-center justify-center text-gray-400 shadow-inner border border-transparent text-sm">
                <UserIcon size={14} />
              </div>
            )}
            <span className="text-xs font-semibold text-[#e3e3e3] hidden sm:block">
              {user ? user.username : 'Guest'}
            </span>
            <ChevronDown size={14} className="text-gray-400" />
          </button>

          {isProfileOpen && (
            /* Premium Glassmorphic Dropdown Panel */
            <div className="absolute right-0 mt-2 w-64 bg-[#121318]/95 backdrop-blur-md border border-[#2b2c2f] rounded-2xl shadow-2xl p-4 z-50 popup-anim space-y-3">
                <div className="flex items-center gap-3 pb-3 border-b border-[#222225]">
                  {user ? (
                    user.avatar && (user.avatar.startsWith('/') || user.avatar.startsWith('http')) ? (
                      <div className="w-10 h-10 rounded-2xl overflow-hidden border border-emerald-400/20 shadow-md">
                        <img src={getFullUrl(user.avatar)} alt="Avatar" className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-cyan-500 flex items-center justify-center font-bold text-white shadow-md border border-emerald-400/20 text-base">
                        {user.username[0].toUpperCase()}
                      </div>
                    )
                  ) : (
                    <div className="w-10 h-10 rounded-2xl bg-[#2a2b2f] flex items-center justify-center text-gray-400 shadow-inner border border-transparent text-base">
                      <UserIcon size={18} />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white flex items-center gap-1.5">
                      <span className="truncate">{user ? user.username : 'Guest Mode'}</span>
                      <span className={`text-[9px] font-bold text-white px-1.5 py-0.5 rounded-full uppercase tracking-wider shrink-0 bg-gradient-to-r ${
                        user ? 'from-emerald-500 to-cyan-500' : 'from-gray-600 to-gray-500'
                      }`}>
                        {user ? 'Cloud' : 'Local'}
                      </span>
                    </div>
                    <div className="text-[11px] text-gray-400 truncate">
                      {user ? (user.email || 'Synchronized') : 'LocalStorage persistent'}
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <button
                    onClick={() => {
                      setIsProfileOpen(false);
                      navigate('/settings');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-gray-300 hover:text-white hover:bg-[#1e1f20] rounded-xl transition-colors text-left cursor-pointer"
                  >
                    <Settings size={14} className="text-gray-400" />
                    <span>Account Settings</span>
                  </button>
                  
                  <button
                    onClick={() => {
                      setIsProfileOpen(false);
                      navigate('/feedback');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-gray-300 hover:text-white hover:bg-[#1e1f20] rounded-xl transition-colors text-left cursor-pointer"
                  >
                    <MessageSquare size={14} className="text-gray-400" />
                    <span>Feedback & Bug Report</span>
                  </button>
                  
                  <button
                    onClick={() => {
                      setIsProfileOpen(false);
                      navigate('/help');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-gray-300 hover:text-white hover:bg-[#1e1f20] rounded-xl transition-colors text-left cursor-pointer"
                  >
                    <HelpCircle size={14} className="text-gray-400" />
                    <span>Help Center</span>
                  </button>
                </div>

                <div className="pt-2 border-t border-[#222225]">
                  {user ? (
                    <button
                      onClick={handleLogoutClick}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl transition-colors text-left cursor-pointer"
                    >
                      <LogOut size={14} />
                      <span>Sign Out</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => navigate('/login')}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 rounded-xl transition-colors text-left cursor-pointer"
                    >
                      <LogIn size={14} />
                      <span>Sign In & Sync</span>
                    </button>
                  )}
                </div>
              </div>
          )}
        </div>
      </div>
    </header>
  );
};
