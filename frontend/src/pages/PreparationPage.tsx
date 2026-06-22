import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Plus, 
  Trash2, 
  ArrowRight, 
  BookOpen, 
  FolderOpen, 
  X,
  FileText,
  AlertTriangle
} from 'lucide-react';
import { apiService } from '../service/apiService';
import type { PrepCollection } from '../types';

export const PreparationPage: React.FC = () => {
  const navigate = useNavigate();
  const [collections, setCollections] = useState<PrepCollection[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newColName, setNewColName] = useState('');
  const [newColDesc, setNewColDesc] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  // Delete State
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  useEffect(() => {
    fetchCollections();
  }, []);

  const fetchCollections = async () => {
    setIsLoading(true);
    try {
      const data = await apiService.getPrepCollections();
      setCollections(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load collections');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColName.trim()) return;

    setIsCreating(true);
    try {
      const created = await apiService.createPrepCollection({
        name: newColName.trim(),
        description: newColDesc.trim(),
      });
      setCollections([created, ...collections]);
      setNewColName('');
      setNewColDesc('');
      setIsModalOpen(false);
    } catch (err: any) {
      alert(err.message || 'Failed to create collection');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteCollection = async (id: string) => {
    try {
      await apiService.deletePrepCollection(id);
      setCollections(collections.filter(col => col.id !== id));
      setDeleteTargetId(null);
    } catch (err: any) {
      alert(err.message || 'Failed to delete collection');
    }
  };

  const filteredCollections = collections.filter(col => 
    col.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    col.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 overflow-y-auto px-4 md:px-12 py-10 bg-[#0e0e11] text-[#e3e3e3] custom-scrollbar">
      {/* Title Header */}
      <div className="max-w-4xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Exam Preparation Module</h1>
          <p className="text-xs text-gray-400 mt-1">Create customized collections of MCQs and Q&A question banks to run randomized mock tests.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-950/20"
        >
          <Plus size={14} /> New Prep Collection
        </button>
      </div>

      {/* Main Search Field */}
      <div className="max-w-4xl mx-auto mb-8">
        <div className="relative flex items-center bg-[#131314] border border-[#2b2c2f] rounded-2xl px-5 py-3.5 focus-within:border-emerald-500/70 focus-within:ring-2 focus-within:ring-emerald-900/20 transition-all duration-300">
          <Search size={18} className="text-emerald-400 shrink-0 mr-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search preparation collections by name or description..."
            className="w-full bg-transparent focus:outline-none text-white text-sm placeholder-[#80868b]"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="text-gray-400 hover:text-white p-0.5 rounded-full hover:bg-[#1e1f20]"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-4xl mx-auto">
        {error && (
          <div className="mb-6 p-4 rounded-xl border border-red-900/50 bg-red-950/20 text-red-400 text-xs flex items-center gap-2">
            <AlertTriangle size={16} />
            <span>{error}</span>
          </div>
        )}

        <div className="flex items-center justify-between mb-5 border-b border-[#222225] pb-3">
          <div className="flex items-center gap-2">
            <FolderOpen size={16} className="text-emerald-400" />
            <h2 className="text-xs font-bold text-white uppercase tracking-wider">
              {searchQuery ? 'Search Results' : 'Your Question Banks'}
            </h2>
            <span className="text-[10px] bg-[#1e1f20] px-2 py-0.5 rounded-full text-gray-400 border border-[#2b2c2f]">
              {filteredCollections.length}
            </span>
          </div>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs text-gray-500 mt-4 font-medium">Fetching question banks...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* New Collection card template inside grid */}
            {!searchQuery && (
              <div 
                onClick={() => setIsModalOpen(true)}
                className="border border-dashed border-[#2b2c2f] hover:border-emerald-500/70 rounded-2xl p-5 flex items-center gap-4 cursor-pointer bg-[#131314]/30 hover:bg-[#131314]/70 transition-all duration-200 group h-32"
              >
                <div className="w-11 h-11 rounded-xl bg-[#1e1f20] border border-[#2b2c2f] group-hover:border-emerald-500/30 flex items-center justify-center text-gray-400 group-hover:text-emerald-400 transition-all shrink-0">
                  <Plus size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">Create New Collection</h3>
                  <p className="text-xs text-gray-500 mt-1">Start a fresh pool to organize study questions and test templates</p>
                </div>
              </div>
            )}

            {filteredCollections.map((col) => (
              <div 
                key={col.id}
                className="relative overflow-hidden rounded-2xl bg-[#131314] border border-[#2b2c2f] hover:border-emerald-500/40 p-5 hover:shadow-xl transition-all duration-200 flex flex-col justify-between h-32 group"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 cursor-pointer flex-1" onClick={() => navigate(`/preparation/${col.id}`)}>
                    <h3 className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors truncate">
                      {col.name}
                    </h3>
                    <p className="text-xs text-gray-400 mt-1 line-clamp-2 leading-relaxed">
                      {col.description || 'No description provided.'}
                    </p>
                  </div>
                  
                  {/* Delete button */}
                  <button
                    onClick={() => setDeleteTargetId(col.id)}
                    className="p-1.5 text-gray-500 hover:text-red-400 rounded-lg hover:bg-red-950/20 transition-colors cursor-pointer shrink-0"
                    title="Delete collection"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <div className="flex items-center justify-between border-t border-[#1e1f20] pt-3 mt-2">
                  <div className="flex items-center gap-2 text-[10px] text-gray-500">
                    <FileText size={11} className="text-emerald-500/70" />
                    <span><strong>{col.questions?.length || 0}</strong> questions</span>
                    <span>•</span>
                    <span>Created {new Date(col.createdAt).toLocaleDateString()}</span>
                  </div>

                  <button 
                    onClick={() => navigate(`/preparation/${col.id}`)}
                    className="flex items-center gap-0.5 text-[10px] text-emerald-400 font-bold hover:text-emerald-300 transition-colors cursor-pointer"
                  >
                    Manage bank
                    <ArrowRight size={11} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty state when search matches nothing */}
        {!isLoading && filteredCollections.length === 0 && (
          <div className="text-center py-16 border border-dashed border-[#2b2c2f] rounded-2xl bg-[#131314]/10">
            <BookOpen size={40} className="mx-auto text-gray-600 mb-3" />
            <p className="text-xs font-semibold text-white">No collections found</p>
            <p className="text-[11px] text-gray-500 mt-1 max-w-xs mx-auto">
              {searchQuery ? `Modify your query or check spelling.` : `Create your very first study collection to get started.`}
            </p>
          </div>
        )}
      </div>

      {/* Creation Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm cursor-pointer"
              onClick={() => setIsModalOpen(false)}
            />

            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-[#0e0e11] border border-[#2b2c2f] rounded-2xl shadow-2xl flex flex-col overflow-hidden relative z-10"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#1e1f20]">
                <h3 className="text-sm font-bold text-white">Create Prep Collection</h3>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 hover:bg-[#1e1f20] rounded-lg text-gray-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>

              <form onSubmit={handleCreateCollection} className="p-6 space-y-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">Collection Name</label>
                  <input
                    type="text"
                    required
                    value={newColName}
                    onChange={e => setNewColName(e.target.value)}
                    placeholder="e.g. Cardiology Mock, AWS Certified Cloud"
                    className="w-full bg-[#131314] border border-[#2b2c2f] focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none placeholder-gray-600 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">Description (Optional)</label>
                  <textarea
                    value={newColDesc}
                    onChange={e => setNewColDesc(e.target.value)}
                    placeholder="Describe the topics covered in this question bank..."
                    rows={3}
                    className="w-full bg-[#131314] border border-[#2b2c2f] focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none placeholder-gray-600 resize-none transition-all"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#1e1f20] mt-4">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 text-[10px] font-bold text-gray-400 hover:text-white hover:bg-[#1e1f20] rounded-lg transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isCreating}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] rounded-lg transition-all cursor-pointer disabled:opacity-50"
                  >
                    {isCreating ? 'Creating...' : 'Create Pool'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteTargetId !== null && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm cursor-pointer"
              onClick={() => setDeleteTargetId(null)}
            />

            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm bg-[#0e0e11] border border-[#2b2c2f] rounded-2xl shadow-2xl p-6 relative z-10 text-center"
            >
              <div className="w-12 h-12 rounded-full bg-red-950/30 border border-red-900/30 flex items-center justify-center text-red-500 mx-auto mb-4">
                <AlertTriangle size={20} />
              </div>
              <h3 className="text-sm font-bold text-white mb-2">Delete Collection</h3>
              <p className="text-xs text-gray-400 mb-6 leading-relaxed">
                Are you sure you want to permanently delete this preparation collection? This will immediately wipe all questions in the bank. This action is irreversible.
              </p>
              <div className="flex items-center justify-center gap-2">
                <button
                  onClick={() => setDeleteTargetId(null)}
                  className="px-4 py-2 border border-[#2b2c2f] hover:bg-[#1e1f20] text-gray-400 hover:text-white font-bold text-[10px] rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => deleteTargetId && handleDeleteCollection(deleteTargetId)}
                  className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold text-[10px] rounded-lg transition-colors cursor-pointer"
                >
                  Confirm Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
