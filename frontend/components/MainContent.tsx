
import React, { useState, useRef, useEffect } from 'react';
import { 
  Plus, Flame, Check, SkipForward, XCircle, 
  ChevronDown, ChevronRight, Smile, ListFilter,
  MoreVertical, Edit, Calendar
} from 'lucide-react';
import { Habit, MoodLog, MoodValue } from '../types';
import { SortOption } from '../App';

interface MainContentProps {
  habits: Habit[];
  onAddHabitClick: () => void;
  onAddBadHabitClick: () => void;
  onLogMoodClick: (mood?: MoodValue) => void;
  onHabitClick: (id: string) => void;
  selectedHabitId: string | null;
  onSelectHabit: (id: string | null) => void;
  onUpdateStatus: (id: string, status: 'completed' | 'skipped' | 'failed', date?: string) => void;
  onEditHabit?: (habit: Habit) => void;
  habitLogs: Record<string, 'completed' | 'skipped' | 'failed'>; // Key format: "habitId-date"
  moodLogs?: MoodLog[];
  currentTimeOfDay: string;
  viewMode?: 'Grid' | 'List';
  theme?: 'light' | 'dark';
  journalName?: string;
  firstDayOfWeek?: 'Sunday' | 'Monday';
  sortOption: SortOption;
  onSortChange: (option: SortOption) => void;
  onToast?: (message: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
  // When any full-screen modal (Add Habit, Settings, Mood, etc.) is open,
  // hide the bottom action bar for a cleaner look.
  isOverlayOpen?: boolean;
}

const MainContent: React.FC<MainContentProps> = ({ 
  habits, 
  onAddHabitClick, 
  onAddBadHabitClick, 
  onLogMoodClick,
  onHabitClick,
  selectedHabitId,
  onSelectHabit,
  onUpdateStatus,
  onEditHabit,
  habitLogs,
  moodLogs = [],
  currentTimeOfDay,
  viewMode = 'List',
  theme = 'dark',
  journalName = '',
  sortOption,
  onSortChange,
  onToast,
  isOverlayOpen = false
}) => {
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);
  const [isSortMenuOpen, setIsSortMenuOpen] = useState(false);
  const [isAlphabeticalHovered, setIsAlphabeticalHovered] = useState(false);
  const [isMoodSubMenuOpen, setIsMoodSubMenuOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<Date>(new Date());
  const [showDatePickerMenu, setShowDatePickerMenu] = useState(false);
  const [menuHabitId, setMenuHabitId] = useState<string | null>(null);
  const [menuSelectedDate, setMenuSelectedDate] = useState<Date>(new Date());
  
  const menuRef = useRef<HTMLDivElement>(null);
  const sortRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsAddMenuOpen(false);
        setIsMoodSubMenuOpen(false);
      }
      if (sortRef.current && !sortRef.current.contains(event.target as Node)) {
        setIsSortMenuOpen(false);
      }
      // Close date picker menu when clicking outside
      if (showDatePickerMenu) {
        setShowDatePickerMenu(false);
        setMenuHabitId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showDatePickerMenu]);

  const isLight = theme === 'light';
  const bgClass = isLight ? 'bg-white' : 'bg-[#121212]';
  // Make EVERY grid line (rows & columns) use the exact same, very bright border color in dark mode,
  // matching the strong line you see at the far left in your screenshot.
  const borderClass = isLight ? 'border-gray-300' : 'border-gray-100';
  const textClass = isLight ? 'text-gray-900' : 'text-white';

  const dates = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    return d;
  });

  // Habits are already filtered (search, view, etc.) in App.tsx
  const filteredHabits = habits;

  // Helper function to format date consistently (YYYY-MM-DD)
  const formatDateString = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Parse start date from "M / D / YYYY" format
  const parseStartDate = (startDateStr: string): Date | null => {
    try {
      const parts = startDateStr.split('/').map(s => s.trim());
      if (parts.length === 3) {
        const month = parseInt(parts[0]) - 1; // JavaScript months are 0-indexed
        const day = parseInt(parts[1]);
        const year = parseInt(parts[2]);
        return new Date(year, month, day);
      }
    } catch (e) {
      console.error('Error parsing start date:', e);
    }
    return null;
  };

  // Check if a date is scheduled for a habit based on repeat pattern and start date
  const isDateScheduled = (habit: Habit, date: Date): boolean => {
    // Parse start date
    const startDate = parseStartDate(habit.startDate);
    if (!startDate) return false;

    // Check if date is before start date
    const checkDate = new Date(date);
    checkDate.setHours(0, 0, 0, 0);
    startDate.setHours(0, 0, 0, 0);
    if (checkDate < startDate) return false;

    // Parse repeat pattern
    const repeat = habit.repeat;
    const dayOfWeek = date.getDay(); // 0 = Sunday, 6 = Saturday

    // Handle different repeat patterns
    if (repeat.includes('Daily')) {
      if (repeat.includes('Every Day')) {
        return true; // Every day is scheduled
      } else if (repeat.includes('Weekdays')) {
        // Monday (1) to Friday (5)
        return dayOfWeek >= 1 && dayOfWeek <= 5;
      } else if (repeat.includes('Weekends')) {
        // Saturday (6) and Sunday (0)
        return dayOfWeek === 0 || dayOfWeek === 6;
      }
    } else if (repeat.includes('Weekly')) {
      // For weekly, check if it's the same day of week as start date
      return dayOfWeek === startDate.getDay();
    } else if (repeat.includes('Monthly')) {
      // For monthly, check if it's the same day of month as start date
      return date.getDate() === startDate.getDate();
    }

    // Default: if pattern not recognized, assume every day
    return true;
  };

  const getDayInitial = (date: Date) => ['S', 'M', 'T', 'W', 'T', 'F', 'S'][date.getDay()];
  const isToday = (date: Date) => {
    const today = new Date();
    return date.getDate() === today.getDate() && 
           date.getMonth() === today.getMonth() && 
           date.getFullYear() === today.getFullYear();
  };

  const renderStatusIcon = (status: 'completed' | 'skipped' | 'failed') => {
    switch (status) {
      case 'completed': return <Check size={16} className="text-white" strokeWidth={4} />;
      case 'skipped': return <SkipForward size={14} className="text-white" />;
      case 'failed': return <XCircle size={14} className="text-white" />;
      default: return null;
    }
  };

  const renderSortMenu = () => (
    <div className="absolute top-full left-0 mt-2 w-56 bg-[#2a2a2a] border border-gray-700 rounded-lg shadow-2xl z-[120] py-1 animate-in fade-in slide-in-from-top-2 duration-150">
      <button 
        onClick={() => { onSortChange('reminder'); setIsSortMenuOpen(false); }}
        className="w-full flex items-center px-4 py-2 text-sm text-gray-200 hover:bg-[#333] transition-colors"
      >
        <div className="w-6 flex shrink-0">
          {sortOption === 'reminder' && <Check size={14} className="text-white" />}
        </div>
        <span className="flex-1 text-left font-medium">Reminder Time</span>
      </button>
      
      <button 
        onClick={() => { onSortChange('order'); setIsSortMenuOpen(false); }}
        className="w-full flex items-center px-4 py-2 text-sm text-gray-200 hover:bg-[#333] transition-colors"
      >
        <div className="w-6 flex shrink-0">
          {sortOption === 'order' && <Check size={14} className="text-white" />}
        </div>
        <span className="flex-1 text-left font-medium">My Habits Order</span>
      </button>

      <div 
        className="relative"
        onMouseEnter={() => setIsAlphabeticalHovered(true)}
        onMouseLeave={() => setIsAlphabeticalHovered(false)}
      >
        <button className="w-full flex items-center px-4 py-2 text-sm text-gray-200 hover:bg-[#333] transition-colors">
          <div className="w-6 flex shrink-0">
            {(sortOption === 'alphabetical_az' || sortOption === 'alphabetical_za') && <Check size={14} className="text-white" />}
          </div>
          <span className="flex-1 text-left font-medium">Alphabetical</span>
          <ChevronRight size={14} className="text-gray-500" />
        </button>

        {isAlphabeticalHovered && (
          <div className="absolute top-0 left-full ml-px w-32 bg-[#2a2a2a] border border-gray-700 rounded-lg shadow-2xl py-1 animate-in fade-in slide-in-from-left-2 duration-150">
            <button 
              onClick={() => { onSortChange('alphabetical_az'); setIsSortMenuOpen(false); }}
              className="w-full flex items-center px-4 py-2 text-sm text-gray-200 hover:bg-[#333] transition-colors"
            >
              <div className="w-4 flex shrink-0">
                {sortOption === 'alphabetical_az' && <Check size={12} className="text-white" />}
              </div>
              <span className="flex-1 text-left font-medium text-xs">A-Z</span>
            </button>
            <button 
              onClick={() => { onSortChange('alphabetical_za'); setIsSortMenuOpen(false); }}
              className="w-full flex items-center px-4 py-2 text-sm text-gray-200 hover:bg-[#333] transition-colors"
            >
              <div className="w-4 flex shrink-0">
                {sortOption === 'alphabetical_za' && <Check size={12} className="text-white" />}
              </div>
              <span className="flex-1 text-left font-medium text-xs">Z-A</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );

  const renderGridView = () => (
    <div className="flex flex-col h-full overflow-hidden select-none">
      {/* Single horizontal scroll container for header + rows to keep columns perfectly aligned */}
      <div className="flex-1 overflow-x-auto bg-[#121212]">
        <div className={`flex border-b ${borderClass} sticky top-0 z-30 bg-[#121212] shadow-sm`}>
          <div className={`w-[200px] md:w-[240px] flex items-center px-4 md:px-6 py-3 md:py-4 border-r ${borderClass} sticky left-0 z-10 bg-[#121212]`}>
            <div className="flex items-center space-x-3">
              <h2 className={`text-xs md:text-sm font-bold tracking-tight ${textClass}`}>
                {currentTimeOfDay}
              </h2>
              <div className="relative" ref={sortRef}>
                <button 
                  onClick={() => setIsSortMenuOpen(!isSortMenuOpen)} 
                  className={`p-1 transition-colors ${isSortMenuOpen ? 'text-white' : 'text-gray-600 hover:text-white'}`}
                >
                  <ListFilter size={16} />
                </button>
                {isSortMenuOpen && renderSortMenu()}
              </div>
            </div>
          </div>

          <div className="flex-1 flex overflow-hidden bg-[#0a0a0a]">
            {dates.map((date, i) => {
              const isDateToday = isToday(date);
              const isPast = date < new Date() && !isDateToday;
              return (
                <div 
                  key={i} 
                  className={`flex-1 min-w-[45px] md:min-w-[50px] flex flex-col items-center justify-center py-2.5 border-r ${borderClass} last:border-r-0 transition-colors ${
                    isDateToday 
                      ? 'text-[#3b66d4] bg-[#3b66d4]/5' 
                      : isPast
                        ? 'text-gray-600'
                        : 'text-gray-500'
                  }`}
                >
                  <span className={`text-[9px] font-bold uppercase mb-0.5 whitespace-nowrap ${isDateToday ? 'text-[#3b66d4]' : ''}`}>
                    {isDateToday ? '• Today' : `${getDayInitial(date)} ${date.getDate()}`}
                  </span>
                </div>
              );
            })}
          </div>
          <div className={`w-[60px] md:w-[80px] flex items-center justify-center border-l ${borderClass} bg-[#0a0a0a]`}>
             <Flame size={16} className="text-orange-500/60" />
          </div>
        </div>

        {(() => {
          const todayStr = formatDateString(new Date());
          const todayMood = moodLogs.find(m => m.date === todayStr);
          if (!todayMood) return null;

          const moodEmoji =
            todayMood.mood === 'Great' ? '😍' :
            todayMood.mood === 'Good' ? '😊' :
            todayMood.mood === 'Okay' ? '😐' :
            todayMood.mood === 'Bad' ? '☹️' :
            todayMood.mood === 'Terrible' ? '😡' : '🙂';

          return (
            <div key="mood-row" className={`flex border-b ${borderClass} transition-colors hover:bg-white/[0.02]`}>
              <div className={`w-[200px] md:w-[240px] px-4 md:px-6 py-3 md:py-4 border-r ${borderClass} flex items-center space-x-2 sticky left-0 z-10 bg-[#121212]`}>
                <span className="text-xl">{moodEmoji}</span>
                <span className="text-[11px] md:text-xs font-medium text-gray-200 truncate">
                  Mood today: {todayMood.mood}
                </span>
              </div>
              <div className="flex-1 flex overflow-hidden">
                {dates.map((date, i) => {
                  const isDateToday = isToday(date);
                  return (
                    <div 
                      key={i} 
                      className={`flex-1 min-w-[45px] md:min-w-[50px] border-r ${borderClass} last:border-r-0 flex items-center justify-center`}
                    >
                      {isDateToday && (
                        <div className="w-8 h-8 md:w-9 md:h-9 rounded-md bg-[#1a1a1a] border border-gray-700 flex items-center justify-center">
                          <span className="text-base">{moodEmoji}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="w-[60px] md:w-[80px] flex items-center justify-center bg-[#0a0a0a]" />
            </div>
          );
        })()}

        {filteredHabits.map((habit) => {
          // Calculate streak (consecutive completed days on scheduled days from today backwards)
          const calculateStreak = (): number => {
            let streak = 0;
            let foundCompleted = false;
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            // Start from today and go backwards
            for (let i = 0; i < 365; i++) { // Check up to 365 days back
              const checkDate = new Date(today);
              checkDate.setDate(checkDate.getDate() - i);
              
              // Check if this date is scheduled
              if (!isDateScheduled(habit, checkDate)) {
                // Non-scheduled days don't affect streak, continue
                continue;
              }
              
              const dateString = formatDateString(checkDate);
              const logKey = `${habit.id}-${dateString}`;
              const status = habitLogs[logKey];
              
              // Only count completed days on scheduled days
              if (status === 'completed') {
                streak++;
                foundCompleted = true;
              } else if (!status && i === 0) {
                // If today is scheduled but still pending (no status yet), don't break the streak.
                // Continue scanning backwards to count the most recent completed scheduled days.
                continue;
              } else {
                // If we hit a scheduled day that's not completed (or skipped/failed), break streak
                // For today, if it's scheduled but not completed, check if we have any completed days
                if (i === 0) {
                  return foundCompleted ? streak : 0;
                }
                break;
              }
            }
            // Return at least 1 if we found any completed day
            return foundCompleted && streak === 0 ? 1 : streak;
          };
          
          const streak = calculateStreak();
          const todayDateStr = formatDateString(new Date());
          const todayLogKey = `${habit.id}-${todayDateStr}`;
          const currentStatus = habitLogs[todayLogKey];
          
          return (
            <div key={habit.id} className={`flex border-b ${borderClass} transition-colors hover:bg-white/[0.02] group`}>
              <div onClick={() => onHabitClick(habit.id)} className={`w-[200px] md:w-[240px] px-4 md:px-6 py-3 md:py-4 border-r ${borderClass} flex items-center cursor-pointer sticky left-0 z-10 bg-[#121212] group-hover:bg-[#1a1a1a] transition-colors`}>
                <span className={`text-[11px] md:text-xs font-medium text-gray-200 truncate`}>{habit.name}</span>
              </div>
              <div className="flex-1 flex overflow-hidden">
                {dates.map((date, i) => {
                  const dateString = formatDateString(date);
                  const logKey = `${habit.id}-${dateString}`;
                  const dateStatus = habitLogs[logKey];
                  const isDateSelected = selectedHabitId === habit.id && selectedDate === dateString;
                  const isDateToday = isToday(date);
                  const isPast = date < new Date() && !isDateToday;
                  const isFuture = date > new Date();
                  
                  // Check if this date is scheduled for this habit
                  const isScheduled = isDateScheduled(habit, date);
                  
                  return (
                    <div 
                      key={i} 
                      onClick={() => {
                        // Only allow clicking on scheduled dates (past or today), not future or non-scheduled
                        if (!isFuture && isScheduled) {
                          onSelectHabit(habit.id);
                          setSelectedDate(dateString);
                        }
                      }} 
                      className={`flex-1 min-w-[45px] md:min-w-[50px] border-r ${borderClass} last:border-r-0 flex items-center justify-center transition-all ${
                        isDateSelected 
                          ? 'bg-[#3b66d4]/15 ring-1 ring-[#3b66d4] ring-inset' 
                          : !isFuture && isScheduled
                            ? 'hover:bg-white/[0.03] cursor-pointer' 
                            : !isScheduled
                              ? 'opacity-20 cursor-not-allowed'
                              : 'opacity-30 cursor-not-allowed'
                      }`}
                    >
                      {dateStatus ? (
                        <div className={`w-8 h-8 md:w-9 md:h-9 rounded-md flex items-center justify-center transition-all ${
                          dateStatus === 'completed' 
                            ? 'bg-[#3b66d4] shadow-lg shadow-blue-500/20' 
                            : dateStatus === 'skipped' 
                              ? 'bg-gray-700/60 border border-gray-600/50' 
                              : 'bg-red-500/30 border border-red-500/50'
                        }`}>
                          {renderStatusIcon(dateStatus)}
                        </div>
                      ) : isPast && isScheduled ? (
                        // Past scheduled days without status show blank indicator
                        <div className="w-8 h-8 md:w-9 md:h-9 rounded-md bg-[#1a1a1a] border border-gray-800/50 flex items-center justify-center">
                          <div className="w-3 h-3 border-l-2 border-t-2 border-gray-700 rotate-[-45deg]"></div>
                        </div>
                      ) : isPast && !isScheduled ? (
                        // Past non-scheduled days show nothing (not editable)
                        null
                      ) : null}
                    </div>
                  );
                })}
              </div>
              <div className="w-[60px] md:w-[80px] flex items-center justify-center space-x-1.5 bg-[#0a0a0a]">
                <Flame size={14} className="text-orange-500/60" />
                <span className="text-[11px] font-bold text-orange-500/80">{streak}</span>
              </div>
            </div>
          );
        })}
        {/* Add habit row (no inner grid lines to keep it visually clean) */}
        <div
          onClick={() => onAddHabitClick()}
          className="flex hover:bg-white/[0.02] cursor-pointer transition-colors group/add"
        >
          <div className="w-[200px] md:w-[240px] px-4 md:px-6 py-3 md:py-4 flex items-center space-x-3 sticky left-0 bg-[#121212] group-hover/add:bg-[#1a1a1a] transition-colors">
            <div className="w-6 h-6 flex items-center justify-center text-[#3b66d4] border border-[#3b66d4]/40 rounded-md bg-[#3b66d4]/5 group-hover/add:bg-[#3b66d4]/10 group-hover/add:border-[#3b66d4]/60 transition-all">
              <Plus size={12} strokeWidth={2.5} />
            </div>
            <span className="text-[11px] md:text-xs font-medium text-[#3b66d4] group-hover/add:text-[#4d79e9] transition-colors">Add habit</span>
          </div>
          <div className="flex-1 flex overflow-hidden">
             {dates.map((_, i) => (
               <div
                 key={i}
                 className="flex-1 min-w-[45px] md:min-w-[50px] bg-[#0a0a0a]"
               />
             ))}
          </div>
          <div className="w-[60px] md:w-[80px] bg-[#0a0a0a]" />
        </div>
      </div>
    </div>
  );

  const renderListView = () => {
    if (habits.length === 0) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center space-y-6 p-8 animate-in fade-in duration-500">
          <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center text-gray-500"><Plus size={40} /></div>
          <div className="text-center space-y-2">
            <h3 className={`text-lg font-black uppercase tracking-tight ${textClass}`}>Your list is clear</h3>
            <p className="text-xs font-medium text-gray-500 max-w-[200px] leading-relaxed mx-auto">Everything is done or hasn't started yet.</p>
          </div>
          <button onClick={onAddHabitClick} className="px-6 py-2.5 bg-[#3b66d4] text-white text-xs font-black uppercase rounded-lg shadow-lg hover:bg-[#4d79e9] transition-all">Create first habit</button>
        </div>
      );
    }
    return (
      <div className="p-6 space-y-6">
        {/* Header with title left, calendar & filter centered */}
        <div className="grid grid-cols-3 items-center">
          <div>
            <h2 className="text-sm font-bold text-white uppercase">
              {currentTimeOfDay.startsWith('area:')
                ? currentTimeOfDay.replace('area:', '')
                : currentTimeOfDay === 'All Habits'
                  ? journalName || 'All Habits'
                  : currentTimeOfDay}
            </h2>
          </div>
          <div className="flex items-center justify-center space-x-3">
            {/* Date picker button with visible box, centered */}
            <div className="relative">
              <button
                onClick={() => setShowCalendar(!showCalendar)}
                className="flex items-center justify-center w-9 h-9 rounded-lg border border-gray-700 bg-[#0f0f0f] text-gray-400 hover:border-[#3b66d4] hover:text-white transition-colors"
              >
                <Calendar size={18} />
              </button>
              {showCalendar && (
                <div className="absolute right-0 top-full mt-2 bg-[#222] border border-gray-800 rounded-lg shadow-xl p-4 z-50">
                  <input
                    type="date"
                    value={selectedCalendarDate.toISOString().split('T')[0]}
                    onChange={(e) => {
                      setSelectedCalendarDate(new Date(e.target.value));
                      setShowCalendar(false);
                    }}
                    className="bg-[#1a1a1a] border border-gray-800 rounded px-3 py-2 text-sm text-gray-200"
                  />
                </div>
              )}
            </div>
            {/* Sort/filter button with clear box and border lines, centered */}
            <div className="relative" ref={sortRef}>
              <button
                onClick={() => setIsSortMenuOpen(!isSortMenuOpen)}
                className={`flex items-center justify-center w-9 h-9 rounded-lg border text-gray-400 bg-[#0f0f0f] transition-colors ${
                  isSortMenuOpen
                    ? 'border-[#3b66d4] text-white'
                    : 'border-gray-700 hover:border-[#3b66d4] hover:text-white'
                }`}
              >
                <ListFilter size={18} />
              </button>
              {isSortMenuOpen && renderSortMenu()}
            </div>
          </div>
          {/* Right column left empty for clean centering */}
          <div />
        </div>
        <div className="space-y-2">
           {(() => {
             const todayStr = formatDateString(new Date());
             const todayMood = moodLogs.find(m => m.date === todayStr);
             if (!todayMood) return null;

             const moodEmoji =
               todayMood.mood === 'Great' ? '😍' :
               todayMood.mood === 'Good' ? '😊' :
               todayMood.mood === 'Okay' ? '😐' :
               todayMood.mood === 'Bad' ? '☹️' :
               todayMood.mood === 'Terrible' ? '😡' : '🙂';

             return (
               <div className="flex items-center space-x-4 p-4 rounded-xl bg-white/5 border border-gray-800">
                 <div className="w-10 h-10 rounded-full bg-[#1a1a1a] flex items-center justify-center text-xl">
                   <span>{moodEmoji}</span>
                 </div>
                 <div className="flex-1">
                   <p className="text-sm font-bold text-gray-200">Mood today: {todayMood.mood}</p>
                   {todayMood.note && (
                     <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                       {todayMood.note}
                     </p>
                   )}
                 </div>
               </div>
             );
           })()}

           {filteredHabits.map(habit => {
             const todayDateStr = formatDateString(new Date());
             const todayLogKey = `${habit.id}-${todayDateStr}`;
             const todayStatus = habitLogs[todayLogKey];
             
             // Calculate streak for list view (only scheduled days)
             const calculateStreak = (): { streak: number; hasCompleted: boolean } => {
               let streak = 0;
               let foundCompleted = false;
               const todayDate = new Date();
               todayDate.setHours(0, 0, 0, 0);
               
               for (let i = 0; i < 365; i++) {
                 const checkDate = new Date(todayDate);
                 checkDate.setDate(checkDate.getDate() - i);
                 
                 // Check if this date is scheduled
                 if (!isDateScheduled(habit, checkDate)) {
                   // Non-scheduled days don't affect streak, continue
                   continue;
                 }
                 
                 const dateString = formatDateString(checkDate);
                 const logKey = `${habit.id}-${dateString}`;
                 const status = habitLogs[logKey];
                 
                 if (status === 'completed') {
                   streak++;
                   foundCompleted = true;
                 } else if (!status && i === 0) {
                   // Pending (no status) on today's scheduled day should not reset the streak.
                   continue;
                 } else {
                   // If we hit a scheduled day that's not completed, break streak
                   if (i === 0) {
                     // For today, if not completed, return 0 only if we haven't found any completed days
                     return { streak: foundCompleted ? streak : 0, hasCompleted: foundCompleted };
                   }
                   break;
                 }
               }
               // Return at least 1 if we found any completed day
               return { streak: foundCompleted && streak === 0 ? 1 : streak, hasCompleted: foundCompleted };
             };
             
             const streakResult = calculateStreak();
             const streak = streakResult.streak;
             
             // Calculate total value for this habit
             const allHabitLogs = Object.keys(habitLogs)
               .filter(key => key.startsWith(`${habit.id}-`))
               .map(key => {
                 const dateStr = key.split('-').slice(1).join('-');
                 return { date: dateStr, status: habitLogs[key] };
               });
             
             const completedDates = allHabitLogs.filter(log => log.status === 'completed');
             const totalValue = completedDates.length; // For now, count completed days
             const goalValue = habit.goal.value;
             const progressText = habit.goal.unit === 'times' 
               ? `${totalValue} / ${goalValue} ${habit.goal.unit}`
               : `${totalValue}${habit.goal.unit} / ${goalValue}${habit.goal.unit}`;
             
             return (
               <div key={habit.id} className={`flex items-center space-x-4 p-4 rounded-xl transition-all ${selectedHabitId === habit.id ? 'bg-[#3b66d4]/10 ring-1 ring-[#3b66d4]' : 'hover:bg-white/5'}`}>
                 <div onClick={() => onSelectHabit(habit.id)} className={`w-10 h-10 rounded-full border-2 flex items-center justify-center cursor-pointer ${todayStatus === 'completed' ? 'bg-[#3b66d4] border-[#3b66d4]' : 'border-gray-800 bg-white/5'}`}>
                   {todayStatus ? renderStatusIcon(todayStatus) : <span className="text-[10px] font-black text-gray-700">1</span>}
                 </div>
                 <div onClick={() => onHabitClick(habit.id)} className="flex-1 cursor-pointer">
                   <p className={`text-sm font-bold ${todayStatus === 'completed' ? 'line-through opacity-50' : 'text-gray-300'}`}>{habit.name}</p>
                   <p className="text-xs text-gray-500 mt-0.5">{progressText}</p>
                 </div>
                 <div className="flex items-center space-x-2">
                   <div className="flex items-center space-x-1.5">
                     <Flame size={14} className="text-orange-500/60" />
                     <span className="text-[11px] font-bold text-orange-500/80">{streak || (streakResult.hasCompleted ? 1 : 0)}</span>
                   </div>
                   <div className="relative group">
                     <button 
                       onClick={(e) => { 
                         e.stopPropagation(); 
                         setShowDatePickerMenu(!showDatePickerMenu);
                         setMenuHabitId(habit.id);
                         setMenuSelectedDate(new Date());
                       }} 
                       className="p-1 text-gray-500 hover:text-white"
                     >
                       <MoreVertical size={16} />
                     </button>
                     {showDatePickerMenu && menuHabitId === habit.id ? (
                       <div className="absolute right-0 top-full mt-1 w-56 bg-[#222] border border-gray-800 rounded-lg shadow-xl z-50">
                         <div className="p-3 border-b border-gray-800">
                           <label className="text-[10px] font-bold text-gray-400 uppercase mb-2 block">Select Date</label>
                           <input
                             type="date"
                             max={formatDateString(new Date())}
                             value={menuSelectedDate.toISOString().split('T')[0]}
                             onChange={(e) => {
                               const date = new Date(e.target.value);
                               if (date <= new Date()) {
                                 setMenuSelectedDate(date);
                               }
                             }}
                             className="w-full bg-[#1a1a1a] border border-gray-700 rounded px-2 py-1.5 text-xs text-gray-200"
                           />
                         </div>
                         <div className="p-1">
                           <button 
                             onClick={() => {
                               onUpdateStatus(habit.id, 'completed', formatDateString(menuSelectedDate));
                               setShowDatePickerMenu(false);
                               setMenuHabitId(null);
                             }} 
                             className="w-full text-left px-4 py-2 text-xs text-gray-200 hover:bg-[#333]"
                           >
                             Mark as succeed
                           </button>
                           <button 
                             onClick={() => {
                               onUpdateStatus(habit.id, 'skipped', formatDateString(menuSelectedDate));
                               setShowDatePickerMenu(false);
                               setMenuHabitId(null);
                             }} 
                             className="w-full text-left px-4 py-2 text-xs text-gray-200 hover:bg-[#333]"
                           >
                             Skip
                           </button>
                           <button 
                             onClick={() => {
                               onUpdateStatus(habit.id, 'failed', formatDateString(menuSelectedDate));
                               setShowDatePickerMenu(false);
                               setMenuHabitId(null);
                             }} 
                             className="w-full text-left px-4 py-2 text-xs text-gray-200 hover:bg-[#333]"
                           >
                             Fail
                           </button>
                           <button 
                             onClick={() => {
                               if (onEditHabit) {
                                 onEditHabit(habit);
                               }
                               setShowDatePickerMenu(false);
                               setMenuHabitId(null);
                             }} 
                             className="w-full text-left px-4 py-2 text-xs text-gray-200 hover:bg-[#333] flex items-center space-x-2 border-t border-gray-800 mt-1 pt-2"
                           >
                             <Edit size={12} />
                             <span>Edit</span>
                           </button>
                         </div>
                       </div>
                     ) : (
                       <div className="absolute right-0 top-full mt-1 w-40 bg-[#222] border border-gray-800 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                         <button onClick={() => onUpdateStatus(habit.id, 'completed', formatDateString(new Date()))} className="w-full text-left px-4 py-2 text-xs text-gray-200 hover:bg-[#333]">Mark as succeed</button>
                         <button 
                           onClick={() => {
                             if (onEditHabit) {
                               onEditHabit(habit);
                             }
                           }} 
                           className="w-full text-left px-4 py-2 text-xs text-gray-200 hover:bg-[#333] flex items-center space-x-2"
                         >
                           <Edit size={12} />
                           <span>Edit</span>
                         </button>
                       </div>
                     )}
                   </div>
                 </div>
               </div>
             );
           })}
        </div>
      </div>
    );
  };

  const handleAction = (status: 'completed' | 'skipped' | 'failed') => {
    if (selectedHabitId && selectedDate) {
      // Find the habit and check if the selected date is scheduled
      const habit = habits.find(h => h.id === selectedHabitId);
      if (habit) {
        const selectedDateObj = new Date(selectedDate + 'T00:00:00');
        const isScheduled = isDateScheduled(habit, selectedDateObj);
        
        // Prevent completing on non-scheduled days
        if (!isScheduled) {
          onToast?.('This habit is not scheduled for this date. You can only complete habits on their scheduled days.', 'warning');
          return;
        }
      }
      
      onUpdateStatus(selectedHabitId, status, selectedDate);
      onSelectHabit(null);
      setSelectedDate(null);
    }
  };

  return (
    <div className={`h-full flex flex-col ${bgClass} relative overflow-hidden`}>
      <div className="flex-1 overflow-auto">
        {viewMode === 'Grid' ? renderGridView() : renderListView()}
      </div>

      {/* Hide bottom action bar when an overlay/modal is open */}
      {!isOverlayOpen && (
      <div className={`border-t ${borderClass} ${bgClass} px-6 py-4 flex items-center justify-between sticky bottom-0 z-[100] shadow-2xl`}>
        <div className="relative" ref={menuRef}>
          <button onClick={() => setIsAddMenuOpen(!isAddMenuOpen)} className="flex items-center space-x-2 text-[#0095b6] hover:text-[#00b4db] transition-all group">
            <div className="w-8 h-8 rounded-full bg-[#0095b6]/10 flex items-center justify-center group-hover:scale-110"><Plus size={18} /></div>
            <span className="text-[10px] font-black uppercase tracking-widest">Add habit</span>
          </button>
          
          {isAddMenuOpen && (
            <div className="absolute bottom-full left-0 mb-4 w-56 bg-[#222] border border-gray-800 rounded-xl shadow-2xl overflow-hidden z-[110] animate-in slide-in-from-bottom-2 duration-150">
              <button 
                onClick={() => { onAddHabitClick(); setIsAddMenuOpen(false); }} 
                className="w-full text-left px-4 py-3 text-xs font-bold text-gray-200 hover:bg-[#333] border-b border-gray-800 transition-colors"
              >
                Create Good Habit
              </button>
              <button 
                onClick={() => { onAddBadHabitClick(); setIsAddMenuOpen(false); }} 
                className="w-full text-left px-4 py-3 text-xs font-bold text-gray-200 hover:bg-[#333] transition-colors"
              >
                Break Bad Habit
              </button>
              
              <div 
                className="relative border-t border-gray-800"
                onMouseEnter={() => setIsMoodSubMenuOpen(true)}
                onMouseLeave={() => setIsMoodSubMenuOpen(false)}
              >
                <button 
                  onClick={() => {
                    onLogMoodClick();
                    setIsAddMenuOpen(false);
                  }}
                  className="w-full text-left px-4 py-3 text-xs font-bold text-gray-200 hover:bg-[#333] flex items-center justify-between transition-colors"
                >
                  <span>Log mood</span>
                  <ChevronRight size={14} className="text-gray-500" />
                </button>
                
                {isMoodSubMenuOpen && (
                  <div className="absolute bottom-0 left-full ml-px w-48 bg-[#222] border border-gray-800 rounded-xl shadow-2xl overflow-hidden z-[120] animate-in fade-in slide-in-from-left-2 duration-150">
                    {[
                      { label: 'Excellent', emoji: '😍', value: 'Great' },
                      { label: 'Good', emoji: '😊', value: 'Good' },
                      { label: 'Okay', emoji: '😐', value: 'Okay' },
                      { label: 'Bad', emoji: '☹️', value: 'Bad' },
                      { label: 'Terrible', emoji: '😡', value: 'Terrible' }
                    ].map((mood, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          onLogMoodClick(mood.value as MoodValue);
                          setIsAddMenuOpen(false);
                          setIsMoodSubMenuOpen(false);
                        }}
                        className="w-full flex items-center space-x-3 px-4 py-2.5 text-xs font-bold text-gray-200 hover:bg-[#333] hover:ring-1 hover:ring-blue-500 transition-all text-left"
                      >
                        <span className="text-base">{mood.emoji}</span>
                        <span>{mood.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-3">
          <span className="text-[9px] text-gray-500 font-bold uppercase tracking-widest mr-4">
            {selectedHabitId && selectedDate 
              ? (() => {
                  const selectedDateObj = new Date(selectedDate);
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  const isSelectedToday = selectedDateObj.getTime() === today.getTime();
                  return isSelectedToday ? '1 selected' : `${selectedDateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} selected`;
                })()
              : 'Nothing selected'}
          </span>
          <div className={`flex items-center bg-[#1a1a1a] rounded-xl border ${borderClass} overflow-hidden`}>
            <button onClick={() => handleAction('completed')} disabled={!selectedHabitId || !selectedDate} className={`px-6 py-3 flex items-center space-x-2 text-[10px] font-black uppercase transition-all ${selectedHabitId && selectedDate ? 'text-gray-300 hover:bg-green-500/10 hover:text-green-500' : 'text-gray-700'} border-r ${borderClass}`}><Check size={14} /><span>Complete</span></button>
            <button onClick={() => handleAction('skipped')} disabled={!selectedHabitId || !selectedDate} className={`px-6 py-3 flex items-center space-x-2 text-[10px] font-black uppercase transition-all ${selectedHabitId && selectedDate ? 'text-gray-300 hover:bg-blue-500/10 hover:text-blue-500' : 'text-gray-700'} border-r ${borderClass}`}><SkipForward size={14} /><span>Skip</span></button>
            <button onClick={() => handleAction('failed')} disabled={!selectedHabitId || !selectedDate} className={`px-6 py-3 flex items-center space-x-2 text-[10px] font-black uppercase transition-all ${selectedHabitId && selectedDate ? 'text-gray-300 hover:bg-red-500/10 hover:text-red-500' : 'text-gray-700'}`}><XCircle size={14} /><span>Fail</span></button>
          </div>
        </div>
      </div>
      )}
    </div>
  );
};

export default MainContent;
