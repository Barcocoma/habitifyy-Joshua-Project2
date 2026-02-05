
import React, { useState, useEffect } from 'react';
import { 
  X, HelpCircle, Wand2, Calendar, Bell, Folder, 
  CheckSquare, Search, ChevronRight, Target, Flag,
  RefreshCw, Sun, CircleSlash, ListTodo, CornerDownLeft,
  AlertCircle, Trash2
} from 'lucide-react';
import { Habit, TimeOfDay } from '../types';
import { FITBIT_POPULAR, FITBIT_OTHER, STRAVA_POPULAR, STRAVA_OTHER, HABIT_TEMPLATES, getPopularTemplates, getQuickSuggestions, HabitTemplate } from '../constants';
import FitbitAuthModal from './FitbitAuthModal';
import StravaAuthModal from './StravaAuthModal';

interface AddHabitModalProps {
  type: 'Good' | 'Bad';
  editingHabit?: Habit | null;
  onClose: () => void;
  onSave: (habit: Habit) => void;
  onDelete?: (id: string) => void;
  onArchive?: (habit: Habit) => void;
  areas?: string[];
  defaultArea?: string | null;
  defaultTimeSlots?: TimeOfDay[];
  timeSlots?: Array<{ id: string; label: string; icon: string }>;
  onToast?: (message: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
}

type Tab = 'New Habit' | 'Fitbit' | 'Strava';
type BadMode = 'Quit' | 'Limit';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const AddHabitModal: React.FC<AddHabitModalProps> = ({
  type,
  editingHabit,
  onClose,
  onSave,
  onDelete,
  onArchive,
  areas = [],
  defaultArea = null,
  defaultTimeSlots = [],
  timeSlots = [],
  onToast,
}) => {
  const [activeTab, setActiveTab] = useState<Tab>('New Habit');
  const [badMode, setBadMode] = useState<BadMode>('Limit');
  const [name, setName] = useState('');
  const [repeat, setRepeat] = useState('Daily');
  const [repeatSub, setRepeatSub] = useState('Every Day');
  const [goalValue, setGoalValue] = useState(1);
  const [goalUnit, setGoalUnit] = useState('times');
  const [goalFreq, setGoalFreq] = useState('per day');
  
  // Auto-detect unit based on habit name
  useEffect(() => {
    if (!name.trim()) return;
    const nameLower = name.toLowerCase();
    
    // Smart unit detection
    if (nameLower.includes('water') || nameLower.includes('drink')) {
      setGoalUnit('ml');
    } else if (nameLower.includes('cholesterol') || nameLower.includes('intake') || 
               nameLower.includes('food') || nameLower.includes('calorie') || 
               nameLower.includes('gram')) {
      setGoalUnit('g');
    } else if (nameLower.includes('read') || nameLower.includes('book')) {
      setGoalUnit('pages');
    } else if (nameLower.includes('exercise') || nameLower.includes('workout') || 
               nameLower.includes('meditate') || nameLower.includes('study') || 
               nameLower.includes('yoga')) {
      setGoalUnit('minutes');
    }
  }, [name]);
  // Time of day selections:
  // - For brand new habits: start EMPTY (user must explicitly check)
  // - If opened from a specific time slot view: use provided defaultTimeSlots
  // - If editing: we replace this with the habit's existing timeOfDay
  const [selectedTimes, setSelectedTimes] = useState<TimeOfDay[]>(
    defaultTimeSlots.length > 0 ? defaultTimeSlots : []
  );
  const [isMagicFilling, setIsMagicFilling] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showNameSuggestions, setShowNameSuggestions] = useState(false);
  const [nameInputFocused, setNameInputFocused] = useState(false);
  // Format current date as "M / D / YYYY"
  const formatCurrentDate = () => {
    const now = new Date();
    const month = now.getMonth() + 1;
    const day = now.getDate();
    const year = now.getFullYear();
    return `${month} / ${day} / ${year}`;
  };

  const [startDate, setStartDate] = useState(formatCurrentDate());
  const [endCondition, setEndCondition] = useState('Never');
  const [reminders, setReminders] = useState<string[]>(['09:00']);
  const [area, setArea] = useState(defaultArea || '');
  const [checklist, setChecklist] = useState<string[]>([]);
  const [newChecklistItem, setNewChecklistItem] = useState('');
  const [showFitbitAuth, setShowFitbitAuth] = useState(false);
  const [fitbitAuthorized, setFitbitAuthorized] = useState(false);
  const [fitbitSyncEnabled, setFitbitSyncEnabled] = useState(false);
  const [selectedFitbitActivity, setSelectedFitbitActivity] = useState<string | null>(null);
  const [showStravaAuth, setShowStravaAuth] = useState(false);
  const [stravaAuthorized, setStravaAuthorized] = useState(false);
  const [stravaSyncEnabled, setStravaSyncEnabled] = useState(false);
  const [selectedStravaActivity, setSelectedStravaActivity] = useState<string | null>(null);

