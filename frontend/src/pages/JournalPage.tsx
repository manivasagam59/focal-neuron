import React, { useState, useMemo, useEffect } from 'react';
import {
  BookMarked,
  Plus,
  Search,
  X,
  Trash2,
  Tag,
  Star,
  ChevronDown,
  ChevronRight,
  Filter,
  PenLine,
  Calendar,
  ArrowLeft,
  ArrowUpRight,
  TrendingUp,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useNotebookContext } from '../context/NotebookContext';

// ── Types ──────────────────────────────────────────────────────────────────────

export interface TimelineItem {
  id: string;
  title: string;
  description: string;
  type: 'plan' | 'event';
  date: string; // YYYY-MM-DD
  time?: string;
  priority: 'low' | 'medium' | 'high';
  status: 'upcoming' | 'completed' | 'active' | 'deferred';
  imageUrl?: string;
}

export interface Journal {
  id: string;
  title: string;
  description: string;
  tags: string[];
  isPinned: boolean;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
  timelineItems: TimelineItem[];
}

// ── Constants ──────────────────────────────────────────────────────────────────

const PRESET_TAGS = ['Personal', 'Work', 'Health', 'Travel', 'Goals', 'Gratitude', 'Ideas', 'Reflection'];

// ── Helpers ────────────────────────────────────────────────────────────────────

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('default', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
}

function groupByDate(journals: Journal[]) {
  const groups: Record<string, Journal[]> = {};
  journals.forEach(j => {
    const day = j.createdAt.split('T')[0];
    if (!groups[day]) groups[day] = [];
    groups[day].push(j);
  });
  return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a));
}

// ── Main Component ─────────────────────────────────────────────────────────────

