import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowLeft,
  Save,
  Eye,
  PenLine,
  Pencil,
  Bold,
  Italic,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Code,
  Quote,
  Minus,
  Link2,
  Undo2,
  Redo2,
  Columns2,
  Table,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { marked } from 'marked';
import { useNotebookContext } from '../context/NotebookContext';
import { motion, AnimatePresence } from 'framer-motion';

interface TopicViewProps {
  notebookId: string;
  pageId: string;
  initialEditMode?: boolean;
  onBack: () => void;
  onNavigate: (pageId: string) => void;
}

// ── Configure marked (v14+ synchronous API) ────────────────────────
marked.use({ breaks: true, gfm: true });
const renderMarkdown = (src: string): string =>
  marked.parse(src, { async: false }) as string;

// ── Toolbar config ─────────────────────────────────────────────────
const TOOLBAR = [
  { icon: Bold, title: 'Bold', before: '**', after: '**', placeholder: 'bold' },
  { icon: Italic, title: 'Italic', before: '_', after: '_', placeholder: 'italic' },
  { icon: Heading2, title: 'Heading 2', before: '\n## ', after: '', placeholder: 'Heading' },
  { icon: Heading3, title: 'Heading 3', before: '\n### ', after: '', placeholder: 'Heading' },
  { icon: Code, title: 'Inline code', before: '`', after: '`', placeholder: 'code' },
  { icon: Quote, title: 'Blockquote', before: '\n> ', after: '', placeholder: 'quote' },
  { icon: List, title: 'Bullet list', before: '\n- ', after: '', placeholder: 'item' },
  { icon: ListOrdered, title: 'Ordered list', before: '\n1. ', after: '', placeholder: 'item' },
  { icon: Minus, title: 'Divider', before: '\n\n---\n\n', after: '', placeholder: '' },
  { icon: Link2, title: 'Link', before: '[', after: '](url)', placeholder: 'text' },
];

// ── Undo/Redo stack hook (max 20 entries) ──────────────────────────
function useUndoRedo(initial: string) {
  const stack = useRef<string[]>([initial]);
  const pointer = useRef<number>(0);
  const [, forceRender] = useState(0);

  const canUndo = pointer.current > 0;
  const canRedo = pointer.current < stack.current.length - 1;

  /** Push a new snapshot (collapses future redo entries) */
  const push = useCallback((value: string) => {
    const next = stack.current.slice(0, pointer.current + 1);
    // Only push if the new value is different from the current head
    if (next[next.length - 1] === value) return;
    next.push(value);
    if (next.length > 20) next.shift(); // cap at 20
    stack.current = next;
    pointer.current = next.length - 1;
    forceRender(n => n + 1);
  }, []);

  const undo = useCallback((): string | null => {
    if (pointer.current <= 0) return null;
    pointer.current--;
    forceRender(n => n + 1);
    return stack.current[pointer.current];
  }, []);

  const redo = useCallback((): string | null => {
    if (pointer.current >= stack.current.length - 1) return null;
    pointer.current++;
    forceRender(n => n + 1);
    return stack.current[pointer.current];
  }, []);

  /** Resets stack when a new topic is loaded */
  const reset = useCallback((value: string) => {
    stack.current = [value];
    pointer.current = 0;
    forceRender(n => n + 1);
  }, []);

  return { push, undo, redo, canUndo, canRedo, reset };
}

