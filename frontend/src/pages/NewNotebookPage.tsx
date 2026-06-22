import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Sparkles, 
  ArrowLeft, 
  Plus, 
  X, 
  Check
} from 'lucide-react';
import { useNotebookContext } from '../context/NotebookContext';
import { getNotebookIcon, availableIconsList } from '../utils/iconHelper';

export const NewNotebookPage: React.FC = () => {
  const navigate = useNavigate();
  const { addNotebook } = useNotebookContext();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('notebook');
  
  // Tag / Keywords system
  const [keywords, setKeywords] = useState<string[]>([]);
  const [currentKeyword, setCurrentKeyword] = useState('');
  const [showIconDropdown, setShowIconDropdown] = useState(false);

  const handleAddKeyword = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = currentKeyword.trim();
    if (trimmed && !keywords.includes(trimmed)) {
      setKeywords(prev => [...prev, trimmed]);
      setCurrentKeyword('');
    }
  };

  const handleRemoveKeyword = (keywordToRemove: string) => {
    setKeywords(prev => prev.filter(k => k !== keywordToRemove));
  };

  const handleCreate = async () => {
    if (!title.trim()) return;

    const newId = await addNotebook(
      title.trim(),
      description.trim(),
      selectedIcon,
      keywords
    );

    // Navigate to the newly created study room!
    navigate(`/notebook/${newId}`);
  };

  return (
    <div className="flex-1 overflow-y-auto px-6 md:px-16 py-10 bg-[#0e0e11] text-[#e3e3e3] custom-scrollbar flex flex-col justify-start items-center">
      
      {/* Top back button row */}
      <div className="w-full max-w-2xl flex items-center justify-between mb-8 select-none">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-xs font-semibold text-gray-400 hover:text-white transition-colors cursor-pointer group"
        >
          <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
          Back to Workstation
        </button>
        <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-400 px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
          New Workspace
        </span>
      </div>

      {/* Main Container - Centered to match Reference Image */}
      <div className="w-full max-w-2xl space-y-8 animate-fadeIn">
        
        {/* Top Section matching Reference Image layout */}
        <div className="space-y-4">

          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider select-none">
            Name your notebook
          </label>

          <div className='flex items-center gap-4'>
            {/* Outlined Icon Selector Button */}
            <div className="relative inline-block">
              <button
                type="button"
                onClick={() => setShowIconDropdown(!showIconDropdown)}
                className="w-14 h-14 rounded-2xl bg-[#1e1f20] border-2 border-[#3c4043] hover:border-emerald-400/80 flex items-center justify-center transition-all cursor-pointer shadow-md group relative text-emerald-400"
                title="Click to choose a notebook icon"
              >
                {getNotebookIcon(selectedIcon, 26, true)}
              </button>

              {/* Icon selection drop-down dialog */}
              {showIconDropdown && (
                <>
                  <div 
                    className="fixed inset-0 z-40 " 
                    onClick={() => setShowIconDropdown(false)}
                  />
                  <div className="absolute left-0 mt-3 w-90 bg-[#121318] border border-[#2b2c2f] rounded-2xl shadow-2xl p-4 z-50 grid grid-cols-6 gap-2.5 animate-fadeIn">
                    {availableIconsList.map((iconOpt) => {
                      const isSelected = selectedIcon === iconOpt.key;
                      return (
                        <button
                          key={iconOpt.key}
                          type="button"
                          onClick={() => {
                            setSelectedIcon(iconOpt.key);
                            setShowIconDropdown(false);
                          }}
                          className={`aspect-square rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                            isSelected 
                              ? 'bg-[#1e1f20] border-emerald-500 shadow-md scale-105' 
                              : 'bg-transparent border-[#2b2c2f] hover:border-[#3c4043] hover:bg-[#1e1f20]/30'
                          }`}
                          title={iconOpt.label}
                        >
                          {getNotebookIcon(iconOpt.key, 24, isSelected)}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

      
            
            
            {/* Big Borderless Title Input */}
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="New notebook"
              className="w-full bg-transparent text-3xl md:text-5xl font-semibold text-white placeholder-gray-700 focus:outline-none py-1 border-b border-transparent focus:border-emerald-500/20 transition-all"
              autoFocus
              required
            />
          
            
          </div>

          {/* Informational Bar Capsule matching the Reference Image exactly */}
          <div className="bg-[#18191c] border border-[#2b2c2f]/45 px-5 py-3 rounded-2xl text-xs text-[#c4c7c5] flex items-center gap-2.5 shadow-inner leading-relaxed">
            <Sparkles size={14} className="text-emerald-400 shrink-0 animate-pulse" />
            <span>
              Notebooks keep your work and ideas organized. You can add context and tell FocalNeuron how to help.
            </span>
          </div>
        </div>

        {/* Short Description */}
        <div className="space-y-2 border-t border-[#222225] pt-6">
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider select-none">
            Short Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Core formulas, coding patterns, and mock examination flashcard collections..."
            rows={3}
            className="w-full bg-[#131314] border border-[#2b2c2f] focus:border-emerald-500 rounded-2xl p-4 text-sm text-white focus:outline-none placeholder-gray-600 leading-relaxed shadow-sm transition-all"
          />
        </div>

        {/* Keywords / Tags Input System */}
        <div className="space-y-3">
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider select-none">
            Keywords / Tags
          </label>
          
          <form onSubmit={handleAddKeyword} className="flex gap-2">
            <input
              type="text"
              value={currentKeyword}
              onChange={(e) => setCurrentKeyword(e.target.value)}
              placeholder="e.g. algorithms, microservices, react19"
              className="flex-1 bg-[#131314] border border-[#2b2c2f] focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none placeholder-gray-600 transition-all"
            />
            <button
              type="submit"
              className="px-4 bg-[#1e1f20] hover:bg-[#28292a] border border-[#3c4043] text-xs font-bold text-white rounded-xl transition-colors cursor-pointer flex items-center gap-1 shrink-0"
            >
              <Plus size={14} className="text-emerald-400" /> Add
            </button>
          </form>

          {/* Render active keywords pills */}
          {keywords.length > 0 ? (
            <div className="flex flex-wrap gap-2 pt-1">
              {keywords.map((tag) => (
                <span 
                  key={tag}
                  className="bg-[#131314] border border-emerald-500/20 px-3 py-1.5 rounded-full text-xs text-emerald-400 flex items-center gap-2 shadow-sm"
                >
                  #{tag}
                  <button 
                    type="button"
                    onClick={() => handleRemoveKeyword(tag)}
                    className="hover:text-red-400 transition-colors cursor-pointer shrink-0"
                    title={`Remove tag ${tag}`}
                  >
                    <X size={10} />
                  </button>
                </span>
              ))}
            </div>
          ) : (
            <p className="text-[11px] text-gray-600 italic select-none pl-1">
              No keywords added yet. Keywords help you filter study material quickly.
            </p>
          )}
        </div>

        {/* Action button bar */}
        <div className="flex items-center justify-end gap-3 pt-6 border-t border-[#222225] select-none">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-5 py-3 hover:bg-[#1c1d22] border border-transparent text-xs font-semibold text-gray-400 hover:text-white rounded-xl transition-colors cursor-pointer"
          >
            Cancel
          </button>
          
          <button
            type="button"
            onClick={handleCreate}
            disabled={!title.trim()}
            className={`px-6 py-3 rounded-xl font-bold text-xs shadow-lg transition-all flex items-center gap-1.5 ${
              title.trim()
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer hover:shadow-emerald-950/20'
                : 'bg-gray-800 text-gray-500 border border-gray-700 cursor-not-allowed opacity-60'
            }`}
          >
            <Check size={14} /> Create Notebook
          </button>
        </div>

      </div>
    </div>
  );
};