export const JournalPage: React.FC = () => {
  const { setPageTitle } = useNotebookContext();
  const navigate = useNavigate();

  useEffect(() => { setPageTitle('Journals'); }, [setPageTitle]);

  // ── Persisted state ──
  const [journals, setJournals] = useState<Journal[]>(() => {
    const saved = localStorage.getItem('fn_journal_entries');
    const now = new Date().toISOString();
    const seededItems_j1 = [
      {
        id: 'item_1_1',
        title: 'Tokyo Arrival & Shibuya Crossing Walk',
        description: 'Stepped into the energetic heart of Tokyo! Witnessed the mesmerizing Shibuya crossing wave, explored local tiny eateries in Golden Gai, and journaled from a cozy third-floor coffee shop.\n\n### 🏮 Shibuya Evening Log\nStanding at the edge of Shibuya Crossing as the lights turned green was absolute sensory poetry. Thousands of strangers crossing paths in perfect, silent synchrony under massive neon glowing screens. It feels like stepping straight into a futuristic cyberpunk metropolis.\n\n### 🍵 Personal Reflections & Goals\n- **Contrast & Harmony**: What strikes me most about Tokyo is how easily ancient shrines coexist with giant skyscrapers. There is a deep, quiet respect integrated into every street corner.\n- **Mindfulness Habit**: Taking 30 minutes in a quiet cafe to sketch and draft these reflections is an incredible daily reset. I want to carry this visual journaling habit back home.\n- **Exploration Target**: Wander down memory lane in Omoide Yokocho tomorrow evening and sample local ramen guides.',
        type: 'event',
        date: new Date().toISOString().split('T')[0],
        time: '09:00',
        priority: 'high',
        status: 'completed',
        imageUrl: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80',
        imageUrls: [
          'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80'
        ]
      },
      {
        id: 'item_1_2',
        title: 'Kyoto Bamboo Forest & Morning Zen Hike',
        description: 'Woke up early to catch the serene morning sunbeams piercing through the towering Arashiyama Bamboo Grove. A peaceful, spiritual start to the Kyoto journey.\n\n### 🎋 Morning Zen Pilgrimage\nThe sound of the wind rustling through the bamboo canes is unlike anything else—a hollow, wooden whispering that instantly quietens the mind. Coming here at 6:30 AM before the tourist crowds arrived was the best decision of the trip. The air was cool, crisp, and carried a fresh pine scent. The giant green stalks reached up into the sky like natural pillars of a living cathedral. As the sun began to rise higher, narrow shafts of golden light sliced through the canopy, illuminating the morning mist in a display of pure, ethereal beauty.\n\n### 🌌 Immersive Forest Experience & Hojo Garden\nI walked past the main path into the lesser-known trails winding up towards the hills. The silence here is absolute, broken only by the occasional chirp of a bush warbler or the soft crunch of gravel underfoot. I sat down near a mossy stone lantern and listened to the gentle sway. In these quiet moments, away from the digital noise and daily hustles, your mind begins to decompress. You start noticing the details: the patterns of moss on the ancient bark, the tiny droplets of dew clinging to fern leaves, and the subtle shifting of shadows.\n\n### 📓 Travel Check-in & Philosophy\n- **Arashiyama Grove**: A 2-mile walk through the towering stalks. Highly recommend entering through the Tenryu-ji temple gardens for the full zen experience.\n- **Creative Focus**: Drafted layout ideas for my next design chapter in the physical notebook while sitting on a wooden bench by the river.\n- **Life Alignment**: Traveling reminds me of the beauty of simple presence. Less screen time, more sight, sound, and deep breathing. Striving to maintain this calm focus.',
        type: 'plan',
        date: new Date().toISOString().split('T')[0],
        time: '14:30',
        priority: 'medium',
        status: 'active',
        imageUrl: 'https://images.unsplash.com/photo-1473076212170-c55c5df92da26?auto=format&fit=crop&w=1200&q=80',
        imageUrls: [
          'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1473177104440-ffee2f376098?auto=format&fit=crop&w=1200&q=80'
        ]
      },
      {
        id: 'item_1_3',
        title: 'Mount Fuji Sunset Journaling Session',
        description: 'Settled down by Lake Kawaguchiko with the majestic silhouette of Mt. Fuji perfectly framing the background. The snow-capped peak is pristine, standing tall against a sky changing from brilliant gold to deep violet. This evening is dedicated to deep, quiet reflection on career goals, life alignment, and drafting personal milestones for the upcoming seasons.\n\n### 🏔️ The Journey to Lake Kawaguchiko\nTaking the local express train from Shinjuku, the urban jungle slowly dissolved into rolling green hills and misty valleys. As we approached the Five Lakes region, the clouds parted, revealing the towering grand presence of Mount Fuji. Standing at 3,776 meters, its perfectly symmetrical cone is awe-inspiring. I walked along the northern shores of the lake, away from the busy boat docks, to find a secluded spot under a weeping cherry blossom tree whose leaves were just beginning to turn amber.\n\n### 🌅 Sunset Meditation & Visual Spectacle\nAs the sun dipped below the western ridges, the sky erupted into a canvas of pink, orange, and soft violet. The lake became a perfect mirror, reflecting the giant volcano and the warm sky. The air turned chilly, requiring a hot canned green tea from a nearby vending machine. In this setting, the sheer scale of nature humbles you. It makes daily worries and career anxieties feel small and manageable.\n\n### 📝 Core Life Audit & Intentions\nSitting on the stone wall with my notebook, I spent two hours mapping out a comprehensive life audit:\n1. **Mental Well-being & Screen Hygiene**: I realized how much cognitive fatigue comes from constant connectivity. I am committing to a **digital sundown**—no screens after 9:30 PM, replaced by reading or physical sketching.\n2. **Career & Creative Direction**: Focus on depth over breadth. Instead of learning ten different tools shallowly, I want to master core architectural patterns and build highly interactive, beautiful web interfaces that feel like poetry.\n3. **Physical Vitality & Flow**: Incorporate daily mobility stretches. Walking at least 8,000 steps a day and choosing whole foods over processed snacks.\n\n### 🌸 Gratitude Inventory\n- **Health**: Grateful for a body that allows me to travel, hike, and explore these remote corners of the world.\n- **Opportunities**: For the privilege of having creative work that can be done from anywhere, and the time to pause and reflect.\n- **Connections**: For the warm-hearted locals who helped me navigate train connections and shared their stories.',
        type: 'plan',
        date: new Date(Date.now() + 86400000 * 1).toISOString().split('T')[0],
        time: '11:00',
        priority: 'high',
        status: 'active',
        imageUrl: 'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&w=1200&q=80',
        imageUrls: [
          'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80'
        ]
      },
      {
        id: 'item_1_4',
        title: 'Ubud Bali Retreat & Sunset Yoga',
        description: 'Depart to Bali for a rejuvenating week. Deep dive into local culture, beach-side yoga sessions, and personal journaling under palm trees.\n\n### 🌴 Welcome to Ubud: Tropical Calm\nArrived in Ubud in the late afternoon. The air is warm, thick, and scented with sweet frangipani blossoms and burning incense. The town is nestled among steep ravines and emerald rice paddies. Our wooden villa overlooks the jungle canopy, where wild macaques play in the high branches. The contrast to the high-tech, fast-paced Shibuya crossing in Tokyo could not be more dramatic.\n\n### 🧘 Daily Vinyasa & Meditation Flow\nI have scheduled early morning yoga sessions at a local open-air bamboo shala. There is something profoundly healing about practicing your sun salutations as the mist rises off the jungle and the river below starts to hum with life.\n- **Morning Meditation**: 20 minutes of breath focus before dawn.\n- **Physical Flow**: A dynamic 60-minute Vinyasa practice focused on spinal flexibility and lower body strength.\n- **Unplugged Commitment**: Leaving the phone locked in the villa safe during the entire morning sequence to maximize mental decompression.\n\n### 🎨 Local Art & Wanderings\nPlan to spend the afternoon exploring local craft villages, visiting woodcarvers and painters, and finding a quiet café to write in. Ubud represents the creative heartbeat of Bali, and I can already feel the creative energy flowing.',
        type: 'plan',
        date: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
        time: '10:00',
        priority: 'medium',
        status: 'upcoming',
        imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
        imageUrls: [
          'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80'
        ]
      },
      {
        id: 'item_1_5',
        title: 'Reflection: Gratitude & Core Life Goals',
        description: 'Dedicate an evening to sit by the ocean and write a detailed personal check-in. Auditing habits, nutritional balance, and general mental health indices.\n\n### 🌊 Oceanfront Reflection & Soul Audit\nSitting on the black sand beach at sunset, watching the powerful waves roll in from the Indian Ocean. The horizon is infinitely wide, painted in deep violet and gold. The sea breeze is warm and carries a heavy salt mist. In this spacious environment, I feel ready to conduct a completely honest weekly inventory.\n\n### 📊 Habits & Life Dashboard\n- **Sleep Health**: Averages have increased to 7.8 hours per night since leaving Tokyo. Sleep quality is vastly improved due to no screen time before bed.\n- **Creative Focus**: Feeling a renewed surge of inspiration. The combination of ancient quietude in Kyoto and tropical vitality in Bali has unlocked new visual design ideas.\n- **Nutritional Balance**: Shifting to fresh tropical fruits, local green salads, and pure coconut water. My body feels lighter, more energized, and less sluggish.\n\n### 🛠️ Study-Board Alignment\nI will log these insights into my personal progress tracker tomorrow. Ensuring my physical well-being is fully integrated with my cognitive goals is the key to sustainable excellence.',
        type: 'event',
        date: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
        time: '16:00',
        priority: 'low',
        status: 'upcoming',
      },
      {
        id: 'item_1_6',
        title: 'Bali Volcano Sunrise Trekking',
        description: 'Climb Mount Batur before dawn to witness the majestic sunrise overlooking the caldera and Lake Batur.\n\n### 🌋 The 3:00 AM Ascent\nUnder a starlit sky, we began the demanding trek up the volcanic slopes of Mount Batur. Equipped with flashlights and thick jackets, we followed our local guide, Gede, along the narrow pathways of loose volcanic gravel. The climb was steep and cardiovascularly intense, but the clear night air and the anticipation of the summit kept us driving forward.\n\n### 🌅 Geothermal Summit Sunrise\nWe reached the active crater rim at 5:45 AM, just as a deep orange line began to define the eastern horizon. The guide prepared a simple breakfast: eggs and bananas cooked by the active hot geothermal steam escaping from rock fissures. Eating warm steam-cooked food on top of a sleeping volcano while the clouds rolled through the caldera below was a surreal, unforgettable highlight.\n\n### 📝 Final Travel Takeaways\n- **Resilience**: The challenging climb reminded me that the most rewarding views always require effort, persistence, and pacing yourself.\n- **Simplicity**: You do not need much to be truly content—just warm clothes, good company, and a magnificent sunrise.\n- **Gratitude**: Deeply thankful for this entire Japan-Bali journey. It has rejuvenated my soul, broadened my horizons, and aligned my personal goals.',
        type: 'event',
        date: new Date(Date.now() + 86400000 * 4).toISOString().split('T')[0],
        time: '17:00',
        priority: 'medium',
        status: 'upcoming',
        imageUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
        imageUrls: [
          'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=1200&q=80'
        ]
      }
    ];

    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.length > 0) {
          return parsed.map((item: any) => {
            if (item.id === 'j_1' && (item.title.includes('Tech') || !item.title.includes('Wanderlust') || !item.timelineItems.some((x: any) => x.description.includes('🌌')))) {
              return {
                ...item,
                title: 'Wanderlust Chronicles: Bali & Tokyo',
                description: 'Primary travel journal mapping out personal explorations, goal reflections, and scenic coordinates across Japan and Indonesia.',
                tags: ['Travel', 'Personal', 'Reflection'],
                timelineItems: seededItems_j1
              };
            }
            return {
              ...item,
              timelineItems: item.timelineItems || []
            };
          });
        }
      } catch { /* ignore */ }
    }
    // Seed data with default timeline items
    const yesterday = new Date(Date.now() - 86400000).toISOString();
    return [
      {
        id: 'j_1',
        title: 'Wanderlust Chronicles: Bali & Tokyo',
        description: 'Primary travel journal mapping out personal explorations, goal reflections, and scenic coordinates across Japan and Indonesia.',
        tags: ['Travel', 'Personal', 'Reflection'],
        isPinned: true,
        createdAt: now,
        updatedAt: now,
        timelineItems: seededItems_j1,
      },
      {
        id: 'j_2',
        title: 'Weekly Personal Reflection',
        description: 'Jotting down weekly learning insights, physical targets, and morning routines.',
        tags: ['Reflection', 'Personal'],
        isPinned: false,
        createdAt: yesterday,
        updatedAt: yesterday,
        timelineItems: [
          {
            id: 'item_2_1',
            title: 'Sunday Morning Run',
            description: 'A quiet 5k run along the park route.',
            type: 'plan',
            date: yesterday.split('T')[0],
            time: '07:00',
            priority: 'low',
            status: 'completed',
          },
          {
            id: 'item_2_2',
            title: 'Gratitude Audit',
            description: 'Reflect on three highlights of the past week.',
            type: 'plan',
            date: yesterday.split('T')[0],
            time: '21:30',
            priority: 'medium',
            status: 'completed',
          }
        ]
      },
    ];
  });

  useEffect(() => {
    localStorage.setItem('fn_journal_entries', JSON.stringify(journals));
  }, [journals]);

  // ── View state ──
  const [view, setView] = useState<'list' | 'write'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTag, setFilterTag] = useState<string>('');
  const [showFilters, setShowFilters] = useState(false);
  const [expandedDays, setExpandedDays] = useState<Record<string, boolean>>({});

  // ── Write/Edit form state ──
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formTags, setFormTags] = useState<string[]>([]);
  const [formTagInput, setFormTagInput] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  // ── Filter + sort ──
  const filteredJournals = useMemo(() => {
    let res = [...journals].sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      return b.createdAt.localeCompare(a.createdAt);
    });
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      res = res.filter(j => j.title.toLowerCase().includes(q) || j.description.toLowerCase().includes(q) || j.tags.some(t => t.toLowerCase().includes(q)));
    }
    if (filterTag) res = res.filter(j => j.tags.includes(filterTag));
    return res;
  }, [journals, searchQuery, filterTag]);

  const grouped = useMemo(() => groupByDate(filteredJournals), [filteredJournals]);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    journals.forEach(j => j.tags.forEach(t => set.add(t)));
    return Array.from(set);
  }, [journals]);

  // ── Actions ──
  const openNewJournal = () => {
    setEditingId(null);
    setFormTitle('');
    setFormDescription('');
    setFormTags([]);
    setFormTagInput('');
    setView('write');
  };

  const openEditJournal = (j: Journal, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(j.id);
    setFormTitle(j.title);
    setFormDescription(j.description);
    setFormTags([...j.tags]);
    setFormTagInput('');
    setView('write');
  };

  const handleSaveJournal = () => {
    if (!formTitle.trim()) return;
    const now = new Date().toISOString();

    if (editingId) {
      setJournals(prev => prev.map(e => e.id === editingId
        ? { ...e, title: formTitle.trim(), description: formDescription.trim(), tags: formTags, updatedAt: now }
        : e
      ));
    } else {
      const newJournal: Journal = {
        id: 'j_' + Date.now(),
        title: formTitle.trim(),
        description: formDescription.trim(),
        tags: formTags,
        isPinned: false,
        createdAt: now,
        updatedAt: now,
        timelineItems: [],
      };
      setJournals(prev => [newJournal, ...prev]);
    }
    setView('list');
  };

  const handleDeleteJournal = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setJournals(prev => prev.filter(e => e.id !== id));
  };

  const handleTogglePin = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setJournals(prev => prev.map(e => e.id === id ? { ...e, isPinned: !e.isPinned } : e));
  };

  const handleAddTag = () => {
    const tag = formTagInput.trim();
    if (tag && !formTags.includes(tag)) setFormTags(prev => [...prev, tag]);
    setFormTagInput('');
  };

  const toggleDay = (day: string) => setExpandedDays(prev => ({ ...prev, [day]: !prev[day] }));

  // Calculate statistics
  const totalItemsCount = useMemo(() => {
    return journals.reduce((acc, curr) => acc + curr.timelineItems.length, 0);
  }, [journals]);

  const completedItemsCount = useMemo(() => {
    return journals.reduce((acc, curr) => acc + curr.timelineItems.filter(t => t.status === 'completed').length, 0);
  }, [journals]);

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="flex-1 overflow-y-auto bg-[#0e0e11] text-[#e3e3e3] custom-scrollbar">
      <div className="max-w-4xl mx-auto px-4 md:px-10 py-8 w-full">

        {/* ── WRITE VIEW ────────────────────────────────────────── */}
        <AnimatePresence mode="wait">
          {view === 'write' && (
            <motion.div
              key="write"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              {/* Write Header */}
              <div className="flex items-center justify-between pb-2 border-b border-[#1e1f20]">
                <div>
                  <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
                    <BookMarked size={22} className="text-violet-400 shrink-0" />
                    <span>{editingId ? 'Edit Journal Container' : 'New Journal Container'}</span>
                  </h1>
                  <p className="text-xs text-gray-500 mt-1">Configure your collection notebook of plans and events.</p>
                </div>
                <button
                  onClick={() => setView('list')}
                  className="flex items-center gap-1.5 px-4 py-2 bg-[#131314] hover:bg-[#1a1b1e] border border-[#2b2c2f] rounded-xl text-xs font-bold text-gray-300 hover:text-white transition-all cursor-pointer active:scale-95"
                >
                  <ArrowLeft size={14} />
                  <span>Back</span>
                </button>
              </div>

              {/* Title field */}
              <div>
                <label className="text-[10px] font-extrabold uppercase tracking-widest text-gray-500 mb-2 block">Journal Title</label>
                <input
                  type="text"
                  placeholder="Give this journal container a title (e.g. Work Milestones)..."
                  value={formTitle}
                  onChange={e => setFormTitle(e.target.value)}
                  className="w-full bg-[#131314] border border-[#2b2c2f] focus:border-violet-500/60 rounded-2xl px-5 py-3.5 text-base font-bold text-white focus:outline-none placeholder-gray-600 transition-all"
                />
              </div>

              {/* Description field */}
              <div>
                <label className="text-[10px] font-extrabold uppercase tracking-widest text-gray-500 mb-2 block">Description</label>
                <textarea
                  placeholder="Briefly state the goal, scope or theme of this event/plan notebook..."
                  value={formDescription}
                  onChange={e => setFormDescription(e.target.value)}
                  rows={4}
                  className="w-full bg-[#131314] border border-[#2b2c2f] focus:border-violet-500/60 rounded-2xl px-5 py-4 text-sm text-gray-200 focus:outline-none placeholder-gray-600 resize-none leading-relaxed transition-all"
                />
              </div>

              {/* Tags section */}
              <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-4 space-y-3">
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-gray-500 flex items-center gap-1.5">
                  <Tag size={11} />
                  <span>Tags</span>
                </p>
                {/* Preset tags */}
                <div className="flex flex-wrap gap-2">
                  {PRESET_TAGS.map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setFormTags(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t])}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border cursor-pointer transition-all ${
                        formTags.includes(t)
                          ? 'bg-violet-500/10 border-violet-500/30 text-violet-400'
                          : 'bg-[#18191c] border-[#222225] text-gray-500 hover:text-white hover:border-[#2b2c2f]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                {/* Custom tag input */}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Add custom tag..."
                    value={formTagInput}
                    onChange={e => setFormTagInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                    className="flex-1 bg-[#18191c] border border-[#222225] focus:border-violet-500/60 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none placeholder-gray-600 transition-all"
                  />
                  <button
                    type="button"
                    onClick={handleAddTag}
                    className="px-3 py-1.5 bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs rounded-xl cursor-pointer transition-all"
                  >
                    Add
                  </button>
                </div>
                {/* Selected tags display */}
                {formTags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {formTags.map(t => (
                      <span key={t} className="flex items-center gap-1 px-2.5 py-1 bg-violet-500/10 border border-violet-500/20 rounded-full text-[10px] font-bold text-violet-400">
                        #{t}
                        <button onClick={() => setFormTags(prev => prev.filter(x => x !== t))} className="hover:text-white cursor-pointer">
                          <X size={10} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Footer action bar */}
              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setView('list')}
                  className="px-5 py-2.5 text-xs font-semibold text-gray-400 hover:text-white hover:bg-[#1c1d22] rounded-xl transition-colors cursor-pointer"
                >
                  Discard
                </button>
                <button
                  type="button"
                  onClick={handleSaveJournal}
                  disabled={!formTitle.trim()}
                  className="px-7 py-2.5 bg-violet-600 hover:bg-violet-500 disabled:bg-gray-800 disabled:text-gray-600 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-lg shadow-violet-900/20 active:scale-95"
                >
                  {editingId ? 'Save Changes' : 'Save Container'}
                </button>
              </div>
            </motion.div>
          )}

          {/* ── LIST VIEW ────────────────────────────────────────── */}
          {view === 'list' && (
            <motion.div
              key="list"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Page Header */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-3 border-b border-[#1e1f20]">
                <div>
                  <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
                    <BookMarked size={22} className="text-violet-400 shrink-0" />
                    <span>Journals</span>
                  </h1>
                  <p className="text-xs text-gray-500 mt-1">{journals.length} active notebooks (plans & events collections)</p>
                </div>
                <button
                  onClick={openNewJournal}
                  className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-lg shadow-violet-900/25 active:scale-95 shrink-0 self-start sm:self-center"
                >
                  <Plus size={15} />
                  <span>New Journal</span>
                </button>
              </div>

              {/* Search & Filters bar */}
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  {/* Search */}
                  <div className="flex-1 relative">
                    <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-600" />
                    <input
                      type="text"
                      placeholder="Search journals by title, description or tag..."
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      className="w-full bg-[#131314] border border-[#2b2c2f] focus:border-violet-500/50 rounded-xl pl-9 pr-9 py-2.5 text-xs text-white focus:outline-none placeholder-gray-600 transition-all"
                    />
                    {searchQuery && (
                      <button onClick={() => setSearchQuery('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white cursor-pointer">
                        <X size={13} />
                      </button>
                    )}
                  </div>
                  {/* Filter toggle */}
                  <button
                    onClick={() => setShowFilters(f => !f)}
                    className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      showFilters || filterTag
                        ? 'bg-violet-500/10 border-violet-500/30 text-violet-400'
                        : 'bg-[#131314] border-[#2b2c2f] text-gray-400 hover:text-white'
                    }`}
                  >
                    <Filter size={14} />
                    <span className="hidden sm:inline">Filter</span>
                    {filterTag && (
                      <span className="w-1.5 h-1.5 rounded-full bg-violet-400" />
                    )}
                  </button>
                </div>

                {/* Filter panel */}
                <AnimatePresence>
                  {showFilters && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-4 space-y-4">
                        {/* Tag filter */}
                        {allTags.length > 0 && (
                          <div>
                            <p className="text-[9px] font-extrabold uppercase tracking-widest text-gray-500 mb-2">Filter by Tag</p>
                            <div className="flex flex-wrap gap-1.5">
                              <button
                                onClick={() => setFilterTag('')}
                                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border cursor-pointer transition-all ${
                                  filterTag === '' ? 'bg-[#28292a] border-[#3c4043] text-white' : 'bg-[#18191c] border-[#222225] text-gray-500 hover:text-white'
                                }`}
                              >All Tags</button>
                              {allTags.map(t => (
                                <button
                                  key={t}
                                  onClick={() => setFilterTag(filterTag === t ? '' : t)}
                                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border cursor-pointer transition-all ${
                                    filterTag === t ? 'bg-violet-500/10 border-violet-500/30 text-violet-400' : 'bg-[#18191c] border-[#222225] text-gray-500 hover:text-white'
                                  }`}
                                >#{t}</button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Clear filters */}
                        {filterTag && (
                          <button
                            onClick={() => setFilterTag('')}
                            className="text-[10px] text-gray-500 hover:text-rose-400 transition-colors cursor-pointer flex items-center gap-1"
                          >
                            <X size={11} /> Clear filters
                          </button>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* ── Collection Metrics Strip ── */}
              {journals.length > 0 && (
                <div className="grid grid-cols-3 gap-3">
                  <div className="flex flex-col items-center justify-center p-4 rounded-2xl border border-[#2b2c2f] bg-[#131314]/40 backdrop-blur-md">
                    <span className="text-gray-500 text-[9px] font-bold uppercase tracking-widest">Total Journals</span>
                    <span className="text-xl font-black text-white mt-1">{journals.length}</span>
                  </div>
                  <div className="flex flex-col items-center justify-center p-4 rounded-2xl border border-[#2b2c2f] bg-[#131314]/40 backdrop-blur-md">
                    <span className="text-gray-500 text-[9px] font-bold uppercase tracking-widest">Plans & Events Scheduled</span>
                    <span className="text-xl font-black text-violet-400 mt-1">{totalItemsCount}</span>
                  </div>
                  <div className="flex flex-col items-center justify-center p-4 rounded-2xl border border-[#2b2c2f] bg-[#131314]/40 backdrop-blur-md">
                    <span className="text-gray-500 text-[9px] font-bold uppercase tracking-widest">Overall Completion</span>
                    <span className="text-xl font-black text-emerald-400 mt-1 flex items-center gap-1">
                      <TrendingUp size={16} />
                      {totalItemsCount > 0 ? Math.round((completedItemsCount / totalItemsCount) * 100) : 0}%
                    </span>
                  </div>
                </div>
              )}

              {/* ── Journals List ── */}
              {filteredJournals.length === 0 ? (
                <div className="text-center py-20 border border-dashed border-[#2b2c2f] rounded-3xl bg-[#131314]/20">
                  <BookMarked size={40} className="mx-auto text-gray-700 mb-3" />
                  <p className="text-sm font-semibold text-white">
                    {journals.length === 0 ? 'Your journal list is empty' : 'No matching journals found'}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {journals.length === 0 ? 'Create your first plans and events container notebook.' : 'Try resetting your tag filters or keyword search.'}
                  </p>
                  {journals.length === 0 && (
                    <button
                      onClick={openNewJournal}
                      className="mt-5 px-6 py-2.5 bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs rounded-xl cursor-pointer transition-all shadow-lg active:scale-95"
                    >
                      Create First Journal
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <AnimatePresence mode="popLayout">
                    {filteredJournals.map(journal => (
                      <JournalCard
                        key={journal.id}
                        journal={journal}
                        onEdit={openEditJournal}
                        onDelete={handleDeleteJournal}
                        onTogglePin={handleTogglePin}
                        onClick={() => navigate(`/journal/${journal.id}`)}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
};

// ── Journal Card Component ────────────────────────────────────────────────────

interface JournalCardProps {
  journal: Journal;
  onEdit: (j: Journal, e: React.MouseEvent) => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
  onTogglePin: (id: string, e: React.MouseEvent) => void;
  onClick: () => void;
}

const JournalCard: React.FC<JournalCardProps> = ({ journal, onEdit, onDelete, onTogglePin, onClick }) => {
  return (
    <motion.div
      layout
      onClick={onClick}
      className="group relative bg-[#131316]/40 border border-white/5 backdrop-blur-md hover:border-violet-500/35 rounded-3xl p-6 transition-all duration-300 shadow-xl hover:shadow-[0_0_22px_rgba(139,92,246,0.18)] hover:bg-[#131316]/75 hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between overflow-hidden"
    >
      {/* Subtle top-border glass light highlight */}
      <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none" />
      
      {/* Deep radial ambient glow on hover */}
      <div className="absolute -inset-10 bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.06),transparent_60%)] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

      <div className="relative z-10">
        {/* Top row */}
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-1">
              {journal.isPinned && (
                <span className="flex items-center gap-1 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-widest bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 rounded-full">
                  <Star size={9} /> Pinned
                </span>
              )}
            </div>
            <h3 className="text-sm font-bold text-white group-hover:text-violet-400 transition-colors pr-2 flex items-center gap-1">
              <span>{journal.title}</span>
              <ArrowUpRight size={14} className="opacity-0 group-hover:opacity-100 transition-all text-violet-400 translate-y-0.5" />
            </h3>
            <span className="text-[10px] text-gray-500 flex items-center gap-1 mt-1">
              <Calendar size={10} /> Created: {formatDate(journal.createdAt)}
            </span>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
            <button
              onClick={(e) => onTogglePin(journal.id, e)}
              title={journal.isPinned ? 'Unpin' : 'Pin'}
              className={`p-1.5 rounded-lg hover:bg-[#28292a] transition-colors cursor-pointer ${journal.isPinned ? 'text-yellow-400' : 'text-gray-600 hover:text-yellow-400'}`}
            >
              <Star size={14} className={journal.isPinned ? 'fill-yellow-400' : ''} />
            </button>
            <button
              onClick={(e) => onEdit(journal, e)}
              title="Edit Container Info"
              className="p-1.5 rounded-lg hover:bg-[#28292a] text-gray-600 hover:text-violet-400 transition-colors cursor-pointer"
            >
              <PenLine size={14} />
            </button>
            <button
              onClick={(e) => onDelete(journal.id, e)}
              title="Delete Notebook"
              className="p-1.5 rounded-lg hover:bg-[#28292a] text-gray-600 hover:text-rose-400 transition-colors cursor-pointer"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>

        {/* Content body description */}
        <p className="text-xs text-gray-400 leading-relaxed mb-3 mt-1.5 line-clamp-3">
          {journal.description || <span className="italic text-gray-600">No description provided. Click to open and add schedule.</span>}
        </p>
      </div>

      {/* Tags */}
      {journal.tags.length > 0 && (
        <div className="relative z-10 flex flex-wrap gap-1.5 border-t border-white/5 pt-3 mt-1">
          {journal.tags.map(t => (
            <span key={t} className="px-2 py-0.5 text-[9px] font-bold bg-violet-500/10 border border-violet-500/15 text-violet-400 rounded-full">
              #{t}
            </span>
          ))}
        </div>
      )}
    </motion.div>
  );
};
