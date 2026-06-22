import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  ChevronLeft, 
  ChevronRight, 
  Calendar, 
  Clock, 
  Trash2, 
  X, 
  MapPin, 
  AlignLeft, 
  Check,
  CalendarDays,
  CalendarRange
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { apiService } from '../service/apiService';
import type { CalendarEvent } from '../types';

const EVENT_COLORS = [
  { key: 'emerald', label: 'Emerald', accent: '#10b981', bg: '#10b98115', border: '#10b98130', text: '#34d399' },
  { key: 'indigo', label: 'Indigo', accent: '#6366f1', bg: '#6366f115', border: '#6366f130', text: '#818cf8' },
  { key: 'violet', label: 'Violet', accent: '#8b5cf6', bg: '#8b5cf615', border: '#8b5cf630', text: '#a78bfa' },
  { key: 'rose', label: 'Rose', accent: '#f43f5e', bg: '#f43f5e15', border: '#f43f5e30', text: '#fb7185' },
  { key: 'amber', label: 'Amber', accent: '#f59e0b', bg: '#f59e0b15', border: '#f59e0b30', text: '#fbbf24' },
  { key: 'sky', label: 'Sky', accent: '#0ea5e9', bg: '#0ea5e915', border: '#0ea5e930', text: '#38bdf8' }
];

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const CalendarPage: React.FC = () => {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [view, setView] = useState<'month' | 'week'>('month');
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  
  // Event modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  
  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDateStr, setStartDateStr] = useState('');
  const [endDateStr, setEndDateStr] = useState('');
  const [selectedColor, setSelectedColor] = useState('emerald');
  const [allDay, setAllDay] = useState(false);

  const token = localStorage.getItem('study_board_token');

  // Load events
  const loadEvents = async () => {
    if (token) {
      try {
        const cloudEvents = await apiService.getCalendarEvents();
        setEvents(cloudEvents);
      } catch (err) {
        console.error('Failed to load cloud events, trying local:', err);
        loadLocalEvents();
      }
    } else {
      loadLocalEvents();
    }
  };

  const loadLocalEvents = () => {
    const local = localStorage.getItem('study_board_guest_calendar_events');
    if (local) {
      try {
        setEvents(JSON.parse(local));
      } catch (e) {
        console.error('Failed to parse local calendar events:', e);
      }
    }
  };

  useEffect(() => {
    loadEvents();
  }, [token]);

  // Sync to localstorage if guest mode
  const saveEvents = async (updatedEvents: CalendarEvent[]) => {
    setEvents(updatedEvents);
    if (!token) {
      localStorage.setItem('study_board_guest_calendar_events', JSON.stringify(updatedEvents));
    }
  };

  // Helper date conversions
  const getLocalDateString = (date: Date) => {
    const tzoffset = date.getTimezoneOffset() * 60000;
    const localISOTime = (new Date(date.getTime() - tzoffset)).toISOString().slice(0, 16);
    return localISOTime;
  };

  // Open modal for new event
  const handleOpenCreateModal = (defaultDate?: Date) => {
    const ref = defaultDate || new Date();
    const start = new Date(ref);
    start.setMinutes(0);
    start.setSeconds(0);
    const end = new Date(start);
    end.setHours(start.getHours() + 1);

    setEditingEvent(null);
    setTitle('');
    setDescription('');
    setStartDateStr(getLocalDateString(start));
    setEndDateStr(getLocalDateString(end));
    setSelectedColor('emerald');
    setAllDay(false);
    setIsModalOpen(true);
  };

  // Open modal for editing event
  const handleOpenEditModal = (event: CalendarEvent, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingEvent(event);
    setTitle(event.title);
    setDescription(event.description || '');
    
    // ISO string handling
    const start = new Date(event.startDate);
    const end = new Date(event.endDate);
    setStartDateStr(getLocalDateString(start));
    setEndDateStr(getLocalDateString(end));
    
    setSelectedColor(event.color);
    setAllDay(event.allDay);
    setIsModalOpen(true);
  };

  // Submit create/update
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !startDateStr || !endDateStr) return;

    const eventData = {
      title,
      description,
      startDate: new Date(startDateStr).toISOString(),
      endDate: new Date(endDateStr).toISOString(),
      color: selectedColor,
      allDay
    };

    if (new Date(startDateStr) > new Date(endDateStr)) {
      alert('End date/time must be after start date/time');
      return;
    }

    if (editingEvent) {
      // Update
      if (token) {
        try {
          const res = await apiService.updateCalendarEvent(editingEvent.id, eventData);
          saveEvents(events.map(ev => ev.id === editingEvent.id ? res : ev));
        } catch (err) {
          console.error(err);
          // Fallback to local
          const localUpdated = events.map(ev => ev.id === editingEvent.id ? { ...ev, ...eventData } : ev);
          saveEvents(localUpdated);
        }
      } else {
        const localUpdated = events.map(ev => ev.id === editingEvent.id ? { ...ev, ...eventData } : ev);
        saveEvents(localUpdated);
      }
    } else {
      // Create
      if (token) {
        try {
          const res = await apiService.createCalendarEvent(eventData);
          saveEvents([res, ...events]);
        } catch (err) {
          console.error(err);
          // Fallback to local
          const newEvent: CalendarEvent = {
            id: 'ev_' + Date.now(),
            ...eventData
          };
          saveEvents([newEvent, ...events]);
        }
      } else {
        const newEvent: CalendarEvent = {
          id: 'ev_' + Date.now(),
          ...eventData
        };
        saveEvents([newEvent, ...events]);
      }
    }

    setIsModalOpen(false);
  };

  // Delete event
  const handleDeleteEvent = async (id: string) => {
    if (token) {
      try {
        await apiService.deleteCalendarEvent(id);
        saveEvents(events.filter(ev => ev.id !== id));
      } catch (err) {
        console.error(err);
        saveEvents(events.filter(ev => ev.id !== id));
      }
    } else {
      saveEvents(events.filter(ev => ev.id !== id));
    }
    setIsModalOpen(false);
  };

  // Month grid calculator
  const monthCells = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const startOffset = (new Date(year, month, 1).getDay() + 6) % 7;
    const totalDays = new Date(year, month + 1, 0).getDate();
    const prevMonthTotalDays = new Date(year, month, 0).getDate();

    const cells: { date: Date; isCurrentMonth: boolean }[] = [];

    // Prev month padding
    for (let i = startOffset - 1; i >= 0; i--) {
      cells.push({
        date: new Date(year, month - 1, prevMonthTotalDays - i),
        isCurrentMonth: false
      });
    }

    // Current month days
    for (let i = 1; i <= totalDays; i++) {
      cells.push({
        date: new Date(year, month, i),
        isCurrentMonth: true
      });
    }

    // Next month padding
    let nextMonthDay = 1;
    while (cells.length < 42) {
      cells.push({
        date: new Date(year, month + 1, nextMonthDay++),
        isCurrentMonth: false
      });
    }

    return cells;
  }, [currentDate]);

  // Week column calculator
  const weekDays = useMemo(() => {
    const dow = currentDate.getDay();
    const monday = new Date(currentDate);
    monday.setDate(currentDate.getDate() - ((dow + 6) % 7));

    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return d;
    });
  }, [currentDate]);

  // Helpers to fetch events for a date
  const getEventsForDate = (date: Date) => {
    const checkStr = date.toISOString().slice(0, 10);
    return events.filter(ev => {
      const evStart = ev.startDate.slice(0, 10);
      const evEnd = ev.endDate.slice(0, 10);
      return checkStr >= evStart && checkStr <= evEnd;
    });
  };

  // Nav actions
  const navigatePrevious = () => {
    const nextDate = new Date(currentDate);
    if (view === 'month') {
      nextDate.setMonth(nextDate.getMonth() - 1);
    } else {
      nextDate.setDate(nextDate.getDate() - 7);
    }
    setCurrentDate(nextDate);
  };

  const navigateNext = () => {
    const nextDate = new Date(currentDate);
    if (view === 'month') {
      nextDate.setMonth(nextDate.getMonth() + 1);
    } else {
      nextDate.setDate(nextDate.getDate() + 7);
    }
    setCurrentDate(nextDate);
  };

  const setToday = () => {
    setCurrentDate(new Date());
  };

  const formatHeaderTitle = () => {
    if (view === 'month') {
      return `${MONTHS[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
    } else {
      const start = weekDays[0];
      const end = weekDays[6];
      if (start.getMonth() === end.getMonth()) {
        return `${MONTHS[start.getMonth()]} ${start.getFullYear()}`;
      } else if (start.getFullYear() === end.getFullYear()) {
        return `${MONTHS[start.getMonth()]} – ${MONTHS[end.getMonth()]} ${start.getFullYear()}`;
      } else {
        return `${MONTHS[start.getMonth()]} ${start.getFullYear()} – ${MONTHS[end.getMonth()]} ${end.getFullYear()}`;
      }
    }
  };

  const formatEventTime = (ev: CalendarEvent) => {
    if (ev.allDay) return 'All Day';
    const start = new Date(ev.startDate);
    const end = new Date(ev.endDate);
    
    const fmtTime = (d: Date) => {
      let hrs = d.getHours();
      const mins = d.getMinutes().toString().padStart(2, '0');
      const ampm = hrs >= 12 ? 'PM' : 'AM';
      hrs = hrs % 12 || 12;
      return `${hrs}:${mins} ${ampm}`;
    };

    // Check if on same day
    if (ev.startDate.slice(0, 10) === ev.endDate.slice(0, 10)) {
      return `${fmtTime(start)} - ${fmtTime(end)}`;
    }
    return `${start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} ${fmtTime(start)} - ${end.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} ${fmtTime(end)}`;
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[#0e0e11] text-[#e3e3e3] relative">
      
      {/* --- Header / Control bar --- */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-[#1e1f20] px-5 py-3 bg-[#101012] shrink-0">
        
        {/* Navigation title display */}
        <div className="flex items-center gap-2.5">
          <div className="w-8.5 h-8.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
            <Calendar size={15} />
          </div>
          <div>
            <h1 className="text-base font-normal text-white leading-tight">{formatHeaderTitle()}</h1>
            <p className="text-[10px] text-gray-500 font-normal tracking-wide uppercase mt-0.5">
              {view === 'month' ? 'Monthly Overview' : 'Weekly Schedule'}
            </p>
          </div>
        </div>

        {/* Date Navigation & View Toggle Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Controls */}
          <div className="flex items-center bg-[#131314] border border-[#2b2c2f] rounded-lg p-0.5 h-8 shrink-0">
            <button 
              onClick={navigatePrevious}
              className="w-7 h-7 flex items-center justify-center hover:bg-[#28292a] rounded-md transition-colors cursor-pointer text-gray-400 hover:text-white"
              title="Previous"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              onClick={setToday}
              className="px-2.5 h-7 flex items-center justify-center text-[11px] font-normal text-gray-300 hover:text-white hover:bg-[#28292a] rounded-md transition-colors cursor-pointer"
            >
              Today
            </button>
            <button 
              onClick={navigateNext}
              className="w-7 h-7 flex items-center justify-center hover:bg-[#28292a] rounded-md transition-colors cursor-pointer text-gray-400 hover:text-white"
              title="Next"
            >
              <ChevronRight size={14} />
            </button>
          </div>

          {/* View selector switcher */}
          <div className="flex p-0.5 bg-[#131314] border border-[#2b2c2f] rounded-lg shrink-0 h-8">
            <button
              onClick={() => setView('month')}
              className={`flex items-center gap-1.2 px-2.5 h-7 text-[11px] font-normal rounded-md transition-all cursor-pointer ${
                view === 'month'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <CalendarDays size={12} className='mr-1' /> Month
            </button>
            <button
              onClick={() => setView('week')}
              className={`flex items-center gap-1.2 px-2.5 h-7 text-[11px] font-normal rounded-md transition-all cursor-pointer ${
                view === 'week'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <CalendarRange size={12} className='mr-1' /> Week
            </button>
          </div>

          {/* New Event Button */}
          <button
            onClick={() => handleOpenCreateModal()}
            className="flex items-center justify-center gap-1 px-3.5 h-8 bg-emerald-600 hover:bg-emerald-500 text-white font-normal text-[11px] rounded-lg shadow-md transition-all cursor-pointer select-none shrink-0"
          >
            <Plus size={12} /> Add Event
          </button>
        </div>
      </div>

      {/* --- Views Workspace container --- */}
      <div className="flex-1 flex flex-col overflow-hidden p-4 min-h-0">
        
        {/* MONTH VIEW GRID */}
        {view === 'month' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-1 flex flex-col border border-[#2b2c2f] rounded-2xl overflow-hidden bg-[#131314]/40 min-h-0"
          >
            {/* Weekdays headers */}
            <div className="grid grid-cols-7 border-b border-[#2b2c2f] bg-[#101012]/80 select-none text-center shrink-0">
              {WEEK_DAYS.map(day => (
                <div key={day} className="py-2.5 text-xs font-normal text-gray-500 uppercase tracking-widest">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Days cells */}
            <div className="flex-1 grid grid-cols-7 grid-rows-6 min-h-0">
              {monthCells.map((cell, idx) => {
                const cellEvents = getEventsForDate(cell.date);
                const isSelected = cell.date.toDateString() === new Date().toDateString();
                
                return (
                  <div
                    key={idx}
                    onClick={() => handleOpenCreateModal(cell.date)}
                    className={`border-r border-b border-[#2b2c2f] p-2 hover:bg-[#1c1d22]/30 transition-colors flex flex-col gap-1 cursor-pointer relative min-h-0 min-w-0 last-row:border-b-0
                      ${!cell.isCurrentMonth ? 'opacity-25' : ''}
                      ${idx % 7 === 6 ? 'border-r-0' : ''}`}
                  >
                    {/* Day number */}
                    <div className="flex justify-between items-center select-none">
                      <span className={`text-xs font-normal w-5.5 h-5.5 rounded-full flex items-center justify-center transition-colors
                        ${isSelected 
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-semibold' 
                          : 'text-gray-400'}`}
                      >
                        {cell.date.getDate()}
                      </span>
                      {cellEvents.length > 0 && (
                        <span className="text-[9px] font-normal text-gray-600 bg-[#2b2c2f] px-1.5 py-0.5 rounded-full">
                          {cellEvents.length}
                        </span>
                      )}
                    </div>

                    {/* Events items stack */}
                    <div className="flex-1 flex flex-col gap-1 overflow-y-auto scrollbar-none min-h-0">
                      {cellEvents.slice(0, 3).map(ev => {
                        const colMeta = EVENT_COLORS.find(c => c.key === ev.color) || EVENT_COLORS[0];
                        return (
                          <div
                            key={ev.id}
                            onClick={(e) => handleOpenEditModal(ev, e)}
                            style={{ backgroundColor: colMeta.bg, borderColor: colMeta.border }}
                            className="px-2 py-1 border rounded-lg text-[10px] font-normal text-white truncate transition-all hover:brightness-125 hover:-translate-y-0.5 shadow-sm"
                            title={ev.title}
                          >
                            <span style={{ color: colMeta.accent }} className="mr-1">●</span>
                            {ev.title}
                          </div>
                        );
                      })}
                      {cellEvents.length > 3 && (
                        <div className="text-[9px] font-normal text-gray-500 pl-1">
                          + {cellEvents.length - 3} more
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* WEEK VIEW TIMELINE PLANNERS */}
        {view === 'week' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-1 grid grid-cols-1 md:grid-cols-7 gap-4 min-h-0 overflow-y-auto md:overflow-hidden"
          >
            {weekDays.map((date, idx) => {
              const dateEvents = getEventsForDate(date);
              const isToday = date.toDateString() === new Date().toDateString();
              const weekdayName = WEEK_DAYS[idx];
              const dateStr = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

              return (
                <div 
                  key={idx}
                  className={`bg-[#131314]/70 border rounded-2xl flex flex-col overflow-hidden md:h-full transition-colors min-h-[300px]
                    ${isToday ? 'border-emerald-500/30 shadow-lg shadow-emerald-950/5' : 'border-[#2b2c2f]'}`}
                >
                  {/* Column Header */}
                  <div className={`px-4 py-3 border-b border-[#2b2c2f] flex justify-between items-center select-none
                    ${isToday ? 'bg-emerald-500/5' : 'bg-[#101012]/50'}`}
                  >
                    <div>
                      <h3 className={`text-xs font-normal uppercase tracking-wider ${isToday ? 'text-emerald-400' : 'text-gray-400'}`}>
                        {weekdayName}
                      </h3>
                      <p className="text-[11px] text-gray-500 font-normal mt-0.5">{dateStr}</p>
                    </div>
                    {isToday && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    )}
                  </div>

                  {/* Column Body: events items */}
                  <div className="flex-1 p-3 flex flex-col gap-2.5 overflow-y-auto custom-scrollbar min-h-0">
                    {dateEvents.length === 0 ? (
                      <div className="flex-1 flex flex-col items-center justify-center py-12 text-center select-none">
                        <Clock size={20} className="text-gray-700 mb-2 opacity-50" />
                        <span className="text-[10px] text-gray-600 font-normal uppercase tracking-wider">Empty</span>
                      </div>
                    ) : (
                      dateEvents.map(ev => {
                        const colMeta = EVENT_COLORS.find(c => c.key === ev.color) || EVENT_COLORS[0];
                        return (
                          <div
                            key={ev.id}
                            onClick={(e) => handleOpenEditModal(ev, e)}
                            style={{ backgroundColor: colMeta.bg, borderColor: colMeta.border }}
                            className="p-3 border rounded-xl cursor-pointer text-left transition-all hover:brightness-110 hover:-translate-y-0.5 shadow-sm space-y-1.5"
                          >
                            <div className="flex justify-between items-start gap-1">
                              <h4 className="text-xs font-normal text-white leading-snug line-clamp-2">{ev.title}</h4>
                            </div>
                            
                            <div className="flex items-center gap-1.5 text-[9px] font-normal text-gray-400">
                              <Clock size={10} style={{ color: colMeta.accent }} />
                              <span className="truncate">{formatEventTime(ev)}</span>
                            </div>

                            {ev.description && (
                              <p className="text-[10px] text-gray-500 line-clamp-2 leading-relaxed border-t border-[#ffffff05] pt-1">
                                {ev.description}
                              </p>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Column footer action */}
                  <div className="p-2 border-t border-[#222225] bg-[#101012]/30 flex justify-center shrink-0">
                    <button
                      onClick={() => handleOpenCreateModal(date)}
                      className="w-full flex items-center justify-center gap-1 py-1.5 text-[10px] font-normal text-gray-400 hover:text-white rounded-lg hover:bg-[#28292a] transition-all cursor-pointer"
                    >
                      <Plus size={10} /> Add
                    </button>
                  </div>
                </div>
              );
            })}
          </motion.div>
        )}
      </div>

      {/* --- ADD/EDIT EVENT MODAL DIALOG --- */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            {/* Backdrop blur overlay */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-[#060608]/80 backdrop-blur-sm cursor-pointer"
            />

            {/* Modal Dialog container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: 'spring', duration: 0.35, bounce: 0.15 }}
              className="w-full max-w-lg bg-[#0e0e11] border border-[#2b2c2f] rounded-3xl shadow-2xl flex flex-col overflow-hidden relative z-10"
            >
              {/* Modal header */}
              <div className="flex items-center justify-between px-6 py-4.5 border-b border-[#1e1f20] shrink-0">
                <h2 className="text-sm font-bold text-white">
                  {editingEvent ? 'Edit Event Details' : 'Create New Event'}
                </h2>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 hover:bg-[#28292a] rounded-xl text-gray-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Form body */}
              <form onSubmit={handleFormSubmit} className="p-6 space-y-5 overflow-y-auto max-h-[80vh] custom-scrollbar text-left">
                
                {/* Event Title */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500">Event Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="e.g. Brainstorming session"
                    className="w-full bg-[#131314] border border-[#2b2c2f] focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none placeholder-gray-600 transition-all"
                    required
                    maxLength={100}
                  />
                </div>

                {/* All Day event checkbox */}
                <div className="flex items-center gap-2 select-none">
                  <input
                    id="allDayCheckbox"
                    type="checkbox"
                    checked={allDay}
                    onChange={e => setAllDay(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-[#2b2c2f] bg-[#131314] text-emerald-600 focus:ring-emerald-500 focus:ring-offset-[#0e0e11] cursor-pointer"
                  />
                  <label htmlFor="allDayCheckbox" className="text-xs text-gray-300 font-semibold cursor-pointer">
                    All Day Event
                  </label>
                </div>

                {/* Date / Time Pickers */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500">Start Date & Time</label>
                    <input
                      type={allDay ? "date" : "datetime-local"}
                      value={allDay ? startDateStr.slice(0, 10) : startDateStr}
                      onChange={e => {
                        const val = e.target.value;
                        setStartDateStr(allDay ? val + 'T00:00' : val);
                      }}
                      className="w-full bg-[#131314] border border-[#2b2c2f] focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none transition-all cursor-pointer"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500">End Date & Time</label>
                    <input
                      type={allDay ? "date" : "datetime-local"}
                      value={allDay ? endDateStr.slice(0, 10) : endDateStr}
                      onChange={e => {
                        const val = e.target.value;
                        setEndDateStr(allDay ? val + 'T23:59' : val);
                      }}
                      className="w-full bg-[#131314] border border-[#2b2c2f] focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none transition-all cursor-pointer"
                      required
                    />
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500">Description</label>
                  <textarea
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="Provide details about the plan/event..."
                    rows={3}
                    className="w-full bg-[#131314] border border-[#2b2c2f] focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none placeholder-gray-600 resize-none transition-all leading-relaxed"
                  />
                </div>

                {/* Color Chooser */}
                <div className="space-y-2">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500">Event Tag Color</label>
                  <div className="flex flex-wrap gap-3">
                    {EVENT_COLORS.map(color => {
                      const isSelected = selectedColor === color.key;
                      return (
                        <button
                          key={color.key}
                          type="button"
                          onClick={() => setSelectedColor(color.key)}
                          className={`w-8 h-8 rounded-full border transition-all cursor-pointer select-none flex items-center justify-center
                            ${isSelected
                              ? 'scale-110 shadow-md shadow-black/30 border-white/60'
                              : 'border-[#2b2c2f] hover:scale-105 hover:border-[#3c4043]'
                            }`}
                          style={{ backgroundColor: color.accent }}
                          title={color.label}
                        >
                          {isSelected && (
                            <Check size={14} className="text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Actions and deletion button */}
                <div className="flex items-center justify-between border-t border-[#1e1f20] pt-5 mt-2 shrink-0">
                  {editingEvent ? (
                    <button
                      type="button"
                      onClick={() => handleDeleteEvent(editingEvent.id)}
                      className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 hover:border-rose-500/30 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
                      title="Delete Event"
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  ) : (
                    <div />
                  )}

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="px-4.5 py-2.5 text-xs font-bold text-gray-400 hover:text-white rounded-xl hover:bg-[#1e1f20] transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-950/20"
                    >
                      {editingEvent ? 'Save Changes' : 'Create Event'}
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