  // Update area when defaultArea changes
  useEffect(() => {
    if (defaultArea) {
      setArea(defaultArea);
    }
  }, [defaultArea]);

  // Update time slots when defaultTimeSlots changes (e.g. when opening from a time-of-day view)
  useEffect(() => {
    if (defaultTimeSlots.length > 0) {
      setSelectedTimes(defaultTimeSlots);
    }
  }, [defaultTimeSlots]);

  // Populate form when editing a habit
  useEffect(() => {
    if (editingHabit) {
      setName(editingHabit.name);
      setRepeat(editingHabit.repeat.split(' - ')[0] || 'Daily');
      setRepeatSub(editingHabit.repeat.split(' - ')[1] || 'Every Day');
      setGoalValue(editingHabit.goal.value);
      setGoalUnit(editingHabit.goal.unit);
      setGoalFreq(editingHabit.goal.frequency);
      setSelectedTimes(editingHabit.timeOfDay || []);
      setStartDate(editingHabit.startDate);
      setEndCondition(editingHabit.endCondition);
      setReminders(editingHabit.reminders || []);
      setArea(editingHabit.area || '');
      setChecklist(editingHabit.checklist || []);
      if (editingHabit.integration === 'Fitbit') {
        setFitbitSyncEnabled(true);
        setSelectedFitbitActivity(editingHabit.activity || null);
      }
      if (editingHabit.integration === 'Strava') {
        setStravaSyncEnabled(true);
        setSelectedStravaActivity(editingHabit.activity || null);
      }
    }
  }, [editingHabit]);

  useEffect(() => {
    if (type === 'Bad') {
      setBadMode('Limit');
    }
  }, [type]);

  // Clear Fitbit/Strava names when switching to New Habit tab
  useEffect(() => {
    if (activeTab === 'New Habit' && (name.startsWith('Fitbit:') || name.startsWith('Strava:'))) {
      setName('');
    }
  }, [activeTab]);

