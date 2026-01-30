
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

const ManageHabitsView: React.FC<ManageHabitsViewProps> = ({ habits, timeSlots, areas, theme, onHabitClick }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<string>('Active');
  
  const isLight = theme === 'light';
  const borderClass = isLight ? 'border-gray-200' : 'border-gray-800';
  const textClass = isLight ? 'text-gray-900' : 'text-white';
  const mutedTextClass = isLight ? 'text-gray-500' : 'text-gray-400';

  const stats = useMemo(() => {
    return {
      active: habits.length,
      archived: 0,
      anyTime: habits.length,
      timeSlots: timeSlots.map(slot => ({
        id: slot.id,
        label: slot.label,
        count: habits.filter(h => h.timeOfDay.includes(slot.label as any)).length
      })),
      areas: areas.map(area => ({
        label: area,
        count: habits.filter(h => h.area === area).length
      })),
      uncategorized: habits.filter(h => !h.area || h.area === 'General').length
    };
  }, [habits, timeSlots, areas]);

  const filteredHabits = useMemo(() => {
    return habits.filter(h => 
      h.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [habits, searchQuery]);

  return (
    <div className="h-full flex animate-in fade-in duration-500">
      <div className={`w-[320px] border-r ${borderClass} flex flex-col bg-[#121212]`}>
        <div className={`px-6 h-16 flex items-center border-b ${borderClass}`}>
          <h2 className="text-sm font-black tracking-tight text-white uppercase">Manage Habits</h2>
        </div>
        <div className="flex-1 overflow-y-auto p-3">
          {/* Fix: Usage of NavItem and SectionTitle with updated props to resolve TS errors */}
          <NavItem id="Active" icon={<Archive size={16} />} label="Active" count={stats.active} activeFilter={activeFilter} onSelect={setActiveFilter} isLight={isLight} />
          <NavItem id="Archived" icon={<Archive size={16} />} label="Archived" count={stats.archived} activeFilter={activeFilter} onSelect={setActiveFilter} isLight={isLight} />
          
          <SectionTitle isLight={isLight}>Time of Day</SectionTitle>
          <NavItem id="any-time" icon={<Clock size={16} />} label="Any Time" count={stats.anyTime} activeFilter={activeFilter} onSelect={setActiveFilter} isLight={isLight} />
          {timeSlots.map(slot => {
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

      <div className="flex-1 flex flex-col bg-[#121212]">
        <div className={`px-6 h-16 flex items-center justify-between border-b ${borderClass}`}>
          <h2 className="text-sm font-black tracking-tight text-white uppercase">Habits</h2>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600" size={14} />
            <input 
              type="text" 
              placeholder="Search" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#1a1a1a] border border-gray-800 rounded-lg py-1.5 pl-9 pr-3 text-xs text-white outline-none focus:border-gray-700 transition-colors"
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
                      <p className="text-[10px] text-gray-600 font-bold uppercase mt-0.5">{habit.area}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                       <p className="text-[10px] text-gray-600 font-black uppercase">Current Streak</p>
                       <p className="text-xs font-bold text-orange-500">0</p>
                    </div>
                    <Filter size={14} className="text-gray-700 opacity-0 group-hover:opacity-100 transition-opacity" />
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
