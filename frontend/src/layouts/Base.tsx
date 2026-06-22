import React, { useState, useEffect } from 'react';
import { Sidebar } from './sidebar';
import { Header } from './header';
import { Outlet, useParams, useNavigate, useLocation } from 'react-router-dom';
import { useNotebookContext } from '../context/NotebookContext';
import { HabitProvider } from '../context/HabitContext';
import { X } from 'lucide-react';
import { availableIconsList, getNotebookIcon } from '../utils/iconHelper';
import { ConfirmationModal } from '../components/ConfirmationModal';
import { motion, AnimatePresence } from 'framer-motion';

export const Base: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const {
    notebooks,
    updateNotebook,
    deleteNotebook,
    isEditModalOpen,
    setIsEditModalOpen,
    editingNotebook,
    setEditingNotebook,
    setPageTitle
  } = useNotebookContext();

  // Centrally update global page titles on navigation
  useEffect(() => {
    const path = location.pathname;
    if (path === '/') {
      setPageTitle('FocalNeuron');
    } else if (path === '/tasks') {
      setPageTitle('Task Board');
    } else if (path === '/calendar') {
      setPageTitle('Study Planner');
    } else if (path === '/notes') {
      setPageTitle('Quick Notes');
    } else if (path === '/routines') {
      setPageTitle('Routines');
    } else if (path === '/stats') {
      setPageTitle('Analytics & Progress');
    } else if (path === '/settings') {
      setPageTitle('Settings');
    } else if (path === '/notebooks') {
      setPageTitle('Notebooks');
    } else if (path === '/drive') {
      setPageTitle('FocalDrive');
    } else if (path === '/help') {
      setPageTitle('Help Center');
    } else if (path === '/health') {
      setPageTitle('Personal Health Hub');
    } else if (path === '/wealth') {
      setPageTitle('Wealth & Finance Hub');
    } else if (path === '/meal-planner') {
      setPageTitle('Meal Planner & Scheduler');
    } else if (path === '/nutrition-database') {
      setPageTitle('Nutrition Database');
    } else if (path === '/journal') {
      setPageTitle('Journals');
    } else if (path.startsWith('/journal/')) {
      // Let JournalDetailPage set the title dynamically
    } else if (path === '/preparation') {
      setPageTitle('Preparation Module');
    } else if (path.startsWith('/preparation/')) {
      // Let child pages handle dynamic details if needed
      setPageTitle('Question Bank');
    } else if (path.startsWith('/habits/')) {
      setPageTitle('Habit Analytics');
    }
  }, [location.pathname, setPageTitle]);

  // Find currently active notebook
  const activeNotebook = notebooks.find(nb => nb.id === id) || null;

  // Local state for delete notebook confirmation modal
  const [deleteNotebookTarget, setDeleteNotebookTarget] = useState<string | null>(null);

  // Mobile sidebar open state
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Handle active notebook selection
  const handleSelectNotebook = (selectedId: string | null) => {
    setIsMobileSidebarOpen(false);
    if (selectedId) {
      navigate(`/notebook/${selectedId}`);
    } else {
      navigate('/');
    }
  };

  // Delete Notebook trigger
  const handleDeleteNotebookTrigger = (nbId: string) => {
    setDeleteNotebookTarget(nbId);
  };

  const handleConfirmDeleteNotebook = () => {
    if (deleteNotebookTarget) {
      deleteNotebook(deleteNotebookTarget);
      setDeleteNotebookTarget(null);
      navigate('/');
    }
  };

  // Edit Notebook triggers
  const handleEditNotebookClick = () => {
    if (activeNotebook) {
      setEditingNotebook({ ...activeNotebook });
      setIsEditModalOpen(true);
    }
  };

  const handleEditNotebookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNotebook) return;

    updateNotebook(editingNotebook);
    setIsEditModalOpen(false);
    setEditingNotebook(null);
  };

  return (
    <HabitProvider>
    <div className="flex h-screen w-screen overflow-hidden bg-[#0e0e11] text-[#e3e3e3] font-sans antialiased">
      {/* Sidebar Component */}
      <Sidebar 
        notebooks={notebooks}
        activeNotebookId={id || null}
        onSelectNotebook={handleSelectNotebook}
        onCreateNotebookClick={() => {
          setIsMobileSidebarOpen(false);
          navigate('/new-notebook');
        }}
        isMobileOpen={isMobileSidebarOpen}
        onMobileClose={() => setIsMobileSidebarOpen(false)}
      />

      {/* Mobile Sidebar Backdrop Overlay */}
      <AnimatePresence>
        {isMobileSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setIsMobileSidebarOpen(false)}
            className="fixed inset-0 bg-[#060608]/80 backdrop-blur-sm z-45 md:hidden cursor-pointer"
          />
        )}
      </AnimatePresence>

      {/* Main panel containing header and dynamic loading area */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Header Component */}
        <Header 
          activeNotebook={activeNotebook}
          onBackToHome={() => navigate('/')}
          onDeleteNotebook={handleDeleteNotebookTrigger}
          onEditNotebook={handleEditNotebookClick}
          onToggleMobileSidebar={() => setIsMobileSidebarOpen(v => !v)}
        />

        {/* Dynamic Inner Page Loader */}
        <div className="flex-1 flex overflow-hidden">
          <Outlet />
        </div>
      </div>

      {/* Delete Notebook Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteNotebookTarget !== null}
        onClose={() => setDeleteNotebookTarget(null)}
        onConfirm={handleConfirmDeleteNotebook}
        title="Delete Notebook"
        message={`Are you sure you want to delete "${
          notebooks.find(nb => nb.id === deleteNotebookTarget)?.title || 'this notebook'
        }"? This will permanently wipe all internal study rooms, note pages, and flashcards. This action is absolute and cannot be undone.`}
        confirmText="Permanently Delete"
        requireCode={true}
        danger={true}
      />

      {/* Edit Notebook modal – same style as NewNotebookPage */}
      <AnimatePresence>
        {isEditModalOpen && editingNotebook && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-[#060608]/80 backdrop-blur-sm cursor-pointer"
              onClick={() => { setIsEditModalOpen(false); setEditingNotebook(null); }}
            />

            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: 'spring', duration: 0.35, bounce: 0.15 }}
              className="w-full max-w-xl bg-[#0e0e11] border border-[#2b2c2f] rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden relative z-10"
            >

            {/* Modal header */}
            <div className="flex items-center justify-between px-7 py-5 border-b border-[#1e1f20] shrink-0">
              <h2 className="text-base font-bold text-white">Edit Notebook</h2>
              <button
                onClick={() => { setIsEditModalOpen(false); setEditingNotebook(null); }}
                className="p-1.5 hover:bg-[#28292a] rounded-xl text-gray-400 hover:text-white transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Scrollable body */}
            <form onSubmit={handleEditNotebookSubmit} className="flex-1 overflow-y-auto custom-scrollbar px-7 py-6 space-y-6">

              {/* ── Icon chooser (inline grid, no dropdown) ── */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Notebook Icon</label>
                <div className="grid grid-cols-8 gap-2">
                  {availableIconsList.map(ico => {
                    const isSelected = editingNotebook.icon === ico.key;
                    return (
                      <button
                        key={ico.key}
                        type="button"
                        title={ico.label}
                        onClick={() => setEditingNotebook({ ...editingNotebook, icon: ico.key })}
                        className={`aspect-square rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#0e1f18] border-emerald-500 scale-105 shadow-md'
                            : 'bg-[#1e1f20] border-[#2b2c2f] hover:border-[#3c4043]'
                        }`}
                      >
                        {getNotebookIcon(ico.key, 20, isSelected)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* ── Title ── */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Notebook Title</label>
                <input
                  type="text"
                  value={editingNotebook.title}
                  onChange={e => setEditingNotebook({ ...editingNotebook, title: e.target.value })}
                  placeholder="e.g. Computational Theory"
                  className="w-full bg-[#131314] border border-[#2b2c2f] focus:border-emerald-500 rounded-2xl px-4 py-3 text-sm text-white focus:outline-none placeholder-gray-600 transition-all"
                  required
                />
              </div>

              {/* ── Description ── */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Short Description</label>
                <textarea
                  value={editingNotebook.description}
                  onChange={e => setEditingNotebook({ ...editingNotebook, description: e.target.value })}
                  placeholder="Summarize what topics you plan to study…"
                  rows={3}
                  className="w-full bg-[#131314] border border-[#2b2c2f] focus:border-emerald-500 rounded-2xl px-4 py-3 text-sm text-white focus:outline-none placeholder-gray-600 resize-none leading-relaxed transition-all"
                />
              </div>

              {/* ── Keywords ── */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Keywords</label>
                <p className="text-[11px] text-gray-500 mb-2">Comma-separated keywords for quick reference</p>
                <input
                  type="text"
                  value={(editingNotebook.keywords || []).join(', ')}
                  onChange={e =>
                    setEditingNotebook({
                      ...editingNotebook,
                      keywords: e.target.value.split(',').map(k => k.trim()).filter(Boolean)
                    })
                  }
                  placeholder="e.g. algorithms, react, microservices"
                  className="w-full bg-[#131314] border border-[#2b2c2f] focus:border-emerald-500 rounded-2xl px-4 py-3 text-sm text-white focus:outline-none placeholder-gray-600 transition-all"
                />
              </div>
            </form>

            {/* Footer actions */}
            <div className="flex items-center justify-end gap-3 px-7 py-4 border-t border-[#1e1f20] shrink-0">
              <button
                type="button"
                onClick={() => { setIsEditModalOpen(false); setEditingNotebook(null); }}
                className="px-5 py-2.5 text-xs font-semibold text-gray-400 hover:text-white hover:bg-[#1c1d22] rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form=""
                onClick={handleEditNotebookSubmit}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-lg"
              >
                Save Changes
              </button>
            </div>
          </motion.div>
        </div>
      )}
      </AnimatePresence>
    </div>
    </HabitProvider>
  );
};
