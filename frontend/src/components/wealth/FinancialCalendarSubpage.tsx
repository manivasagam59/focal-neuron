import React, { useState, useMemo } from 'react';
import { 
  Calendar, ChevronLeft, ChevronRight, Sparkles, DollarSign, CreditCard,
  Layers, Bell
} from 'lucide-react';
import type { BillSubscription, Debt, WealthSettings } from '../../types/wealthTypes';
import { formatCurrency } from '../../utils/financeFormatter';

interface FinancialCalendarSubpageProps {
  bills: BillSubscription[];
  debts: Debt[];
  settings: WealthSettings;
}

export const FinancialCalendarSubpage: React.FC<FinancialCalendarSubpageProps> = ({
  bills,
  debts,
  settings
}) => {
  const sym = settings.currencySymbol;
  const ind = settings.useIndianFormat;

  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState<number>(today.getMonth()); // 0-11
  const [currentYear, setCurrentYear] = useState<number>(today.getFullYear());
  const [selectedDay, setSelectedDay] = useState<number | null>(today.getDate());

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Helper calendar calculations
  const daysInMonth = useMemo(() => {
    return new Date(currentYear, currentMonth + 1, 0).getDate();
  }, [currentMonth, currentYear]);

  const startDayOfWeek = useMemo(() => {
    return new Date(currentYear, currentMonth, 1).getDay(); // 0 (Sun) to 6 (Sat)
  }, [currentMonth, currentYear]);

  // Generate calendar days
  const calendarCells = useMemo(() => {
    const cells: (number | null)[] = [];
    
    // Empty cells at start
    for (let i = 0; i < startDayOfWeek; i++) {
      cells.push(null);
    }
    
    // Month days
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(d);
    }
    
    return cells;
  }, [daysInMonth, startDayOfWeek]);

  // Events Mapping
  // Let's hardcode some interesting dynamic events based on bills and debts due days
  const dayEventsMap = useMemo(() => {
    const map: Record<number, { name: string; type: 'salary' | 'bill' | 'emi' | 'sip'; amount: number }[]> = {};

    // 1. Payday on Day 1 and Day 15
    map[1] = [{ name: 'Paycheck Credit', type: 'salary', amount: 4500 }];
    map[15] = [{ name: 'Mid-Month Salary', type: 'salary', amount: 2000 }];

    // 2. Map bills due dates
    bills.forEach(b => {
      if (!map[b.dueDate]) map[b.dueDate] = [];
      map[b.dueDate].push({
        name: b.name,
        type: 'bill',
        amount: b.amount
      });
    });

    // 3. Map EMI loan payments on Day 5 and 10
    debts.forEach((d, i) => {
      const dueDay = d.type === 'Credit Card' ? 20 : (5 + (i * 5) % 25);
      if (!map[dueDay]) map[dueDay] = [];
      map[dueDay].push({
        name: `${d.name} EMI`,
        type: 'emi',
        amount: d.monthlyEmi
      });
    });

    // 4. Map SIP investment dates on Day 7 and Day 12
    map[7] = map[7] || [];
    map[7].push({ name: 'Stock Mutual Fund SIP', type: 'sip', amount: 500 });
    map[12] = map[12] || [];
    map[12].push({ name: 'Crypto DCA Allocation', type: 'sip', amount: 250 });

    return map;
  }, [bills, debts]);

  // Nav month
  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
    setSelectedDay(null);
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
    setSelectedDay(null);
  };

  const activeDayEvents = selectedDay ? dayEventsMap[selectedDay] || [] : [];

  return (
    <div className="space-y-6">
      
      {/* ── Sub-header actions ── */}
      <div className="flex justify-between items-center pb-2 border-b border-[#222225]">
        <div>
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Financial Calendar</h3>
          <p className="text-[9px] text-gray-500 mt-0.5">Paychecks, recurring subscriptions, and interest debits schedule</p>
        </div>

        {/* Navigation month toggle */}
        <div className="flex items-center gap-2 bg-[#131314] border border-[#2b2c2f] rounded-xl px-2 py-1 text-xs">
          <button onClick={prevMonth} className="p-1 hover:bg-[#28292a] text-gray-400 hover:text-white rounded transition-colors cursor-pointer">
            <ChevronLeft size={14} />
          </button>
          <span className="font-bold text-white uppercase text-[10px] tracking-wide select-none">
            {monthNames[currentMonth]} {currentYear}
          </span>
          <button onClick={nextMonth} className="p-1 hover:bg-[#28292a] text-gray-400 hover:text-white rounded transition-colors cursor-pointer">
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* ── Calendar Deck layout ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Calendar grid board */}
        <div className="lg:col-span-2 bg-[#131314] border border-[#2b2c2f] rounded-2xl p-5 shadow-lg space-y-4">
          <div className="grid grid-cols-7 gap-1 text-center font-bold text-[9px] uppercase tracking-widest text-gray-500 mb-2">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>

          <div className="grid grid-cols-7 gap-2.5">
            {calendarCells.map((day, idx) => {
              if (day === null) return <div key={`empty-${idx}`} className="aspect-square" />;

              const events = dayEventsMap[day] || [];
              const isSelected = selectedDay === day;
              
              // Event types coloring markers
              const hasSal = events.some(e => e.type === 'salary');
              const hasBill = events.some(e => e.type === 'bill');
              const hasEmi = events.some(e => e.type === 'emi');
              const hasSip = events.some(e => e.type === 'sip');

              return (
                <button
                  key={`day-${day}`}
                  onClick={() => setSelectedDay(day)}
                  className={`aspect-square rounded-xl border flex flex-col justify-between p-1.5 transition-all text-left cursor-pointer relative ${
                    isSelected
                      ? 'border-emerald-500 bg-[#0e1d15]'
                      : 'border-[#222225] bg-[#18191c]/45 hover:border-[#3c4043]'
                  }`}
                >
                  <span className={`text-[10px] font-black ${isSelected ? 'text-emerald-400' : 'text-white'}`}>{day}</span>
                  
                  {/* Event Dots */}
                  <div className="flex gap-0.5 mt-auto flex-wrap max-w-full">
                    {hasSal && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" title="Income" />}
                    {hasBill && <span className="w-1.5 h-1.5 rounded-full bg-rose-400" title="Bill Due" />}
                    {hasEmi && <span className="w-1.5 h-1.5 rounded-full bg-purple-400" title="EMI loan" />}
                    {hasSip && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" title="SIP investment" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected date inspection panels */}
        <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex items-center gap-1.5 pb-2 border-b border-[#1e1f20]">
            <Calendar size={15} className="text-emerald-400 shrink-0" />
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              {selectedDay ? `Agenda for Day ${selectedDay}` : 'Select a date'}
            </h4>
          </div>

          <div className="space-y-2 max-h-[220px] overflow-y-auto custom-scrollbar">
            {activeDayEvents.length === 0 ? (
              <div className="text-center py-10 border border-dashed border-[#222225] rounded-xl text-gray-500 text-xs">
                <Bell className="mx-auto text-gray-700 mb-1" size={18} />
                <p className="text-[10px] font-bold">No payments or paychecks agenda scheduled for today.</p>
              </div>
            ) : (
              activeDayEvents.map((e, idx) => {
                return (
                  <div 
                    key={idx}
                    className={`p-2.5 rounded-xl border flex items-center justify-between text-xs font-semibold leading-tight ${
                      e.type === 'salary'
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                        : e.type === 'bill'
                          ? 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                          : e.type === 'emi'
                            ? 'bg-purple-500/10 border-purple-500/20 text-purple-400'
                            : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                    }`}
                  >
                    <div>
                      <h5 className="font-bold text-white text-xs">{e.name}</h5>
                      <span className="text-[8px] font-extrabold uppercase tracking-widest block mt-0.5">{e.type} payment</span>
                    </div>
                    <span className="font-black text-white shrink-0">
                      {e.type === 'salary' ? '+' : '-'}{formatCurrency(e.amount, sym, ind)}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
