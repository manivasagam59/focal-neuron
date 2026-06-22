import React, { useState, useMemo, useEffect } from 'react';
import { 
  Pin, 
  Trash2, 
  Search, 
  Grid, 
  List, 
  Plus, 
  Palette, 
  X,
  Sparkles,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { apiService } from '../service/apiService';

interface KeepNote {
  id: string;
  title: string;
  content: string;
  color: 'slate' | 'yellow' | 'green' | 'rose' | 'blue' | 'purple';
  pinned: boolean;
  createdAt: string;
}

const KEEP_COLORS = [
  { key: 'slate', name: 'Default', bgClass: 'bg-[#18191b]', borderClass: 'border-[#2c2e30]', textClass: 'text-white', accent: '#64748b' },
  { key: 'yellow', name: 'Yellow', bgClass: 'bg-[#272111]', borderClass: 'border-[#ca8a04]/40', textClass: 'text-[#fef08a]', accent: '#f59e0b' },
  { key: 'green', name: 'Green', bgClass: 'bg-[#0f2416]', borderClass: 'border-[#16a34a]/40', textClass: 'text-[#bbf7d0]', accent: '#10b981' },
  { key: 'rose', name: 'Rose', bgClass: 'bg-[#2b1216]', borderClass: 'border-[#e11d48]/40', textClass: 'text-[#fecdd3]', accent: '#f43f5e' },
  { key: 'blue', name: 'Blue', bgClass: 'bg-[#0f2031]', borderClass: 'border-[#2563eb]/40', textClass: 'text-[#bfdbfe]', accent: '#3b82f6' },
  { key: 'purple', name: 'Purple', bgClass: 'bg-[#20132e]', borderClass: 'border-[#9333ea]/40', textClass: 'text-[#e9d5ff]', accent: '#a855f7' }
] as const;

export const NotesPage: React.FC = () => {
  const [notes, setNotes] = useState<KeepNote[]>([]);

  // Note creation modal state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [color, setColor] = useState<KeepNote['color']>('slate');
  const [pinned, setPinned] = useState(false);

  // Filter & layout state
  const [searchQuery, setSearchQuery] = useState('');
  const [isGridView, setIsGridView] = useState(true);

  // Edit modal state
  const [editingNote, setEditingNote] = useState<KeepNote | null>(null);

  // Fetch notes on mount
  useEffect(() => {
    const fetchNotes = async () => {
      try {
        const fetched = await apiService.getQuickNotes();
        setNotes(fetched);
      } catch (err) {
        console.error("Failed to fetch quick notes", err);
        // Fallback to localStorage
        const stored = localStorage.getItem('study_board_google_notes');
        if (stored) setNotes(JSON.parse(stored));
      }
    };
    fetchNotes();
  }, []);

  // Sync to local storage as fallback/cache
  useEffect(() => {
    if (notes.length > 0) {
      localStorage.setItem('study_board_google_notes', JSON.stringify(notes));
    }
  }, [notes]);

  const handleAddNote = async () => {
    if (!title.trim() && !content.trim()) {
      setIsCreateOpen(false);
      return;
    }

    const noteData = {
      title: title.trim(),
      content: content.trim(),
      color,
      pinned,
    };

    try {
      const created = await apiService.createQuickNote(noteData);
      setNotes(prev => [created, ...prev]);
    } catch (err) {
      console.error("Failed to create note on backend", err);
      // Fallback
      const fallbackNote: KeepNote = {
        id: 'note_' + Date.now(),
        ...noteData,
        createdAt: new Date().toISOString(),
      };
      setNotes(prev => [fallbackNote, ...prev]);
    }

    // Reset state
    setTitle('');
    setContent('');
    setColor('slate');
    setPinned(false);
    setIsCreateOpen(false);
  };

  const handleDeleteNote = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await apiService.deleteQuickNote(id);
    } catch (err) {
      console.error("Failed to delete note on backend", err);
    }
    setNotes(prev => prev.filter(n => n.id !== id));
  };

  const handleTogglePin = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const target = notes.find(n => n.id === id);
    if (!target) return;
    const nextPinned = !target.pinned;
    try {
      await apiService.updateQuickNote(id, { pinned: nextPinned });
    } catch (err) {
      console.error("Failed to toggle pin on backend", err);
    }
    setNotes(prev => prev.map(n => n.id === id ? { ...n, pinned: nextPinned } : n));
  };

  const handleChangeNoteColor = async (id: string, newColor: KeepNote['color'], e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await apiService.updateQuickNote(id, { color: newColor });
    } catch (err) {
      console.error("Failed to change note color on backend", err);
    }
    setNotes(prev => prev.map(n => n.id === id ? { ...n, color: newColor } : n));
  };

  const handleSaveEdit = async () => {
    if (!editingNote) return;
    try {
      await apiService.updateQuickNote(editingNote.id, {
        title: editingNote.title,
        content: editingNote.content,
        color: editingNote.color,
        pinned: editingNote.pinned,
      });
    } catch (err) {
      console.error("Failed to update note on backend", err);
    }
    setNotes(prev => prev.map(n => n.id === editingNote.id ? editingNote : n));
    setEditingNote(null);
  };

  // Filter notes
  const filteredNotes = useMemo(() => {
    return notes.filter(n =>
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.content.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [notes, searchQuery]);

  // Split into pinned and others
  const pinnedNotes = useMemo(() => filteredNotes.filter(n => n.pinned), [filteredNotes]);
  const otherNotes = useMemo(() => filteredNotes.filter(n => !n.pinned), [filteredNotes]);

  return (
    <div className="flex-1 overflow-y-auto px-4 md:px-12 py-8 bg-[#0e0e11] text-[#e3e3e3] custom-scrollbar">
      
      {/* ── Search Bar & Toggles ── */}
      <div className="max-w-4xl mx-auto mb-8 flex items-center gap-3">
        <div className="flex-1 relative">
          <div className="flex items-center bg-[#131314] border border-[#2b2c2f] rounded-2xl px-4 py-3 shadow-inner focus-within:border-yellow-500/50 transition-all duration-300">
            <Search size={16} className="text-yellow-400 mr-2 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search sticky notes by title or content keywords..."
              className="bg-transparent text-xs text-white placeholder-gray-600 focus:outline-none w-full"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="p-0.5 hover:bg-white/5 rounded-lg text-gray-500 hover:text-white cursor-pointer shrink-0">
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* New Note Button */}
        <button
          onClick={() => {
            setTitle('');
            setContent('');
            setColor('slate');
            setPinned(false);
            setIsCreateOpen(true);
          }}
          className="p-3.5 rounded-2xl bg-yellow-500/10 border border-yellow-500/20 hover:bg-yellow-500/20 text-yellow-400 transition-all cursor-pointer shrink-0 shadow-md hover:scale-105 active:scale-95"
          title="Create New Sticky Note"
        >
          <Plus size={16} />
        </button>

        {/* Grid / List view toggle */}
        <button
          onClick={() => setIsGridView(v => !v)}
          className="p-3.5 rounded-2xl bg-[#131314] border border-[#2b2c2f] hover:border-[#3c4043] text-gray-400 hover:text-white transition-colors cursor-pointer shrink-0 shadow-md"
          title={isGridView ? "List View" : "Grid View"}
        >
          {isGridView ? <List size={16} /> : <Grid size={16} />}
        </button>
      </div>

      {/* ── Notes Grid / Board ── */}
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Pinned Section */}
        {pinnedNotes.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-[10px] font-semibold uppercase tracking-widest text-gray-500">Pinned Notes</h2>
            <div className={isGridView ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4" : "space-y-3"}>
              <AnimatePresence mode="popLayout">
                {pinnedNotes.map(n => renderNoteCard(n))}
              </AnimatePresence>
            </div>
          </div>
        )}

        {/* Others Section */}
        <div className="space-y-3">
          {pinnedNotes.length > 0 && otherNotes.length > 0 && (
            <h2 className="text-[10px] font-semibold uppercase tracking-widest text-gray-500">Others</h2>
          )}
          
          {filteredNotes.length === 0 ? (
            <div className="text-center py-20 border border-dashed border-[#2b2c2f] rounded-3xl bg-[#131314]/10">
              <Sparkles size={40} className="mx-auto text-gray-700 mb-3" />
              <p className="text-sm font-semibold text-white">No sticky notes active</p>
              <p className="text-xs text-gray-500 mt-1">
                {notes.length === 0 
                  ? "Start jotting down thoughts, class notes, or quick checklists!" 
                  : "No notes match your active search query."}
              </p>
            </div>
          ) : (
            <div className={isGridView ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4" : "space-y-3"}>
              <AnimatePresence mode="popLayout">
                {otherNotes.map(n => renderNoteCard(n))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      {/* ── New Note Creator Popup Modal ── */}
      <AnimatePresence>
        {isCreateOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCreateOpen(false)}
              className="fixed inset-0 bg-[#060608]/80 backdrop-blur-sm cursor-pointer"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className={`w-full max-w-lg border rounded-3xl shadow-2xl p-6 flex flex-col gap-4 relative z-10 transition-colors duration-200
                ${KEEP_COLORS.find(c => c.key === color)?.bgClass || 'bg-[#131314]'}
                ${KEEP_COLORS.find(c => c.key === color)?.borderClass || 'border-[#2b2c2f]'}`}
            >
              {/* Header with Pin */}
              <div className="flex items-center justify-between">
                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Note Title"
                  className="bg-transparent border-none text-base font-bold text-white placeholder-gray-500 focus:outline-none w-full pr-4"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setPinned(p => !p)}
                  className={`p-1.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer ${pinned ? 'text-yellow-400' : 'text-gray-500'}`}
                  title={pinned ? "Unpin Note" : "Pin Note"}
                >
                  <Pin size={15} className={pinned ? 'fill-yellow-400' : ''} />
                </button>
              </div>

              {/* Text body */}
              <textarea
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder="Take a quick note..."
                rows={5}
                className="bg-transparent border-none text-xs text-gray-300 placeholder-gray-500 focus:outline-none w-full resize-none leading-relaxed"
              />

              {/* Controls Footer */}
              <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-1">
                {/* Color Selector */}
                <div className="flex items-center gap-1.5">
                  {KEEP_COLORS.map(c => (
                    <button
                      key={c.key}
                      type="button"
                      onClick={() => setColor(c.key)}
                      title={c.name}
                      className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all cursor-pointer hover:scale-110
                        ${color === c.key ? 'border-white' : 'border-transparent'}`}
                      style={{ backgroundColor: c.accent }}
                    >
                      {color === c.key && <Check size={10} className="text-white" />}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTitle(''); setContent(''); setColor('slate'); setPinned(false); setIsCreateOpen(false);
                    }}
                    className="px-4 py-2 text-xs font-semibold text-gray-400 hover:text-white rounded-xl hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    Discard
                  </button>
                  <button
                    type="button"
                    onClick={handleAddNote}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md transition-colors cursor-pointer"
                  >
                    Save Note
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── Edit Note Modal ── */}
      <AnimatePresence>
        {editingNote && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleSaveEdit}
              className="fixed inset-0 bg-[#060608]/80 backdrop-blur-sm cursor-pointer"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: 'spring', duration: 0.35 }}
              className={`w-full max-w-lg border rounded-3xl shadow-2xl p-6 flex flex-col gap-4 relative z-10 transition-colors duration-200
                ${KEEP_COLORS.find(c => c.key === editingNote.color)?.bgClass || 'bg-[#131314]'}
                ${KEEP_COLORS.find(c => c.key === editingNote.color)?.borderClass || 'border-[#2b2c2f]'}`}
            >
              {/* Header with Pin */}
              <div className="flex items-center justify-between">
                <input
                  type="text"
                  value={editingNote.title}
                  onChange={e => setEditingNote({ ...editingNote, title: e.target.value })}
                  placeholder="Title"
                  className="bg-transparent border-none text-base font-bold text-white placeholder-gray-500 focus:outline-none w-full pr-4"
                />
                <button
                  type="button"
                  onClick={() => setEditingNote({ ...editingNote, pinned: !editingNote.pinned })}
                  className={`p-1.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer ${editingNote.pinned ? 'text-yellow-400' : 'text-gray-500'}`}
                >
                  <Pin size={15} className={editingNote.pinned ? 'fill-yellow-400' : ''} />
                </button>
              </div>

              {/* Text body */}
              <textarea
                value={editingNote.content}
                onChange={e => setEditingNote({ ...editingNote, content: e.target.value })}
                placeholder="Note text..."
                rows={5}
                className="bg-transparent border-none text-xs text-gray-300 placeholder-gray-500 focus:outline-none w-full resize-none leading-relaxed"
              />

              {/* Controls Footer */}
              <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-1">
                {/* Color Selector */}
                <div className="flex items-center gap-1.5">
                  {KEEP_COLORS.map(c => (
                    <button
                      key={c.key}
                      type="button"
                      onClick={() => setEditingNote({ ...editingNote, color: c.key })}
                      title={c.name}
                      className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all cursor-pointer hover:scale-110
                        ${editingNote.color === c.key ? 'border-white' : 'border-transparent'}`}
                      style={{ backgroundColor: c.accent }}
                    >
                      {editingNote.color === c.key && <Check size={10} className="text-white" />}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setNotes(prev => prev.filter(n => n.id !== editingNote.id));
                      setEditingNote(null);
                    }}
                    className="p-2 text-gray-500 hover:text-red-400 rounded-xl hover:bg-white/5 transition-colors cursor-pointer"
                    title="Delete Note"
                  >
                    <Trash2 size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveEdit}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md transition-colors cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );

  // Renders a single note card
  function renderNoteCard(n: KeepNote) {
    const theme = KEEP_COLORS.find(c => c.key === n.color) ?? KEEP_COLORS[0];
    
    return (
      <motion.div
        key={n.id}
        layout
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        onClick={() => setEditingNote({ ...n })}
        className={`group p-5 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between gap-3 relative shadow hover:shadow-lg
          ${theme.bgClass} ${theme.borderClass}`}
      >
        {/* Card Header & Pin toggle */}
        <div className="flex items-start justify-between gap-2.5">
          <h3 className={`text-sm font-bold truncate leading-tight ${theme.textClass}`}>{n.title || "Untitled"}</h3>
          <button
            onClick={(e) => handleTogglePin(n.id, e)}
            className={`opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-white/5 text-gray-500 hover:text-white transition-opacity cursor-pointer shrink-0 ${n.pinned ? 'opacity-100 text-yellow-400' : ''}`}
            title={n.pinned ? "Unpin Note" : "Pin Note"}
          >
            <Pin size={13} className={n.pinned ? 'fill-yellow-400 text-yellow-400' : ''} />
          </button>
        </div>

        {/* Content body snippet */}
        <p className="text-xs text-gray-300 leading-relaxed line-clamp-4 overflow-hidden whitespace-pre-wrap flex-1">
          {n.content || <span className="italic text-gray-600">Empty note</span>}
        </p>

        {/* Card Hover Action Toolbar */}
        <div className="flex items-center justify-between border-t border-white/5 pt-3 mt-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <span className="text-[9px] text-gray-500 select-none">
            {new Date(n.createdAt).toLocaleDateString()}
          </span>

          <div className="flex items-center gap-1.5">
            {/* Rapid color palette changer dropdown/popup overlay */}
            <div className="relative group/palette">
              <button
                onClick={(e) => e.stopPropagation()}
                className="p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                title="Change Color"
              >
                <Palette size={13} />
              </button>
              
              {/* Palette overlay grid pop-up */}
              <div className="absolute right-0 bottom-full mb-1.5 hidden group-hover/palette:flex gap-1 p-1.5 bg-[#1b1c20] border border-[#2b2c2f] rounded-full shadow-2xl z-20 shrink-0">
                {KEEP_COLORS.map(c => (
                  <button
                    key={c.key}
                    type="button"
                    onClick={(e) => handleChangeNoteColor(n.id, c.key, e)}
                    className="w-4.5 h-4.5 rounded-full border border-transparent hover:scale-115 transition-transform"
                    style={{ backgroundColor: c.accent }}
                  />
                ))}
              </div>
            </div>

            {/* Trash button */}
            <button
              onClick={(e) => handleDeleteNote(n.id, e)}
              className="p-1.5 text-gray-500 hover:text-red-400 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
              title="Delete Note"
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>
      </motion.div>
    );
  }
};
