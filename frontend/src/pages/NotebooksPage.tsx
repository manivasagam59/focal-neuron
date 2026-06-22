import React, { useState } from 'react';
import { 
  Search, 
  Plus, 
  ArrowRight, 
  BookOpen, 
  HelpCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useNotebookContext } from '../context/NotebookContext';
import { getNotebookIcon } from '../utils/iconHelper';

export const NotebooksPage: React.FC = () => {
  const navigate = useNavigate();
  const { notebooks } = useNotebookContext();
  
  const onSelectNotebook = (id: string) => navigate(`/notebook/${id}`);
  const onCreateNotebookClick = () => navigate('/new-notebook');

  const [searchQuery, setSearchQuery] = useState('');

  // Filter notebooks based on search query
  const filteredNotebooks = notebooks.filter(nb => 
    nb.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (nb.keywords || []).some(k => k.toLowerCase().includes(searchQuery.toLowerCase())) ||
    nb.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 overflow-y-auto px-4 md:px-12 py-10 bg-[#0e0e11] text-[#e3e3e3] custom-scrollbar">
      {/* Title Header */}
      <div className="max-w-3xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-white">Study Notebooks</h1>
          <p className="text-xs text-gray-400 mt-1">Manage your dedicated academic study spaces and notes</p>
        </div>
        <button
          onClick={onCreateNotebookClick}
          className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-950/20"
        >
          <Plus size={14} /> Create Notebook
        </button>
      </div>

      {/* Main Search Field */}
      <div className="max-w-3xl mx-auto mb-10">
        <div className="relative">
          <div className="relative flex items-center bg-[#1e1f20] border border-[#3c4043] rounded-full px-6 py-4 shadow-xl focus-within:border-emerald-500/70 focus-within:ring-2 focus-within:ring-emerald-900/40 transition-all duration-300">
            {/* Left Search Icon */}
            <Search size={18} className="text-emerald-400 shrink-0 mr-3" />

            {/* Input field */}
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search study notebooks by title, description, or keyword..."
              className="w-full bg-transparent pr-12 focus:outline-none text-white text-base placeholder-[#80868b] autofill:bg-transparent"
            />
          </div>
        </div>
      </div>

      {/* Notebook Section */}
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6 border-b border-[#222225] pb-4">
          <div className="flex items-center gap-2">
            <BookOpen size={18} className="text-emerald-400" />
            <h2 className="text-sm font-bold text-white tracking-wide">
              {searchQuery ? 'Search Results' : 'All Workspaces'}
            </h2>
            <span className="text-xs bg-[#1e1f20] px-2 py-0.5 rounded-full text-gray-400 border border-[#2b2c2f]">
              {filteredNotebooks.length}
            </span>
          </div>
        </div>

        {/* Notebooks Vertical Stack List */}
        <div className="space-y-4">
          {/* New Notebook card inside list */}
          {!searchQuery && (
            <div 
              onClick={onCreateNotebookClick}
              className="border border-dashed border-[#3c4043] hover:border-emerald-500/70 rounded-2xl p-5 flex items-center gap-4 cursor-pointer bg-[#131314]/40 hover:bg-[#1e1f20]/50 transition-all duration-200 hover:-translate-y-0.5 group"
            >
              <div className="w-12 h-12 rounded-xl bg-[#1e1f20] border border-[#3c4043] group-hover:border-emerald-500/30 flex items-center justify-center text-gray-400 group-hover:text-emerald-400 transition-all shrink-0">
                <Plus size={24} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Create New Notebook</h3>
                <p className="text-xs text-gray-500 mt-1">Start a fresh study room to track specific academic topics and note sheets</p>
              </div>
            </div>
          )}

          {/* Render actual notebooks in a gorgeous vertical order */}
          {filteredNotebooks.map((nb) => (
            <div 
              key={nb.id}
              onClick={() => onSelectNotebook(nb.id)}
              className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#18191c] to-[#121315] border border-[#2b2c2f] hover:border-emerald-500/40 p-5 cursor-pointer hover:shadow-xl transition-all duration-200 hover:-translate-y-0.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
            >
              <div className="flex items-center gap-4 min-w-0 pl-1">
                {/* Outlined Icon Wrapper */}
                <div className="w-12 h-12 rounded-xl bg-[#1e1f20] border border-[#2b2c2f] group-hover:border-emerald-500/30 flex items-center justify-center shrink-0 transition-colors">
                  {getNotebookIcon(nb.icon, 22)}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 className="text-base font-bold text-white group-hover:text-emerald-400 transition-colors truncate">
                      {nb.title}
                    </h3>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400 bg-[#28292a] border border-[#3c4043] px-2 py-0.5 rounded-full">
                      {nb.keywords && nb.keywords.length > 0 ? nb.keywords[0] : 'Study'}
                    </span>
                  </div>
                  
                  <p className="text-xs text-gray-400 mt-1 line-clamp-1 leading-relaxed max-w-xl">
                    {nb.description || "No description provided."}
                  </p>

                  <div className="flex items-center gap-1.5 mt-2 text-[11px] text-gray-500">
                    <BookOpen size={12} className="text-emerald-400/80" />
                    <span><strong>{nb.pages.length}</strong> note sheets</span>
                    <span className="text-gray-600">•</span>
                    <span>Last updated {new Date(nb.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              {/* Right Link arrow */}
              <div className="flex items-center gap-1 text-xs text-emerald-400 font-semibold transition-all shrink-0 self-end sm:self-center pr-2">
                <span className="opacity-0 group-hover:opacity-100 group-hover:translate-x-0 -translate-x-1.5 transition-all duration-200">
                  Open study room
                </span>
                <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          ))}
        </div>

        {/* Empty state when search matches nothing */}
        {filteredNotebooks.length === 0 && (
          <div className="text-center py-16 border border-dashed border-[#2b2c2f] rounded-2xl bg-[#131314]/25">
            <HelpCircle size={48} className="mx-auto text-gray-600 mb-3" />
            <p className="text-sm font-semibold text-white">No notebooks match "{searchQuery}"</p>
            <p className="text-xs text-gray-500 mt-1 max-w-xs mx-auto">
              We couldn't find matching notebooks. Modify your query or add a brand new room.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
