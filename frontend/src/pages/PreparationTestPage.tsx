import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, 
  HelpCircle, 
  CheckCircle, 
  XCircle, 
  RefreshCw, 
  Award, 
  ChevronRight, 
  AlertTriangle,
  Clock,
  Eye,
  FileText
} from 'lucide-react';
import { apiService } from '../service/apiService';
import type { PrepCollection, PrepQuestion } from '../types';

export const PreparationTestPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [collection, setCollection] = useState<PrepCollection | null>(null);
  const [questions, setQuestions] = useState<PrepQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Test Session State
  const [testState, setTestState] = useState<'intro' | 'running' | 'summary'>('intro');
  const [currentIndex, setCurrentIndex] = useState(0);
  
  // Track answers
  // MCQ: selected options (text)
  // QA: written answer text
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  
  // MCQ: immediate check (locks the question and shows green/red status)
  // QA: check means revealing the correct answer
  const [isRevealed, setIsRevealed] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  // Scores
  // 'correct' or 'incorrect'
  const [questionGrades, setQuestionGrades] = useState<Record<string, 'correct' | 'incorrect'>>({});

  // Filter and custom popup state
  const [filterType, setFilterType] = useState<'mixed' | 'mcq' | 'qa'>('mixed');
  const [isTerminateModalOpen, setIsTerminateModalOpen] = useState(false);

  useEffect(() => {
    if (id) {
      fetchCollectionForTest();
    }
  }, [id]);

  const fetchCollectionForTest = async () => {
    setIsLoading(true);
    try {
      const data = await apiService.getPrepCollection(id!);
      setCollection(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load test details');
    } finally {
      setIsLoading(false);
    }
  };

  const startTest = () => {
    if (!collection) return;

    const filtered = collection.questions.filter(q => {
      if (filterType === 'mcq') return q.type === 'mcq';
      if (filterType === 'qa') return q.type === 'qa';
      return true;
    });

    if (filtered.length === 0) return;
    
    // Shuffle questions randomly
    const shuffled = [...filtered].sort(() => Math.random() - 0.5);
    setQuestions(shuffled);
    setCurrentIndex(0);
    setUserAnswers({});
    setQuestionGrades({});
    setSelectedOption(null);
    setIsRevealed(false);
    setTestState('running');
  };

  const handleMCQSelect = (opt: string) => {
    if (isRevealed) return;
    setSelectedOption(opt);
  };

  const handleCheckMCQ = () => {
    if (!selectedOption || !collection || isRevealed) return;
    
    const currentQ = questions[currentIndex];
    const isCorrect = selectedOption === currentQ.answer;
    
    setUserAnswers({ ...userAnswers, [currentQ.id]: selectedOption });
    setQuestionGrades({
      ...questionGrades,
      [currentQ.id]: isCorrect ? 'correct' : 'incorrect'
    });
    setIsRevealed(true);
  };

  const handleQAChange = (val: string) => {
    if (isRevealed) return;
    const currentQ = questions[currentIndex];
    setUserAnswers({ ...userAnswers, [currentQ.id]: val });
  };

  const handleRevealQA = () => {
    setIsRevealed(true);
  };

  const handleGradeQA = (grade: 'correct' | 'incorrect') => {
    const currentQ = questions[currentIndex];
    setQuestionGrades({
      ...questionGrades,
      [currentQ.id]: grade
    });
    
    // Move to next step or summary
    handleNextQuestion();
  };

  const handleNextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setIsRevealed(false);
      setSelectedOption(null);
    } else {
      setTestState('summary');
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[#0e0e11] text-gray-500">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs mt-4 font-medium">Preparing Mock Exam...</p>
      </div>
    );
  }

  if (error || !collection) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 bg-[#0e0e11] text-center">
        <AlertTriangle size={48} className="text-red-500 mb-4" />
        <h3 className="text-base font-bold text-white mb-2">Test Setup Error</h3>
        <p className="text-xs text-gray-400 max-w-sm mb-6">{error || 'Collection not found.'}</p>
        <button 
          onClick={() => navigate(`/preparation`)}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#1e1f20] hover:bg-[#28292a] text-xs font-semibold rounded-xl text-white transition-all cursor-pointer"
        >
          <ArrowLeft size={14} /> Return
        </button>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const totalCorrect = Object.values(questionGrades).filter(g => g === 'correct').length;
  const totalAnswered = Object.keys(questionGrades).length;
  const currentPercentage = questions.length > 0 ? Math.round((totalCorrect / questions.length) * 100) : 0;

  const availableQuestions = collection
    ? collection.questions.filter(q => {
        if (filterType === 'mcq') return q.type === 'mcq';
        if (filterType === 'qa') return q.type === 'qa';
        return true;
      })
    : [];

  return (
    <div className="flex-1 overflow-y-auto px-4 md:px-12 py-10 bg-[#0e0e11] text-[#e3e3e3] custom-scrollbar">
      {/* Intro Screen */}
      {testState === 'intro' && (
        <div className="max-w-2xl mx-auto py-4">
          <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-950/40 border border-emerald-900/30 flex items-center justify-center text-emerald-400 mx-auto">
              <Award size={26} />
            </div>
            
            <div>
              <h1 className="text-lg md:text-xl font-bold text-white leading-tight">Mock Exam Session</h1>
              <h2 className="text-xs font-semibold text-emerald-400 mt-1">{collection.name}</h2>
              <p className="text-[11px] text-gray-400 max-w-md mx-auto mt-2 leading-relaxed">
                This will start a mock test using the questions stored in your question bank. Questions are completely shuffled into random order.
              </p>
            </div>

            {/* Exam Content Toggle pills */}
            <div className="space-y-2 max-w-md mx-auto pt-1">
              <label className="block text-[9px] font-bold uppercase tracking-wider text-gray-500 text-left">Exam Content Selection</label>
              <div className="flex gap-2 p-1 bg-[#131314] border border-[#2b2c2f] rounded-xl w-full">
                <button
                  type="button"
                  onClick={() => setFilterType('mixed')}
                  className={`flex-1 py-1.5 text-[9px] font-bold uppercase tracking-wide rounded-lg transition-all cursor-pointer ${
                    filterType === 'mixed' 
                      ? 'bg-emerald-600 text-white shadow-sm' 
                      : 'text-gray-400 hover:text-white hover:bg-[#1e1f20]'
                  }`}
                >
                  Mixed
                </button>
                <button
                  type="button"
                  onClick={() => setFilterType('mcq')}
                  className={`flex-1 py-1.5 text-[9px] font-bold uppercase tracking-wide rounded-lg transition-all cursor-pointer ${
                    filterType === 'mcq' 
                      ? 'bg-emerald-600 text-white shadow-sm' 
                      : 'text-gray-400 hover:text-white hover:bg-[#1e1f20]'
                  }`}
                >
                  MCQ Only
                </button>
                <button
                  type="button"
                  onClick={() => setFilterType('qa')}
                  className={`flex-1 py-1.5 text-[9px] font-bold uppercase tracking-wide rounded-lg transition-all cursor-pointer ${
                    filterType === 'qa' 
                      ? 'bg-emerald-600 text-white shadow-sm' 
                      : 'text-gray-400 hover:text-white hover:bg-[#1e1f20]'
                  }`}
                >
                  Q & A Only
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto border-t border-b border-[#222225] py-3.5 my-4">
              <div className="text-center">
                <span className="block text-lg font-bold text-white">{availableQuestions.length}</span>
                <span className="text-[9px] text-gray-500 uppercase font-bold tracking-wider">Questions Available</span>
              </div>
              <div className="text-center border-l border-[#222225]">
                <span className="block text-lg font-bold text-white">Shuffled</span>
                <span className="text-[9px] text-gray-500 uppercase font-bold tracking-wider">Exam Order</span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 max-w-xs mx-auto">
              <button
                onClick={startTest}
                disabled={availableQuestions.length === 0}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-950/20"
              >
                {availableQuestions.length === 0 ? 'No Matching Questions' : 'Begin Exam Session'}
              </button>
              
              <button
                onClick={() => navigate(`/preparation/${collection.id}`)}
                className="w-full py-2.5 text-[#c4c7c5] hover:text-white hover:bg-[#1e1f20] font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Cancel & Exit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Running Test Screen */}
      {testState === 'running' && currentQuestion && (
        <div className="max-w-3xl mx-auto space-y-4">
          {/* Header Dashboard */}
          <div className="flex justify-between items-center bg-[#131314] border border-[#2b2c2f] rounded-2xl px-5 py-3.5">
            <div className="space-y-0.5">
              <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-400">Exam Progress</span>
              <div className="text-xs text-white font-bold">
                Question <span className="text-emerald-400">{currentIndex + 1}</span> of {questions.length}
              </div>
            </div>
            
            <button
              onClick={() => setIsTerminateModalOpen(true)}
              className="text-xs text-gray-500 hover:text-red-400 font-bold transition-colors cursor-pointer"
            >
              Terminate Exam
            </button>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-[#1e1f20] h-1.5 rounded-full overflow-hidden border border-[#2b2c2f]">
            <div 
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${((currentIndex) / questions.length) * 100}%` }}
            />
          </div>

          {/* Question Card */}
          <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-5 md:p-6 space-y-4 shadow-xl">
            {/* Question Header */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-gray-500 uppercase">Question Type</span>
              <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                currentQuestion.type === 'mcq' 
                  ? 'bg-purple-950/40 text-purple-400 border border-purple-900/30' 
                  : 'bg-blue-950/40 text-blue-400 border border-blue-900/30'
              }`}>
                {currentQuestion.type === 'mcq' ? 'Multiple Choice' : 'Q & A'}
              </span>
            </div>

            {/* Question Text */}
            <h2 className="text-base text-white font-bold leading-relaxed">{currentQuestion.question}</h2>

            {/* Render MCQ Option Interactive Selectors */}
            {currentQuestion.type === 'mcq' && currentQuestion.options && (
              <div className="space-y-2 pt-1">
                {currentQuestion.options.map((opt, oIndex) => {
                  const isSelected = selectedOption === opt;
                  const isCorrect = opt === currentQuestion.answer;
                  
                  let optionClass = 'bg-[#18191c]/60 border-[#2b2c2f] text-gray-300 hover:border-gray-500';
                  
                  if (isRevealed) {
                    if (isCorrect) {
                      // Correct option is always green highlighted
                      optionClass = 'bg-emerald-950/20 border-emerald-500 text-emerald-300';
                    } else if (isSelected) {
                      // Selected incorrect option is red highlighted
                      optionClass = 'bg-red-950/20 border-red-500 text-red-300';
                    } else {
                      // Non-selected option
                      optionClass = 'bg-[#18191c]/20 border-[#222225] text-gray-500 opacity-60';
                    }
                  } else if (isSelected) {
                    optionClass = 'bg-[#1e2f26] border-emerald-500 text-white ring-2 ring-emerald-950/50';
                  }

                  return (
                    <button
                      key={oIndex}
                      type="button"
                      disabled={isRevealed}
                      onClick={() => handleMCQSelect(opt)}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left text-xs font-semibold border transition-all cursor-pointer ${optionClass}`}
                    >
                      <span className={`w-5.5 h-5.5 rounded-lg flex items-center justify-center text-[10px] font-bold ${
                        isRevealed 
                          ? isCorrect 
                            ? 'bg-emerald-600 text-white' 
                            : isSelected 
                              ? 'bg-red-600 text-white' 
                              : 'bg-[#131314] border border-[#222225]'
                          : isSelected 
                            ? 'bg-emerald-600 text-white' 
                            : 'bg-[#131314] border border-[#2b2c2f] group-hover:border-gray-500'
                      }`}>
                        {String.fromCharCode(65 + oIndex)}
                      </span>
                      
                      <span className="flex-1 break-words">{opt}</span>

                      {isRevealed && isCorrect && <CheckCircle size={15} className="text-emerald-400 shrink-0 ml-auto" />}
                      {isRevealed && isSelected && !isCorrect && <XCircle size={15} className="text-red-400 shrink-0 ml-auto" />}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Render Q&A Detailed response sheet */}
            {currentQuestion.type === 'qa' && (
              <div className="space-y-3 pt-1">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">Write Down Your Answer</label>
                  <textarea
                    disabled={isRevealed}
                    value={userAnswers[currentQuestion.id] || ''}
                    onChange={(e) => handleQAChange(e.target.value)}
                    placeholder="Type in your description or explanation..."
                    rows={3}
                    className="w-full bg-[#131314] border border-[#2b2c2f] focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none placeholder-gray-600 resize-none transition-all disabled:opacity-75 disabled:cursor-not-allowed"
                  />
                </div>

                <AnimatePresence>
                  {isRevealed && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-[#18191c]/80 border border-[#2b2c2f] rounded-xl p-4 space-y-2"
                    >
                      <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                        <CheckCircle size={11} /> Correct Reference Answer
                      </span>
                      <p className="text-xs text-gray-300 leading-relaxed break-words">{currentQuestion.answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Card footer controls */}
            <div className="flex items-center justify-end border-t border-[#1e1f20] pt-4">
              {currentQuestion.type === 'mcq' && (
                <>
                  {!isRevealed ? (
                    <button
                      onClick={handleCheckMCQ}
                      disabled={!selectedOption}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
                    >
                      Confirm Option
                    </button>
                  ) : (
                    <button
                      onClick={handleNextQuestion}
                      className="flex items-center gap-1 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
                    >
                      {currentIndex < questions.length - 1 ? 'Next Question' : 'View Results'}
                      <ChevronRight size={13} />
                    </button>
                  )}
                </>
              )}

              {currentQuestion.type === 'qa' && (
                <>
                  {!isRevealed ? (
                    <button
                      onClick={handleRevealQA}
                      className="flex items-center gap-1.5 px-4 py-2 bg-[#1e1f20] hover:bg-[#28292a] border border-[#2b2c2f] text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
                    >
                      <Eye size={13} /> Reveal Answer
                    </button>
                  ) : (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 w-full">
                      <span className="text-[10px] font-bold text-gray-400 italic">Self-Grade this question based on the reference:</span>
                      <div className="flex gap-2 w-full sm:w-auto">
                        <button
                           onClick={() => handleGradeQA('incorrect')}
                           className="flex-1 sm:flex-none px-4 py-2 bg-red-950/20 border border-red-900 text-red-400 hover:bg-red-900/10 font-bold text-[10px] uppercase rounded-xl transition-colors cursor-pointer"
                        >
                          Incorrect
                        </button>
                        <button
                           onClick={() => handleGradeQA('correct')}
                           className="flex-1 sm:flex-none px-4 py-2 bg-emerald-950/20 border border-emerald-900 text-emerald-400 hover:bg-emerald-900/10 font-bold text-[10px] uppercase rounded-xl transition-colors cursor-pointer"
                        >
                          Correct
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Summary Results Screen */}
      {testState === 'summary' && (
        <div className="max-w-3xl mx-auto space-y-5 py-2">
          <div className="text-center bg-[#131314] border border-[#2b2c2f] rounded-2xl p-5 md:p-6 space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-950/40 border border-emerald-900/30 flex items-center justify-center text-emerald-400 mx-auto">
              <Award size={32} />
            </div>

            <div>
              <h1 className="text-lg md:text-xl font-bold text-white">Mock Test Summary</h1>
              <p className="text-xs text-gray-400 mt-0.5">Excellent job completing the review session!</p>
            </div>

            {/* Score Stats Ring Dashboard */}
            <div className="flex flex-col items-center justify-center py-2">
              <div className="relative w-28 h-28 flex items-center justify-center">
                {/* SVG Progress Circle */}
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle 
                    cx="50" 
                    cy="50" 
                    r="40" 
                    className="stroke-[#222225]" 
                    strokeWidth="8" 
                    fill="transparent" 
                  />
                  <circle 
                    cx="50" 
                    cy="50" 
                    r="40" 
                    className="stroke-emerald-500" 
                    strokeWidth="8" 
                    fill="transparent" 
                    strokeDasharray={251.2}
                    strokeDashoffset={251.2 - (251.2 * currentPercentage) / 100}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute text-center">
                  <span className="text-xl font-black text-white">{currentPercentage}%</span>
                  <span className="block text-[8px] font-bold text-gray-500 uppercase tracking-wider mt-0.5">Score</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 max-w-md mx-auto border-t border-[#222225] pt-4">
              <div className="text-center">
                <span className="block text-base font-bold text-white">{questions.length}</span>
                <span className="text-[9px] text-gray-500 uppercase font-bold tracking-wider">Total Pool</span>
              </div>
              <div className="text-center border-l border-[#222225]">
                <span className="block text-base font-bold text-emerald-400">{totalCorrect}</span>
                <span className="text-[9px] text-gray-500 uppercase font-bold tracking-wider text-emerald-500">Correct</span>
              </div>
              <div className="text-center border-l border-[#222225]">
                <span className="block text-base font-bold text-red-400">{questions.length - totalCorrect}</span>
                <span className="text-[9px] text-gray-500 uppercase font-bold tracking-wider text-red-500">Incorrect</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2 max-w-sm mx-auto">
              <button
                onClick={startTest}
                className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-950/20"
              >
                <RefreshCw size={12} /> Retake Test
              </button>
              
              <button
                onClick={() => navigate(`/preparation/${collection.id}`)}
                className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#1e1f20] hover:bg-[#28292a] border border-[#2b2c2f] text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                Exit Session
              </button>
            </div>
          </div>

          {/* Breakdown Review Cards */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider border-b border-[#222225] pb-2">
              Detailed Question Breakdown
            </h3>
            
            {questions.map((q, idx) => {
              const grade = questionGrades[q.id];
              const isCorrect = grade === 'correct';
              const answerProvided = userAnswers[q.id];
              
              return (
                <div 
                  key={q.id}
                  className={`border rounded-2xl p-4.5 space-y-2.5 ${
                    isCorrect 
                      ? 'bg-emerald-950/5 border-emerald-900/30' 
                      : 'bg-red-950/5 border-red-900/30'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-gray-400 font-bold uppercase">Q{idx + 1}</span>
                    <span className={`text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ${
                      isCorrect ? 'text-emerald-400' : 'text-red-400'
                    }`}>
                      {isCorrect ? (
                        <>
                          <CheckCircle size={12} /> Correct
                        </>
                      ) : (
                        <>
                          <XCircle size={12} /> Incorrect
                        </>
                      )}
                    </span>
                  </div>

                  <p className="text-xs text-white font-semibold leading-relaxed break-words">{q.question}</p>

                  <div className="space-y-1.5 border-t border-[#1e1f20] pt-2 text-[11px]">
                    {q.type === 'mcq' ? (
                      <>
                        <div className="text-gray-400">
                          <span className="font-bold text-gray-500">Your Selection:</span>{' '}
                          <span className={isCorrect ? 'text-emerald-400' : 'text-red-400 font-medium'}>
                            {answerProvided || '(No choice selected)'}
                          </span>
                        </div>
                        {!isCorrect && (
                          <div className="text-emerald-400">
                            <span className="font-bold text-gray-500">Correct Answer:</span> {q.answer}
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        <div className="text-gray-400">
                          <span className="font-bold text-gray-500">Your Answer Notes:</span>{' '}
                          <p className="text-gray-300 bg-[#0e0e11] px-3 py-2 rounded-xl mt-1 break-words leading-relaxed border border-[#2b2c2f]">
                            {answerProvided || '(No explanation written)'}
                          </p>
                        </div>
                        <div className="text-emerald-400 mt-2">
                          <span className="font-bold text-gray-500">Reference Answer:</span>
                          <p className="text-emerald-300 bg-emerald-950/10 border border-emerald-900/30 px-3 py-2 rounded-xl mt-1 break-words leading-relaxed">
                            {q.answer}
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Terminate Confirmation Modal */}
      <AnimatePresence>
        {isTerminateModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/85 backdrop-blur-sm cursor-pointer"
              onClick={() => setIsTerminateModalOpen(false)}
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
              <h3 className="text-sm font-bold text-white mb-2">Terminate Exam?</h3>
              <p className="text-xs text-gray-400 mb-6 leading-relaxed">
                Are you sure you want to exit this mock test? Your current progress and score will be lost.
              </p>
              <div className="flex items-center justify-center gap-2">
                <button
                  onClick={() => setIsTerminateModalOpen(false)}
                  className="px-4 py-2 border border-[#2b2c2f] hover:bg-[#1e1f20] text-gray-400 hover:text-white font-bold text-[10px] rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setIsTerminateModalOpen(false);
                    setTestState('intro');
                  }}
                  className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold text-[10px] rounded-lg transition-colors cursor-pointer"
                >
                  Confirm Exit
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
