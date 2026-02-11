
import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { 
  Plus, Flame, Check, SkipForward, XCircle, 
  ChevronDown, ChevronRight, Smile, ListFilter,
  MoreVertical, Edit, Calendar, X
} from 'lucide-react';
import { Habit, MoodLog, MoodValue } from '../types';
import { SortOption } from '../App';
import { getLanguageStrings } from '../i18n';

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
  language?: string;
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
  isOverlayOpen = false,
  language = 'English'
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
  // Use ref to preserve selection during status updates
  const preservedSelectionRef = useRef<{ habitId: string; date: string } | null>(null);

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

  // Preserve selection after habitLogs updates (especially for "today")
  // Use useLayoutEffect to restore selection synchronously before browser paint
  useLayoutEffect(() => {
    if (preservedSelectionRef.current) {
      const { habitId, date } = preservedSelectionRef.current;
      // Verify the habit still exists and restore selection
      const habitExists = habits.find(h => h.id === habitId);
      if (habitExists) {
        // Restore selection synchronously before paint
        // Use multiple attempts to ensure it sticks
        onSelectHabit(habitId);
        setSelectedDate(date);
        
        // Also restore after a microtask to handle any async state updates
        Promise.resolve().then(() => {
          if (preservedSelectionRef.current?.habitId === habitId && 
              preservedSelectionRef.current?.date === date) {
            onSelectHabit(habitId);
            setSelectedDate(date);
            // Keep the ref set for one more render cycle
            setTimeout(() => {
              preservedSelectionRef.current = null;
            }, 100);
          }
        });
      } else {
        // Clear if habit doesn't exist
        preservedSelectionRef.current = null;
      }
    }
  }, [habitLogs]);

  const isLight = theme === 'light';
  const L = getLanguageStrings(language);
  const bgClass = isLight ? 'bg-white' : 'bg-[#121212]';
  // Make EVERY grid line (rows & columns) use the exact same, very bright border color in dark mode,
  // matching the strong line you see at the far left in your screenshot.
  const borderClass = isLight ? 'border-gray-300' : 'border-gray-100';
  const textClass = isLight ? 'text-gray-900' : 'text-white';

  // Calculate dates array - this will be recalculated on each render
  // but the date strings should remain consistent for comparison
  // Normalize all dates to midnight to avoid time-based comparison issues
  const dates = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    d.setHours(0, 0, 0, 0); // Normalize to midnight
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
  
  // Helper to normalize date to midnight for consistent comparisons
  const normalizeDate = (date: Date): Date => {
    const normalized = new Date(date);
    normalized.setHours(0, 0, 0, 0);
    return normalized;
  };
  
  const isToday = (date: Date) => {
    const today = normalizeDate(new Date());
    const checkDate = normalizeDate(date);
    return checkDate.getTime() === today.getTime();
  };

  const renderStatusIcon = (status: 'completed' | 'skipped' | 'failed') => {
    switch (status) {
      case 'completed': return <Check size={16} className="text-white" strokeWidth={4} />;
      case 'skipped': return <SkipForward size={14} className="text-white" />;
      case 'failed': return <XCircle size={14} className="text-white" />;
      default: return null;
    }
  };

  // Helper function to determine restriction type for a cell
  const getCellRestrictionType = (habit: Habit, date: Date, dateStatus: 'completed' | 'skipped' | 'failed' | undefined): 'future' | 'missed_locked' | 'rest_day' | 'system_restricted' | 'none' => {
    const normalizedDate = normalizeDate(date);
    const normalizedToday = normalizeDate(new Date());
    const isFuture = normalizedDate > normalizedToday;
    
    // Parse start date to check if date is before start date
    const startDate = parseStartDate(habit.startDate);
    const isBeforeStartDate = startDate ? normalizedDate < normalizeDate(startDate) : false;
    
    // Priority 1: Future dates (any future date) - these are restricted
    if (isFuture) {
      return 'future';
    }
    
    // Priority 2: Dates before start date - these are restricted (rest_day style)
    // Example: If habit starts on Feb 2, Feb 1 and earlier are restricted
    if (isBeforeStartDate) {
      return 'rest_day';
    }
    
    // All dates from start date to today are editable - no restrictions
    // This includes scheduled and non-scheduled days within this range
    // Users can mark any date from start date to today as complete, skip, or fail
    // Even cells with failed status (red X) are editable
    return 'none';
  };

  // Render restricted cell with appropriate visual styling
  const renderRestrictedCell = (restrictionType: 'future' | 'missed_locked' | 'rest_day' | 'system_restricted') => {
    const baseClasses = "w-8 h-8 md:w-9 md:h-9 rounded-lg flex items-center justify-center relative overflow-hidden transition-all duration-300";
    
    switch (restrictionType) {
      case 'future':
        // Electric blue glow for future dates (theme-aware)
        return (
          <div className={`${baseClasses} ${isLight ? 'bg-blue-50 border-2 border-blue-300' : 'bg-[#0a0a0a] border-2 border-[#00d4ff] shadow-[0_0_16px_rgba(0,212,255,0.6),inset_0_0_8px_rgba(0,212,255,0.2)]'}`}>
            {!isLight && (
              <>
                <div className="absolute inset-0 bg-gradient-to-br from-[#00d4ff]/30 via-[#00d4ff]/10 to-transparent"></div>
                <div className="absolute inset-0 bg-[#00d4ff]/5"></div>
              </>
            )}
            <X size={18} className={`${isLight ? 'text-blue-600' : 'text-[#00d4ff]'} relative z-10 stroke-[3.5] ${!isLight ? 'drop-shadow-[0_0_4px_rgba(0,212,255,0.8)]' : ''}`} />
          </div>
        );
      
      case 'missed_locked':
        // Red tinted background for missed locked days (theme-aware)
        return (
          <div className={`${baseClasses} ${isLight ? 'bg-red-50 border-2 border-red-300' : 'bg-[#1a0a0a] border-2 border-[#ff3b3b] shadow-[0_0_16px_rgba(255,59,59,0.6),inset_0_0_8px_rgba(255,59,59,0.2)]'}`}>
            {!isLight && (
              <>
                <div className="absolute inset-0 bg-gradient-to-br from-[#ff3b3b]/40 via-[#ff3b3b]/20 to-transparent"></div>
                <div className="absolute inset-0 bg-[#ff3b3b]/10"></div>
              </>
            )}
            <X size={18} className={`${isLight ? 'text-red-600' : 'text-[#ff3b3b]'} relative z-10 stroke-[3.5] ${!isLight ? 'drop-shadow-[0_0_4px_rgba(255,59,59,0.8)]' : ''}`} />
          </div>
        );
      
      case 'rest_day':
        // Subtle diagonal stripe pattern for rest days (theme-aware)
        return (
          <div className={`${baseClasses} ${isLight ? 'bg-white border border-gray-300' : 'bg-[#1a1a1a] border border-gray-700/30'}`}>
            <div 
              className="absolute inset-0"
              style={{
                backgroundImage: isLight 
                  ? 'repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(0,0,0,0.08) 4px, rgba(0,0,0,0.08) 8px)'
                  : 'repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(255,255,255,0.08) 4px, rgba(255,255,255,0.08) 8px)'
              }}
            ></div>
          </div>
        );
      
      case 'system_restricted':
        // Subtle diagonal stripe pattern for restricted system days (theme-aware)
        return (
          <div className={`${baseClasses} ${isLight ? 'bg-white border border-gray-300' : 'bg-[#1a1a1a] border border-gray-700/30'}`}>
            <div 
              className="absolute inset-0"
              style={{
                backgroundImage: isLight 
                  ? 'repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(0,0,0,0.08) 4px, rgba(0,0,0,0.08) 8px)'
                  : 'repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(255,255,255,0.08) 4px, rgba(255,255,255,0.08) 8px)'
              }}
            ></div>
          </div>
        );
      
      default:
        return null;
    }
  };

  const renderSortMenu = () => (
    <div className={`absolute top-full left-0 mt-2 w-56 ${isLight ? 'bg-white border border-gray-300' : 'bg-[#2a2a2a] border border-gray-700'} rounded-lg shadow-2xl z-[120] py-1 animate-in fade-in slide-in-from-top-2 duration-150`}>
      <button 
        onClick={() => { onSortChange('reminder'); setIsSortMenuOpen(false); }}
        className={`w-full flex items-center px-4 py-2 text-sm ${isLight ? 'text-gray-700 hover:bg-gray-100' : 'text-gray-200 hover:bg-[#333]'} transition-colors`}
      >
        <div className="w-6 flex shrink-0">
          {sortOption === 'reminder' && <Check size={14} className="text-white" />}
        </div>
        <span className="flex-1 text-left font-medium">Reminder Time</span>
      </button>
      
      <button 
        onClick={() => { onSortChange('order'); setIsSortMenuOpen(false); }}
        className={`w-full flex items-center px-4 py-2 text-sm ${isLight ? 'text-gray-700 hover:bg-gray-100' : 'text-gray-200 hover:bg-[#333]'} transition-colors`}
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
        <button className={`w-full flex items-center px-4 py-2 text-sm ${isLight ? 'text-gray-700 hover:bg-gray-100' : 'text-gray-200 hover:bg-[#333]'} transition-colors`}>
          <div className="w-6 flex shrink-0">
            {(sortOption === 'alphabetical_az' || sortOption === 'alphabetical_za') && <Check size={14} className={isLight ? 'text-gray-900' : 'text-white'} />}
          </div>
          <span className="flex-1 text-left font-medium">Alphabetical</span>
          <ChevronRight size={14} className={isLight ? 'text-gray-500' : 'text-gray-500'} />
        </button>

        {isAlphabeticalHovered && (
          <div className={`absolute top-0 left-full ml-px w-32 ${isLight ? 'bg-white border border-gray-300' : 'bg-[#2a2a2a] border border-gray-700'} rounded-lg shadow-2xl py-1 animate-in fade-in slide-in-from-left-2 duration-150`}>
            <button 
              onClick={() => { onSortChange('alphabetical_az'); setIsSortMenuOpen(false); }}
              className={`w-full flex items-center px-4 py-2 text-sm ${isLight ? 'text-gray-700 hover:bg-gray-100' : 'text-gray-200 hover:bg-[#333]'} transition-colors`}
            >
              <div className="w-4 flex shrink-0">
                {sortOption === 'alphabetical_az' && <Check size={12} className={isLight ? 'text-gray-900' : 'text-white'} />}
              </div>
              <span className="flex-1 text-left font-medium text-xs">A-Z</span>
            </button>
            <button 
              onClick={() => { onSortChange('alphabetical_za'); setIsSortMenuOpen(false); }}
              className={`w-full flex items-center px-4 py-2 text-sm ${isLight ? 'text-gray-700 hover:bg-gray-100' : 'text-gray-200 hover:bg-[#333]'} transition-colors`}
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
      <div className={`flex-1 overflow-x-auto ${isLight ? 'bg-white' : 'bg-[#121212]'}`}>
        <div className={`flex border-b ${borderClass} sticky top-0 z-30 ${isLight ? 'bg-white' : 'bg-[#121212]'} shadow-sm`}>
          <div className={`w-[200px] md:w-[240px] flex items-center px-4 md:px-6 py-3 md:py-4 border-r ${borderClass} sticky left-0 z-10 ${isLight ? 'bg-white' : 'bg-[#121212]'}`}>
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

          <div className={`flex-1 flex overflow-hidden ${isLight ? 'bg-white' : 'bg-[#121212]'}`}>
            {dates.map((date, i) => {
              const isDateToday = isToday(date);
              // Normalize dates to midnight for consistent comparison (ignore time component)
              const normalizedDate = normalizeDate(date);
              const normalizedToday = normalizeDate(new Date());
              const isPast = normalizedDate < normalizedToday && !isDateToday;
              return (
                <div 
                  key={i} 
                  className={`flex-1 min-w-[45px] md:min-w-[50px] flex flex-col items-center justify-center py-2.5 border-r ${borderClass} last:border-r-0 transition-colors ${isLight ? 'bg-white' : ''} ${
                    isDateToday 
                      ? 'text-[#3b66d4] bg-[#3b66d4]/5' 
                      : isPast
                        ? (isLight ? 'text-gray-500' : 'text-gray-600')
                        : (isLight ? 'text-gray-400' : 'text-gray-500')
                  }`}
                >
                  <span className={`text-[9px] font-bold uppercase mb-0.5 whitespace-nowrap ${isDateToday ? 'text-[#3b66d4]' : ''}`}>
                    {isDateToday ? '• Today' : `${getDayInitial(date)} ${date.getDate()}`}
                  </span>
                </div>
              );
            })}
          </div>
          <div className={`w-[60px] md:w-[80px] flex items-center justify-center border-l ${borderClass} ${isLight ? 'bg-white' : 'bg-[#121212]'}`}>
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
            <div key="mood-row" className={`flex border-b ${borderClass} transition-colors ${isLight ? 'hover:bg-gray-50' : 'hover:bg-white/[0.02]'}`}>
              <div className={`w-[200px] md:w-[240px] px-4 md:px-6 py-3 md:py-4 border-r ${borderClass} flex items-center space-x-2 sticky left-0 z-10 ${isLight ? 'bg-white' : 'bg-[#121212]'}`}>
                <span className="text-xl">{moodEmoji}</span>
                <span className={`text-[11px] md:text-xs font-medium ${isLight ? 'text-gray-700' : 'text-gray-200'} truncate`}>
                  {L.mainMoodTodayPrefix}{todayMood.mood}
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
                        <div className={`w-8 h-8 md:w-9 md:h-9 rounded-md ${isLight ? 'bg-white border border-gray-300' : 'bg-[#1a1a1a] border border-gray-700'} flex items-center justify-center`}>
                          <span className="text-base">{moodEmoji}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className={`w-[60px] md:w-[80px] flex items-center justify-center ${isLight ? 'bg-white' : 'bg-[#121212]'}`} />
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
            <div key={habit.id} className={`flex border-b ${borderClass} transition-colors ${isLight ? 'hover:bg-gray-50' : 'hover:bg-white/[0.02]'} group`}>
              <div onClick={() => onHabitClick(habit.id)} className={`w-[200px] md:w-[240px] px-4 md:px-6 py-3 md:py-4 border-r ${borderClass} flex items-center cursor-pointer sticky left-0 z-10 ${isLight ? 'bg-white group-hover:bg-gray-100' : 'bg-[#121212] group-hover:bg-[#1a1a1a]'} transition-colors`}>
                <span className={`text-[11px] md:text-xs font-medium ${isLight ? 'text-gray-700' : 'text-gray-200'} truncate`}>{habit.name}</span>
              </div>
              <div className="flex-1 flex overflow-hidden">
                {dates.map((date, i) => {
                  const dateString = formatDateString(date);
                  const logKey = `${habit.id}-${dateString}`;
                  const dateStatus = habitLogs[logKey];
                  const isDateSelected = selectedHabitId === habit.id && selectedDate === dateString;
                  const isDateToday = isToday(date);
                  // Normalize dates to midnight for consistent comparison (ignore time component)
                  const normalizedDate = normalizeDate(date);
                  const normalizedToday = normalizeDate(new Date());
                  const isPast = normalizedDate < normalizedToday && !isDateToday;
                  const isFuture = normalizedDate > normalizedToday;
                  
                  // Check if this date is scheduled for this habit
                  const isScheduled = isDateScheduled(habit, date);
                  
                  // Determine restriction type
                  const restrictionType = getCellRestrictionType(habit, date, dateStatus);
                  const isRestricted = restrictionType !== 'none';
                  
                  return (
                    <div 
                      key={i} 
                      onClick={() => {
                        // Allow clicking on ALL dates from start date to today (scheduled or not)
                        // This includes cells with failed status (red X) - they are editable
                        // Only future dates and dates before start date are restricted
                        if (!isRestricted) {
                          onSelectHabit(habit.id);
                          setSelectedDate(dateString);
                        }
                      }} 
                      className={`flex-1 min-w-[45px] md:min-w-[50px] border-r ${borderClass} last:border-r-0 flex items-center justify-center transition-all duration-300 ${
                        isRestricted
                          ? 'cursor-not-allowed'
                          : isDateSelected 
                            ? 'bg-[#3b66d4]/15 ring-1 ring-[#3b66d4] ring-inset' 
                            : 'hover:bg-white/[0.03] cursor-pointer'
                      }`}
                      style={isRestricted ? { pointerEvents: 'none', userSelect: 'none' } : {}}
                    >
                      {dateStatus ? (
                        <div className={`w-8 h-8 md:w-9 md:h-9 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
                          dateStatus === 'completed' 
                            ? 'bg-[#3b66d4] shadow-lg shadow-blue-500/20' 
                            : dateStatus === 'skipped' 
                              ? (isLight ? 'bg-gray-200 border border-gray-400' : 'bg-gray-700/60 border border-gray-600/50')
                              : (isLight ? 'bg-red-100 border border-red-400' : 'bg-red-500/30 border border-red-500/50')
                        }`}>
                          {renderStatusIcon(dateStatus)}
                        </div>
                      ) : isRestricted ? (
                        // Render restricted cell with high-contrast visual indicator
                        renderRestrictedCell(restrictionType)
                      ) : (
                        // All editable dates (past or today) without status show blank indicator
                        <div className={`w-8 h-8 md:w-9 md:h-9 rounded-lg ${isLight ? 'bg-white border border-gray-300' : 'bg-[#1a1a1a] border border-gray-800/50'} flex items-center justify-center`}>
                          <div className={`w-3 h-3 border-l-2 border-t-2 ${isLight ? 'border-gray-400' : 'border-gray-700'} rotate-[-45deg]`}></div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className={`w-[60px] md:w-[80px] flex items-center justify-center space-x-1.5 ${isLight ? 'bg-white' : 'bg-[#121212]'}`}>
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
          <div className={`w-[200px] md:w-[240px] px-4 md:px-6 py-3 md:py-4 flex items-center space-x-3 sticky left-0 ${isLight ? 'bg-white group-hover/add:bg-gray-100' : 'bg-[#121212] group-hover/add:bg-[#1a1a1a]'} transition-colors`}>
            <div className="w-6 h-6 flex items-center justify-center text-[#3b66d4] border border-[#3b66d4]/40 rounded-md bg-[#3b66d4]/5 group-hover/add:bg-[#3b66d4]/10 group-hover/add:border-[#3b66d4]/60 transition-all">
              <Plus size={12} strokeWidth={2.5} />
            </div>
            <span className="text-[11px] md:text-xs font-medium text-[#3b66d4] group-hover/add:text-[#4d79e9] transition-colors">Add habit</span>
          </div>
          <div className="flex-1 flex overflow-hidden">
             {dates.map((_, i) => (
               <div
                 key={i}
                 className={`flex-1 min-w-[45px] md:min-w-[50px] ${isLight ? 'bg-white' : 'bg-[#121212]'}`}
               />
             ))}
          </div>
          <div className={`w-[60px] md:w-[80px] ${isLight ? 'bg-white' : 'bg-[#121212]'}`} />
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
            <h3 className={`text-lg font-black uppercase tracking-tight ${textClass}`}>{L.mainEmptyTitle}</h3>
            <p className="text-xs font-medium text-gray-500 max-w-[200px] leading-relaxed mx-auto">{L.mainEmptySubtitle}</p>
          </div>
          <button onClick={onAddHabitClick} className="px-6 py-2.5 bg-[#3b66d4] text-white text-xs font-black uppercase rounded-lg shadow-lg hover:bg-[#4d79e9] transition-all">{L.mainAddHabitButton}</button>
        </div>
      );
    }
    return (
      <div className="p-6 space-y-6">
        {/* Header with title left, calendar & filter centered */}
        <div className="grid grid-cols-3 items-center">
          <div>
            <h2 className={`text-sm font-bold ${isLight ? 'text-gray-900' : 'text-white'} uppercase`}>
              {currentTimeOfDay.startsWith('area:')
                ? currentTimeOfDay.replace('area:', '')
                : currentTimeOfDay === 'All Habits'
                  ? journalName || L.sidebarAllHabits
                  : currentTimeOfDay}
            </h2>
          </div>
          <div className="flex items-center justify-center space-x-3">
            {/* Date picker button with visible box, centered */}
            <div className="relative">
              <button
                onClick={() => setShowCalendar(!showCalendar)}
                className={`flex items-center justify-center w-9 h-9 rounded-lg border ${isLight ? 'border-gray-300 bg-white text-gray-600 hover:border-[#3b66d4] hover:text-[#3b66d4]' : 'border-gray-700 bg-[#0f0f0f] text-gray-400 hover:border-[#3b66d4] hover:text-white'} transition-colors`}
              >
                <Calendar size={18} />
              </button>
              {showCalendar && (
                <div className={`absolute right-0 top-full mt-2 ${isLight ? 'bg-white border border-gray-300' : 'bg-[#222] border border-gray-800'} rounded-lg shadow-xl p-4 z-50`}>
                  <input
                    type="date"
                    value={selectedCalendarDate.toISOString().split('T')[0]}
                    onChange={(e) => {
                      setSelectedCalendarDate(new Date(e.target.value));
                      setShowCalendar(false);
                    }}
                    className={`${isLight ? 'bg-white border border-gray-300 text-gray-900' : 'bg-[#1a1a1a] border border-gray-800 text-gray-200'} rounded px-3 py-2 text-sm`}
                  />
                </div>
              )}
            </div>
            {/* Sort/filter button with clear box and border lines, centered */}
            <div className="relative" ref={sortRef}>
              <button
                onClick={() => setIsSortMenuOpen(!isSortMenuOpen)}
                className={`flex items-center justify-center w-9 h-9 rounded-lg border ${isLight ? 'text-gray-600 bg-white border-gray-300' : 'text-gray-400 bg-[#0f0f0f] border-gray-700'} transition-colors ${
                  isSortMenuOpen
                    ? (isLight ? 'border-[#3b66d4] text-[#3b66d4]' : 'border-[#3b66d4] text-white')
                    : (isLight ? 'border-gray-300 hover:border-[#3b66d4] hover:text-[#3b66d4]' : 'border-gray-700 hover:border-[#3b66d4] hover:text-white')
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
               <div className={`flex items-center space-x-4 p-4 rounded-xl ${isLight ? 'bg-gray-50 border border-gray-300' : 'bg-white/5 border border-gray-800'}`}>
                 <div className={`w-10 h-10 rounded-full ${isLight ? 'bg-gray-100' : 'bg-[#1a1a1a]'} flex items-center justify-center text-xl`}>
                   <span>{moodEmoji}</span>
                 </div>
                 <div className="flex-1">
                   <p className={`text-sm font-bold ${isLight ? 'text-gray-900' : 'text-gray-200'}`}>Mood today: {todayMood.mood}</p>
                   {todayMood.note && (
                     <p className={`text-xs ${isLight ? 'text-gray-600' : 'text-gray-500'} mt-0.5 line-clamp-2`}>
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
               <div key={habit.id} className={`flex items-center space-x-4 p-4 rounded-xl transition-all ${selectedHabitId === habit.id ? 'bg-[#3b66d4]/10 ring-1 ring-[#3b66d4]' : (isLight ? 'hover:bg-gray-50' : 'hover:bg-white/5')}`}>
                 <div onClick={() => onSelectHabit(habit.id)} className={`w-10 h-10 rounded-full border-2 flex items-center justify-center cursor-pointer ${todayStatus === 'completed' ? 'bg-[#3b66d4] border-[#3b66d4]' : (isLight ? 'border-gray-300 bg-gray-100' : 'border-gray-800 bg-white/5')}`}>
                   {todayStatus ? renderStatusIcon(todayStatus) : <span className={`text-[10px] font-black ${isLight ? 'text-gray-700' : 'text-gray-300'}`}>1</span>}
                 </div>
                 <div onClick={() => onHabitClick(habit.id)} className="flex-1 cursor-pointer">
                   <p className={`text-sm font-bold ${todayStatus === 'completed' ? 'line-through opacity-50' : (isLight ? 'text-gray-900' : 'text-gray-300')}`}>{habit.name}</p>
                   <p className={`text-xs ${isLight ? 'text-gray-600' : 'text-gray-500'} mt-0.5`}>{progressText}</p>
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
                       className={`p-1 ${isLight ? 'text-gray-600 hover:text-gray-900' : 'text-gray-500 hover:text-white'}`}
                     >
                       <MoreVertical size={16} />
                     </button>
                     {showDatePickerMenu && menuHabitId === habit.id ? (
                       <div className={`absolute right-0 top-full mt-1 w-56 ${isLight ? 'bg-white border border-gray-300' : 'bg-[#222] border border-gray-800'} rounded-lg shadow-xl z-50`}>
                         <div className={`p-3 border-b ${isLight ? 'border-gray-200' : 'border-gray-800'}`}>
                           <label className={`text-[10px] font-bold ${isLight ? 'text-gray-600' : 'text-gray-400'} uppercase mb-2 block`}>Select Date</label>
                           <input
                             type="date"
                             max={formatDateString(new Date())}
                             min={(() => {
                               const startDate = parseStartDate(habit.startDate);
                               return startDate ? formatDateString(startDate) : undefined;
                             })()}
                             value={menuSelectedDate.toISOString().split('T')[0]}
                             onChange={(e) => {
                               const date = new Date(e.target.value);
                               const normalizedDate = normalizeDate(date);
                               const normalizedToday = normalizeDate(new Date());
                               const startDate = parseStartDate(habit.startDate);
                               const normalizedStartDate = startDate ? normalizeDate(startDate) : null;
                               
                               // Allow dates from start date to today
                               if (normalizedDate <= normalizedToday && 
                                   (!normalizedStartDate || normalizedDate >= normalizedStartDate)) {
                                 setMenuSelectedDate(date);
                               }
                             }}
                             className={`w-full ${isLight ? 'bg-white border border-gray-300 text-gray-900' : 'bg-[#1a1a1a] border border-gray-700 text-gray-200'} rounded px-2 py-1.5 text-xs`}
                           />
                         </div>
                         <div className="p-1">
                           <button 
                             onClick={() => {
                               onUpdateStatus(habit.id, 'completed', formatDateString(menuSelectedDate));
                               setShowDatePickerMenu(false);
                               setMenuHabitId(null);
                             }} 
                             className={`w-full text-left px-4 py-2 text-xs ${isLight ? 'text-gray-700 hover:bg-gray-100' : 'text-gray-200 hover:bg-[#333]'}`}
                           >
                             Mark as succeed
                           </button>
                           <button 
                             onClick={() => {
                               onUpdateStatus(habit.id, 'skipped', formatDateString(menuSelectedDate));
                               setShowDatePickerMenu(false);
                               setMenuHabitId(null);
                             }} 
                             className={`w-full text-left px-4 py-2 text-xs ${isLight ? 'text-gray-700 hover:bg-gray-100' : 'text-gray-200 hover:bg-[#333]'}`}
                           >
                             Skip
                           </button>
                           <button 
                             onClick={() => {
                               onUpdateStatus(habit.id, 'failed', formatDateString(menuSelectedDate));
                               setShowDatePickerMenu(false);
                               setMenuHabitId(null);
                             }} 
                             className={`w-full text-left px-4 py-2 text-xs ${isLight ? 'text-gray-700 hover:bg-gray-100' : 'text-gray-200 hover:bg-[#333]'}`}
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
                             className={`w-full text-left px-4 py-2 text-xs ${isLight ? 'text-gray-700 hover:bg-gray-100' : 'text-gray-200 hover:bg-[#333]'} flex items-center space-x-2 border-t ${isLight ? 'border-gray-200' : 'border-gray-800'} mt-1 pt-2`}
                           >
                             <Edit size={12} />
                             <span>Edit</span>
                           </button>
                         </div>
                       </div>
                     ) : (
                       <div className={`absolute right-0 top-full mt-1 w-40 ${isLight ? 'bg-white border border-gray-300' : 'bg-[#222] border border-gray-800'} rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50`}>
                         <button onClick={() => onUpdateStatus(habit.id, 'completed', formatDateString(new Date()))} className={`w-full text-left px-4 py-2 text-xs ${isLight ? 'text-gray-700 hover:bg-gray-100' : 'text-gray-200 hover:bg-[#333]'}`}>Mark as succeed</button>
                         <button 
                           onClick={() => {
                             if (onEditHabit) {
                               onEditHabit(habit);
                             }
                           }} 
                           className={`w-full text-left px-4 py-2 text-xs ${isLight ? 'text-gray-700 hover:bg-gray-100' : 'text-gray-200 hover:bg-[#333]'} flex items-center space-x-2`}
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
      // Allow completing/skipping/failing at any time - no restrictions on date or schedule
      // User can mark habits for any date they want
      
      // Store the current selection values - these will be preserved
      const currentHabitId = selectedHabitId;
      const currentDate = selectedDate;
      
      // Preserve the selection in a ref AND keep the state set
      // This ensures the selection persists even after the component re-renders
      preservedSelectionRef.current = {
        habitId: currentHabitId,
        date: currentDate
      };
      
      // IMPORTANT: Keep the selection state set BEFORE updating status
      // This prevents the selection from disappearing during the update
      onSelectHabit(currentHabitId);
      setSelectedDate(currentDate);
      
      // Update the status - this will trigger a re-render when habitLogs changes
      // The useLayoutEffect hook will restore the selection if it gets lost
      onUpdateStatus(currentHabitId, status, currentDate);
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
            <span className="text-[10px] font-black uppercase tracking-widest">{L.mainAddHabitButton}</span>
          </button>
          
          {isAddMenuOpen && (
            <div className="absolute bottom-full left-0 mb-4 w-56 bg-[#222] border border-gray-800 rounded-xl shadow-2xl overflow-hidden z-[110] animate-in slide-in-from-bottom-2 duration-150">
              <button 
                onClick={() => { onAddHabitClick(); setIsAddMenuOpen(false); }} 
                className="w-full text-left px-4 py-3 text-xs font-bold text-gray-200 hover:bg-[#333] border-b border-gray-800 transition-colors"
              >
                {L.mainAddMenuCreateGood}
              </button>
              <button 
                onClick={() => { onAddBadHabitClick(); setIsAddMenuOpen(false); }} 
                className="w-full text-left px-4 py-3 text-xs font-bold text-gray-200 hover:bg-[#333] transition-colors"
              >
                {L.mainAddMenuBreakBad}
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
                  <span>{L.mainAddMenuLogMood}</span>
                  <ChevronRight size={14} className="text-gray-500" />
                </button>
                
                {isMoodSubMenuOpen && (
                  <div className="absolute bottom-0 left-full ml-px w-48 bg-[#222] border border-gray-800 rounded-xl shadow-2xl overflow-hidden z-[120] animate-in fade-in slide-in-from-left-2 duration-150">
                    {[
                      { label: L.mainMoodExcellent, emoji: '😍', value: 'Great' },
                      { label: L.mainMoodGood, emoji: '😊', value: 'Good' },
                      { label: L.mainMoodOkay, emoji: '😐', value: 'Okay' },
                      { label: L.mainMoodBad, emoji: '☹️', value: 'Bad' },
                      { label: L.mainMoodTerrible, emoji: '😡', value: 'Terrible' }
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
                  const selectedDateObj = normalizeDate(new Date(selectedDate));
                  const today = normalizeDate(new Date());
                  const isSelectedToday = selectedDateObj.getTime() === today.getTime();
                  return isSelectedToday 
                    ? `1 ${L.mainSelectedSuffix}` 
                    : `${selectedDateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} ${L.mainSelectedSuffix}`;
                })()
              : L.mainNothingSelected}
          </span>
          <div className={`flex items-center ${isLight ? 'bg-white' : 'bg-[#1a1a1a]'} rounded-xl border ${borderClass} overflow-hidden`}>
            <button onClick={() => handleAction('completed')} disabled={!selectedHabitId || !selectedDate} className={`px-6 py-3 flex items-center space-x-2 text-[10px] font-black uppercase transition-all ${selectedHabitId && selectedDate ? (isLight ? 'text-gray-700 hover:bg-green-50 hover:text-green-600' : 'text-gray-300 hover:bg-green-500/10 hover:text-green-500') : (isLight ? 'text-gray-400' : 'text-gray-700')} border-r ${borderClass}`}><Check size={14} /><span>{L.mainActionComplete}</span></button>
            <button onClick={() => handleAction('skipped')} disabled={!selectedHabitId || !selectedDate} className={`px-6 py-3 flex items-center space-x-2 text-[10px] font-black uppercase transition-all ${selectedHabitId && selectedDate ? (isLight ? 'text-gray-700 hover:bg-blue-50 hover:text-blue-600' : 'text-gray-300 hover:bg-blue-500/10 hover:text-blue-500') : (isLight ? 'text-gray-400' : 'text-gray-700')} border-r ${borderClass}`}><SkipForward size={14} /><span>{L.mainActionSkip}</span></button>
            <button onClick={() => handleAction('failed')} disabled={!selectedHabitId || !selectedDate} className={`px-6 py-3 flex items-center space-x-2 text-[10px] font-black uppercase transition-all ${selectedHabitId && selectedDate ? (isLight ? 'text-gray-700 hover:bg-red-50 hover:text-red-600' : 'text-gray-300 hover:bg-red-500/10 hover:text-red-500') : (isLight ? 'text-gray-400' : 'text-gray-700')}`}><XCircle size={14} /><span>{L.mainActionFail}</span></button>
          </div>
        </div>
      </div>
      )}
    </div>
  );
};

export default MainContent;
