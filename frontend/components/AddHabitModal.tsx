
import React, { useState, useEffect } from 'react';
import { 
  X, HelpCircle, Wand2, Calendar, Bell, Folder, 
  CheckSquare, Search, ChevronRight, Target, Flag,
  RefreshCw, Sun, CircleSlash, ListTodo, CornerDownLeft
} from 'lucide-react';
import { Habit, TimeOfDay } from '../types';
import { FITBIT_POPULAR, FITBIT_OTHER, STRAVA_POPULAR, STRAVA_OTHER } from '../constants';

interface AddHabitModalProps {
  type: 'Good' | 'Bad';
  onClose: () => void;
  onSave: (habit: Habit) => void;
}

type Tab = 'New Habit' | 'Fitbit' | 'Strava';
type BadMode = 'Quit' | 'Limit';

const AddHabitModal: React.FC<AddHabitModalProps> = ({ type, onClose, onSave }) => {
  const [activeTab, setActiveTab] = useState<Tab>('New Habit');
  const [badMode, setBadMode] = useState<BadMode>('Limit');
  const [name, setName] = useState('');
  const [repeat, setRepeat] = useState('Daily');
  const [repeatSub, setRepeatSub] = useState('Every Day');
  const [goalValue, setGoalValue] = useState(1);
  const [goalUnit, setGoalUnit] = useState('times');
  const [goalFreq, setGoalFreq] = useState('per day');
  const [selectedTimes, setSelectedTimes] = useState<TimeOfDay[]>(['Morning', 'Afternoon', 'Evening']);
  const [startDate, setStartDate] = useState('1 / 28 / 2026');
  const [endCondition, setEndCondition] = useState('Never');
  const [reminders, setReminders] = useState<string[]>(['09:00']);
  const [area, setArea] = useState('');
  const [checklist, setChecklist] = useState<string[]>([]);
  const [newChecklistItem, setNewChecklistItem] = useState('');

  useEffect(() => {
    if (type === 'Bad') {
      setBadMode('Limit');
    }
  }, [type]);

  const handleSave = () => {
    if (!name.trim() && activeTab === 'New Habit') return;
    
    const newHabit: Habit = {
      id: Math.random().toString(36).substr(2, 9),
      name: activeTab === 'New Habit' ? name : `${activeTab} Activity`,
      type,
      repeat: type === 'Good' ? `${repeat} - ${repeatSub}` : 'Daily',
      goal: { 
        value: type === 'Bad' && badMode === 'Quit' ? 0 : goalValue, 
        unit: goalUnit, 
        frequency: goalFreq 
      },
      timeOfDay: selectedTimes,
      startDate,
      endCondition,
      reminders,
      area: area || 'General',
      checklist,
      integration: activeTab !== 'New Habit' ? activeTab as 'Fitbit' | 'Strava' : undefined
    };
    onSave(newHabit);
  };

  const toggleTimeOfDay = (t: TimeOfDay) => {
    if (selectedTimes.includes(t)) {
      setSelectedTimes(selectedTimes.filter(item => item !== t));
    } else {
      setSelectedTimes([...selectedTimes, t]);
    }
  };

  const addChecklistItem = () => {
    if (newChecklistItem.trim()) {
      setChecklist([...checklist, newChecklistItem.trim()]);
      setNewChecklistItem('');
    }
  };

  const removeReminder = (index: number) => {
    setReminders(reminders.filter((_, i) => i !== index));
  };

  const renderNewHabitTab = () => (
    <div className="flex flex-col text-gray-200">
      <div className="flex items-center px-4 md:px-6 py-6 border-b border-[#1a1a1a] bg-[#121212] sticky top-0 z-10">
        <div className="mr-3 md:mr-4">
          <div className="w-8 h-8 rounded-full bg-[#0095b6]/20 flex items-center justify-center">
            <HelpCircle size={18} className="text-[#0095b6]" />
          </div>
        </div>
        <input 
          type="text" 
          placeholder="Enter Habit Name" 
          className="bg-transparent border-none outline-none flex-1 text-lg md:text-2xl font-medium placeholder-gray-700 min-w-0"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
        />
        
        {type === 'Bad' ? (
          <div className="flex bg-[#1a1a1a] rounded-lg p-0.5 border border-gray-800 ml-2">
            <button 
              onClick={() => setBadMode('Quit')}
              className={`px-2 md:px-4 py-1.5 text-[10px] md:text-xs font-bold rounded-md transition-all ${badMode === 'Quit' ? 'bg-[#2a2a2a] text-white shadow-sm' : 'text-gray-500 hover:text-gray-300'}`}
            >
              Quit
            </button>
            <button 
              onClick={() => setBadMode('Limit')}
              className={`px-2 md:px-4 py-1.5 text-[10px] md:text-xs font-bold rounded-md transition-all ${badMode === 'Limit' ? 'bg-[#2a2a2a] text-white shadow-sm' : 'text-gray-500 hover:text-gray-300'}`}
            >
              Limit
            </button>
          </div>
        ) : (
          <button className="flex items-center space-x-1 px-2 md:px-3 py-1 text-[#ff00ff] hover:bg-[#ff00ff]/10 rounded-md transition-colors font-medium text-sm ml-2">
            <Wand2 size={16} />
            <span className="hidden md:inline">Magic Fill</span>
          </button>
        )}
      </div>

      <div className="divide-y divide-[#1a1a1a]">
        {(type === 'Good' || (type === 'Bad' && badMode === 'Limit')) && (
          <div className="flex flex-col md:flex-row md:items-center px-4 md:px-6 py-5 group gap-3">
            <div className="flex items-center space-x-3 md:w-56">
              <div className="w-10 flex-shrink-0">
                <Target size={20} className="text-gray-200" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-gray-100">Goal</span>
                {type === 'Bad' && <span className="text-[10px] text-gray-500 font-semibold">No more than</span>}
              </div>
            </div>
            <div className="flex-1 flex space-x-2">
              <input 
                type="number" 
                value={goalValue}
                onChange={(e) => setGoalValue(parseInt(e.target.value) || 0)}
                className="w-16 md:w-32 bg-[#1a1a1a] border border-gray-800 rounded-md p-2.5 text-sm outline-none text-left"
              />
              <div className="relative flex-1">
                <select 
                  value={goalUnit}
                  onChange={(e) => setGoalUnit(e.target.value)}
                  className="w-full bg-[#1a1a1a] border border-gray-800 rounded-md p-2.5 text-sm outline-none hover:border-gray-600 appearance-none cursor-pointer"
                >
                  <option>times</option>
                  <option>ml</option>
                  <option>minutes</option>
                  <option>pages</option>
                </select>
                <ChevronRight size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 rotate-90 pointer-events-none" />
              </div>
              <div className="relative flex-1">
                <select 
                  value={goalFreq}
                  onChange={(e) => setGoalFreq(e.target.value)}
                  className="w-full bg-[#1a1a1a] border border-gray-800 rounded-md p-2.5 text-sm outline-none hover:border-gray-600 appearance-none cursor-pointer"
                >
                  <option>per day</option>
                  <option>per week</option>
                  <option>per month</option>
                </select>
                <ChevronRight size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 rotate-90 pointer-events-none" />
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col md:flex-row md:items-center px-4 md:px-6 py-5 group gap-3">
          <div className="flex items-center space-x-3 md:w-56">
            <div className="w-10 flex-shrink-0">
              <Flag size={20} className="text-gray-200" />
            </div>
            <div className="text-sm font-bold text-gray-100">Start Date</div>
          </div>
          <div className="flex-1 relative">
            <input 
              type="text" 
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-[#1a1a1a] border border-gray-800 rounded-md p-2.5 text-sm outline-none text-left font-medium"
            />
            <Calendar size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
          </div>
        </div>

        {type === 'Good' && (
          <>
            <div className="flex flex-col md:flex-row md:items-center px-4 md:px-6 py-5 group gap-3">
              <div className="flex items-center space-x-3 md:w-56">
                <div className="w-10 flex-shrink-0">
                  <RefreshCw size={20} className="text-gray-400 group-hover:text-blue-400 transition-colors" />
                </div>
                <div className="text-sm font-bold text-gray-100">Repeat</div>
              </div>
              <div className="flex-1 flex space-x-2">
                <select 
                  value={repeat}
                  onChange={(e) => setRepeat(e.target.value)}
                  className="flex-1 bg-[#1a1a1a] border border-gray-800 rounded-md p-2.5 text-sm outline-none hover:border-gray-600 appearance-none text-center cursor-pointer"
                >
                  <option>Daily</option>
                  <option>Weekly</option>
                  <option>Monthly</option>
                </select>
                <select 
                  value={repeatSub}
                  onChange={(e) => setRepeatSub(e.target.value)}
                  className="flex-1 bg-[#1a1a1a] border border-gray-800 rounded-md p-2.5 text-sm outline-none hover:border-gray-600 appearance-none text-center cursor-pointer"
                >
                  <option>Every Day</option>
                  <option>Weekdays</option>
                  <option>Weekends</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col md:flex-row md:items-center px-4 md:px-6 py-5 group gap-3">
              <div className="flex items-center space-x-3 md:w-56">
                <div className="w-10 flex-shrink-0">
                  <Sun size={20} className="text-gray-400 group-hover:text-blue-400 transition-colors" />
                </div>
                <div className="text-sm font-bold text-gray-100">Time of Day</div>
              </div>
              <div className="flex-1 flex flex-wrap gap-4 md:gap-6">
                {(['Morning', 'Afternoon', 'Evening'] as TimeOfDay[]).map((time) => (
                  <label key={time} className="flex items-center space-x-2 cursor-pointer group/label">
                    <input 
                      type="checkbox" 
                      checked={selectedTimes.includes(time)}
                      onChange={() => toggleTimeOfDay(time)}
                      className="w-4 h-4 rounded bg-[#1a1a1a] border-gray-700 text-[#0095b6] focus:ring-0 focus:ring-offset-0"
                    />
                    <span className={`text-sm ${selectedTimes.includes(time) ? 'text-gray-100' : 'text-gray-500'} group-hover/label:text-gray-300`}>
                      {time}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex flex-col md:flex-row md:items-center px-4 md:px-6 py-5 group gap-3">
              <div className="flex items-center space-x-3 md:w-56">
                <div className="w-10 flex-shrink-0">
                  <CircleSlash size={20} className="text-gray-400 group-hover:text-blue-400 transition-colors" />
                </div>
                <div className="text-sm font-bold text-gray-100">End Condition</div>
              </div>
              <div className="flex-1">
                <select 
                  value={endCondition}
                  onChange={(e) => setEndCondition(e.target.value)}
                  className="w-full bg-[#1a1a1a] border border-gray-800 rounded-md p-2.5 text-sm outline-none hover:border-gray-600 appearance-none text-left cursor-pointer"
                >
                  <option>Never</option>
                  <option>On Date</option>
                  <option>After some times</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col md:flex-row md:items-center px-4 md:px-6 py-5 group gap-3">
              <div className="flex items-center space-x-3 md:w-56">
                <div className="w-10 flex-shrink-0">
                  <Bell size={20} className="text-gray-400 group-hover:text-blue-400 transition-colors" />
                </div>
                <div className="text-sm font-bold text-gray-100">Reminders</div>
              </div>
              <div className="flex-1 flex flex-wrap items-center gap-2">
                {reminders.map((rem, i) => (
                  <div key={i} className="flex items-center bg-[#1a1a1a] border border-gray-800 rounded-md px-2 py-1 space-x-2">
                    <div className="flex items-center space-x-1">
                      <Calendar size={12} className="text-gray-500" />
                      <span className="text-xs">{rem}</span>
                    </div>
                    <button onClick={() => removeReminder(i)} className="text-gray-500 hover:text-white">
                      <X size={12} />
                    </button>
                  </div>
                ))}
                <button className="text-xs text-gray-500 hover:text-gray-300 transition-colors font-medium">
                  Add New Reminder
                </button>
              </div>
            </div>

            <div className="flex flex-col md:flex-row md:items-center px-4 md:px-6 py-5 group gap-3">
              <div className="flex items-center space-x-3 md:w-56">
                <div className="w-10 flex-shrink-0">
                  <Folder size={20} className="text-gray-400 group-hover:text-blue-400 transition-colors" />
                </div>
                <div className="text-sm font-bold text-gray-100">Area</div>
              </div>
              <div className="flex-1">
                <input 
                  type="text" 
                  placeholder="Select areas" 
                  className="w-full bg-[#1a1a1a] border border-gray-800 rounded-md p-2.5 text-sm outline-none placeholder-gray-700"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-col md:flex-row md:items-center px-4 md:px-6 py-5 group gap-3">
              <div className="flex items-center space-x-3 md:w-56">
                <div className="w-10 flex-shrink-0">
                  <ListTodo size={20} className="text-gray-400 group-hover:text-blue-400 transition-colors" />
                </div>
                <div className="text-sm font-bold text-gray-100">Checklist</div>
              </div>
              <div className="flex-1 relative">
                <input 
                  type="text" 
                  placeholder="Add New Checklist" 
                  className="w-full bg-[#1a1a1a] border border-gray-800 rounded-md p-2.5 text-sm outline-none placeholder-gray-700 pr-10"
                  value={newChecklistItem}
                  onChange={(e) => setNewChecklistItem(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addChecklistItem()}
                />
                <button 
                  onClick={addChecklistItem}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                >
                  <CornerDownLeft size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );

  const renderIntegrationTab = (platform: 'Fitbit' | 'Strava') => {
    const popular = platform === 'Fitbit' ? FITBIT_POPULAR : STRAVA_POPULAR;
    const other = platform === 'Fitbit' ? FITBIT_OTHER : STRAVA_OTHER;

    return (
      <div className="p-4 md:p-6 space-y-6 bg-[#121212]">
        <div className="flex items-center space-x-3">
          <div className="p-1 rounded bg-[#1a1a1a] border border-gray-800">
             <img 
               src={platform === 'Fitbit' ? 'https://upload.wikimedia.org/wikipedia/commons/e/e0/Fitbit_logo.svg' : 'https://upload.wikimedia.org/wikipedia/commons/a/aa/Strava_Logo.svg'} 
               className="w-6 h-6" 
               alt={platform} 
             />
          </div>
          <h3 className="text-lg font-bold">Select {platform} Activity</h3>
        </div>

        <div className="space-y-4">
          <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Most Popular Activities</p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {popular.map((item) => (
              <button 
                key={item.id}
                onClick={() => setName(`${platform}: ${item.name}`)}
                className={`flex flex-col items-start p-3 bg-[#1a1a1a] border border-gray-800 rounded-lg hover:border-[#0095b6] hover:bg-[#212121] transition-all text-left space-y-2 ${name === `${platform}: ${item.name}` ? 'border-[#0095b6] bg-[#212121]' : ''}`}
              >
                {item.icon}
                <span className="text-xs font-bold leading-tight">{item.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Other Activities</p>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
            <input 
              type="text" 
              placeholder="Search Activities" 
              className="w-full bg-[#1a1a1a] border border-gray-800 rounded-lg p-2 pl-10 text-sm outline-none focus:border-[#0095b6]"
            />
          </div>
          <div className="divide-y divide-[#1a1a1a] bg-[#1a1a1a] rounded-lg border border-gray-800">
            {other.map((item, i) => (
              <button 
                key={i}
                onClick={() => setName(`${platform}: ${item}`)}
                className="w-full text-left px-4 py-3 text-sm hover:bg-[#212121] transition-colors flex items-center justify-between group"
              >
                <span className="text-gray-300">{item}</span>
                {name === `${platform}: ${item}` && <CheckSquare size={14} className="text-[#0095b6]" />}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-2 md:p-4 bg-black/80 animate-in fade-in duration-200 backdrop-blur-sm">
      <div className="w-full max-w-2xl bg-[#121212] rounded-xl border border-gray-800 shadow-2xl overflow-hidden flex flex-col max-h-[95vh] animate-in slide-in-from-bottom-4 duration-300">
        <div className="flex border-b border-[#1a1a1a] bg-[#121212] overflow-x-auto scrollbar-hide shrink-0">
          {(['New Habit', 'Fitbit', 'Strava'] as Tab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 md:px-6 py-4 text-[10px] md:text-xs font-bold transition-all relative uppercase tracking-widest whitespace-nowrap ${
                activeTab === tab ? 'text-white' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              {tab}
              {activeTab === tab && (
                <div className="absolute bottom-0 left-4 right-4 h-0.5 bg-[#0095b6] rounded-full"></div>
              )}
            </button>
          ))}
          <div className="flex-1"></div>
          <button onClick={onClose} className="p-4 text-gray-500 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {activeTab === 'New Habit' ? renderNewHabitTab() : renderIntegrationTab(activeTab as 'Fitbit' | 'Strava')}
        </div>

        <div className="p-4 bg-[#121212] border-t border-[#1a1a1a] flex justify-end space-x-3 shrink-0">
          <button 
            onClick={onClose}
            className="px-4 md:px-6 py-2 text-sm font-bold bg-[#1a1a1a] hover:bg-[#252525] text-gray-100 rounded-lg transition-colors border border-gray-800"
          >
            Cancel
          </button>
          <button 
            onClick={handleSave}
            className={`px-6 md:px-8 py-2 text-sm font-bold rounded-lg transition-all border ${
              name.trim() 
                ? 'bg-[#2a2a2a] text-white border-gray-700 hover:bg-[#333]' 
                : 'bg-gray-800/30 text-gray-600 border-transparent cursor-not-allowed'
            }`}
            disabled={!name.trim() && activeTab === 'New Habit'}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddHabitModal;