  // Restore activity name when switching back to Fitbit/Strava tabs
  useEffect(() => {
    if (activeTab === 'Fitbit' && selectedFitbitActivity && !name.startsWith('Fitbit:')) {
      const popularActivity = FITBIT_POPULAR.find(a => a.id === selectedFitbitActivity);
      if (popularActivity) {
        setName(`Fitbit: ${popularActivity.name}`);
      } else if (selectedFitbitActivity.startsWith('other-')) {
        const index = parseInt(selectedFitbitActivity.replace('other-', ''));
        if (index >= 0 && index < FITBIT_OTHER.length) {
          setName(`Fitbit: ${FITBIT_OTHER[index]}`);
        }
      }
    }
    if (activeTab === 'Strava' && selectedStravaActivity && !name.startsWith('Strava:')) {
      const popularActivity = STRAVA_POPULAR.find(a => a.id === selectedStravaActivity);
      if (popularActivity) {
        setName(`Strava: ${popularActivity.name}`);
      } else if (selectedStravaActivity.startsWith('other-')) {
        const index = parseInt(selectedStravaActivity.replace('other-', ''));
        if (index >= 0 && index < STRAVA_OTHER.length) {
          setName(`Strava: ${STRAVA_OTHER[index]}`);
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, selectedFitbitActivity, selectedStravaActivity]);

  // Get display name for New Habit tab (filter out Fitbit/Strava names)
  const getNewHabitDisplayName = () => {
    if (activeTab === 'New Habit' && (name.startsWith('Fitbit:') || name.startsWith('Strava:'))) {
      return '';
    }
    return name;
  };

  const handleSave = () => {
    // Check if we have a valid habit to save
    if (!name.trim() && !selectedFitbitActivity && !selectedStravaActivity) return;
    
    // Check if Fitbit habit requires authorization
    if ((name.startsWith('Fitbit:') || selectedFitbitActivity) && !fitbitAuthorized) {
      onToast?.('Please authorize Fitbit access first by clicking "Allow Access"', 'warning');
      return;
    }
    
    // Check if Strava habit requires authorization
    if ((name.startsWith('Strava:') || selectedStravaActivity) && !stravaAuthorized) {
      onToast?.('Please authorize Strava access first by clicking "Allow Access"', 'warning');
      return;
    }
    
    // Ensure name is set for Fitbit/Strava activities
    let habitName = name;
    if (!habitName.trim() && selectedFitbitActivity) {
      // Try to find activity name from popular list
      const popularActivity = FITBIT_POPULAR.find(a => a.id === selectedFitbitActivity);
      if (popularActivity) {
        habitName = `Fitbit: ${popularActivity.name}`;
      } else if (selectedFitbitActivity.startsWith('other-')) {
        // Extract index from "other-{index}"
        const index = parseInt(selectedFitbitActivity.replace('other-', ''));
        if (index >= 0 && index < FITBIT_OTHER.length) {
          habitName = `Fitbit: ${FITBIT_OTHER[index]}`;
        } else {
          habitName = 'Fitbit Activity';
        }
      } else {
        habitName = 'Fitbit Activity';
      }
    }
    if (!habitName.trim() && selectedStravaActivity) {
      // Try to find activity name from popular list
      const popularActivity = STRAVA_POPULAR.find(a => a.id === selectedStravaActivity);
      if (popularActivity) {
        habitName = `Strava: ${popularActivity.name}`;
      } else if (selectedStravaActivity.startsWith('other-')) {
        // Extract index from "other-{index}"
        const index = parseInt(selectedStravaActivity.replace('other-', ''));
        if (index >= 0 && index < STRAVA_OTHER.length) {
          habitName = `Strava: ${STRAVA_OTHER[index]}`;
        } else {
          habitName = 'Strava Activity';
        }
      } else {
        habitName = 'Strava Activity';
      }
    }
    
    const newHabit: Habit = {
      id: editingHabit?.id || Math.random().toString(36).substr(2, 9),
      name: habitName,
      type: editingHabit?.type || type,
      repeat: type === 'Good' ? `${repeat} - ${repeatSub}` : 'Daily',
      goal: { 
        value: type === 'Bad' && badMode === 'Quit' ? 0 : goalValue, 
        unit: goalUnit, 
        frequency: goalFreq 
      },
      // Only save the time-of-day values that are actually checked
      timeOfDay: selectedTimes,
      startDate,
      endCondition,
      reminders,
      // Only save a specific area if the user picked one (or we have a defaultArea).
      // Otherwise, fall back to 'General' which we treat as "uncategorized".
      area: area || 'General',
      checklist,
      integration: (habitName.startsWith('Fitbit:') || selectedFitbitActivity) ? 'Fitbit' : ((habitName.startsWith('Strava:') || selectedStravaActivity) ? 'Strava' : undefined),
      activity: (habitName.startsWith('Fitbit:') || habitName.startsWith('Strava:')) ? habitName.split(': ')[1] : undefined,
      description: editingHabit?.description,
      actionList: editingHabit?.actionList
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

  const handleMagicFill = async () => {
    if (!name.trim()) {
      onToast?.('Please enter a habit name or description first', 'warning');
      return;
    }

    setIsMagicFilling(true);
    try {
      const response = await fetch(`${API_BASE}/magic-fill`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          habitName: name.trim(),
          type: type
        })
      });

      if (!response.ok) {
        throw new Error('Failed to get suggestions');
      }

      const suggestions = await response.json();
      
      // Update all form fields with AI suggestions
      if (suggestions.goalValue !== undefined) {
        setGoalValue(suggestions.goalValue);
      }
      if (suggestions.goalUnit) {
        setGoalUnit(suggestions.goalUnit);
      }
      if (suggestions.goalFrequency) {
        setGoalFreq(suggestions.goalFrequency);
      }
      if (suggestions.repeat) {
        setRepeat(suggestions.repeat);
      }
      if (suggestions.repeatSub) {
        setRepeatSub(suggestions.repeatSub);
      }
      if (suggestions.timeOfDay && Array.isArray(suggestions.timeOfDay)) {
        setSelectedTimes(suggestions.timeOfDay as TimeOfDay[]);
      }
      if (suggestions.reminders && Array.isArray(suggestions.reminders)) {
        setReminders(suggestions.reminders);
      }
      if (suggestions.area && areas.includes(suggestions.area)) {
        setArea(suggestions.area);
      }
      if (suggestions.checklist && Array.isArray(suggestions.checklist)) {
        setChecklist(suggestions.checklist);
      }
    } catch (error) {
      console.error('Error getting magic fill suggestions:', error);
      onToast?.('Failed to get AI suggestions. Please try again.', 'error');
    } finally {
      setIsMagicFilling(false);
    }
  };

  const applyTemplate = (template: HabitTemplate) => {
    setName(template.name);
    setGoalValue(template.goalValue);
    setGoalUnit(template.goalUnit);
    setGoalFreq(template.goalFrequency);
    setRepeat(template.repeat);
    setRepeatSub(template.repeatSub);
    setSelectedTimes(template.timeOfDay as TimeOfDay[]);
    setReminders(template.reminders);
    if (template.area && areas.includes(template.area)) {
      setArea(template.area);
    }
    setChecklist(template.checklist);
    setShowTemplates(false);
  };

  const getFilteredTemplates = () => {
    let filtered = HABIT_TEMPLATES();
    
    // Filter by type (Good/Bad)
    if (type === 'Bad') {
      filtered = filtered.filter(t => t.category === 'Addiction Recovery' || t.goalValue === 0);
    }
    
    // Filter by category if selected
    if (selectedCategory) {
      filtered = filtered.filter(t => t.category === selectedCategory);
    }
    
    return filtered;
  };

  const getCategories = () => {
    const categories = Array.from(new Set(HABIT_TEMPLATES().map(t => t.category)));
    return categories;
  };

  const quickSuggestions = name.trim() ? getQuickSuggestions(name.trim()) : [];
  
  // Get template suggestions for the name input (like Google search)
  const getNameSuggestions = () => {
    if (!name.trim()) {
      return getPopularTemplates().slice(0, 5);
    }
    const lowerName = name.toLowerCase();
    const allTemplates = HABIT_TEMPLATES();
    return allTemplates
      .filter(t => 
        t.name.toLowerCase().includes(lowerName) ||
        t.category.toLowerCase().includes(lowerName)
      )
      .slice(0, 8);
  };

  const renderTemplatesView = () => {
    const filteredTemplates = getFilteredTemplates();
    const categories = getCategories();
    
    return (
      <div className="p-4 md:p-6 space-y-6 bg-[#121212] max-h-[70vh] overflow-y-auto">
        {/* Quick Suggestions based on habit name */}
        {quickSuggestions.length > 0 && name.trim() && (
          <div className="space-y-3">
            <div className="text-sm font-bold text-gray-300">Base on your habit</div>
            <div className="text-xs text-gray-500">
              Consider adding '{quickSuggestions[0]?.name}' to boost your energy for the day!
            </div>
            <div className="flex flex-wrap gap-2">
              {quickSuggestions.map((template) => (
                <button
                  key={template.id}
                  onClick={() => applyTemplate(template)}
                  className="px-3 py-1.5 bg-[#1a1a1a] border border-gray-800 rounded-full text-xs text-gray-300 hover:border-[#0095b6] hover:bg-[#212121] transition-all"
                >
                  {template.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Most Popular Habits */}
        <div className="space-y-3">
          <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">MOST POPULAR HABITS</div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {getPopularTemplates().map((template) => (
              <button
                key={template.id}
                onClick={() => applyTemplate(template)}
                className="flex flex-col items-start p-3 bg-[#1a1a1a] border border-gray-800 rounded-lg hover:border-[#0095b6] hover:bg-[#212121] transition-all text-left space-y-2"
              >
                {template.icon}
                <span className="text-xs font-bold leading-tight">{template.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Category Filter */}
        <div className="space-y-3">
          <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">BROWSE BY CATEGORY</div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                selectedCategory === null
                  ? 'bg-[#0095b6] text-white'
                  : 'bg-[#1a1a1a] text-gray-400 hover:bg-[#252525]'
              }`}
            >
              All
            </button>
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  selectedCategory === category
                    ? 'bg-[#0095b6] text-white'
                    : 'bg-[#1a1a1a] text-gray-400 hover:bg-[#252525]'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Templates List */}
        <div className="space-y-4">
          {selectedCategory && (
            <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
              {selectedCategory.toUpperCase()}
            </div>
          )}
          <div className="divide-y divide-[#1a1a1a] bg-[#1a1a1a] rounded-lg border border-gray-800">
            {filteredTemplates.map((template) => (
              <button
                key={template.id}
                onClick={() => applyTemplate(template)}
                className="w-full text-left px-4 py-3 text-sm hover:bg-[#212121] transition-colors flex items-center justify-between group"
              >
                <div className="flex items-center space-x-3">
                  {template.icon}
                  <span className="text-gray-300">{template.name}</span>
                </div>
                <ChevronRight size={14} className="text-gray-500 group-hover:text-[#0095b6] transition-colors" />
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderNewHabitTab = () => (
    <div className="flex flex-col text-gray-200">
      <>
          <div className="flex items-center px-4 md:px-6 py-6 border-b border-[#1a1a1a] bg-[#121212] sticky top-0 z-10">
        <div className="mr-3 md:mr-4">
          <div className="w-8 h-8 rounded-full bg-[#0095b6]/20 flex items-center justify-center">
            <HelpCircle size={18} className="text-[#0095b6]" />
          </div>
        </div>
        <div className="flex-1 relative">
          <input 
            type="text" 
            placeholder="Enter Habit Name" 
            className="bg-transparent border-none outline-none flex-1 text-lg md:text-2xl font-medium placeholder-gray-700 min-w-0 w-full"
            value={getNewHabitDisplayName()}
            onChange={(e) => {
              setName(e.target.value);
              setShowNameSuggestions(true);
            }}
            onFocus={() => {
              setNameInputFocused(true);
              setShowNameSuggestions(true);
            }}
            onBlur={() => {
              // Delay hiding to allow clicks on suggestions
              setTimeout(() => {
                setNameInputFocused(false);
                setShowNameSuggestions(false);
              }, 200);
            }}
            autoFocus
          />
          
          {/* Template Suggestions Dropdown (like Google search) */}
          {showNameSuggestions && (nameInputFocused || name.trim()) && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-[#1a1a1a] border border-gray-800 rounded-lg shadow-2xl z-50 max-h-96 overflow-y-auto">
              {getNameSuggestions().length > 0 ? (
                <div className="py-2">
                  {getNameSuggestions().map((template) => (
                    <button
                      key={template.id}
                      onClick={() => {
                        applyTemplate(template);
                        setShowNameSuggestions(false);
                        setNameInputFocused(false);
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-[#252525] transition-colors flex items-center space-x-3 group"
                    >
                      {template.icon}
                      <div className="flex-1">
                        <div className="text-sm font-medium text-gray-200">{template.name}</div>
                        <div className="text-xs text-gray-500">{template.category}</div>
                      </div>
                      <ChevronRight size={14} className="text-gray-500 group-hover:text-[#0095b6] transition-colors opacity-0 group-hover:opacity-100" />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="px-4 py-3 text-sm text-gray-500">No suggestions found</div>
              )}
            </div>
          )}
        </div>
        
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
          <button 
            onClick={handleMagicFill}
            className="flex items-center space-x-1 px-2 md:px-3 py-1 text-[#ff00ff] hover:bg-[#ff00ff]/10 rounded-md transition-colors font-medium text-sm ml-2"
          >
            <Wand2 size={16} />
            <span className="hidden md:inline">Magic Fill</span>
          </button>
        )}
      </div>

      <div className="divide-y divide-[#1a1a1a]">
        {/* Fitbit Permission Banner */}
        {activeTab === 'New Habit' && name.startsWith('Fitbit:') && !fitbitAuthorized && (
          <div className="mx-4 md:mx-6 mt-4 bg-orange-500/10 border border-orange-500/30 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <AlertCircle className="text-orange-500 flex-shrink-0 mt-0.5" size={18} />
              <div className="flex-1">
                <p className="text-xs font-bold text-orange-400 mb-1">Permission Access Needed</p>
                <p className="text-xs text-gray-400 leading-relaxed mb-3">
                  You'll need to give HabitFlow permission to access your Fitbit data. Tap Allow Access to continue on Fitbit. 
                  All data is securely stored and never be shared with third parties.
                </p>
                <button
                  onClick={() => setShowFitbitAuth(true)}
                  className="text-xs font-bold text-blue-400 hover:text-blue-300 transition-colors"
                >
                  Allow Access →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Strava Permission Banner */}
        {activeTab === 'New Habit' && name.startsWith('Strava:') && !stravaAuthorized && (
          <div className="mx-4 md:mx-6 mt-4 bg-orange-500/10 border border-orange-500/30 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <AlertCircle className="text-orange-500 flex-shrink-0 mt-0.5" size={18} />
              <div className="flex-1">
                <p className="text-xs font-bold text-orange-400 mb-1">Permission Access Needed</p>
                <p className="text-xs text-gray-400 leading-relaxed mb-3">
                  You'll need to give HabitFlow permission to access your Strava data. Tap Allow Access to continue on Strava. 
                  All data is securely stored and never be shared with third parties.
                </p>
                <button
                  onClick={() => setShowStravaAuth(true)}
                  className="text-xs font-bold text-orange-400 hover:text-orange-300 transition-colors"
                >
                  Allow Access →
                </button>
              </div>
            </div>
          </div>
        )}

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
                  <option>g</option>
                  <option>grams</option>
                  <option>minutes</option>
                  <option>pages</option>
                  <option>hours</option>
                  <option>kg</option>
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

        {/* Fitbit Sync Section */}
        {activeTab === 'New Habit' && name.startsWith('Fitbit:') && fitbitAuthorized && (
          <div className="px-4 md:px-6 py-5 border-t border-[#1a1a1a]">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                <img 
                  src="https://upload.wikimedia.org/wikipedia/commons/e/e0/Fitbit_logo.svg" 
                  className="w-5 h-5" 
                  alt="Fitbit" 
                />
                <button
                  onClick={() => setFitbitSyncEnabled(!fitbitSyncEnabled)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    fitbitSyncEnabled ? 'bg-[#3b66d4]' : 'bg-gray-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      fitbitSyncEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
                <span className="text-sm font-bold text-gray-100">Sync From Fitbit</span>
              </div>
              <button
                onClick={() => {
                  setFitbitAuthorized(false);
                  setFitbitSyncEnabled(false);
                }}
                className="text-gray-500 hover:text-red-500 transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>
            <p className="text-xs text-gray-500">
              Your data will be logged automatically and couldn't be manual logging in HabitFlow.
            </p>
          </div>
        )}

        {/* Strava Sync Section */}
        {activeTab === 'New Habit' && name.startsWith('Strava:') && stravaAuthorized && (
          <div className="px-4 md:px-6 py-5 border-t border-[#1a1a1a]">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                <img 
                  src="https://upload.wikimedia.org/wikipedia/commons/a/aa/Strava_Logo.svg" 
                  className="w-5 h-5" 
                  alt="Strava" 
                />
                <button
                  onClick={() => setStravaSyncEnabled(!stravaSyncEnabled)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    stravaSyncEnabled ? 'bg-[#fc5200]' : 'bg-gray-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      stravaSyncEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
                <span className="text-sm font-bold text-gray-100">Sync From Strava</span>
              </div>
              <button
                onClick={() => {
                  setStravaAuthorized(false);
                  setStravaSyncEnabled(false);
                }}
                className="text-gray-500 hover:text-red-500 transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>
            <p className="text-xs text-gray-500">
              Your data will be logged automatically and couldn't be manual logging in HabitFlow.
            </p>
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
                {timeSlots.length > 0 
                  ? timeSlots
                      .filter(slot => slot.label && slot.label.trim() !== '') // Only filter out empty labels
                      .map((slot) => {
                        const timeLabel = slot.label as TimeOfDay;
                        return (
                          <label key={slot.id} className="flex items-center space-x-2 cursor-pointer group/label">
                            <input 
                              type="checkbox" 
                              checked={selectedTimes.includes(timeLabel)}
                              onChange={() => toggleTimeOfDay(timeLabel)}
                              className="w-4 h-4 rounded bg-[#1a1a1a] border-gray-700 text-[#0095b6] focus:ring-0 focus:ring-offset-0"
                            />
                            <span className={`text-sm ${selectedTimes.includes(timeLabel) ? 'text-gray-100' : 'text-gray-500'} group-hover/label:text-gray-300`}>
                              {slot.label}
                            </span>
                          </label>
                        );
                      })
                  : (['Morning', 'Afternoon', 'Evening'] as TimeOfDay[]).map((time) => (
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
                    ))
                }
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
                <select
                  className="w-full bg-[#1a1a1a] border border-gray-800 rounded-md p-2.5 text-sm outline-none text-gray-200"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                >
                  <option value="" className="bg-[#1a1a1a] text-gray-400">Select an area</option>
                  {areas.map((areaOption) => (
                    <option key={areaOption} value={areaOption} className="bg-[#1a1a1a] text-gray-200">
                      {areaOption}
                    </option>
                  ))}
                </select>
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
      </>
    </div>
  );

  const handleFitbitActivitySelect = (activityName: string, activityId: string) => {
    setSelectedFitbitActivity(activityId);
    setName(`Fitbit: ${activityName}`);
    // Keep user in Fitbit tab - don't switch to New Habit tab
    
    // Set default values based on activity
    if (activityId === 'sleep') {
      setGoalValue(8);
      setGoalUnit('hours');
    } else if (activityId === 'steps') {
      setGoalValue(10000);
      setGoalUnit('times');
    } else if (activityId === 'weight') {
      setGoalValue(70);
      setGoalUnit('kg');
    }
  };

  const handleStravaActivitySelect = (activityName: string, activityId: string) => {
    setSelectedStravaActivity(activityId);
    setName(`Strava: ${activityName}`);
    // Keep user in Strava tab - don't switch to New Habit tab
    
    // Set default values based on activity
    if (activityId === 'run') {
      setGoalValue(5);
      setGoalUnit('miles');
    } else if (activityId === 'weight') {
      setGoalValue(30);
      setGoalUnit('minutes');
    } else {
      setGoalValue(1);
      setGoalUnit('times');
    }
  };

  const handleFitbitAuthorize = (data: {
    height: string;
    weight: string;
    permissions: {
      activity: boolean;
      sleep: boolean;
      heartRate: boolean;
      weight: boolean;
      profile: boolean;
    };
  }) => {
    // Here you would typically send this to your backend for Fitbit OAuth
    console.log('Fitbit authorization data:', data);
    
    // For now, just mark as authorized
    setFitbitAuthorized(true);
    setFitbitSyncEnabled(true);
    setShowFitbitAuth(false);
    
    // You would typically redirect to Fitbit OAuth here
    // window.location.href = `${API_BASE}/fitbit/authorize?height=${data.height}&weight=${data.weight}&permissions=${JSON.stringify(data.permissions)}`;
  };

  const handleStravaAuthorize = (data: {
    permissions: {
      activity: boolean;
      profile: boolean;
      read: boolean;
      activityWrite: boolean;
    };
  }) => {
    // Here you would typically send this to your backend for Strava OAuth
    console.log('Strava authorization data:', data);
    
    // For now, just mark as authorized
    setStravaAuthorized(true);
    setStravaSyncEnabled(true);
    setShowStravaAuth(false);
    
    // You would typically redirect to Strava OAuth here
    // window.location.href = `${API_BASE}/strava/authorize?permissions=${JSON.stringify(data.permissions)}`;
  };

  const renderIntegrationForm = (platform: 'Fitbit' | 'Strava') => {
    const isSelected = (platform === 'Fitbit' && selectedFitbitActivity) || (platform === 'Strava' && selectedStravaActivity);
    const isAuthorized = platform === 'Fitbit' ? fitbitAuthorized : stravaAuthorized;
    const syncEnabled = platform === 'Fitbit' ? fitbitSyncEnabled : stravaSyncEnabled;
    const setSyncEnabled = platform === 'Fitbit' ? setFitbitSyncEnabled : setStravaSyncEnabled;
    const setAuthorized = platform === 'Fitbit' ? setFitbitAuthorized : setStravaAuthorized;
    const setShowAuth = platform === 'Fitbit' ? setShowFitbitAuth : setShowStravaAuth;

    if (!isSelected) return null;

    return (
      <div className="divide-y divide-[#1a1a1a]">
        {/* Permission Banner */}
        {!isAuthorized && (
          <div className="mx-4 md:mx-6 mt-4 bg-orange-500/10 border border-orange-500/30 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <AlertCircle className="text-orange-500 flex-shrink-0 mt-0.5" size={18} />
              <div className="flex-1">
                <p className="text-xs font-bold text-orange-400 mb-1">Permission Access Needed</p>
                <p className="text-xs text-gray-400 leading-relaxed mb-3">
                  You'll need to give HabitFlow permission to access your {platform} data. Tap Allow Access to continue on {platform}. 
                  All data is securely stored and never be shared with third parties.
                </p>
                <button
                  onClick={() => setShowAuth(true)}
                  className={`text-xs font-bold ${platform === 'Fitbit' ? 'text-blue-400 hover:text-blue-300' : 'text-orange-400 hover:text-orange-300'} transition-colors`}
                >
                  Allow Access →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Sync Section */}
        {isAuthorized && (
          <div className="px-4 md:px-6 py-5 border-t border-[#1a1a1a]">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                <img 
                  src={platform === 'Fitbit' ? 'https://upload.wikimedia.org/wikipedia/commons/e/e0/Fitbit_logo.svg' : 'https://upload.wikimedia.org/wikipedia/commons/a/aa/Strava_Logo.svg'} 
                  className="w-5 h-5" 
                  alt={platform} 
                />
                <button
                  onClick={() => setSyncEnabled(!syncEnabled)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    syncEnabled ? (platform === 'Fitbit' ? 'bg-[#3b66d4]' : 'bg-[#fc5200]') : 'bg-gray-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      syncEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
                <span className="text-sm font-bold text-gray-100">Sync From {platform}</span>
              </div>
              <button
                onClick={() => {
                  setAuthorized(false);
                  setSyncEnabled(false);
                }}
                className="text-gray-500 hover:text-red-500 transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>
            <p className="text-xs text-gray-500">
              Your data will be logged automatically and couldn't be manual logging in HabitFlow.
            </p>
          </div>
        )}

        {/* Goal Section */}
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
                  <option>g</option>
                  <option>grams</option>
                  <option>minutes</option>
                  <option>pages</option>
                  <option>hours</option>
                  <option>kg</option>
                  <option>miles</option>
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

        {/* Start Date */}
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

        {/* Good Habit Fields */}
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
                {timeSlots.length > 0 
                  ? timeSlots
                      .filter(slot => slot.label && slot.label.trim() !== '')
                      .map((slot) => {
                        const timeLabel = slot.label as TimeOfDay;
                        return (
                          <label key={slot.id} className="flex items-center space-x-2 cursor-pointer group/label">
                            <input 
                              type="checkbox" 
                              checked={selectedTimes.includes(timeLabel)}
                              onChange={() => toggleTimeOfDay(timeLabel)}
                              className="w-4 h-4 rounded bg-[#1a1a1a] border-gray-700 text-[#0095b6] focus:ring-0 focus:ring-offset-0"
                            />
                            <span className={`text-sm ${selectedTimes.includes(timeLabel) ? 'text-gray-100' : 'text-gray-500'} group-hover/label:text-gray-300`}>
                              {slot.label}
                            </span>
                          </label>
                        );
                      })
                  : (['Morning', 'Afternoon', 'Evening'] as TimeOfDay[]).map((time) => (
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
                    ))
                }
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
                <select
                  className="w-full bg-[#1a1a1a] border border-gray-800 rounded-md p-2.5 text-sm outline-none text-gray-200"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                >
                  <option value="" className="bg-[#1a1a1a] text-gray-400">Select an area</option>
                  {areas.map((areaOption) => (
                    <option key={areaOption} value={areaOption} className="bg-[#1a1a1a] text-gray-200">
                      {areaOption}
                    </option>
                  ))}
                </select>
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
    );
  };

  const renderIntegrationTab = (platform: 'Fitbit' | 'Strava') => {
    const popular = platform === 'Fitbit' ? FITBIT_POPULAR : STRAVA_POPULAR;
    const other = platform === 'Fitbit' ? FITBIT_OTHER : STRAVA_OTHER;
    const isSelected = (platform === 'Fitbit' && selectedFitbitActivity) || (platform === 'Strava' && selectedStravaActivity);

    // If activity is selected, show form instead of activity list
    if (isSelected) {
      return (
        <div className="flex flex-col text-gray-200 bg-[#121212] max-h-[70vh] overflow-y-auto">
          {/* Header with back button */}
          <div className="flex items-center justify-between px-4 md:px-6 py-4 border-b border-[#1a1a1a] bg-[#121212] sticky top-0 z-10">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => {
                  if (platform === 'Fitbit') {
                    setSelectedFitbitActivity(null);
                    setName('');
                  } else {
                    setSelectedStravaActivity(null);
                    setName('');
                  }
                }}
                className="p-1.5 hover:bg-[#1a1a1a] rounded-lg transition-colors"
              >
                <ChevronRight size={18} className="text-gray-400 rotate-180" />
              </button>
              <div className="p-1 rounded bg-[#1a1a1a] border border-gray-800">
                <img 
                  src={platform === 'Fitbit' ? 'https://upload.wikimedia.org/wikipedia/commons/e/e0/Fitbit_logo.svg' : 'https://upload.wikimedia.org/wikipedia/commons/a/aa/Strava_Logo.svg'} 
                  className="w-6 h-6" 
                  alt={platform} 
                />
              </div>
              <h3 className="text-lg font-bold">{name || `${platform} Activity`}</h3>
            </div>
          </div>

          {/* Form */}
          {renderIntegrationForm(platform)}
        </div>
      );
    }

    // Show activity list when no activity is selected
    return (
      <div className="p-4 md:p-6 space-y-6 bg-[#121212] max-h-[70vh] overflow-y-auto">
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
                onClick={() => {
                  if (platform === 'Fitbit') {
                    handleFitbitActivitySelect(item.name, item.id);
                  } else if (platform === 'Strava') {
                    handleStravaActivitySelect(item.name, item.id);
                  } else {
                    setName(`${platform}: ${item.name}`);
                  }
                }}
                className="flex flex-col items-start p-3 bg-[#1a1a1a] border border-gray-800 rounded-lg hover:border-[#0095b6] hover:bg-[#212121] transition-all text-left space-y-2"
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
                onClick={() => {
                  if (platform === 'Fitbit') {
                    handleFitbitActivitySelect(item, `other-${i}`);
                  } else if (platform === 'Strava') {
                    handleStravaActivitySelect(item, `other-${i}`);
                  } else {
                    setName(`${platform}: ${item}`);
                  }
                }}
                className="w-full text-left px-4 py-3 text-sm hover:bg-[#212121] transition-colors flex items-center justify-between group"
              >
                <span className="text-gray-300">{item}</span>
                <ChevronRight size={14} className="text-gray-500 group-hover:text-[#0095b6] transition-colors opacity-0 group-hover:opacity-100" />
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
          {!editingHabit ? (
            <>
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
            </>
          ) : (
            <div className="px-4 md:px-6 py-4 text-sm font-bold text-white">
              Edit: {editingHabit.name}
            </div>
          )}
          <div className="flex-1"></div>
          <button onClick={onClose} className="p-4 text-gray-500 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {editingHabit ? renderNewHabitTab() : (activeTab === 'New Habit' ? renderNewHabitTab() : renderIntegrationTab(activeTab as 'Fitbit' | 'Strava'))}
        </div>

        <div className="p-4 bg-[#121212] border-t border-[#1a1a1a] flex items-center justify-between space-x-3 shrink-0">
          {editingHabit && (
            <div className="flex items-center space-x-2">
              {onArchive && (
                <button
                  type="button"
                  onClick={() => onArchive(editingHabit)}
                  className="px-3 md:px-4 py-2 text-xs font-bold rounded-lg border border-yellow-500/40 text-yellow-400 hover:bg-yellow-500/10 transition-colors"
                >
                  Archive
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Delete this habit permanently?')) {
                      onDelete(editingHabit.id);
                    }
                  }}
                  className="px-3 md:px-4 py-2 text-xs font-bold rounded-lg border border-red-500/60 text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  Delete
                </button>
              )}
            </div>
          )}
          <div className="ml-auto flex items-center space-x-3">
            <button 
              onClick={onClose}
              className="px-4 md:px-6 py-2 text-sm font-bold bg-[#1a1a1a] hover:bg-[#252525] text-gray-100 rounded-lg transition-colors border border-gray-800"
            >
              Cancel
            </button>
            <button 
              onClick={handleSave}
              className={`px-6 md:px-8 py-2 text-sm font-bold rounded-lg transition-all border ${
                (name.trim() || selectedFitbitActivity || selectedStravaActivity)
                  ? 'bg-[#2a2a2a] text-white border-gray-700 hover:bg-[#333]' 
                  : 'bg-gray-800/30 text-gray-600 border-transparent cursor-not-allowed'
              }`}
              disabled={!name.trim() && !selectedFitbitActivity && !selectedStravaActivity}
            >
              Save
            </button>
          </div>
        </div>
      </div>

      {/* Fitbit Authorization Modal */}
      {showFitbitAuth && (
        <FitbitAuthModal
          onClose={() => setShowFitbitAuth(false)}
          onAuthorize={handleFitbitAuthorize}
        />
      )}

      {/* Strava Authorization Modal */}
      {showStravaAuth && (
        <StravaAuthModal
          onClose={() => setShowStravaAuth(false)}
          onAuthorize={handleStravaAuthorize}
        />
      )}
    </div>
  );
};

export default AddHabitModal;
