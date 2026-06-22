import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, 
  Trash2, 
  GripVertical,
  ChevronRight,
  FileText
} from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import { useNotebookContext } from '../context/NotebookContext';
import { getNotebookIcon } from '../utils/iconHelper';
import { TopicView } from './TopicView';
import type { NotePage } from '../types';
import { ConfirmationModal } from '../components/ConfirmationModal';

// ── View types ────────────────────────────────────────────────────
type ViewState =
  | { kind: 'topics' }
  | { kind: 'topic'; pageId: string; initialEditMode: boolean };

export const NotebookView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { notebooks, addPage, deletePage, reorderPages } = useNotebookContext();

  const notebook = notebooks.find(nb => nb.id === id);

  const [view, setView] = useState<ViewState>({ kind: 'topics' });
  const [newTopicTitle, setNewTopicTitle] = useState('');

  // Drag-to-reorder
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const dragRef = useRef<string | null>(null);

  // Custom delete page confirmation popup state
  const [deletePageTarget, setDeletePageTarget] = useState<string | null>(null);

  useEffect(() => {
    if (!notebook) navigate('/');
    // Reset to topics list whenever the notebook changes
    setView({ kind: 'topics' });
  }, [id]);

  if (!notebook) return null;

  // ── Topic CRUD ────────────────────────────────────────────────
  const handleAddTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTopicTitle.trim();
    if (!title) return;

    setNewTopicTitle('');
    const newPage = await addPage(notebook.id, title);
    // Open immediately in EDIT mode
    setView({ kind: 'topic', pageId: newPage.id, initialEditMode: true });
  };

  const handleDeleteTopicTrigger = (pageId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeletePageTarget(pageId);
  };

  const handleConfirmDeleteTopic = async () => {
    if (deletePageTarget) {
      await deletePage(notebook.id, deletePageTarget);
      setDeletePageTarget(null);
    }
  };

  // Open an existing topic in READ mode
  const handleOpenTopic = (page: NotePage) => {
    const isNew = page.content.trim() === '';
    setView({ kind: 'topic', pageId: page.id, initialEditMode: isNew });
  };

  // ── Drag-to-Reorder ───────────────────────────────────────────
  const handleDragStart = (pageId: string) => {
    dragRef.current = pageId;
    setDraggedId(pageId);
  };

  const handleDragOver = (e: React.DragEvent, pageId: string) => {
    e.preventDefault();
    setDragOverId(pageId);
  };

  const handleDrop = async (targetId: string) => {
    const sourceId = dragRef.current;
    if (!sourceId || sourceId === targetId) {
      setDraggedId(null); setDragOverId(null);
      return;
    }
    const pages = [...notebook.pages];
    const si = pages.findIndex(p => p.id === sourceId);
    const ti = pages.findIndex(p => p.id === targetId);
    const [moved] = pages.splice(si, 1);
    pages.splice(ti, 0, moved);

    setDraggedId(null); setDragOverId(null);
    dragRef.current = null;

    await reorderPages(notebook.id, pages.map(p => p.id));
  };

  // ══════════════════════════════════════════════════════════════
  //  TOPIC DETAIL VIEW (delegates to TopicView)
  // ══════════════════════════════════════════════════════════════
  if (view.kind === 'topic') {
    return (
      <TopicView
        notebookId={notebook.id}
        pageId={view.pageId}
        initialEditMode={view.initialEditMode}
        onBack={() => setView({ kind: 'topics' })}
        onNavigate={(newPageId) =>
          setView(prev => prev.kind === 'topic' ? { ...prev, pageId: newPageId } : { kind: 'topic', pageId: newPageId, initialEditMode: false })
        }
      />
    );
  }

  // ══════════════════════════════════════════════════════════════
  //  TOPICS LIST VIEW
  // ══════════════════════════════════════════════════════════════
  return (
    <div className="flex-1 overflow-y-auto bg-[#0e0e11] custom-scrollbar">
      <div className="max-w-5xl mx-auto px-4 md:px-10 py-10 w-full">

        {/* ── Notebook Header ─────────────────────────── */}
        <div className="flex items-center gap-4 mb-10">
          <div className="w-14 h-14 rounded-xl border border-[#2b2c2f] bg-[#1e1f20] flex items-center justify-center shrink-0">
            {getNotebookIcon(notebook.icon, 26, true)}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white leading-tight">{notebook.title}</h1>
            {notebook.description && (
              <p className="text-sm text-gray-400 mt-0.5 line-clamp-1">{notebook.description}</p>
            )}
          </div>
        </div>

        {/* ── Add Topic Input ──────────────────────────── */}
        <form onSubmit={handleAddTopic} className="mb-8">
          <div className="relative flex items-center bg-[#1e1f20] border border-[#3c4043] focus-within:border-emerald-500/70 focus-within:ring-1 focus-within:ring-emerald-900/40 rounded-2xl px-5 py-3.5 transition-all">
            <Plus size={16} className="text-emerald-400 shrink-0 mr-3" />
            <input
              type="text"
              value={newTopicTitle}
              onChange={e => setNewTopicTitle(e.target.value)}
              placeholder="Create a topic…"
              className="flex-1 bg-transparent text-sm text-white placeholder-[#80868b] focus:outline-none"
              autoFocus
            />
            {newTopicTitle.trim() && (
              <button
                type="submit"
                className="ml-3 text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors shrink-0 cursor-pointer"
              >
                Add →
              </button>
            )}
          </div>
        </form>

        {/* ── Topics List ──────────────────────────────── */}
        {notebook.pages.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-[#2b2c2f] rounded-2xl">
            <FileText size={40} className="mx-auto text-gray-700 mb-3" />
            <p className="text-sm font-semibold text-white">No topics yet</p>
            <p className="text-xs text-gray-500 mt-1">Create your first topic using the field above</p>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs font-bold uppercase tracking-widest text-[#80868b]">
                Topics of the notebook
              </h2>
              <span className="text-xs text-gray-600">
                {notebook.pages.length} topic{notebook.pages.length !== 1 ? 's' : ''}
              </span>
            </div>

            <div className="space-y-2">
              {notebook.pages.map((page) => {
                const isDragging = draggedId === page.id;
                const isOver = dragOverId === page.id;
                const isEmpty = page.content.trim() === '';
                return (
                  <div
                    key={page.id}
                    draggable
                    onDragStart={() => handleDragStart(page.id)}
                    onDragOver={e => handleDragOver(e, page.id)}
                    onDrop={() => handleDrop(page.id)}
                    onDragEnd={() => { setDraggedId(null); setDragOverId(null); }}
                    className={`group flex items-center gap-3 px-4 py-3.5 rounded-2xl border transition-all cursor-grab active:cursor-grabbing ${
                      isDragging
                        ? 'opacity-30 border-[#2b2c2f] bg-[#131314]'
                        : isOver
                          ? 'border-emerald-500/50 bg-[#0e1f18]/60 scale-[1.01]'
                          : 'border-[#2b2c2f] bg-[#131314]/60 hover:border-[#3c4043] hover:bg-[#1a1b1e]'
                    }`}
                  >
                    {/* Drag handle */}
                    <GripVertical size={16} className="text-gray-700 group-hover:text-gray-500 shrink-0 transition-colors" />

                    {/* Clickable topic row */}
                    <button
                      type="button"
                      onClick={() => handleOpenTopic(page)}
                      className="flex-1 text-left flex items-center gap-3 min-w-0 cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-lg border border-[#2b2c2f] bg-[#1e1f20] flex items-center justify-center shrink-0">
                        <FileText size={16} className="text-emerald-400" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white truncate">{page.title}</p>
                        <p className="text-[11px] text-gray-500 mt-0.5">
                          {isEmpty ? (
                            <span className="text-emerald-600/70 italic">Empty — click to write</span>
                          ) : (
                            new Date(page.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                          )}
                        </p>
                      </div>
                    </button>

                    {/* Delete + open arrow */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={e => handleDeleteTopicTrigger(page.id, e)}
                        className="p-1.5 opacity-100 md:opacity-0 md:group-hover:opacity-100 text-gray-600 hover:text-red-400 rounded-lg hover:bg-[#28292a] transition-all cursor-pointer"
                        title="Delete topic"
                      >
                        <Trash2 size={16} />
                      </button>
                      <button
                        onClick={() => handleOpenTopic(page)}
                        className="p-1.5 text-gray-600 group-hover:text-emerald-400 rounded-lg hover:bg-[#28292a] transition-all cursor-pointer"
                        title="Open topic"
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Delete Topic / Note Page Confirmation Modal */}
      <ConfirmationModal
        isOpen={deletePageTarget !== null}
        onClose={() => setDeletePageTarget(null)}
        onConfirm={handleConfirmDeleteTopic}
        title="Delete Topic"
        message={`Are you sure you want to delete "${
          notebook.pages.find(p => p.id === deletePageTarget)?.title || 'this topic'
        }"? All content written inside this topic will be permanently erased. This action cannot be undone.`}
        confirmText="Delete Topic"
        danger={true}
        requireCode={false}
      />
    </div>
  );
};