// ══════════════════════════════════════════════════════════════════
export const TopicView: React.FC<TopicViewProps> = ({
  notebookId,
  pageId,
  initialEditMode = false,
  onBack,
  onNavigate,
}) => {
  const { notebooks, updatePage } = useNotebookContext();
  const notebook = notebooks.find(nb => nb.id === notebookId);
  const page = notebook?.pages.find(p => p.id === pageId);

  const pages = notebook?.pages || [];
  const currentIndex = pages.findIndex(p => p.id === pageId);
  const totalPages = pages.length;
  const prevPage = currentIndex > 0 ? pages[currentIndex - 1] : null;
  const nextPage = currentIndex < pages.length - 1 ? pages[currentIndex + 1] : null;

  const [mode, setMode] = useState<'read' | 'edit'>(initialEditMode ? 'edit' : 'read');
  const [split, setSplit] = useState(true);
  const [title, setTitle] = useState(page?.title ?? '');
  const [content, setContent] = useState(page?.content ?? '');
  const [isSaving, setIsSaving] = useState(false);

  // Table picker state
  const [showTablePicker, setShowTablePicker] = useState(false);
  const [tableHover, setTableHover] = useState<[number, number]>([0, 0]);

  // Rename popup
  const [showRename, setShowRename] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');

  // Topic dropdown state
  const [showTopicDropdown, setShowTopicDropdown] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const tablePickerRef = useRef<HTMLDivElement>(null);
  const renameInputRef = useRef<HTMLInputElement>(null);
  const undoRedo = useUndoRedo(page?.content ?? '');

  // ── Reset state when topic changes ──────────────────────────────
  useEffect(() => {
    if (page) {
      setTitle(page.title);
      setContent(page.content);
      undoRedo.reset(page.content);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageId]);

  if (!notebook || !page) return null;

  // ── Open / confirm rename popup ──────────────────────────────────
  const openRename = () => {
    setDraftTitle(title);
    setShowRename(true);
    requestAnimationFrame(() => renameInputRef.current?.select());
  };
  const confirmRename = async () => {
    const trimmed = draftTitle.trim();
    if (trimmed) {
      setTitle(trimmed);
      await updatePage(notebookId, pageId, trimmed, content);
    }
    setShowRename(false);
  };
  const cancelRename = () => setShowRename(false);

  // ── Save ────────────────────────────────────────────────────────
  const handleSave = async () => {
    setIsSaving(true);
    await updatePage(notebookId, pageId, title.trim() || page.title, content);
    setTimeout(() => {
      setIsSaving(false);
    }, 350);
  };

  // Auto-save when switching to read
  const switchMode = (next: 'read' | 'edit') => {
    if (mode === 'edit') handleSave();
    setMode(next);
  };

  const handleNavigate = async (targetPageId: string) => {
    if (mode === 'edit') {
      await handleSave();
    }
    onNavigate(targetPageId);
  };

  // ── Content change — push snapshot every ~300ms pause ───────────
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleContentChange = (val: string) => {
    setContent(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => undoRedo.push(val), 400);
  };

  // ── Undo / Redo ─────────────────────────────────────────────────
  const applyUndo = () => {
    const prev = undoRedo.undo();
    if (prev !== null) setContent(prev);
  };
  const applyRedo = () => {
    const next = undoRedo.redo();
    if (next !== null) setContent(next);
  };

  // ── Keyboard shortcuts (Ctrl+Z / Ctrl+Shift+Z) ──────────────────
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.ctrlKey && e.key === 'z' && !e.shiftKey) { e.preventDefault(); applyUndo(); }
    if (e.ctrlKey && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) { e.preventDefault(); applyRedo(); }
  };

  // ── Toolbar — insert markdown at cursor ─────────────────────────
  const applyFormat = (before: string, after: string, placeholder: string) => {
    const ta = textareaRef.current;
    if (!ta) return;

    const { selectionStart: s, selectionEnd: e, value } = ta;
    const selected = value.slice(s, e) || placeholder;
    const newVal = value.slice(0, s) + before + selected + after + value.slice(e);
    const newCursor = s + before.length + selected.length + after.length;

    handleContentChange(newVal);

    // Restore cursor after React re-render
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(newCursor, newCursor);
    });
  };

  // ── Insert Markdown table ────────────────────────────────────────
  const insertTable = (rows: number, cols: number) => {
    const header = '| ' + Array(cols).fill('Header').join(' | ') + ' |';
    const divider = '| ' + Array(cols).fill('------').join(' | ') + ' |';
    const row = '| ' + Array(cols).fill('Cell').join(' | ') + ' |';
    const table = '\n\n' + [header, divider, ...Array(rows).fill(row)].join('\n') + '\n\n';

    const ta = textareaRef.current;
    if (ta) {
      const { selectionStart: s, value } = ta;
      const newVal = value.slice(0, s) + table + value.slice(s);
      handleContentChange(newVal);
      requestAnimationFrame(() => {
        ta.focus();
        ta.setSelectionRange(s + table.length, s + table.length);
      });
    }
    setShowTablePicker(false);
  };

  const html = renderMarkdown(content || '');

  // ══════════════════════════════════════════════════════════════
  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[#0e0e11]">

      {/* ── Internal Header ──────────────────────────────────────── */}
      <div className="shrink-0 border-b border-[#222225] bg-[#131314]/70 px-5 py-3 flex items-center justify-between gap-4 relative">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-white cursor-pointer group shrink-0"
          >
            <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
            <span className="font-medium truncate max-w-[110px]">{notebook.title}</span>
          </button>
          <span className="text-gray-700 shrink-0">/</span>

          {/* Topic name */}
          <h1 className="text-sm font-medium text-gray-300 truncate">{title || 'Untitled topic'}</h1>
        </div>

        {/* Topic navigation in the center */}
        <div className="absolute left-1/2 -translate-x-1/2 flex items-center bg-[#1e1f20]/60 border border-[#2b2c2f] rounded-xl p-0.5 shadow-sm z-30">
          <button
            onClick={() => prevPage && handleNavigate(prevPage.id)}
            disabled={!prevPage}
            className={`p-1.5 rounded-lg transition-all cursor-pointer ${
              prevPage
                ? 'text-[#c4c7c5] hover:text-white hover:bg-[#28292a] active:scale-95'
                : 'text-gray-600 opacity-40 cursor-not-allowed'
            }`}
            title="Previous topic"
          >
            <ChevronLeft size={16} />
          </button>

          {/* Quick Dropdown Trigger */}
          <div className="relative">
            <button
              onClick={() => setShowTopicDropdown(v => !v)}
              className="px-2 py-1 rounded-lg text-gray-400 hover:text-white hover:bg-[#28292a] transition-all cursor-pointer flex items-center gap-1.5 text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase select-none"
              title="Jump to topic"
            >
              <span className="hidden sm:inline">Topic</span>
              <span>{currentIndex + 1}</span>
              <span className="text-gray-600">/</span>
              <span>{totalPages}</span>
              <span className="text-[9px] text-gray-500 transition-transform">▼</span>
            </button>

            {/* Custom animated dropdown */}
            <AnimatePresence>
              {showTopicDropdown && (
                <>
                  {/* Backdrop for closing */}
                  <div
                    className="fixed inset-0 z-40 cursor-default"
                    onClick={() => setShowTopicDropdown(false)}
                  />
                  
                  {/* Dropdown list */}
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.95 }}
                    transition={{ duration: 0.15, ease: 'easeOut' }}
                    className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-56 bg-[#131318] border border-[#2b2c2f] rounded-2xl shadow-2xl p-1.5 z-50 max-h-60 overflow-y-auto custom-scrollbar"
                  >
                    <p className="text-[9px] font-bold uppercase tracking-widest text-gray-500 px-3 py-1.5 border-b border-[#2b2c2f] mb-1">
                      Jump to topic
                    </p>
                    {pages.map((p, idx) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          setShowTopicDropdown(false);
                          if (p.id !== pageId) {
                            handleNavigate(p.id);
                          }
                        }}
                        className={`w-full text-left px-3 py-2 text-xs font-medium rounded-xl flex items-center justify-between transition-colors border cursor-pointer ${
                          p.id === pageId
                            ? 'bg-[#0e1f18] text-emerald-400 border-emerald-500/20'
                            : 'text-gray-400 hover:text-white hover:bg-[#1e1f20] border-transparent'
                        }`}
                      >
                        <span className="truncate mr-3 font-semibold">{p.title || 'Untitled topic'}</span>
                        <span className="text-[9px] text-gray-500 shrink-0 font-bold uppercase tracking-wider">
                          {idx + 1}
                        </span>
                      </button>
                    ))}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

          <button
            onClick={() => nextPage && handleNavigate(nextPage.id)}
            disabled={!nextPage}
            className={`p-1.5 rounded-lg transition-all cursor-pointer ${
              nextPage
                ? 'text-[#c4c7c5] hover:text-white hover:bg-[#28292a] active:scale-95'
                : 'text-gray-600 opacity-40 cursor-not-allowed'
            }`}
            title="Next topic"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2 shrink-0">

          {/* Edit topic button (Only in Read Mode) */}
          {mode === 'read' && (
            <button
              onClick={openRename}
              className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium text-[#c4c7c5] hover:text-white bg-[#1e1f20] hover:bg-[#28292a] border border-[#3c4043] rounded-xl transition-all cursor-pointer mr-1 shrink-0"
              title="Rename topic"
            >
              <Pencil size={14} className="text-emerald-400 shrink-0" />
              Edit topic
            </button>
          )}

          {/* Centered Rename Modal Popup */}
          <AnimatePresence>
            {showRename && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                {/* Backdrop Overlay */}
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="fixed inset-0 bg-[#060608]/85 backdrop-blur-sm" 
                  onClick={cancelRename} 
                />

                {/* Modal Container */}
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  transition={{ type: 'spring', duration: 0.4, bounce: 0.15 }}
                  className="relative w-full max-w-sm bg-[#131318] border border-[#2b2c2f] rounded-3xl shadow-2xl p-6 z-10 text-left space-y-4"
                >
                  <p className="text-xs font-bold uppercase tracking-widest text-[#80868b]">Rename topic</p>
                  
                  <input
                    ref={renameInputRef}
                    type="text"
                    value={draftTitle}
                    onChange={e => setDraftTitle(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') confirmRename();
                      if (e.key === 'Escape') cancelRename();
                    }}
                    autoFocus
                    className="w-full bg-[#0e0e11] border border-[#2b2c2f] focus:border-emerald-500 rounded-2xl px-4 py-3 text-sm text-white focus:outline-none placeholder-gray-600 transition-all font-medium"
                    placeholder="Topic name…"
                  />

                  <div className="flex gap-3 justify-end pt-2">
                    <button
                      onClick={cancelRename}
                      className="flex items-center gap-1.5 text-xs font-bold px-4 py-2.5 rounded-xl text-gray-400 hover:text-white hover:bg-[#1e1f20] transition-colors cursor-pointer"
                    >
                      <X size={14} /> Cancel
                    </button>
                    <button
                      onClick={confirmRename}
                      className="flex items-center gap-1.5 text-xs font-bold px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl transition-colors cursor-pointer"
                    >
                      <Check size={14} /> Rename
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* Read / Edit toggle */}
          <div className="flex items-center bg-[#1e1f20] border border-[#3c4043] rounded-xl p-0.5 gap-0.5">
            <button
              onClick={() => switchMode('read')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${mode === 'read' ? 'bg-[#28292a] text-white shadow-sm' : 'text-gray-500 hover:text-gray-300'
                }`}
            >
              <Eye size={12} />
              Read
            </button>
            <button
              onClick={() => switchMode('edit')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${mode === 'edit' ? 'bg-[#28292a] text-white shadow-sm' : 'text-gray-500 hover:text-gray-300'
                }`}
            >
              <PenLine size={12} />
              Edit
            </button>
          </div>
        </div>
      </div>

      {/* ── EDIT MODE ────────────────────────────────────────────── */}
      {mode === 'edit' && (
        <div className="flex-1 flex flex-col overflow-hidden">

          {/* Formatting toolbar */}
          <div className="shrink-0 flex justify-between items-center gap-2.5 px-4 md:px-5 py-2 border-b border-[#1e1f20] bg-[#131314]/50 overflow-x-auto whitespace-nowrap custom-scrollbar flex-nowrap">
            <div className="flex items-center gap-0.5 shrink-0">
              {TOOLBAR.map(({ icon: Icon, title: t, before, after, placeholder }) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => applyFormat(before, after, placeholder)}
                  title={t}
                  className="p-1.5 text-[#80868b] hover:text-white hover:bg-[#28292a] rounded-lg transition-colors cursor-pointer"
                >
                  <Icon size={14} />
                </button>
              ))}

              {/* Separator */}
              <div className="h-4 w-px bg-[#2b2c2f] mx-1" />

              {/* Table picker button + popover */}
              <div className="relative" ref={tablePickerRef}>
                <button
                  type="button"
                  title="Insert table"
                  onClick={() => setShowTablePicker(v => !v)}
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${showTablePicker ? 'text-emerald-400 bg-[#0e1f18]' : 'text-[#80868b] hover:text-white hover:bg-[#28292a]'
                    }`}
                >
                  <Table size={14} />
                </button>

                {showTablePicker && (
                  <>
                    {/* Backdrop */}
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setShowTablePicker(false)}
                    />
                    {/* Grid picker */}
                    <div className="absolute left-0 top-full mt-2 z-50 bg-[#121318] border border-[#2b2c2f] rounded-2xl shadow-2xl p-3 select-none">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2 px-1">
                        {tableHover[0] > 0 && tableHover[1] > 0
                          ? `${tableHover[1]} × ${tableHover[0]} table`
                          : 'Choose table size'}
                      </p>
                      <div className="flex flex-col gap-1">
                        {Array.from({ length: 6 }, (_, r) => (
                          <div key={r} className="flex gap-1">
                            {Array.from({ length: 6 }, (_, c) => {
                              const active = r < tableHover[0] && c < tableHover[1];
                              return (
                                <div
                                  key={c}
                                  onMouseEnter={() => setTableHover([r + 1, c + 1])}
                                  onClick={() => insertTable(r + 1, c + 1)}
                                  className={`w-6 h-6 rounded border cursor-pointer transition-all ${active
                                    ? 'bg-emerald-500/20 border-emerald-500'
                                    : 'bg-[#1e1f20] border-[#2b2c2f] hover:border-[#3c4043]'
                                    }`}
                                />
                              );
                            })}
                          </div>
                        ))}
                      </div>
                      <p className="text-[10px] text-gray-600 mt-2 px-1">Click a cell to insert</p>
                    </div>
                  </>
                )}
              </div>

            </div>
            <div className="flex items-center gap-1.5 shrink-0">

              {/* Edit topic button in front of undo / redo */}
              <button
                onClick={openRename}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#c4c7c5] hover:text-white bg-[#1e1f20] hover:bg-[#28292a] border border-[#3c4043] rounded-lg transition-all cursor-pointer mr-2 shrink-0"
                title="Rename topic"
              >
                <Pencil size={14} className="text-emerald-400 shrink-0" />
                Edit topic
              </button>

              <div className="h-4 w-px bg-[#222225]" />


              {/* Undo / Redo */}
              <button
                onClick={applyUndo}
                disabled={!undoRedo.canUndo}
                title="Undo (Ctrl+Z)"
                className="p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-[#28292a] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <Undo2 size={14} />
              </button>
              <button
                onClick={applyRedo}
                disabled={!undoRedo.canRedo}
                title="Redo (Ctrl+Shift+Z)"
                className="p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-[#28292a] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <Redo2 size={14} />
              </button>

              <div className="h-4 w-px bg-[#222225]" />

              {/* Split / Full toggle */}
              <button
                onClick={() => setSplit(v => !v)}
                title={split ? 'Full editor' : 'Split preview'}
                className={`hidden md:inline-flex p-1.5 rounded-lg transition-colors cursor-pointer ${split ? 'text-emerald-400 bg-[#0e1f18]' : 'text-gray-500 hover:text-white hover:bg-[#28292a]'
                  }`}
              >
                <Columns2 size={14} />
              </button>

              <div className="hidden md:block h-4 w-px bg-[#222225]" />

              {/* Save */}
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex items-center gap-1 text-xs bg-emerald-600/90 hover:bg-emerald-600 text-white font-semibold px-3 py-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
              >
                <Save size={12} />
                {isSaving ? 'Saving…' : 'Save'}
              </button>

            </div>
          </div>

          {/* Editor split pane */}
          <div className={`flex-1 flex overflow-hidden ${split ? 'md:divide-x md:divide-[#1e1f20]' : ''}`}>

            {/* ── Left: textarea ── */}
            <div className={`flex flex-col overflow-hidden ${split ? 'w-full md:w-1/2' : 'w-full'}`}>
              <div className="px-4 py-1.5 bg-[#0f0f10] border-b border-[#1a1b1e] shrink-0">
                <span className="text-[10px] font-bold uppercase tracking-widest text-gray-600">Markdown</span>
              </div>
              <div className="flex-1 overflow-y-auto custom-scrollbar px-4 md:px-10 pt-4 md:pt-6 pb-10">
                <textarea
                  ref={textareaRef}
                  value={content}
                  onChange={e => handleContentChange(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={`Write in Markdown….`}
                  className="w-full h-full bg-transparent text-sm text-[#c4c7c5] leading-7 focus:outline-none resize-none placeholder-gray-700 font-mono"
                /></div>
            </div>

            {/* ── Right: live preview ── */}
            {split && (
              <div className="w-1/2 hidden md:flex flex-col overflow-hidden">
                <div className="px-4 py-1.5 bg-[#0f0f10] border-b border-[#1a1b1e] shrink-0">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">Preview</span>
                </div>
                <div className="flex-1 overflow-y-auto custom-scrollbar px-6 md:px-10 pt-6 pb-10">
                  {content.trim() ? (
                    <>
                      <h1 className="text-2xl font-bold text-white mb-4 pb-3 border-b border-[#222225]">
                        {title || 'Untitled topic'}
                      </h1>
                      <div
                        className="markdown-body"
                        dangerouslySetInnerHTML={{ __html: html }}
                      />
                    </>
                  ) : (
                    <p className="text-xs text-gray-600 italic mt-4">Preview will appear here as you type…</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── READ MODE ────────────────────────────────────────────── */}
      {mode === 'read' && (
        <div className="flex-1 overflow-y-auto custom-scrollbar px-6 md:px-14 py-10 max-w-4xl w-full mx-auto">
          {content.trim() === '' ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <PenLine size={40} className="text-gray-700 mb-3" />
              <p className="text-sm font-medium text-white">Nothing written yet</p>
              <p className="text-xs text-gray-500 mt-1">Switch to Edit mode and start writing your notes.</p>
              <button
                onClick={() => setMode('edit')}
                className="mt-4 text-xs font-medium text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
              >
                Open Editor →
              </button>
            </div>
          ) : (
            <>
              <h1 className="text-2xl md:text-3xl font-bold text-white mb-6 pb-4 border-b border-[#222225]">
                {title || 'Untitled topic'}
              </h1>
              <div className="markdown-body" dangerouslySetInnerHTML={{ __html: html }} />
            </>
          )}
        </div>
      )}
    </div>
  );
};
