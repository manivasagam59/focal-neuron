import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  Calendar,
  Clock,
  Trash2,
  PenLine,
  Activity,
  MapPin,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useNotebookContext } from '../context/NotebookContext';
import type { Journal } from './JournalPage';

// ── Helpers ────────────────────────────────────────────────────────────────────

function formatEventDate(dateStr: string) {
  const dateObj = new Date(dateStr);
  const day = dateObj.getDate();
  const month = dateObj.toLocaleDateString('default', { month: 'short' });
  const year = dateObj.getFullYear();
  return `${day}, ${month} ${year}`;
}

function getDayOfMonth(dateStr: string) {
  const parts = dateStr.split('-');
  return parts[2] || '01';
}

function isHtml(str: string) {
  return /<[a-z][\s\S]*>/i.test(str);
}

function cleanDescriptionHtml(html: string): string {
  if (typeof window === 'undefined') return html;
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = html;
  
  // Remove photo collage wrappers from body if they are already rendered in header collage
  const collages = tempDiv.querySelectorAll('.inline-collage-wrapper');
  collages.forEach(c => c.remove());
  
  // Also remove standalone images to avoid duplicate rendering in text body
  const images = tempDiv.querySelectorAll('img');
  images.forEach(img => img.remove());
  
  return tempDiv.innerHTML;
}

function renderFormattedDescription(text: string) {
  if (!text) return null;
  // A simple markdown-like renderer for custom elements like ###, bold **, and bullets
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5">
      {lines.map((line, idx) => {
        if (line.startsWith('### ')) {
          return (
            <h3 key={idx} className="text-xs font-black text-white mt-5 mb-2 tracking-wide uppercase flex items-center gap-1.5 border-b border-white/5 pb-1">
              {line.replace('### ', '')}
            </h3>
          );
        }
        if (line.startsWith('- ') || line.startsWith('* ')) {
          const content = line.substring(2);
          const parts = content.split('**');
          return (
            <ul key={idx} className="list-disc pl-4 my-1 text-gray-300">
              <li className="text-[11px] leading-relaxed">
                {parts.map((part, pIdx) => pIdx % 2 === 1 ? <strong key={pIdx} className="text-violet-400 font-bold">{part}</strong> : part)}
              </li>
            </ul>
          );
        }
        if (line.startsWith('1. ') || line.startsWith('2. ') || line.startsWith('3. ') || line.startsWith('4. ') || line.startsWith('5. ')) {
          const num = line.match(/^\d+\./)?.[0] || '1.';
          const content = line.substring(num.length).trim();
          const parts = content.split('**');
          return (
            <ol key={idx} className="list-decimal pl-4 my-1 text-gray-300">
              <li className="text-[11px] leading-relaxed">
                {parts.map((part, pIdx) => pIdx % 2 === 1 ? <strong key={pIdx} className="text-violet-400 font-bold">{part}</strong> : part)}
              </li>
            </ol>
          );
        }
        // Handle inline bold formatting inside normal paragraphs
        if (line.includes('**')) {
          const parts = line.split('**');
          return (
            <p key={idx} className="text-xs text-gray-400 leading-relaxed min-h-[0.75rem]">
              {parts.map((part, pIdx) => pIdx % 2 === 1 ? <strong key={pIdx} className="text-white font-extrabold">{part}</strong> : part)}
            </p>
          );
        }
        return (
          <p key={idx} className="text-xs text-gray-400 leading-relaxed min-h-[0.75rem]">
            {line}
          </p>
        );
      })}
    </div>
  );
}

