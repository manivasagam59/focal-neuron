import React, { useState, useMemo } from 'react';
import { 
  BookOpen, 
  HelpCircle, 
  CheckCircle2, 
  BarChart2, 
  FileText, 
  CheckSquare, 
  Search, 
  ChevronDown, 
  ChevronUp, 
  Layers, 
  Inbox,
  HardDrive
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// ── Types ────────────────────────────────────────────────────────────────────
interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

interface GuideItem {
  icon: React.ReactNode;
  title: string;
  description: string;
  tips: string[];
  color: string;
  bg: string;
  border: string;
}

// ── FAQ Seed Data ────────────────────────────────────────────────────────────
const FAQS: FAQItem[] = [
  {
    category: 'notebooks',
    question: 'How do Notebooks and Topics work?',
    answer: 'Notebooks serve as high-level folders for different subjects or projects. Within each notebook, you can organize your study materials into separate, sequential Topics. You can navigate sequentially using the center controls or jump directly to any topic using the dynamic selector dropdown badge.',
  },
  {
    category: 'flashcards',
    question: 'How do I use Spaced Repetition Flashcards?',
    answer: 'Flashcards are linked to individual Notebooks to support Active Recall. Within any notebook, you can switch to the Flashcards panel to add question-and-answer pairs. Use them to test your recall regularly to strengthen long-term memory pathways.',
  },
  {
    category: 'routines',
    question: 'What is the seeding behavior in Routines?',
    answer: 'If you have no routines set up, FocalNeuron automatically seeds five core, beautiful mock habits (Morning Study Session, Drink Water, Evening Walk, Meditation, Solve LeetCode) and 20 days of dummy completions. This ensures your yearly heatmap and streak metrics show rich visual analytics immediately!',
  },
  {
    category: 'routines',
    question: 'How do I toggle or log habits?',
    answer: 'On your Routines dashboard, simply click the circular completion indicator on any habit card to toggle it done for today. For quantified habits (like drinking glasses of water), you can use the interactive number counters to track exact progress.',
  },
  {
    category: 'general',
    question: 'Can I access my data offline?',
    answer: 'Yes! FocalNeuron is designed with a hybrid synchronization model. When online, all changes immediately sync with your SQLite backend database. If your connection drops or the server is offline, the application seamlessly switches to local caching, ensuring you never lose your progress.',
  },
  {
    category: 'tasks',
    question: 'How do I edit or delete Task Groups on the Kanban Board?',
    answer: 'To edit or delete any task column group, hover over the column header and click the options dropdown. You can rename the column, choose a new color theme, or delete the group. Deleting a group will display a confirmation popup to prevent accidental loss of cards.',
  },
  {
    category: 'focaldrive',
    question: 'How do Grid View and List View switchers work in FocalDrive?',
    answer: 'Next to the search input, you will find Grid and List toggles. Grid View shows spacious cards with size and date metrics. List View shows full-width rows which are perfect for long filenames. Your view preference is saved automatically to local storage.',
  },
  {
    category: 'focaldrive',
    question: 'How do I zoom, pan, and switch preview backgrounds?',
    answer: 'Double-click any previewable file to open the preview modal. For images and SVGs, use the floating toolbar to zoom (50% to 400%) and drag-pan to navigate. You can also toggle the background (Default, White, Light Gray, Black) to make transparent files with dark text easily readable.',
  }
];

// ── Help Page Component ───────────────────────────────────────────────────────
export const HelpCenterPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFAQ, setActiveFAQ] = useState<number | null>(null);

  // Guides Configuration
  const guides: GuideItem[] = [
    {
      icon: <HardDrive size={22} />,
      title: 'FocalDrive Cloud Explorer',
      description: 'Manage study materials, files, and directories with dynamic views and document previews.',
      tips: ['Double-click cards to preview.', 'Switch backgrounds for transparent SVGs.', 'Toggle grid or list layouts easily.'],
      color: 'text-cyan-400',
      bg: 'bg-cyan-500/10',
      border: 'border-cyan-500/20'
    },
    {
      icon: <BookOpen size={22} />,
      title: 'Knowledge Notebooks',
      description: 'Create subjects, draft sequential topics, and build your digital learning vault.',
      tips: ['Use clear structural outlines.', 'Utilize page-by-page sequential topic buttons.', 'Embed key recall deck points.'],
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/20'
    },
    {
      icon: <Layers size={22} />,
      title: 'Active Flashcards',
      description: 'Boost memory retention using our integrated active recall flashcard panels.',
      tips: ['Write atomic questions.', 'Include clear, concise answers.', 'Review decks weekly.'],
      color: 'text-violet-400',
      bg: 'bg-violet-500/10',
      border: 'border-violet-500/20'
    },
    {
      icon: <CheckSquare size={22} />,
      title: 'Kanban Task Board',
      description: 'Organize your learning and project pipelines in clear visual workflows.',
      tips: ['Limit In-Progress tasks to avoid fatigue.', 'Group cards into colored categories.', 'Micro-chunk big project cards.'],
      color: 'text-blue-400',
      bg: 'bg-blue-500/10',
      border: 'border-blue-500/20'
    },
    {
      icon: <CheckCircle2 size={22} />,
      title: 'Daily Routines',
      description: 'Build robust habits, track daily goals, and watch your consistency grow.',
      tips: ['Start small with yes/no habits.', 'Set numerical goals for quantity tracking.', 'Review schedule lists.'],
      color: 'text-amber-400',
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/20'
    },
    {
      icon: <BarChart2 size={22} />,
      title: 'Visual Analytics',
      description: 'Observe streaks, completion rates, and historical logs in a yearly heatmap.',
      tips: ['Aim to keep your streak above 7 days.', 'Check completion rates monthly.', 'Fill in the yearly heatmap cells.'],
      color: 'text-rose-400',
      bg: 'bg-rose-500/10',
      border: 'border-rose-500/20'
    },
    {
      icon: <FileText size={22} />,
      title: 'Quick Sticky Notes',
      description: 'Color-coded micro cards to capture fleeting ideas, bookmarks, or fast thoughts.',
      tips: ['Open the modal to dump ideas instantly.', 'Use colors to denote priority.', 'Pin high-importance notes.'],
      color: 'text-slate-400',
      bg: 'bg-slate-500/10',
      border: 'border-slate-500/20'
    }
  ];

  // Filtering FAQS based on search query
  const filteredFAQs = useMemo(() => {
    if (!searchQuery.trim()) return FAQS;
    const query = searchQuery.toLowerCase();
    return FAQS.filter(
      item =>
        item.question.toLowerCase().includes(query) ||
        item.answer.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  return (
    <div className="flex-1 overflow-y-auto bg-[#0e0e11] custom-scrollbar">
      <div className="max-w-5xl mx-auto px-4 md:px-10 py-8 w-full">
        
        {/* ── Header Area ── */}
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#1b1c1e] to-[#131314] border border-[#2b2c2f] p-8 md:p-12 mb-10 shadow-lg">
          <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl -z-10" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl -z-10" />
          
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold mb-4">
              <HelpCircle size={12} />
              <span>FocalNeuron Support Center</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight leading-tight">
              How can we help you <span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">focus today?</span>
            </h1>
            <p className="text-gray-400 text-sm mt-3 leading-relaxed">
              Explore exhaustive product guides, workflow tips, active recall systems, and frequently asked questions to optimize your study environment.
            </p>

            {/* Search Input */}
            <div className="relative mt-8 max-w-lg">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search articles, FAQs, and feature guides..."
                className="w-full pl-11 pr-4 py-3.5 bg-[#0e0e11] border border-[#2b2c2f] rounded-2xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 transition-all shadow-inner"
              />
            </div>
          </div>
        </div>

        {/* ── Product Guides Section ── */}
        <div className="mb-12">
          <h2 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-6">Product Feature Guides</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {guides.map((g, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex flex-col p-5 rounded-2xl bg-[#131314] border border-[#2b2c2f] hover:border-[#3c4043] transition-all group"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${g.bg} ${g.border} ${g.color} mb-4`}>
                  {g.icon}
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">{g.title}</h3>
                <p className="text-xs text-gray-500 mt-2 leading-relaxed flex-1">{g.description}</p>
                
                {/* Pro Tips list */}
                <div className="mt-4 pt-4 border-t border-[#222225] space-y-1.5">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Best Practices</span>
                  {g.tips.map((tip, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 text-[11px] text-gray-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/50 shrink-0" />
                      <span>{tip}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* ── FAQ Accordion Section ── */}
        <div>
          <h2 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-6">Frequently Asked Questions</h2>
          
          {filteredFAQs.length === 0 ? (
            <div className="text-center py-16 border border-dashed border-[#2b2c2f] rounded-2xl">
              <Inbox size={40} className="mx-auto text-gray-700 mb-3" />
              <p className="text-sm font-semibold text-white">No results found</p>
              <p className="text-xs text-gray-500 mt-1">We couldn't find any FAQs matching "{searchQuery}"</p>
            </div>
          ) : (
            <div className="space-y-3 bg-[#131314] border border-[#2b2c2f] rounded-2xl p-4">
              {filteredFAQs.map((faq, index) => {
                const isOpen = activeFAQ === index;
                return (
                  <div 
                    key={index} 
                    className="border-b border-[#222225] last:border-0 pb-3 last:pb-0"
                  >
                    <button
                      onClick={() => setActiveFAQ(isOpen ? null : index)}
                      className="w-full flex items-center justify-between text-left py-3 cursor-pointer group"
                    >
                      <span className="text-sm font-semibold text-white group-hover:text-emerald-400 transition-colors">
                        {faq.question}
                      </span>
                      <span className="text-gray-500 group-hover:text-gray-300">
                        {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </span>
                    </button>
                    
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: 'easeInOut' }}
                          className="overflow-hidden"
                        >
                          <p className="text-xs text-gray-400 leading-relaxed pr-6 pb-2 pt-1">
                            {faq.answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
