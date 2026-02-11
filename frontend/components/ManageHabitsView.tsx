
import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Sun, 
  CloudSun, 
  Moon, 
  Folder, 
  Archive, 
  CheckCircle2,
  Clock,
  LayoutGrid,
  Filter
} from 'lucide-react';
import { Habit } from '../types';
import { TimeSlot } from '../App';

interface ManageHabitsViewProps {
  habits: Habit[];
  timeSlots: TimeSlot[];
  areas: string[];
  theme: 'light' | 'dark';
  onHabitClick: (id: string) => void;
  habitLogs: Record<string, 'completed' | 'skipped' | 'failed'>;
  onArchiveHabit?: (habit: Habit) => void;
  onUnarchiveHabit?: (habit: Habit) => void;
}

const IconMap = {
  Sun: Sun,
  CloudSun: CloudSun,
  Moon: Moon
};

// Define props interface for NavItem to include key (implicitly handled by React.FC) and explicit prop types
interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  count: number;
  id: string;
  activeFilter: string;
  onSelect: (id: string) => void;
  isLight: boolean;
}

// Moved outside ManageHabitsView to prevent re-definition on every render and fix inference issues
const NavItem: React.FC<NavItemProps> = ({ icon, label, count, id, activeFilter, onSelect, isLight }) => {
  const isActive = activeFilter === id;
  return (
    <button 
      onClick={() => onSelect(id)}
      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-all text-sm font-medium mb-0.5 group ${
        isActive 
          ? 'bg-[#3b66d4] text-white shadow-lg' 
          : `${isLight ? 'hover:bg-gray-100 text-gray-700' : 'hover:bg-gray-800 text-gray-400'}`
      }`}
    >
      <div className="flex items-center space-x-3">
        <div className={isActive ? 'text-white' : 'text-gray-500 group-hover:text-gray-300'}>
          {icon}
        </div>
        <span>{label}</span>
      </div>
      <span className={`text-[10px] font-bold ${isActive ? 'text-white/80' : 'text-gray-600'}`}>
        {count}
      </span>
    </button>
  );
};

// Define props interface for SectionTitle to fix children-related TypeScript errors
interface SectionTitleProps {
  children: React.ReactNode;
  isLight: boolean;
}

const SectionTitle: React.FC<SectionTitleProps> = ({ children, isLight }) => (
  <p className={`text-[10px] font-bold ${isLight ? 'text-gray-400' : 'text-gray-600'} uppercase tracking-widest px-3 pt-6 pb-2`}>
    {children}
  </p>
);

const ManageHabitsView: React.FC<ManageHabitsViewProps> = ({
  habits,
  timeSlots,
  areas,
  theme,
  onHabitClick,
  habitLogs,
  onArchiveHabit,
  onUnarchiveHabit,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<string>('Active');
  
  const isLight = theme === 'light';
  const borderClass = isLight ? 'border-gray-200' : 'border-gray-800';
  const textClass = isLight ? 'text-gray-900' : 'text-white';
  const mutedTextClass = isLight ? 'text-gray-500' : 'text-gray-400';

  // --- Helpers reused from main views to keep streak logic consistent ---
  const formatDateString = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const parseStartDate = (startDateStr: string): Date | null => {
    try {
      const parts = startDateStr.split('/').map(s => s.trim());
      if (parts.length === 3) {
        const month = parseInt(parts[0]) - 1; // JS months 0-indexed
        const day = parseInt(parts[1]);
        const year = parseInt(parts[2]);
        return new Date(year, month, day);
      }
    } catch (e) {
      console.error('Error parsing start date in ManageHabitsView:', e);
    }
    return null;
  };

  const isDateScheduled = (habit: Habit, date: Date): boolean => {
    const startDate = parseStartDate(habit.startDate);
    if (!startDate) return false;

    const checkDate = new Date(date);
    checkDate.setHours(0, 0, 0, 0);
    startDate.setHours(0, 0, 0, 0);
    if (checkDate < startDate) return false;

    const repeat = habit.repeat;
    const dayOfWeek = date.getDay();

    if (repeat.includes('Daily')) {
      if (repeat.includes('Every Day')) {
        return true;
      } else if (repeat.includes('Weekdays')) {
        return dayOfWeek >= 1 && dayOfWeek <= 5;
      } else if (repeat.includes('Weekends')) {
        return dayOfWeek === 0 || dayOfWeek === 6;
      }
    } else if (repeat.includes('Weekly')) {
      return dayOfWeek === startDate.getDay();
    } else if (repeat.includes('Monthly')) {
      return date.getDate() === startDate.getDate();
    }

    return true;
  };

  const calculateStreakForHabit = (habit: Habit): number => {
    let streak = 0;
    let foundCompleted = false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < 365; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() - i);

      if (!isDateScheduled(habit, checkDate)) {
        continue;
      }

      const dateString = formatDateString(checkDate);
      const logKey = `${habit.id}-${dateString}`;
      const status = habitLogs[logKey];

      if (status === 'completed') {
        streak++;
        foundCompleted = true;
      } else if (!status && i === 0) {
        // today's scheduled day but still pending – don't break streak
        continue;
      } else {
        if (i === 0) {
          return foundCompleted ? streak : 0;
        }
        break;
      }
    }

    return foundCompleted && streak === 0 ? 1 : streak;
  };

  const stats = useMemo(() => {
    const archivedHabits = habits.filter(h => h.area === 'Archived');
    const activeHabits = habits.filter(h => h.area !== 'Archived');
    return {
      active: activeHabits.length,
      archived: archivedHabits.length,
      anyTime: activeHabits.length,
      timeSlots: timeSlots.map(slot => ({
        id: slot.id,
        label: slot.label,
        count: activeHabits.filter(h => h.timeOfDay.includes(slot.label as any)).length
      })),
      areas: areas.map(area => ({
        label: area,
        count: activeHabits.filter(h => h.area === area).length
      })),
      uncategorized: activeHabits.filter(h => !h.area || h.area === 'General').length
    };
  }, [habits, timeSlots, areas]);

  const filteredHabits = useMemo(() => {
    let filtered = habits;

    // Filter by active filter (time slot, area, etc.)
    if (activeFilter === 'Active') {
      // Show non-archived habits only
      filtered = habits.filter(h => h.area !== 'Archived');
    } else if (activeFilter === 'Archived') {
      // Show archived habits (area === 'Archived')
      filtered = habits.filter(h => h.area === 'Archived');
    } else if (activeFilter === 'any-time') {
      // Show all non-archived habits
      filtered = habits.filter(h => h.area !== 'Archived');
    } else if (activeFilter.startsWith('area:')) {
      // Filter by area (exclude archived)
      const areaName = activeFilter.replace('area:', '');
      filtered = habits.filter(h => h.area === areaName && h.area !== 'Archived');
    } else if (activeFilter === 'uncategorized') {
      // Filter uncategorized habits
      filtered = habits.filter(h => !h.area || h.area === 'General');
    } else {
      // Filter by time slot
      const selectedSlot = timeSlots.find(slot => slot.id === activeFilter);
      if (selectedSlot) {
        filtered = habits.filter(h => h.timeOfDay.includes(selectedSlot.label as any));
      }
    }

    // Then filter by search query
    if (searchQuery) {
      filtered = filtered.filter(h => 
        h.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return filtered;
  }, [habits, searchQuery, activeFilter, timeSlots]);

  return (
    <div className="h-full flex animate-in fade-in duration-500">
      <div className={`w-[320px] border-r ${borderClass} flex flex-col ${isLight ? 'bg-white' : 'bg-[#121212]'}`}>
        <div className={`px-6 h-16 flex items-center border-b ${borderClass}`}>
          <h2 className="text-sm font-black tracking-tight text-white uppercase">Manage Habits</h2>
        </div>
        <div className="flex-1 overflow-y-auto p-3">
          {/* Fix: Usage of NavItem and SectionTitle with updated props to resolve TS errors */}
          <NavItem id="Active" icon={<Archive size={16} />} label="Active" count={stats.active} activeFilter={activeFilter} onSelect={setActiveFilter} isLight={isLight} />
          <NavItem id="Archived" icon={<Archive size={16} />} label="Archived" count={stats.archived} activeFilter={activeFilter} onSelect={setActiveFilter} isLight={isLight} />
          
          <SectionTitle isLight={isLight}>Time of Day</SectionTitle>
          <NavItem id="any-time" icon={<Clock size={16} />} label="Any Time" count={stats.anyTime} activeFilter={activeFilter} onSelect={setActiveFilter} isLight={isLight} />
          {timeSlots
            .filter(slot => slot.label && slot.label.trim() !== '') // Only filter out empty labels
            .map(slot => {
              const Icon = IconMap[slot.icon as keyof typeof IconMap];
              const slotStat = stats.timeSlots.find(s => s.id === slot.id);
              return (
                <NavItem 
                  key={slot.id} 
                  id={slot.id} 
                  icon={<Icon size={16} />} 
                  label={slot.label} 
                  count={slotStat?.count || 0} 
                  activeFilter={activeFilter}
                  onSelect={setActiveFilter}
                  isLight={isLight}
                />
              );
            })}

          <SectionTitle isLight={isLight}>Areas</SectionTitle>
          <NavItem id="uncategorized" icon={<Folder size={16} />} label="Uncategorized" count={stats.uncategorized} activeFilter={activeFilter} onSelect={setActiveFilter} isLight={isLight} />
          {stats.areas.map(area => (
            <NavItem 
              key={area.label} 
              id={`area:${area.label}`} 
              icon={<Folder size={16} />} 
              label={area.label} 
              count={area.count} 
              activeFilter={activeFilter}
              onSelect={setActiveFilter}
              isLight={isLight}
            />
          ))}
        </div>
      </div>

      <div className={`flex-1 flex flex-col ${isLight ? 'bg-white' : 'bg-[#121212]'}`}>
        <div className={`px-6 h-16 flex items-center justify-between border-b ${borderClass}`}>
          <h2 className="text-sm font-black tracking-tight text-white uppercase">Habits</h2>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600" size={14} />
            <input 
              type="text" 
              placeholder="Search" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full ${isLight ? 'bg-white border border-gray-300 text-gray-900' : 'bg-[#1a1a1a] border border-gray-800 text-white'} rounded-lg py-1.5 pl-9 pr-3 text-xs outline-none ${isLight ? 'focus:border-gray-400' : 'focus:border-gray-700'} transition-colors`}
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {filteredHabits.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center space-y-4 opacity-30">
              <LayoutGrid size={48} className="text-gray-500" />
              <p className="text-sm font-bold">No habits found</p>
            </div>
          ) : (
            <div className="p-2">
              {filteredHabits.map((habit) => (
                <div
                  key={habit.id}
                  onClick={() => onHabitClick(habit.id)}
                  className="flex items-center justify-between p-4 rounded-xl hover:bg-white/5 transition-all group cursor-pointer"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-8 h-8 rounded-lg bg-white/5 border border-gray-800 flex items-center justify-center text-gray-500">
                      <LayoutGrid size={16} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">{habit.name}</p>
                      <p className="text-[10px] text-gray-600 font-bold uppercase mt-0.5">
                        {habit.area}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="text-right mr-2">
                      <p className="text-[10px] text-gray-600 font-black uppercase">
                        Current Streak
                      </p>
                      <p className="text-xs font-bold text-orange-500">
                        {calculateStreakForHabit(habit)}
                      </p>
                    </div>
                    {habit.area === 'Archived' && onUnarchiveHabit ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onUnarchiveHabit(habit);
                        }}
                        className="px-3 py-1 text-[10px] font-bold rounded-lg border border-emerald-500/60 text-emerald-400 hover:bg-emerald-500/10 transition-colors"
                      >
                        Unarchive
                      </button>
                    ) : onArchiveHabit ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onArchiveHabit(habit);
                        }}
                        className="px-3 py-1 text-[10px] font-bold rounded-lg border border-yellow-500/50 text-yellow-300 hover:bg-yellow-500/10 transition-colors"
                      >
                        Archive
                      </button>
                    ) : null}
                    <Filter
                      size={14}
                      className="text-gray-700 opacity-0 group-hover:opacity-100 transition-opacity"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ManageHabitsView;
