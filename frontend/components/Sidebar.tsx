
import React, { useState, useRef, useEffect } from 'react';
import { 
  LayoutGrid, 
  Sun, 
  CloudSun, 
  Moon, 
  Folder, 
  Settings, 
  Plus, 
  ShieldCheck, 
  Zap,
  ChevronRight,
  LogOut,
  User,
  Heart,
  BookOpen,
  Dumbbell,
  Briefcase,
  Coffee,
  Music2,
  Home,
  Target
} from 'lucide-react';
import { TimeSlot } from '../App';
import { User as AuthUser } from '../types';
import IconPicker, { IconOption } from './IconPicker';
import { getLanguageStrings } from '../i18n';

interface SidebarProps {
  activeView: string;
  onSelectView: (view: string) => void;
  areas: string[];
  onAddArea: (name: string) => void;
  onOpenSettings: (tab: string) => void;
  onSignOut: () => void;
  theme?: 'light' | 'dark';
  timeSlots?: TimeSlot[];
  user?: AuthUser | null;
  language?: string;
}

const IconMap = {
  Sun,
  CloudSun,
  Moon,
};

// Icons that can be assigned to Areas (sidebar)
const areaIconOptions: IconOption[] = [
  { key: 'Folder', label: 'Folder', Icon: Folder },
  { key: 'Sun', label: 'Sunrise / Morning', Icon: Sun },
  { key: 'CloudSun', label: 'Day / Afternoon', Icon: CloudSun },
  { key: 'Moon', label: 'Night / Evening', Icon: Moon },
  { key: 'Heart', label: 'Health / Self‑care', Icon: Heart },
  { key: 'BookOpen', label: 'Study / Learning', Icon: BookOpen },
  { key: 'Dumbbell', label: 'Workout / Gym', Icon: Dumbbell },
  { key: 'Briefcase', label: 'Work / Career', Icon: Briefcase },
  { key: 'Coffee', label: 'Coffee / Break', Icon: Coffee },
  { key: 'Music2', label: 'Music / Creative', Icon: Music2 },
  { key: 'Home', label: 'Home / Family', Icon: Home },
  { key: 'Target', label: 'Goals / Focus', Icon: Target },
];