export const JournalDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { setPageTitle } = useNotebookContext();

  const [journals, setJournals] = useState<Journal[]>(() => {
    const saved = localStorage.getItem('fn_journal_entries');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.length > 0) {
          return parsed.map((item: any) => ({
            ...item,
            timelineItems: item.timelineItems || []
          }));
        }
      } catch { /* ignore */ }
    }
    return [];
  });

  const journal = useMemo(() => journals.find(j => j.id === id), [journals, id]);

  useEffect(() => {
    if (journal) {
      setPageTitle(journal.title);
    } else {
      setPageTitle('Journal Timeline');
    }
  }, [journal, setPageTitle]);

  // Sync journals back to localstorage
  const saveJournals = (updated: Journal[]) => {
    setJournals(updated);
    localStorage.setItem('fn_journal_entries', JSON.stringify(updated));
  };

  // State for scroll spy (scrolling vertical path)
  const [activeItemId, setActiveItemId] = useState<string>(() => {
    return sessionStorage.getItem(`fn_journal_active_item_${id}`) || '';
  });
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const rightScrollContainerRef = useRef<HTMLDivElement | null>(null);

  // Timeline list sorted by date ascending for chronological order
  const timelineItems = useMemo(() => {
    if (!journal) return [];
    return [...journal.timelineItems].sort((a, b) => {
      const dateA = a.date + (a.time ? `T${a.time}` : 'T00:00');
      const dateB = b.date + (b.time ? `T${b.time}` : 'T00:00');
      return dateA.localeCompare(dateB);
    });
  }, [journal]);

  // Sync active item ID to sessionStorage when changed
  useEffect(() => {
    if (activeItemId) {
      sessionStorage.setItem(`fn_journal_active_item_${id}`, activeItemId);
    }
  }, [activeItemId, id]);

  // Scroll to active item on mount if it's set in sessionStorage
  useEffect(() => {
    const savedActiveId = sessionStorage.getItem(`fn_journal_active_item_${id}`);
    if (savedActiveId && timelineItems.some(t => t.id === savedActiveId)) {
      const timer = setTimeout(() => {
        scrollToItem(savedActiveId);
      }, 300);
      return () => clearTimeout(timer);
    } else if (timelineItems.length > 0) {
      setActiveItemId(timelineItems[0].id);
    }
  }, [id, timelineItems]);

  const activeIndex = useMemo(() => {
    return timelineItems.findIndex(t => t.id === activeItemId);
  }, [timelineItems, activeItemId]);

  // ScrollSpy listener for the right-side scroll container (aligned to snap-start container top midpoint)
  useEffect(() => {
    const container = rightScrollContainerRef.current;
    if (!container || timelineItems.length === 0) return;

    const handleScroll = () => {
      let currentActiveId = '';
      let minDistance = Infinity;
      const containerTop = container.getBoundingClientRect().top;

      timelineItems.forEach(item => {
        const ref = itemRefs.current[item.id];
        if (ref) {
          const rect = ref.getBoundingClientRect();
          // Distance of card's top boundary relative to container top bound
          const distance = Math.abs(rect.top - containerTop); 
          if (distance < minDistance) {
            minDistance = distance;
            currentActiveId = item.id;
          }
        }
      });

      if (currentActiveId && currentActiveId !== activeItemId) {
        setActiveItemId(currentActiveId);
      }
    };

    container.addEventListener('scroll', handleScroll);
    // Initial check
    setTimeout(handleScroll, 150);

    return () => container.removeEventListener('scroll', handleScroll);
  }, [timelineItems, activeItemId]);

  // Smooth scroll handler inside the right side container to snap target perfectly at the top boundary
  const scrollToItem = (itemId: string) => {
    const container = rightScrollContainerRef.current;
    const target = itemRefs.current[itemId];
    if (container && target) {
      const containerTop = container.getBoundingClientRect().top;
      const targetTop = target.getBoundingClientRect().top;
      const currentScroll = container.scrollTop;
      // Scroll target aligned perfectly to container top boundary matching snap-start
      const targetOffset = currentScroll + (targetTop - containerTop);
      container.scrollTo({ top: targetOffset, behavior: 'smooth' });
      setActiveItemId(itemId);
    }
  };

  const openAddModal = () => {
    navigate(`/journal/${id}/create`);
  };

  const openEditModal = (item: any) => {
    navigate(`/journal/${id}/edit/${item.id}`);
  };

  const handleDeleteItem = (itemId: string) => {
    if (!id) return;
    const updatedJournals = journals.map(j => {
      if (j.id !== id) return j;
      return {
        ...j,
        timelineItems: j.timelineItems.filter(item => item.id !== itemId),
        updatedAt: new Date().toISOString(),
      };
    });
    saveJournals(updatedJournals);
  };

  const handleTimelineCardClick = (e: React.MouseEvent<HTMLDivElement>, item: any) => {
    const target = e.target as HTMLElement;

    // Checkbox toggling handler
    if (target.tagName === 'INPUT' && (target as HTMLInputElement).type === 'checkbox') {
      const checkbox = target as HTMLInputElement;
      const isChecked = checkbox.checked;
      
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = item.description;
      
      const cardCheckboxes = e.currentTarget.querySelectorAll('input[type="checkbox"]');
      const index = Array.from(cardCheckboxes).indexOf(checkbox);
      
      if (index !== -1) {
        const dbCheckboxes = tempDiv.querySelectorAll('input[type="checkbox"]');
        if (dbCheckboxes[index]) {
          const dbCheckbox = dbCheckboxes[index] as HTMLInputElement;
          if (isChecked) {
            dbCheckbox.setAttribute('checked', 'checked');
          } else {
            dbCheckbox.removeAttribute('checked');
          }
          
          const updatedDescription = tempDiv.innerHTML;
          const updatedJournals = journals.map(j => {
            if (j.id !== id) return j;
            return {
              ...j,
              timelineItems: j.timelineItems.map(t => 
                t.id === item.id ? { ...t, description: updatedDescription } : t
              )
            };
          });
          saveJournals(updatedJournals);
        }
      }
    }

    // Audio Play Action
    if (target.classList.contains('audio-play-btn')) {
      e.stopPropagation();
      const wrapper = target.closest('.inline-voice-memo-wrapper');
      const audio = wrapper?.querySelector('.audio-element') as HTMLAudioElement;
      const pauseBtn = wrapper?.querySelector('.audio-pause-btn');

      if (audio) {
        // Pause all other audio elements first
        document.querySelectorAll('audio').forEach(a => {
          if (a !== audio) {
            a.pause();
            const w = a.closest('.inline-voice-memo-wrapper');
            w?.querySelector('.audio-play-btn')?.classList.remove('hidden');
            w?.querySelector('.audio-pause-btn')?.classList.add('hidden');
          }
        });

        audio.play();
        target.classList.add('hidden');
        pauseBtn?.classList.remove('hidden');

        audio.onended = () => {
          target.classList.remove('hidden');
          pauseBtn?.classList.add('hidden');
        };
      }
    }

    // Audio Pause Action
    if (target.classList.contains('audio-pause-btn')) {
      e.stopPropagation();
      const wrapper = target.closest('.inline-voice-memo-wrapper');
      const audio = wrapper?.querySelector('.audio-element') as HTMLAudioElement;
      const playBtn = wrapper?.querySelector('.audio-play-btn');

      if (audio) {
        audio.pause();
        target.classList.add('hidden');
        playBtn?.classList.remove('hidden');
      }
    }
  };

  if (!journal) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[#0e0e11] text-[#e3e3e3] p-6">
        <h3 className="text-lg font-bold">Journal folder not found</h3>
        <button
          onClick={() => navigate('/journal')}
          className="mt-4 px-5 py-2.5 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-xs font-bold"
        >
          Return to Journals
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-screen bg-[#0e0e11] text-[#e3e3e3] overflow-hidden relative">
      <div className="flex-1 flex flex-col h-full overflow-hidden w-full relative">
        
        {/* ── FLOATING GLASSMORPHIC TOP HEADER BAR ── */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-6xl bg-[#131318]/70 backdrop-blur-md border border-white/10 py-3 px-4 md:px-8 rounded-2xl z-40 shadow-2xl shadow-black/40 transition-all duration-300">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
            
            {/* Left: Back button */}
            <button
              onClick={() => navigate('/journal')}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#131314] hover:bg-[#1a1b1e] border border-[#2b2c2f] rounded-xl text-xs font-bold text-gray-300 hover:text-white transition-all cursor-pointer active:scale-95 shrink-0"
            >
              <ArrowLeft size={14} />
              <span className="hidden sm:inline">All Journals</span>
            </button>

            {/* Center: Inline Journal Details */}
            <div className="flex-1 text-center sm:text-left px-4 min-w-0">
              <h1 className="text-sm md:text-base font-black text-white truncate leading-tight">{journal.title}</h1>
              <p className="text-[10px] text-gray-400 mt-0.5 max-w-xl truncate leading-relaxed mx-auto sm:mx-0">{journal.description}</p>
            </div>
            
            {/* Right: Circular Plus Button */}
            <button
              onClick={openAddModal}
              title="Add Event or Plan"
              className="w-10 h-10 flex items-center justify-center bg-violet-600 hover:bg-violet-500 text-white rounded-full transition-all cursor-pointer shadow-lg shadow-violet-900/25 active:scale-95 shrink-0 hover:scale-105"
            >
              <Plus size={20} className="stroke-[2.5]" />
            </button>

          </div>
        </div>

        {/* ── TWO-COLUMN VIEWPORT LAYOUT (FULL HEIGHT & FIXED SCROLLING) ── */}
        <div className="flex-1 flex overflow-hidden w-full max-w-6xl mx-auto px-4 md:px-10">
          
          {timelineItems.length === 0 ? (
            <div className="w-full flex items-center justify-center py-20">
              <div className="text-center py-16 px-10 border border-dashed border-[#2b2c2f] rounded-3xl bg-[#131314]/25 max-w-md">
                <Activity size={40} className="mx-auto text-gray-700 mb-3" />
                <p className="text-sm font-semibold text-white">This journal timeline has no items yet</p>
                <p className="text-xs text-gray-500 mt-1">Start scheduling plans and memories using the left connection line.</p>
                <button
                  onClick={openAddModal}
                  className="mt-6 px-6 py-2.5 bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs rounded-xl cursor-pointer transition-all shadow-lg active:scale-95"
                >
                  Add Your First Item
                </button>
              </div>
            </div>
          ) : (
            <div className="flex-1 grid grid-cols-4 gap-8 h-full relative overflow-hidden ">
              
              {/* ── LEFT SIDEBAR (1/4): STICKY VERTICAL TRACKER WITH STATIC SLOW TRACK ── */}
              <div className=" pt-24 col-span-1 hidden lg:flex flex-col h-full select-none relative overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                <div className="relative py-4 flex-1">
                  
                  {/* Background Vertical Line Track */}
                  <div className="absolute left-[32px] top-[40px] bottom-[40px] w-[1px] bg-zinc-850" />

                  {/* Active Vertical Progress Glide Line Track */}
                  <div
                    className="absolute left-[32px] top-[40px] w-[2px] bg-gradient-to-b from-violet-500 to-indigo-500 transition-all duration-500 ease-out rounded-full shadow-[0_0_10px_rgba(139,92,246,0.45)] z-10"
                    style={{ height: `${(activeIndex >= 0 ? activeIndex : 0) * 80}px` }}
                  />

                  <div className="relative">
                    {timelineItems.map((item, idx) => {
                      const isActive = activeItemId === item.id || (!activeItemId && idx === 0);
                      const formatted = formatEventDate(item.date);
                      
                      return (
                        <button
                          key={item.id}
                          onClick={() => scrollToItem(item.id)}
                          className="flex items-center w-full text-left group relative outline-none select-none h-20 pl-16 cursor-pointer"
                        >
                          {/* Dot bubble centered exactly at left-[13px] */}
                          <div className="absolute left-[13px] top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center z-20">
                            <div
                              className={`w-10 h-10 rounded-full flex items-center justify-center border-[2px] transition-all duration-300 ${
                                isActive 
                                  ? 'border-violet-500 text-white font-extrabold shadow-[0_0_15px_rgba(139,92,246,0.45)] bg-gradient-to-br from-[#151124] to-[#0e0e11]' 
                                  : 'border-[#262629] bg-[#0e0e11] text-zinc-500 hover:border-zinc-700 hover:text-zinc-300'
                              }`}
                            >
                              <span className="text-[13px] font-black font-mono tracking-tight leading-none">
                                {getDayOfMonth(item.date)}
                              </span>
                            </div>
                          </div>
                          
                          <div className="flex flex-col">
                            <span
                              className={`text-[10px] font-extrabold uppercase tracking-widest transition-colors leading-none ${
                                isActive ? 'text-violet-400' : 'text-gray-400'
                              }`}
                            >
                              {formatted}
                            </span>
                            <span className={`text-[12px] font-bold mt-1.5 truncate max-w-[140px] transition-colors ${
                              isActive ? 'text-white font-extrabold' : 'text-zinc-400 group-hover:text-zinc-300'
                            }`}>
                              {item.title}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* ── RIGHT COLUMN (3/4): FULL HEIGHT SCROLLABLE TIMESTREAM CONTAINER WITH SNAP EFFECT ── */}
              <div
                ref={rightScrollContainerRef}
                className="col-span-4 lg:col-span-3 h-full overflow-y-auto no-scrollbar scroll-smooth snap-y snap-proximity pr-2 pb-6 pt-24"
              >
                {timelineItems.map((item: any, idx) => {
                  const isActive = activeItemId === item.id || (!activeItemId && idx === 0);
                  const isPast = idx < activeIndex;

                  return (
                    <div
                      key={item.id}
                      ref={el => { itemRefs.current[item.id] = el; }}
                      onClick={() => scrollToItem(item.id)}
                      className="relative w-full min-h-[100vh] h-auto flex flex-col justify-center snap-start snap-always py-[15vh] scroll-mt-[100px] cursor-pointer group shrink-0"
                    >
                      
                      {/* Event block card (Transparent backgrounds, no borders, with satisfying directional chronological parallax transition) */}
                      <motion.div
                        animate={{
                          opacity: isActive ? 1 : 0.15,
                          y: isActive ? 0 : (isPast ? -25 : 25),
                        }}
                        transition={{
                          ease: [0.25, 1, 0.5, 1],
                          duration: 0.65
                        }}
                        className="p-0 bg-transparent border-0 shadow-none flex flex-col"
                      >
                        
                        {/* Premium Image Gallery Collage wrapped in a glassmorphic frame */}
                        {(() => {
                          const images = item.imageUrls || (item.imageUrl ? [item.imageUrl] : []);
                          if (images.length === 0) return null;
                          
                          let collageContent = null;
                          
                          if (images.length === 1) {
                            collageContent = (
                              <div className="h-64 w-full rounded-2xl overflow-hidden select-none shrink-0 group">
                                <img
                                  src={images[0]}
                                  alt={item.title}
                                  className="w-full h-full object-cover opacity-85 group-hover:opacity-100 group-hover:scale-102 transition-all duration-500"
                                />
                              </div>
                            );
                          } else if (images.length === 2) {
                            collageContent = (
                              <div className="grid grid-cols-2 gap-3 h-64 w-full select-none shrink-0">
                                {images.map((img: string, i: number) => (
                                  <div key={i} className="h-full rounded-2xl overflow-hidden group">
                                    <img
                                      src={img}
                                      alt={`${item.title} ${i}`}
                                      className="w-full h-full object-cover opacity-85 group-hover:opacity-100 group-hover:scale-103 transition-all duration-500"
                                    />
                                  </div>
                                ))}
                              </div>
                            );
                          } else {
                            collageContent = (
                              <div className="grid grid-cols-3 gap-3 h-64 w-full select-none shrink-0">
                                <div className="col-span-2 h-full rounded-2xl overflow-hidden group">
                                  <img
                                    src={images[0]}
                                    alt={`${item.title} primary`}
                                    className="w-full h-full object-cover opacity-85 group-hover:opacity-100 group-hover:scale-102 transition-all duration-500"
                                  />
                                </div>
                                <div className="flex flex-col gap-3 h-full">
                                  <div className="h-[calc(50%-6px)] rounded-2xl overflow-hidden group">
                                    <img
                                      src={images[1]}
                                      alt={`${item.title} second`}
                                      className="w-full h-full object-cover opacity-85 group-hover:opacity-100 group-hover:scale-104 transition-all duration-500"
                                    />
                                  </div>
                                  <div className="h-[calc(50%-6px)] rounded-2xl overflow-hidden group relative">
                                    <img
                                      src={images[2]}
                                      alt={`${item.title} third`}
                                      className="w-full h-full object-cover opacity-85 group-hover:opacity-100 group-hover:scale-104 transition-all duration-500"
                                    />
                                    {images.length > 3 && (
                                      <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center rounded-2xl pointer-events-none">
                                        <span className="text-white font-extrabold text-xs">+{images.length - 3} More</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          }

                          return (
                            <div className="p-2.5 bg-white/[0.03] backdrop-blur-md border border-white/[0.08] rounded-[24px] mb-5 select-none shadow-[0_8px_32px_rgba(0,0,0,0.37)] hover:border-white/[0.15] hover:bg-white/[0.05] transition-all duration-500 relative overflow-hidden group/frame">
                              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.02] to-white/[0.08] pointer-events-none z-10 opacity-70 group-hover/frame:opacity-100 transition-opacity" />
                              {collageContent}
                            </div>
                          );
                        })()}

                        {/* Header strip */}
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                          <div className="text-zinc-550 text-[10px] font-bold">
                            {/* Empty div to occupy space or place generic tags */}
                          </div>

                          {/* Event actions toolbar */}
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                            <button
                              onClick={() => openEditModal(item)}
                              className="p-1.5 rounded-lg hover:bg-[#28292a] text-gray-500 hover:text-violet-400 transition-colors cursor-pointer"
                              title="Edit"
                            >
                              <PenLine size={13} />
                            </button>
                            <button
                              onClick={() => handleDeleteItem(item.id)}
                              className="p-1.5 rounded-lg hover:bg-[#28292a] text-gray-500 hover:text-rose-400 transition-colors cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>

                        {/* Event Title */}
                        <h2 className="text-sm md:text-base font-extrabold text-white">{item.title}</h2>

                        {/* Event details timestamp */}
                        <div className="flex items-center gap-3 text-gray-500 text-[10px] font-bold mt-1.5 mb-2.5">
                          <span className="flex items-center gap-1">
                            <Calendar size={11} />
                            {formatEventDate(item.date)}
                          </span>
                          {item.time && (
                            <span className="flex items-center gap-1">
                              <Clock size={11} />
                              {item.time}
                            </span>
                          )}
                          {item.location && (
                            <a
                              href={`https://www.google.com/maps/search/?api=1&query=${item.location.lat},${item.location.lng}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1 text-violet-450 hover:text-violet-350 font-extrabold max-w-[200px] truncate transition-colors cursor-pointer"
                              title={item.location.name}
                              onClick={e => e.stopPropagation()}
                            >
                              <MapPin size={11} className="stroke-[2.5]" />
                              <span>{item.location.name.split(',')[0]}</span>
                            </a>
                          )}
                        </div>

                        {/* Event description */}
                        <div className="text-xs text-gray-400 leading-relaxed" onClick={(e) => handleTimelineCardClick(e, item)}>
                          {item.description ? (
                            isHtml(item.description) ? (
                              <div 
                                className="custom-html-render space-y-1.5"
                                dangerouslySetInnerHTML={{ __html: cleanDescriptionHtml(item.description) }} 
                              />
                            ) : (
                              renderFormattedDescription(item.description)
                            )
                          ) : (
                            <span className="italic text-zinc-650">No additional details recorded for this entry.</span>
                          )}
                        </div>

                      </motion.div>
                    </div>
                  );
                })}
              </div>

            </div>
          )}
        </div>
      </div>
    </div>
  );
};

