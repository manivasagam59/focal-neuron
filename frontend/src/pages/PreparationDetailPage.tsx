import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Play,
  HelpCircle,
  ListOrdered,
  FileText,
  CheckCircle,
  X,
  PlusCircle,
  AlertTriangle,
  ChevronDown
} from 'lucide-react';
import { apiService } from '../service/apiService';
import type { PrepCollection, PrepQuestion } from '../types';

export const PreparationDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [collection, setCollection] = useState<PrepCollection | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Question Creation Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [qType, setQType] = useState<'mcq' | 'qa'>('mcq');
  const [questionText, setQuestionText] = useState('');

  // MCQ Options
  const [mcqOptions, setMcqOptions] = useState<string[]>(['', '', '', '']);
  const [mcqCorrectIndex, setMcqCorrectIndex] = useState<number>(0);

  // Q&A Answer
  const [qaAnswer, setQaAnswer] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isDescriptionOpen, setIsDescriptionOpen] = useState(false);

  useEffect(() => {
    if (id) {
      fetchCollectionDetails();
    }
  }, [id]);

  const fetchCollectionDetails = async () => {
    setIsLoading(true);
    try {
      const data = await apiService.getPrepCollection(id!);
      setCollection(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load question bank details');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddQuestionOption = () => {
    if (mcqOptions.length >= 8) return;
    setMcqOptions([...mcqOptions, '']);
  };

  const handleRemoveQuestionOption = (index: number) => {
    if (mcqOptions.length <= 2) return;
    const updated = mcqOptions.filter((_, i) => i !== index);
    setMcqOptions(updated);
    if (mcqCorrectIndex >= updated.length) {
      setMcqCorrectIndex(updated.length - 1);
    }
  };

  const handleOptionChange = (index: number, val: string) => {
    const updated = [...mcqOptions];
    updated[index] = val;
    setMcqOptions(updated);
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText.trim()) return;

    let payload: { type: 'mcq' | 'qa'; question: string; options: string[]; answer: string };

    if (qType === 'mcq') {
      // Validate options are filled
      const filteredOptions = mcqOptions.map(o => o.trim()).filter(Boolean);
      if (filteredOptions.length < 2) {
        alert('MCQ must have at least 2 filled options');
        return;
      }

      // Determine what the answer is: the option text corresponding to index
      const answerVal = mcqOptions[mcqCorrectIndex]?.trim();
      if (!answerVal) {
        alert('Please choose a valid correct option index');
        return;
      }

      payload = {
        type: 'mcq',
        question: questionText.trim(),
        options: filteredOptions,
        answer: answerVal
      };
    } else {
      if (!qaAnswer.trim()) {
        alert('Please provide the correct answer description for Q&A');
        return;
      }
      payload = {
        type: 'qa',
        question: questionText.trim(),
        options: [],
        answer: qaAnswer.trim()
      };
    }

    setIsSaving(true);
    try {
      const created = await apiService.createPrepQuestion(id!, payload);
      if (collection) {
        setCollection({
          ...collection,
          questions: [...collection.questions, created]
        });
      }

      // Reset form
      setQuestionText('');
      setMcqOptions(['', '', '', '']);
      setMcqCorrectIndex(0);
      setQaAnswer('');
      setIsFormOpen(false);
    } catch (err: any) {
      alert(err.message || 'Failed to add question');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteQuestion = async (qId: string) => {
    try {
      await apiService.deletePrepQuestion(qId);
      if (collection) {
        setCollection({
          ...collection,
          questions: collection.questions.filter(q => q.id !== qId)
        });
      }
    } catch (err: any) {
      alert(err.message || 'Failed to delete question');
    }
  };

  const startTest = () => {
    if (!collection || collection.questions.length === 0) return;
    navigate(`/preparation/${collection.id}/test`);
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[#0e0e11] text-gray-500">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs mt-4 font-medium">Loading question bank...</p>
      </div>
    );
  }

  if (error || !collection) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 bg-[#0e0e11] text-center">
        <AlertTriangle size={48} className="text-red-500 mb-4" />
        <h3 className="text-base font-bold text-white mb-2">Failed to Load Question Bank</h3>
        <p className="text-xs text-gray-400 max-w-sm mb-6">{error || 'The collection does not exist.'}</p>
        <button
          onClick={() => navigate('/preparation')}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#1e1f20] hover:bg-[#28292a] text-xs font-semibold rounded-xl text-white transition-all cursor-pointer"
        >
          <ArrowLeft size={14} /> Back to Collections
        </button>
      </div>
    );
  }

  const mcqCount = collection.questions.filter(q => q.type === 'mcq').length;
  const qaCount = collection.questions.filter(q => q.type === 'qa').length;

  return (
    <div className="flex-1 overflow-y-auto px-4 md:px-12 py-10 bg-[#0e0e11] text-[#e3e3e3] custom-scrollbar">


      {/* Header Panel */}
      <div className="max-w-4xl mx-auto rounded-2xl bg-[#121315]/80 backdrop-blur-md border border-[#2b2c2f]/80 p-3.5 mb-8 flex flex-col gap-3 sticky top-2 z-30 shadow-xl shadow-[#000]/30">
        {/* Upper Row: Title and Controls */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 w-full">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => navigate('/preparation')}
              className="flex items-center justify-center p-1.5 bg-[#1e1f20]/60 hover:bg-[#28292a] border border-[#2b2c2f] text-gray-400 hover:text-white rounded-lg transition-all cursor-pointer shrink-0"
              title="Back to Collections"
            >
              <ArrowLeft size={14} />
            </button>
            <h1 className="text-base md:text-lg font-bold text-white leading-tight">{collection.name}</h1>
          </div>

          <div className="flex flex-row items-center flex-wrap gap-2 shrink-0 w-auto">
            <button
              onClick={startTest}
              disabled={collection.questions.length === 0}
              className="w-full text-nowrap md:w-auto flex-1 md:flex-none flex items-center justify-center gap-1.5 px-4.5 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-[11px] font-bold rounded-xl transition-all cursor-pointer shadow-md shadow-emerald-950/20"
            >
              <Play size={12} fill="currentColor" /> Start Test
            </button>

            <button
              onClick={() => setIsFormOpen(true)}
              className="w-full text-nowrap md:w-auto flex-1 md:flex-none flex items-center justify-center gap-1 px-4.5 py-2 bg-[#1e1f20]/60 hover:bg-[#28292a] border border-[#2b2c2f] text-white text-[11px] font-bold rounded-xl transition-all cursor-pointer"
            >
              <Plus size={12} /> Add Question
            </button>

            <button
              type="button"
              onClick={() => setIsDescriptionOpen(!isDescriptionOpen)}
              className="flex items-center justify-center p-2 bg-[#1e1f20]/60 hover:bg-[#28292a] border border-[#2b2c2f] text-gray-400 hover:text-white rounded-xl transition-all cursor-pointer shrink-0"
              title={isDescriptionOpen ? "Hide Details" : "Show Details"}
            >
              <motion.div
                animate={{ rotate: isDescriptionOpen ? 180 : 0 }}
                transition={{ duration: 0.2 }}
                className="flex items-center justify-center"
              >
                <ChevronDown size={13} />
              </motion.div>
            </button>
          </div>
        </div>

        {/* Lower Row: Collapsible Content (Accordion) */}
        <AnimatePresence initial={false}>
          {isDescriptionOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="overflow-hidden w-full border-t border-[#2b2c2f]/80 pt-3"
            >
              <div className="space-y-3">
                <p className="text-xs text-gray-400 leading-relaxed break-words">
                  {collection.description || 'No description provided for this collection.'}
                </p>
                
                <div className="flex items-center gap-3 flex-wrap text-[10px] text-gray-500 font-medium">
                  <span className="bg-[#1e1f20] px-2.5 py-1 rounded border border-[#2b2c2f]">Total: {collection.questions.length} questions</span>
                  <span className="bg-[#1e1f20] px-2.5 py-1 rounded border border-[#2b2c2f]">MCQs: {mcqCount}</span>
                  <span className="bg-[#1e1f20] px-2.5 py-1 rounded border border-[#2b2c2f]">Q&As: {qaCount}</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Question List Area */}
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-5 border-b border-[#222225] pb-3">
          <div className="flex items-center gap-2">
            <ListOrdered size={16} className="text-emerald-400" />
            <h2 className="text-xs font-bold text-white uppercase tracking-wider">Question Bank Pool</h2>
          </div>
        </div>

        {collection.questions.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-[#2b2c2f] rounded-3xl bg-[#131314]/10">
            <HelpCircle size={44} className="mx-auto text-gray-600 mb-3" />
            <h3 className="text-xs font-bold text-white">This collection is empty</h3>
            <p className="text-[11px] text-gray-500 mt-1 max-w-xs mx-auto mb-6">
              Create MCQs or Q&As to start populating your pool and prepare for mock exams.
            </p>
            <button
              onClick={() => setIsFormOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
            >
              <Plus size={14} /> Add First Question
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {collection.questions.map((q, qIndex) => (
              <div
                key={q.id}
                className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-5 hover:border-emerald-500/20 transition-all flex flex-col md:flex-row md:items-start justify-between gap-4"
              >
                <div className="space-y-2 flex-1 min-w-0">
                  <div className='flex items-center justify-between'>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-gray-400 font-bold uppercase">Q{qIndex + 1}</span>
                      <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${q.type === 'mcq'
                        ? 'bg-purple-950/40 text-purple-400 border border-purple-900/30'
                        : 'bg-blue-950/40 text-blue-400 border border-blue-900/30'
                        }`}>
                        {q.type === 'mcq' ? 'Multiple Choice' : 'Q & A'}
                      </span>
                    </div>
                    <button
                      onClick={() => handleDeleteQuestion(q.id)}
                      className="p-2 text-gray-500 hover:text-red-400 rounded-xl hover:bg-red-950/20 transition-colors cursor-pointer shrink-0 self-end md:self-start"
                      title="Remove question"
                    >
                      <Trash2 size={14} />
                    </button>

                  </div>

                  <p className="text-sm text-white font-medium leading-relaxed break-words">{q.question}</p>

                  {/* Render Options for MCQ */}
                  {q.type === 'mcq' && q.options && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1.5 max-w-xl">
                      {q.options.map((opt, oIndex) => {
                        const isCorrect = opt === q.answer;
                        return (
                          <div
                            key={oIndex}
                            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs border ${isCorrect
                              ? 'bg-emerald-950/20 border-emerald-900 text-emerald-300'
                              : 'bg-[#1a1b1e]/50 border-[#222225] text-gray-400'
                              }`}
                          >
                            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${isCorrect ? 'bg-emerald-800 text-white' : 'bg-[#131314] border border-[#2b2c2f]'
                              }`}>
                              {String.fromCharCode(65 + oIndex)}
                            </span>
                            <span className="truncate">{opt}</span>
                            {isCorrect && <CheckCircle size={12} className="text-emerald-400 shrink-0 ml-auto" />}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Render Answer for Q&A */}
                  {q.type === 'qa' && (
                    <p className="leading-relaxed text-sm break-words">{q.answer}</p>
                  )}
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Question Slide-over / Modal */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/85 backdrop-blur-sm cursor-pointer"
              onClick={() => setIsFormOpen(false)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-2xl bg-[#0e0e11] border border-[#2b2c2f] rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden relative z-10"
            >
              <div className="flex items-center justify-between px-6 py-4.5 border-b border-[#1e1f20] shrink-0">
                <h3 className="text-sm font-bold text-white">Add Question to Bank</h3>
                <button
                  onClick={() => setIsFormOpen(false)}
                  className="p-1 hover:bg-[#1e1f20] rounded-lg text-gray-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>

              <form onSubmit={handleSaveQuestion} className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-5">
                {/* Selector */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-2">Question Type</label>
                  <div className="flex gap-2 p-1 bg-[#131314] border border-[#2b2c2f] rounded-xl w-fit">
                    <button
                      type="button"
                      onClick={() => setQType('mcq')}
                      className={`px-4 py-2 text-[10px] font-bold uppercase tracking-wide rounded-lg transition-all cursor-pointer ${qType === 'mcq'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-gray-400 hover:text-white hover:bg-[#1e1f20]'
                        }`}
                    >
                      Multiple Choice (MCQ)
                    </button>
                    <button
                      type="button"
                      onClick={() => setQType('qa')}
                      className={`px-4 py-2 text-[10px] font-bold uppercase tracking-wide rounded-lg transition-all cursor-pointer ${qType === 'qa'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-gray-400 hover:text-white hover:bg-[#1e1f20]'
                        }`}
                    >
                      Q & A Details
                    </button>
                  </div>
                </div>

                {/* Question Text */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">Question Prompt</label>
                  <textarea
                    required
                    value={questionText}
                    onChange={e => setQuestionText(e.target.value)}
                    placeholder="Enter the question text..."
                    rows={3}
                    className="w-full bg-[#131314] border border-[#2b2c2f] focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none placeholder-gray-600 resize-none transition-all"
                  />
                </div>

                {/* MCQ Options Config */}
                {qType === 'mcq' && (
                  <div className="space-y-3 pt-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">Answer Options & Correct Answer</label>
                      <button
                        type="button"
                        onClick={handleAddQuestionOption}
                        disabled={mcqOptions.length >= 8}
                        className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 hover:text-emerald-300 disabled:opacity-40 transition-colors cursor-pointer"
                      >
                        <PlusCircle size={12} /> Add Option
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {mcqOptions.map((opt, oIndex) => (
                        <div key={oIndex} className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setMcqCorrectIndex(oIndex)}
                            className={`w-6 h-6 rounded-lg text-[10px] font-bold transition-all border flex items-center justify-center cursor-pointer shrink-0 ${mcqCorrectIndex === oIndex
                              ? 'bg-emerald-600 border-emerald-500 text-white shadow-md'
                              : 'bg-[#131314] border-[#2b2c2f] text-gray-400 hover:border-gray-500'
                              }`}
                            title="Mark as correct option"
                          >
                            {String.fromCharCode(65 + oIndex)}
                          </button>

                          <input
                            type="text"
                            required={oIndex < 2}
                            value={opt}
                            onChange={(e) => handleOptionChange(oIndex, e.target.value)}
                            placeholder={`Enter Option ${String.fromCharCode(65 + oIndex)}...`}
                            className="w-full bg-[#131314] border border-[#2b2c2f] focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none placeholder-gray-600 transition-all"
                          />

                          {mcqOptions.length > 2 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveQuestionOption(oIndex)}
                              className="p-2 text-gray-500 hover:text-red-400 rounded-lg hover:bg-red-950/20 transition-colors cursor-pointer shrink-0"
                            >
                              <X size={14} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Q&A Answer Input */}
                {qType === 'qa' && (
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">Correct Answer Description</label>
                    <textarea
                      required
                      value={qaAnswer}
                      onChange={e => setQaAnswer(e.target.value)}
                      placeholder="Write down the detailed correct answer explanations..."
                      rows={4}
                      className="w-full bg-[#131314] border border-[#2b2c2f] focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none placeholder-gray-600 resize-none transition-all"
                    />
                  </div>
                )}

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#1e1f20] shrink-0 mt-6">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="px-4 py-2.5 text-[10px] font-bold text-gray-400 hover:text-white hover:bg-[#1e1f20] rounded-xl transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] rounded-xl transition-all cursor-pointer disabled:opacity-50"
                  >
                    {isSaving ? 'Saving...' : 'Add to Question Bank'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