const Sidebar: React.FC<SidebarProps> = ({ 
  activeView, 
  onSelectView, 
  areas, 
  onAddArea, 
  onOpenSettings,
  onSignOut,
  theme = 'dark',
  timeSlots = [],
  user = null,
  language = 'English'
}) => {
  const [expandedSections, setExpandedSections] = useState({
    timeOfDay: true,
    areas: true,
    preferences: true
  });

  const [isAddingArea, setIsAddingArea] = useState(false);
  const [newAreaName, setNewAreaName] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [areaIcons, setAreaIcons] = useState<Record<string, string>>({});
  const [areaIconPickerFor, setAreaIconPickerFor] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const isLight = theme === 'light';
  const L = getLanguageStrings(language);

  useEffect(() => {
    if (isAddingArea) {
      inputRef.current?.focus();
    }
  }, [isAddingArea]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Load & persist area icon choices in localStorage (simple front-end persistence)
  useEffect(() => {
    try {
      const raw = localStorage.getItem('habitflow_area_icons');
      if (raw) {
        setAreaIcons(JSON.parse(raw));
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('habitflow_area_icons', JSON.stringify(areaIcons));
    } catch {
      // ignore
    }
  }, [areaIcons]);

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleCreateArea = () => {
    const trimmed = newAreaName.trim();
    if (trimmed) {
      onAddArea(trimmed);
      setNewAreaName('');
      setIsAddingArea(false);
    } else {
      setIsAddingArea(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleCreateArea();
    } else if (e.key === 'Escape') {
      setIsAddingArea(false);
      setNewAreaName('');
    }
  };

  const isActive = (view: string) => activeView === view;

  const sidebarButtonClass = (view: string) => `
    w-full flex items-center justify-between p-2 rounded-lg transition-all duration-200 group
    ${isActive(view) 
      ? (isLight ? 'bg-blue-100 text-blue-700' : 'bg-[#2a2a2a] text-white') 
      : (isLight ? 'text-gray-600 hover:bg-gray-100 hover:text-gray-900' : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200')}
  `;

  const preferences = [
    { name: L.sidebarPrefHabits, icon: <ShieldCheck size={18} />, id: 'pref:habits' },
    { name: L.sidebarPrefOffMode, icon: <Zap size={18} />, id: 'pref:off' },
    { name: L.sidebarPrefAppSettings, icon: <Settings size={18} />, id: 'pref:settings' },
  ];

  const handlePreferenceClick = (id: string) => {
    if (id === 'pref:settings') onOpenSettings('General');
    else if (id === 'pref:off') onOpenSettings('Off Mode');
    else onSelectView(id);
  };

  const SectionHeader = ({ title, isOpen, onToggle }: { title: string, isOpen: boolean, onToggle: () => void }) => (
    <div 
      onClick={onToggle}
      className={`flex items-center space-x-2 px-1 py-2 cursor-pointer group hover:text-gray-300 transition-colors select-none`}
    >
      <ChevronRight 
        size={12} 
        className={`text-gray-500 transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}`} 
      />
      <p className={`text-[10px] font-bold ${isLight ? 'text-gray-400' : 'text-gray-500'} uppercase tracking-wider group-hover:text-gray-400`}>
        {title}
      </p>
    </div>
  );

  return (
    <aside className={`w-80 ${isLight ? 'bg-white border-gray-200' : 'bg-[#121212] border-gray-800'} border-r flex flex-col p-4 space-y-4 select-none overflow-y-auto scrollbar-hide h-full relative`}>
      <div className="relative" ref={userMenuRef}>
        <div 
          onClick={() => setShowUserMenu(!showUserMenu)}
          className={`flex items-center space-x-3 p-2 rounded-lg cursor-pointer transition-colors border ${showUserMenu ? (isLight ? 'bg-gray-100 border-gray-300' : 'bg-[#2a2a2a] border-gray-700') : (isLight ? 'bg-gray-50 border-gray-200 hover:bg-gray-100' : 'bg-[#2a2a2a]/40 border-gray-800/50 hover:bg-gray-800')}`}
        >
          <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center overflow-hidden flex-shrink-0 border border-gray-300 shadow-sm">
            <img 
              src={`https://i.pravatar.cc/150?u=${encodeURIComponent(user?.email || 'habitify')}`} 
              alt="Profile" 
              className="w-full h-full object-cover" 
            />
          </div>
          <div className="flex-1 overflow-hidden">
            <p className={`text-sm font-medium ${isLight ? 'text-gray-900' : 'text-white'} whitespace-normal leading-tight`}>
              {(() => {
                const parts: string[] = [];
                if (user?.firstName) parts.push(user.firstName);
                if (user?.lastName) parts.push(user.lastName);
                const fromNames = parts.join(' ').trim();
                const fallbackFromNameField = user?.name?.trim() || '';
                const fallbackFromEmail = user?.email?.split('@')[0] || '';
                return fromNames || fallbackFromNameField || fallbackFromEmail || 'Your Name';
              })()}
            </p>
            <p className="text-xs text-gray-400 whitespace-normal leading-tight">
              {user?.userType || 'Standard User'}
            </p>
          </div>
        </div>

        {showUserMenu && (
          <div className={`absolute top-full left-0 right-0 mt-2 ${isLight ? 'bg-white border-gray-200' : 'bg-[#2a2a2a] border-gray-700'} border rounded-lg shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150`}>
            <button 
              onClick={() => { onOpenSettings('Profile'); setShowUserMenu(false); }}
              className={`w-full text-left px-4 py-3 text-sm ${isLight ? 'hover:bg-gray-50 text-gray-700' : 'hover:bg-[#333] text-gray-200'} flex items-center space-x-3 transition-colors border-b ${isLight ? 'border-gray-100' : 'border-gray-800'}`}
            >
              <span>{L.sidebarProfileLabel}</span>
            </button>
            <button 
              onClick={() => { onSignOut(); setShowUserMenu(false); }}
              className={`w-full text-left px-4 py-3 text-sm ${isLight ? 'hover:bg-gray-50 text-gray-700' : 'hover:bg-[#333] text-gray-200'} flex items-center space-x-3 transition-colors`}
            >
              <span>{L.sidebarSignOutLabel}</span>
            </button>
          </div>
        )}
      </div>

      <nav className="space-y-1">
        <button 
          onClick={() => onSelectView('All Habits')}
          className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-all duration-200 ${isActive('All Habits') ? 'bg-[#3b66d4] text-white shadow-lg' : (isLight ? 'text-gray-600 hover:bg-gray-100' : 'text-gray-400 hover:bg-gray-800')}`}
        >
          <div className={`p-1 rounded-md ${isLight && !isActive('All Habits') ? 'bg-gray-200' : 'bg-white/10'}`}>
            <LayoutGrid size={18} />
          </div>
          <span className="text-sm font-medium">{L.sidebarAllHabits}</span>
        </button>
      </nav>

      <div className="space-y-1">
        <SectionHeader 
          title={L.sidebarTimeOfDaySection} 
          isOpen={expandedSections.timeOfDay} 
          onToggle={() => toggleSection('timeOfDay')} 
        />
        {expandedSections.timeOfDay && (
          <div className="space-y-1">
            {timeSlots
              .filter(slot => slot.label && slot.label.trim() !== '') // Only filter out empty labels
              .map((slot) => {
                const Icon =
                  IconMap[slot.icon as keyof typeof IconMap] || Sun;
                
                // Determine if this time slot is currently active based on current time
                const isNow = (() => {
                  const now = new Date();
                  const currentHour = now.getHours();
                  const currentMinute = now.getMinutes();
                  const currentTime = currentHour * 60 + currentMinute; // Convert to minutes
                  
                  const [startHour, startMinute] = slot.startTime.split(':').map(Number);
                  const [endHour, endMinute] = slot.endTime.split(':').map(Number);
                  const startTime = startHour * 60 + startMinute;
                  let endTime = endHour * 60 + endMinute;
                  
                  // Handle case where endTime is 00:00 (next day)
                  if (endTime === 0) {
                    endTime = 24 * 60; // 24:00 = 1440 minutes
                  }
                  
                  // Check if current time falls within this slot's range
                  if (startTime <= endTime) {
                    // Normal case: startTime < endTime (e.g., 12:00 to 18:00)
                    return currentTime >= startTime && currentTime < endTime;
                  } else {
                    // Wraps around midnight (e.g., 18:00 to 00:00)
                    return currentTime >= startTime || currentTime < endTime;
                  }
                })();
                
                const timeSlotViewId = `timeSlot:${slot.id}`;
                const isSlotActive = isActive(timeSlotViewId);
                return (
                  <button
                    key={slot.id}
                    onClick={() => onSelectView(timeSlotViewId)}
                    className={sidebarButtonClass(timeSlotViewId)}
                  >
                    <div className="flex items-center space-x-3">
                      <Icon size={18} className={isSlotActive ? 'text-white' : 'text-gray-500'} />
                      <span className="text-sm font-medium">{slot.label}</span>
                      {isNow && (
                        <span className="text-[10px] text-blue-500 flex items-center">
                          <div className="w-1 h-1 rounded-full bg-blue-500 mr-1" />
                          now
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
          </div>
        )}
      </div>

      <div className="space-y-1">
        <SectionHeader 
          title={L.sidebarAreasSection} 
          isOpen={expandedSections.areas} 
          onToggle={() => toggleSection('areas')} 
        />
        {expandedSections.areas && (
          <div className="space-y-1 relative">
            {areas.map((area) => {
              const iconKey = areaIcons[area] || 'Folder';
              const iconDef = areaIconOptions.find(opt => opt.key === iconKey) || areaIconOptions[0];
              const AreaIconComp = iconDef.Icon;
              const isThisPickerOpen = areaIconPickerFor === area;

              return (
                <div key={area} className="relative">
                  <button 
                    onClick={() => onSelectView(`area:${area}`)}
                    className={sidebarButtonClass(`area:${area}`)}
                  >
                    <div className="flex items-center space-x-3">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setAreaIconPickerFor(isThisPickerOpen ? null : area);
                        }}
                        className={`w-7 h-7 rounded-md flex items-center justify-center border text-gray-300 ${
                          isActive(`area:${area}`) ? 'border-white/60 bg-white/10' : 'border-gray-700 bg-[#1b1b1b]'
                        }`}
                      >
                        <AreaIconComp size={16} />
                      </button>
                      <span className="text-sm">{area}</span>
                    </div>
                  </button>

                  {isThisPickerOpen && (
                    <div className="mt-2 ml-8 z-40">
                      <IconPicker
                        options={areaIconOptions}
                        onSelect={(key) => {
                          setAreaIcons(prev => ({ ...prev, [area]: key }));
                          setAreaIconPickerFor(null);
                        }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
            
            {isAddingArea ? (
              <div className={`w-full flex items-center space-x-3 p-1.5 rounded-lg ${isLight ? 'bg-white border-gray-300' : 'bg-[#2a2a2a] border-gray-700/50'} border`}>
                <Folder size={18} className="text-gray-500 ml-1" />
                <input
                  ref={inputRef}
                  type="text"
                  value={newAreaName}
                  onChange={(e) => setNewAreaName(e.target.value)}
                  onKeyDown={handleKeyDown}
                  onBlur={handleCreateArea}
                  className={`bg-transparent border-none outline-none text-sm ${isLight ? 'text-gray-900' : 'text-white'} px-2 py-1 w-full`}
                />
              </div>
            ) : (
              <button 
                onClick={() => setIsAddingArea(true)}
                className={`w-full flex items-center space-x-3 p-2 rounded-lg ${isLight ? 'text-gray-500 hover:bg-gray-100 hover:text-gray-900' : 'text-gray-500 hover:bg-gray-800 hover:text-gray-300'} transition-colors group`}
              >
                <Plus size={18} className="group-hover:scale-110 transition-transform" />
                <span className="text-sm font-medium">New Area</span>
              </button>
            )}
          </div>
        )}
      </div>

      <div className="space-y-1">
        <SectionHeader 
          title={L.sidebarPreferencesSection} 
          isOpen={expandedSections.preferences} 
          onToggle={() => toggleSection('preferences')} 
        />
        {expandedSections.preferences && (
          <div className="space-y-1">
            {preferences.map((item) => (
              <button 
                key={item.id} 
                onClick={() => handlePreferenceClick(item.id)}
                className={sidebarButtonClass(item.id)}
              >
                <div className="flex items-center space-x-3">
                  {React.cloneElement(item.icon as React.ReactElement<any>, { size: 18, className: isActive(item.id) ? 'text-white' : 'text-gray-500' })}
                  <span className="text-sm font-medium">{item.name}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
