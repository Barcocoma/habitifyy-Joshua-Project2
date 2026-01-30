
import React, { useState, useRef, useEffect } from 'react';
import { 
  Plus, Flame, Check, SkipForward, XCircle, 
  ChevronDown, ChevronRight, Smile, ListFilter
} from 'lucide-react';
import { Habit, MoodValue } from '../types';
import { SortOption } from '../App';

interface MainContentProps {
  habits: Habit[];
  onAddHabitClick: () => void;
  onAddBadHabitClick: () => void;
  onLogMoodClick: () => void;
  onHabitClick: (id: string) => void;
  selectedHabitId: string | null;
  onSelectHabit: (id: string | null) => void;
  onUpdateStatus: (id: string, status: 'completed' | 'skipped' | 'failed') => void;
  habitLogs: Record<string, 'completed' | 'skipped' | 'failed'>;
  currentTimeOfDay: string;
  viewMode?: 'Grid' | 'List';
  theme?: 'light' | 'dark';
  journalName?: string;
  firstDayOfWeek?: 'Sunday' | 'Monday';
  sortOption: SortOption;
  onSortChange: (option: SortOption) => void;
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
  habitLogs,
  currentTimeOfDay,
  viewMode = 'List',
  theme = 'dark',
  journalName = '',
  sortOption,
  onSortChange
}) => {
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);
  const [isSortMenuOpen, setIsSortMenuOpen] = useState(false);
  const [isAlphabeticalHovered, setIsAlphabeticalHovered] = useState(false);
  const [isMoodSubMenuOpen, setIsMoodSubMenuOpen] = useState(false);
  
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
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isLight = theme === 'light';
  const bgClass = isLight ? 'bg-white' : 'bg-[#121212]';
  const borderClass = isLight ? 'border-gray-200' : 'border-[#1f1f1f]';
  const textClass = isLight ? 'text-gray-900' : 'text-white';

  const dates = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    return d;
  });

  const getDayInitial = (date: Date) => ['S', 'M', 'T', 'W', 'T', 'F', 'S'][date.getDay()];
  const isToday = (date: Date) => {
    const today = new Date();
    return date.getDate() === today.getDate() && date.getMonth() === today.getMonth();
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
      <div className={`flex border-b ${borderClass} sticky top-0 z-30 bg-[#121212]`}>
        <div className={`w-[200px] md:w-[240px] flex items-center px-6 py-4 border-r ${borderClass} sticky left-0 z-10 bg-[#121212]`}>
          <div className="flex items-center space-x-3">
            <h2 className={`text-xs md:text-sm font-bold tracking-tight ${textClass}`}>
              {journalName || (currentTimeOfDay.startsWith('area:') ? currentTimeOfDay.replace('area:', '') : currentTimeOfDay)}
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

        <div className="flex-1 flex overflow-hidden">
          {dates.map((date, i) => (
            <div 
              key={i} 
              className={`flex-1 min-w-[45px] md:min-w-[50px] flex flex-col items-center justify-center py-2 border-r ${borderClass} last:border-r-0 ${isToday(date) ? 'text-[#3b66d4]' : 'text-gray-500'}`}
            >
              <span className="text-[9px] font-bold uppercase mb-0.5 whitespace-nowrap">
                {isToday(date) ? '• Today' : `${getDayInitial(date)} ${date.getDate()}`}
              </span>
            </div>
          ))}
        </div>
        <div className={`w-[60px] md:w-[80px] flex items-center justify-center border-l ${borderClass}`}>
           <Flame size={16} className="text-gray-700" />
        </div>
      </div>

      <div className="flex-1 overflow-x-auto bg-[#121212]">
        {habits.map((habit) => {
          const currentStatus = habitLogs[habit.id];
          const isSelected = selectedHabitId === habit.id;
          return (
            <div key={habit.id} className={`flex border-b ${borderClass} transition-colors ${isSelected ? 'bg-[#3b66d4]/10' : 'hover:bg-white/5'}`}>
              <div onClick={() => onHabitClick(habit.id)} className={`w-[200px] md:w-[240px] px-6 py-4 border-r ${borderClass} flex items-center cursor-pointer sticky left-0 z-10 bg-[#121212]`}>
                <span className={`text-[11px] md:text-xs font-bold ${isSelected ? 'text-[#3b66d4]' : 'text-gray-300'} truncate`}>{habit.name}</span>
              </div>
              <div className="flex-1 flex overflow-hidden">
                {dates.map((date, i) => (
                  <div key={i} onClick={() => onSelectHabit(habit.id)} className={`flex-1 min-w-[45px] md:min-w-[50px] border-r ${borderClass} last:border-r-0 flex items-center justify-center cursor-pointer`}>
                    {isToday(date) && currentStatus ? <div className={`w-full h-full flex items-center justify-center ${currentStatus === 'completed' ? 'bg-[#3b66d4]' : currentStatus === 'skipped' ? 'bg-gray-800 opacity-50' : 'bg-red-500/20'}`}>{renderStatusIcon(currentStatus)}</div> : null}
                  </div>
                ))}
              </div>
              <div className="w-[60px] md:w-[80px] flex items-center justify-center space-x-1"><Flame size={14} className="text-gray-800" /><span className="text-[11px] text-gray-700">0</span></div>
            </div>
          );
        })}

        <div onClick={() => onAddHabitClick()} className={`flex border-b ${borderClass} hover:bg-white/5 cursor-pointer transition-colors`}>
          <div className={`w-[200px] md:w-[240px] px-6 py-4 border-r ${borderClass} flex items-center space-x-4 sticky left-0 bg-[#121212]`}>
            <div className="w-5 h-5 flex items-center justify-center text-[#3b66d4] border border-[#3b66d4]/30 rounded">
              <Plus size={14} strokeWidth={3} />
            </div>
            <span className="text-[11px] md:text-xs font-medium text-[#3b66d4]">Add habit</span>
          </div>
          <div className="flex-1 flex overflow-hidden">
             {dates.map((_, i) => <div key={i} className={`flex-1 min-w-[45px] md:min-w-[50px] border-r ${borderClass} last:border-r-0`}></div>)}
          </div>
          <div className={`w-[60px] md:w-[80px] bg-[#121212]`}></div>
        </div>

        {Array.from({ length: Math.max(0, 15 - habits.length) }).map((_, rowIndex) => (
          <div key={rowIndex} className={`flex border-b ${borderClass}`}>
            <div className={`w-[200px] md:w-[240px] px-6 py-4 border-r ${borderClass} sticky left-0 bg-[#121212]`}></div>
            <div className="flex-1 flex overflow-hidden">
               {dates.map((_, i) => <div key={i} className={`flex-1 min-w-[45px] md:min-w-[50px] border-r ${borderClass} last:border-r-0`}></div>)}
            </div>
            <div className={`w-[60px] md:w-[80px] bg-[#121212]`}></div>
          </div>
        ))}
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
        <div className="flex items-center justify-between">
           <h2 className="text-sm font-bold text-white uppercase">{journalName || currentTimeOfDay}</h2>
           <div className="relative" ref={sortRef}>
             <button 
               onClick={() => setIsSortMenuOpen(!isSortMenuOpen)} 
               className={`p-1 transition-colors ${isSortMenuOpen ? 'text-white' : 'text-gray-600 hover:text-white'}`}
             >
               <ListFilter size={18} /> 
             </button>
             {isSortMenuOpen && renderSortMenu()}
           </div>
        </div>
        <div className="space-y-2">
           {habits.map(habit => (
             <div key={habit.id} onClick={() => onSelectHabit(habit.id)} className={`flex items-center space-x-4 p-4 rounded-xl cursor-pointer transition-all ${selectedHabitId === habit.id ? 'bg-[#3b66d4]/10 ring-1 ring-[#3b66d4]' : 'hover:bg-white/5'}`}>
               <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center ${habitLogs[habit.id] === 'completed' ? 'bg-[#3b66d4] border-[#3b66d4]' : 'border-gray-800 bg-white/5'}`}>
                 {habitLogs[habit.id] ? renderStatusIcon(habitLogs[habit.id]!) : <span className="text-[10px] font-black text-gray-700">1</span>}
               </div>
               <div className="flex-1"><p className={`text-sm font-bold ${habitLogs[habit.id] === 'completed' ? 'line-through opacity-50' : 'text-gray-300'}`}>{habit.name}</p></div>
             </div>
           ))}
        </div>
      </div>
    );
  };

  const handleAction = (status: 'completed' | 'skipped' | 'failed') => {
    if (selectedHabitId) {
      onUpdateStatus(selectedHabitId, status);
      onSelectHabit(null);
    }
  };

  return (
    <div className={`h-full flex flex-col ${bgClass} relative overflow-hidden`}>
      <div className="flex-1 overflow-auto">
        {viewMode === 'Grid' ? renderGridView() : renderListView()}
      </div>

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
                          onLogMoodClick();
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
          <span className="text-[9px] text-gray-700 font-black uppercase tracking-widest mr-4">{selectedHabitId ? '1 selected' : 'Nothing selected'}</span>
          <div className={`flex items-center bg-[#1a1a1a] rounded-xl border ${borderClass} overflow-hidden`}>
            <button onClick={() => handleAction('completed')} disabled={!selectedHabitId} className={`px-6 py-3 flex items-center space-x-2 text-[10px] font-black uppercase transition-all ${selectedHabitId ? 'text-gray-300 hover:bg-green-500/10 hover:text-green-500' : 'text-gray-700'} border-r ${borderClass}`}><Check size={14} /><span>Complete</span></button>
            <button onClick={() => handleAction('skipped')} disabled={!selectedHabitId} className={`px-6 py-3 flex items-center space-x-2 text-[10px] font-black uppercase transition-all ${selectedHabitId ? 'text-gray-300 hover:bg-blue-500/10 hover:text-blue-500' : 'text-gray-700'} border-r ${borderClass}`}><SkipForward size={14} /><span>Skip</span></button>
            <button onClick={() => handleAction('failed')} disabled={!selectedHabitId} className={`px-6 py-3 flex items-center space-x-2 text-[10px] font-black uppercase transition-all ${selectedHabitId ? 'text-gray-300 hover:bg-red-500/10 hover:text-red-500' : 'text-gray-700'}`}><XCircle size={14} /><span>Fail</span></button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainContent;
