import React, { useState } from 'react';
import { 
  BookOpen, 
  HelpCircle, 
  Home,
  X,
  CheckCircle2,
  BarChart2,
  FileText,
  CheckSquare,
  HardDrive,
  Heart,
  Coins,
  BookMarked,
  Activity,
  Brain,
  Calendar
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import type { Notebook as NotebookType } from '../types';
import { TbLayoutSidebarLeftExpand, TbLayoutSidebarRightExpand } from 'react-icons/tb';

interface SidebarProps {
  notebooks: NotebookType[];
  activeNotebookId: string | null;
  onSelectNotebook: (id: string | null) => void;
  onCreateNotebookClick: () => void;
  isMobileOpen?: boolean;
  onMobileClose?: () => void;
}

// ── Reusable NavButton ────────────────────────────────────────────────────────
interface NavButtonProps {
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  isCollapsed: boolean;
  onClick: () => void;
}

const NavButton: React.FC<NavButtonProps> = ({ icon, label, isActive, isCollapsed, onClick }) => (
  <button
    onClick={onClick}
    title={label}
    className={`w-full flex items-center transition-all duration-200 cursor-pointer ${
      isCollapsed
        ? 'justify-center py-3 px-0 rounded-xl'
        : 'gap-3.5 px-3.5 py-3 rounded-xl text-left'
    } ${
      isActive
        ? 'bg-[#28292a] text-white font-medium shadow-sm'
        : 'text-[#c4c7c5] hover:bg-[#1e1f20]'
    }`}
  >
    <span className={`shrink-0 ${isActive ? 'text-emerald-400' : 'text-[#c4c7c5]'}`}>
      {icon}
    </span>
    {!isCollapsed && <span className="text-sm truncate">{label}</span>}
  </button>
);

export const Sidebar: React.FC<SidebarProps> = ({
  isMobileOpen = false,
  onMobileClose
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <aside 
      className={`h-screen bg-[#131314] text-[#e3e3e3] flex flex-col justify-between transition-all duration-300 ease-in-out border-r border-[#222225] select-none z-50
        fixed inset-y-0 left-0 w-[280px] -translate-x-full md:relative md:translate-x-0
        ${isMobileOpen ? 'translate-x-0 shadow-2xl' : ''}
        ${isCollapsed ? 'md:w-[60px]' : 'md:w-[280px]'}`}
    >
      {/* Top Section */}
      <div className={`flex flex-col flex-1 overflow-y-auto py-4 custom-scrollbar transition-all duration-300 ${isCollapsed ? 'px-1.5' : 'px-3'}`}>
        {/* Toggle & Logo */}
        <div className={`flex items-center mb-6 h-10 transition-all duration-300 ${isCollapsed ? 'justify-center px-0' : 'justify-between px-2'}`}>
          
          {(!isCollapsed || isMobileOpen) && (
            <div className="ml-3 flex items-center gap-2 font-semibold text-lg tracking-wide bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent shrink-0">
              <span>FocalNeuron</span>
            </div>
          )}

          {/* Desktop Collapse/Expand Button */}
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 hover:bg-[#28292a] rounded-xl transition-colors cursor-pointer text-[#c4c7c5] hidden md:flex items-center justify-center shrink-0"
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? (
              <TbLayoutSidebarLeftExpand size={20} className="shrink-0" />
            ) : (
              <TbLayoutSidebarRightExpand size={20} className="shrink-0" />
            )}
          </button>

          {/* Mobile Close Button */}
          <button
            onClick={onMobileClose}
            className="p-2 hover:bg-[#28292a] rounded-xl transition-colors cursor-pointer text-[#c4c7c5] md:hidden flex items-center justify-center shrink-0"
            title="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation / Actions */}
        <div className="space-y-1">
          {/* Home option */}
          <NavButton
            icon={<Home size={20} />}
            label="Home"
            isActive={location.pathname === '/'}
            isCollapsed={isCollapsed}
            onClick={() => { navigate('/'); onMobileClose?.(); }}
          />

          {/* Calendar option */}
          <NavButton
            icon={<Calendar size={20} />}
            label="Calendar"
            isActive={location.pathname === '/calendar'}
            isCollapsed={isCollapsed}
            onClick={() => { navigate('/calendar'); onMobileClose?.(); }}
          />

          {/* Tasks option */}
          <NavButton
            icon={<CheckSquare size={20} />}
            label="Tasks"
            isActive={location.pathname === '/tasks'}
            isCollapsed={isCollapsed}
            onClick={() => { navigate('/tasks'); onMobileClose?.(); }}
          />

          {/* Notebooks option */}
          <NavButton
            icon={<BookOpen size={20} />}
            label="Notebooks"
            isActive={location.pathname.includes('/notebooks') || location.pathname.includes('/notebook/')}
            isCollapsed={isCollapsed}
            onClick={() => { navigate('/notebooks'); onMobileClose?.(); }}
          />

          {/* Notes option */}
          <NavButton
            icon={<FileText size={20} />}
            label="Notes"
            isActive={location.pathname === '/notes'}
            isCollapsed={isCollapsed}
            onClick={() => { navigate('/notes'); onMobileClose?.(); }}
          />

          {/* Preparation */}
          <NavButton
            icon={<Brain size={20} />}
            label="Preparation"
            isActive={location.pathname.startsWith('/preparation')}
            isCollapsed={isCollapsed}
            onClick={() => { navigate('/preparation'); onMobileClose?.(); }}
          />

          {/* Routines */}
          <NavButton
            icon={<CheckCircle2 size={20} />}
            label="Routines"
            isActive={location.pathname === '/routines'}
            isCollapsed={isCollapsed}
            onClick={() => { navigate('/routines'); onMobileClose?.(); }}
          />

          {/* Journal */}
          <NavButton
            icon={<BookMarked size={20} />}
            label="Journal"
            isActive={location.pathname.startsWith('/journal')}
            isCollapsed={isCollapsed}
            onClick={() => { navigate('/journal'); onMobileClose?.(); }}
          />

          {/* FocalDrive */}
          <NavButton
            icon={<HardDrive size={20} />}
            label="FocalDrive"
            isActive={location.pathname === '/drive'}
            isCollapsed={isCollapsed}
            onClick={() => { navigate('/drive'); onMobileClose?.(); }}
          />

          {/* Health */}
          <NavButton
            icon={<Heart size={20} />}
            label="Health"
            isActive={location.pathname === '/health'}
            isCollapsed={isCollapsed}
            onClick={() => { navigate('/health'); onMobileClose?.(); }}
          />

          {/* Wealth */}
          <NavButton
            icon={<Coins size={20} />}
            label="Wealth"
            isActive={location.pathname === '/wealth'}
            isCollapsed={isCollapsed}
            onClick={() => { navigate('/wealth'); onMobileClose?.(); }}
          />

           {/* Stats */}
          <NavButton
            icon={<BarChart2 size={20} />}
            label="Stats"
            isActive={location.pathname === '/stats' || location.pathname.includes('/habits/')}
            isCollapsed={isCollapsed}
            onClick={() => { navigate('/stats'); onMobileClose?.(); }}
          />
        </div>
      </div>

      {/* Bottom Settings / Info Section */}
      <div className="p-4 border-t border-[#222225] bg-[#101011] shrink-0 transition-all duration-300">
        {isCollapsed ? (
          <div className="flex flex-col items-center py-1 shrink-0">
            <span className="text-[10px] text-gray-600 font-bold">v1.0</span>
          </div>
        ) : (
          <div className="flex items-center justify-between px-2 text-xs shrink-0">
            <span 
              onClick={() => { navigate('/help'); onMobileClose?.(); }}
              className={`cursor-pointer flex items-center gap-1.5 transition-colors duration-150 select-none ${
                location.pathname === '/help' ? 'text-emerald-400 font-medium' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              <HelpCircle size={12} className="shrink-0" /> Help Center
            </span>
            <span className="text-gray-600 select-none">v1.0.0</span>
          </div>
        )}
      </div>
    </aside>
  );
};
