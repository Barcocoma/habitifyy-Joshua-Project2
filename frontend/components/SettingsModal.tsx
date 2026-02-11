import React, { useState, useRef } from 'react';
import { 
  X, User, Settings, Palmtree, Sun, 
  Trash2, RotateCcw, ChevronDown, Mail, Plus,
  Calendar, Trash, Moon, CloudSun, Check, Globe,
  Coffee, Dumbbell, BookOpen, Heart, Briefcase,
  Music2, Utensils, BedDouble, Gamepad2, Clock
} from 'lucide-react';
import { AppSettings, TimeSlot, OffModeEntry } from '../App';
import { User as AuthUser } from '../types';
import IconPicker, { IconOption } from './IconPicker';
import { getLanguageStrings } from '../i18n';

interface SettingsModalProps {
  initialTab: string;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (settings: AppSettings) => void;
  // For Profile editing
  user?: AuthUser;
  onUpdateUser?: (updates: { firstName?: string; lastName?: string; userType?: string }) => Promise<void> | void;
}

const IconMap = {
  Sun,
  CloudSun,
  Moon,
  Coffee,
  Dumbbell,
  BookOpen,
  Heart,
  Briefcase,
  Music2,
  Utensils,
  BedDouble,
  Gamepad2,
};

const SettingsModal: React.FC<SettingsModalProps> = ({
  initialTab,
  onClose,
  settings,
  onUpdateSettings,
  user,
  onUpdateUser,
}) => {
  const isLight = settings.theme === 'light';
  const L = getLanguageStrings(settings.language);
  const [activeTab, setActiveTab] = useState(initialTab);
  const [showOffModeCreate, setShowOffModeCreate] = useState(false);
  const [newOffModeName, setNewOffModeName] = useState('Holiday');
  // Format current date as "M / D / YYYY"
  const formatCurrentDate = () => {
    const now = new Date();
    const month = now.getMonth() + 1;
    const day = now.getDate();
    const year = now.getFullYear();
    return `${month} / ${day} / ${year}`;
  };

  // Format date 3 days from now
  const formatFutureDate = (days: number) => {
    const future = new Date();
    future.setDate(future.getDate() + days);
    const month = future.getMonth() + 1;
    const day = future.getDate();
    const year = future.getFullYear();
    return `${month} / ${day} / ${year}`;
  };

  const [newOffModeStart, setNewOffModeStart] = useState(formatCurrentDate());
  const [newOffModeEnd, setNewOffModeEnd] = useState(formatFutureDate(3));
  
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [showDayMenu, setShowDayMenu] = useState(false);
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  const [activeIconSlotId, setActiveIconSlotId] = useState<string | null>(null);

  const tabs = [
    { section: L.sectionAccountSetting, items: [
      { id: 'Profile', label: L.tabProfile, icon: <User size={18} /> },
    ]},
    { section: L.sectionAppSetting, items: [
      { id: 'General', label: L.tabGeneral, icon: <Settings size={18} /> },
      { id: 'Off Mode', label: L.tabOffMode, icon: <Palmtree size={18} /> },
      { id: 'Time of Day', label: L.tabTimeOfDay, icon: <Sun size={18} /> },
    ]}
  ];

  const updateField = (field: keyof AppSettings, value: any) => {
    onUpdateSettings({ ...settings, [field]: value });
  };

  const generateUniqueLabel = (baseLabel: string, excludeId?: string): string => {
    // Get existing labels, excluding the current slot if provided
    const existingLabels = settings.timeSlots
      .filter(slot => !excludeId || slot.id !== excludeId)
      .map(slot => slot.label);
    
    // Check if base label exists
    if (!existingLabels.includes(baseLabel)) {
      return baseLabel;
    }
    
    // Find the highest number suffix
    let maxNumber = 0;
    const escapedLabel = baseLabel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(`^${escapedLabel}\\s*\\((\\d+)\\)$`);
    
    existingLabels.forEach(label => {
      const match = label.match(pattern);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxNumber) {
          maxNumber = num;
        }
      }
    });
    
    // Return label with next number
    return `${baseLabel} (${maxNumber + 1})`;
  };

  const handleUpdateTimeSlot = (id: string, updates: Partial<TimeSlot>) => {
    let finalUpdates = { ...updates };
    
    // If updating the label, check for duplicates and auto-append number
    if (updates.label !== undefined) {
      const baseLabel = updates.label.trim();
      const otherSlots = settings.timeSlots.filter(slot => slot.id !== id);
      const existingLabels = otherSlots.map(slot => slot.label);
      
      // Check if the new label already exists (excluding current slot)
      if (existingLabels.includes(baseLabel)) {
        // Generate unique label with number suffix
        finalUpdates.label = generateUniqueLabel(baseLabel, id);
      } else {
        finalUpdates.label = baseLabel;
      }
    }
    
    const newSlots = settings.timeSlots.map(slot => 
      slot.id === id ? { ...slot, ...finalUpdates } : slot
    );
    updateField('timeSlots', newSlots);
  };

  const handleDeleteTimeSlot = (id: string) => {
    updateField('timeSlots', settings.timeSlots.filter(s => s.id !== id));
  };

  const handleAddTimeSlot = () => {
    const lastSlot = settings.timeSlots[settings.timeSlots.length - 1];
    const baseLabel = 'New Time Of Day';
    const uniqueLabel = generateUniqueLabel(baseLabel);
    
    const newSlot: TimeSlot = {
      id: Math.random().toString(36).substr(2, 9),
      label: uniqueLabel,
      startTime: lastSlot?.endTime || '00:00',
      endTime: '23:59',
      color: 'bg-blue-500',
      icon: 'Sun'
    };
    updateField('timeSlots', [...settings.timeSlots, newSlot]);
  };

  const handleSaveOffMode = () => {
    const entry: OffModeEntry = {
      id: Math.random().toString(36).substr(2, 9),
      name: newOffModeName,
      startDate: newOffModeStart,
      endDate: newOffModeEnd
    };
    updateField('offModeEntries', [...settings.offModeEntries, entry]);
    setShowOffModeCreate(false);
  };

  const handleDeleteOffMode = (id: string) => {
    updateField('offModeEntries', settings.offModeEntries.filter(e => e.id !== id));
  };

  const timeToMinutes = (time: string) => {
    const [h, m] = time.split(':').map(Number);
    return h * 60 + m;
  };

  // Icon options used for Time of Day icon picker (can be extended with many more icons)
  const iconChoices: IconOption[] = [
    { key: 'Sun', label: 'Sunrise', Icon: Sun },
    { key: 'CloudSun', label: 'Day', Icon: CloudSun },
    { key: 'Moon', label: 'Night', Icon: Moon },
    { key: 'Coffee', label: 'Coffee / Café', Icon: Coffee },
    { key: 'Dumbbell', label: 'Workout / Gym', Icon: Dumbbell },
    { key: 'BookOpen', label: 'Study / Read', Icon: BookOpen },
    { key: 'Heart', label: 'Health / Self‑care', Icon: Heart },
    { key: 'Briefcase', label: 'Work / Career', Icon: Briefcase },
    { key: 'Music2', label: 'Music', Icon: Music2 },
    { key: 'Utensils', label: 'Meals / Food', Icon: Utensils },
    { key: 'BedDouble', label: 'Sleep', Icon: BedDouble },
    { key: 'Gamepad2', label: 'Gaming / Fun', Icon: Gamepad2 },
  ];

  const renderTimeOfDay = () => {
    const totalMinutes = 24 * 60;
    const sortedSlots = [...settings.timeSlots].sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

    return (
      <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
        <h3 className={`text-lg font-bold ${isLight ? 'text-gray-900' : 'text-white'}`}>{L.timeOfDayTitle}</h3>
        
        <div className="relative pt-6 pb-2 px-4">
          <div className="absolute top-0 left-0 right-0 flex justify-between px-4">
            <span className={`text-[8px] font-bold ${isLight ? 'text-gray-600' : 'text-gray-500'} uppercase`}>12 AM</span>
            <span className={`text-[8px] font-bold ${isLight ? 'text-gray-600' : 'text-gray-500'} uppercase`}>6 AM</span>
            <span className={`text-[8px] font-bold ${isLight ? 'text-gray-600' : 'text-gray-500'} uppercase`}>12 PM</span>
            <span className={`text-[8px] font-bold ${isLight ? 'text-gray-600' : 'text-gray-500'} uppercase`}>6 PM</span>
            <span className={`text-[8px] font-bold ${isLight ? 'text-gray-600' : 'text-gray-500'} uppercase`}>12 AM</span>
          </div>
          <div className={`h-0.5 w-full ${isLight ? 'bg-gray-300' : 'bg-gray-800'} my-2 relative`}>
            {[0, 0.25, 0.5, 0.75, 1].map(p => (
              <div key={p} className={`absolute h-2 w-px ${isLight ? 'bg-gray-400' : 'bg-gray-700'} -top-0.5`} style={{ left: `${p * 100}%` }}></div>
            ))}
          </div>
          <div className={`flex h-10 rounded-md overflow-hidden shadow-inner border ${isLight ? 'border-gray-300 bg-white' : 'border-gray-800 bg-[#1a1a1a]'} relative`}>
            {sortedSlots.map((slot) => {
              const start = timeToMinutes(slot.startTime);
              let end = timeToMinutes(slot.endTime);
              if (end === 0) end = 1440;
              if (end < start) end = 1440;

              const left = (start / totalMinutes) * 100;
              const width = ((end - start) / totalMinutes) * 100;
              const Icon = IconMap[slot.icon as keyof typeof IconMap] || Sun;

              return (
                <div
                  key={slot.id}
                  className={`absolute h-full ${slot.color} flex items-center justify-center border-r border-black/10 transition-all duration-300`}
                  style={{ left: `${left}%`, width: `${width}%` }}
                >
                  <Icon size={14} className="text-white/80" />
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          {settings.timeSlots.map((slot) => {
            const Icon = IconMap[slot.icon as keyof typeof IconMap] || Sun;

            return (
              <div
                key={slot.id}
                className={`flex flex-col space-y-2 ${isLight ? 'bg-white border-gray-300' : 'bg-[#1a1a1a] border-gray-800'} border rounded-xl p-3 ${isLight ? 'hover:border-gray-400' : 'hover:border-gray-700'} transition-colors group`}
              >
                <div className="flex items-center space-x-4 min-w-0">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIconSlotId(
                        activeIconSlotId === slot.id ? null : slot.id
                      )
                    }
                    className={`w-10 h-10 ${slot.color} rounded-full flex items-center justify-center text-white shadow-lg flex-shrink-0 border border-white/10 hover:border-white/60 transition-colors`}
                  >
                    <Icon size={18} />
                  </button>
                  <input
                    type="text"
                    value={slot.label}
                    onChange={(e) =>
                      handleUpdateTimeSlot(slot.id, { label: e.target.value })
                    }
                    className={`bg-transparent border-none outline-none font-bold text-sm ${isLight ? 'text-gray-900' : 'text-white'} w-32 flex-shrink-0`}
                    placeholder="Label"
                  />
                  <div className="flex-1 flex items-center justify-end space-x-3">
                    <div className="flex items-center space-x-2">
                      <span className={`text-[10px] ${isLight ? 'text-gray-600' : 'text-gray-500'} uppercase tracking-widest`}>
                        Start
                      </span>
                      <div className="relative">
                        <input
                          type="time"
                          value={slot.startTime}
                          onChange={(e) =>
                            handleUpdateTimeSlot(slot.id, {
                              startTime: e.target.value,
                            })
                          }
                          className={`${isLight ? 'bg-white border-gray-300 text-gray-900' : 'bg-[#111111] border-gray-700 text-white'} border rounded-md pl-2 pr-8 py-1.5 text-xs outline-none`}
                        />
                        <Clock size={14} className={`absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none ${isLight ? 'text-gray-500' : 'text-gray-400'}`} />
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`text-[10px] ${isLight ? 'text-gray-600' : 'text-gray-500'} uppercase tracking-widest`}>
                        End
                      </span>
                      <div className="relative">
                        <input
                          type="time"
                          value={slot.endTime}
                          onChange={(e) =>
                            handleUpdateTimeSlot(slot.id, {
                              endTime: e.target.value,
                            })
                          }
                          className={`${isLight ? 'bg-white border-gray-300 text-gray-900' : 'bg-[#111111] border-gray-700 text-white'} border rounded-md pl-2 pr-8 py-1.5 text-xs outline-none`}
                        />
                        <Clock size={14} className={`absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none ${isLight ? 'text-gray-500' : 'text-gray-400'}`} />
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteTimeSlot(slot.id)}
                      className="p-2 text-red-500/40 hover:text-red-500 transition-colors"
                    >
                      <Trash size={16} />
                    </button>
                  </div>
                </div>

                {activeIconSlotId === slot.id && (
                  <div className="mt-2">
                    <IconPicker
                      options={iconChoices}
                      onSelect={(key) => {
                        handleUpdateTimeSlot(slot.id, { icon: key as keyof typeof IconMap });
                        setActiveIconSlotId(null);
                      }}
                    />
                  </div>
                )}
              </div>
            );
          })}
          
          <button 
            onClick={handleAddTimeSlot}
            className="flex items-center space-x-2 text-[#3b66d4] hover:text-[#527ef0] text-sm font-bold p-2 transition-colors"
          >
            <Plus size={16} />
            <span>Add more...</span>
          </button>
        </div>
      </div>
    );
  };

  const [profileImage, setProfileImage] = useState<string>('https://i.pravatar.cc/150');
  // Initialize first/last name from user object (with sensible fallbacks)
  const initialFirstName = (() => {
    if (user?.firstName) return user.firstName;
    if (user?.name) {
      const parts = user.name.split(' ');
      return parts[0] || '';
    }
    return '';
  })();
  const initialLastName = (() => {
    if (user?.lastName) return user.lastName;
    if (user?.name) {
      const parts = user.name.split(' ');
      if (parts.length > 1) {
        return parts.slice(1).join(' ');
      }
    }
    return '';
  })();

  const [firstName, setFirstName] = useState<string>(initialFirstName);
  const [lastName, setLastName] = useState<string>(initialLastName);
  const [profileError, setProfileError] = useState<string>('');
  const [profileSaving, setProfileSaving] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async () => {
    if (!onUpdateUser) return;

    const trimmedFirst = firstName.trim();
    const trimmedLast = lastName.trim();

    if (!trimmedFirst || !trimmedLast) {
      setProfileError('First Name and Last Name are required.');
      return;
    }

    if (trimmedFirst.length < 2 || trimmedLast.length < 2) {
      setProfileError('Names should be at least 2 characters.');
      return;
    }

    setProfileSaving(true);
    try {
      await onUpdateUser({ firstName: trimmedFirst, lastName: trimmedLast });
      setProfileError('');
    } catch (err) {
      console.error(err);
      setProfileError('Failed to save profile. Please try again.');
    } finally {
      setProfileSaving(false);
    }
  };

  const renderProfile = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
      <div className="flex flex-col items-center space-y-4">
        <div className="relative">
          <div 
            onClick={() => fileInputRef.current?.click()}
            className={`w-20 h-20 rounded-full bg-blue-500 flex items-center justify-center border-4 ${isLight ? 'border-white' : 'border-[#1a1a1a]'} shadow-xl overflow-hidden cursor-pointer hover:opacity-80 transition-opacity`}
          >
            <img src={profileImage} alt="User" className="w-full h-full object-cover" />
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className={`mt-2 text-xs ${isLight ? 'text-gray-600 hover:text-gray-900' : 'text-gray-400 hover:text-white'} transition-colors`}
          >
            Upload Profile
          </button>
        </div>
        <div className="flex-1 flex space-x-4 w-full">
          <input 
            type="text" 
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className={`flex-1 ${isLight ? 'bg-white border-gray-300 text-gray-900 placeholder-gray-400' : 'bg-[#1a1a1a] border-gray-800 text-white placeholder-gray-500'} border rounded-lg p-3 text-sm focus:border-[#3b66d4] outline-none`} 
            placeholder="First Name"
          />
          <input 
            type="text" 
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className={`flex-1 ${isLight ? 'bg-white border-gray-300 text-gray-900 placeholder-gray-400' : 'bg-[#1a1a1a] border-gray-800 text-white placeholder-gray-500'} border rounded-lg p-3 text-sm focus:border-[#3b66d4] outline-none`} 
            placeholder="Last Name"
          />
        </div>
        <div className="w-full flex items-center justify-between pt-2">
          <div className="text-xs text-red-400 min-h-[1rem]">
            {profileError && <span>{profileError}</span>}
          </div>
          <button
            type="button"
            onClick={handleSaveProfile}
            disabled={profileSaving}
            className="px-4 py-2 rounded-lg text-xs font-bold bg-[#3b66d4] text-white hover:bg-[#4d79e9] disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
          >
            {profileSaving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className={`${isLight ? 'bg-white border-gray-300' : 'bg-[#1a1a1a] border-gray-800'} border rounded-xl p-4 flex items-center justify-between group ${isLight ? 'hover:border-gray-400' : 'hover:border-gray-700'} transition-colors`}>
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 flex items-center justify-center">
              <img src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg" className="w-6 h-6" alt="Google" />
            </div>
            <div>
              <p className={`text-xs font-bold ${isLight ? 'text-gray-900' : 'text-white'}`}>Google</p>
              <p className={`text-[10px] ${isLight ? 'text-gray-600' : 'text-gray-500'}`}>barcomajoshua87@gmail.com</p>
            </div>
          </div>
        </div>

        <div className={`${isLight ? 'bg-white border-gray-300' : 'bg-[#1a1a1a] border-gray-800'} border rounded-xl p-4 flex items-center justify-between group ${isLight ? 'hover:border-gray-400' : 'hover:border-gray-700'} transition-colors`}>
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center text-blue-500">
              <Mail size={20} />
            </div>
            <p className={`text-xs font-bold ${isLight ? 'text-gray-900' : 'text-white'}`}>Email</p>
          </div>
          <button className={`text-[10px] font-bold ${isLight ? 'text-gray-600 hover:text-gray-900' : 'text-gray-400 hover:text-white'} transition-colors uppercase tracking-widest px-3 py-1 ${isLight ? 'bg-gray-100' : 'bg-white/5'} rounded-md`}>Link</button>
        </div>
      </div>

      <div className={`pt-8 border-t ${isLight ? 'border-gray-300' : 'border-gray-800'} space-y-6`}>
        <p className="text-xs font-bold text-red-500 uppercase tracking-widest">Caution Zone</p>
        <div className="flex items-center justify-between py-2">
          <div>
            <p className={`text-sm font-bold ${isLight ? 'text-gray-900' : 'text-white'}`}>Delete Account</p>
            <p className={`text-[10px] ${isLight ? 'text-gray-600' : 'text-gray-500'} mt-1`}>All of your habit data has been rested.</p>
          </div>
          <button className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/30 rounded-lg text-xs font-bold transition-all">Delete Account</button>
        </div>
      </div>
    </div>
  );

  const renderGeneral = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
      <h3 className={`text-lg font-bold ${isLight ? 'text-gray-900' : 'text-white'}`}>{L.generalTitle}</h3>
      <div className="space-y-6">
        <div className="flex items-center justify-between group">
          <div className="flex-1">
            <p className={`text-sm font-bold ${isLight ? 'text-gray-900' : 'text-white'}`}>{L.themeLabel}</p>
            <p className={`text-xs ${isLight ? 'text-gray-600' : 'text-gray-500'} mt-1`}>{L.themeDescription}</p>
          </div>
          <div className="w-48 relative">
            <div 
              onClick={() => { setShowThemeMenu(!showThemeMenu); setShowDayMenu(false); setShowLanguageMenu(false); }}
              className={`${isLight ? 'bg-white border-gray-300 text-gray-900' : 'bg-[#1a1a1a] border-gray-800 text-white'} border rounded-lg p-2.5 text-sm flex items-center justify-between cursor-pointer ${isLight ? 'hover:border-gray-400' : 'hover:border-gray-700'}`}
            >
              <div className="flex items-center space-x-2">
                {settings.theme === 'dark' ? <Moon size={14} className={isLight ? 'text-gray-600' : 'text-gray-400'} /> : <Sun size={14} className="text-yellow-500" />}
                <span className="capitalize">{settings.theme}</span>
              </div>
              <ChevronDown size={14} className={`${isLight ? 'text-gray-600' : 'text-gray-500'} transition-transform ${showThemeMenu ? 'rotate-180' : ''}`} />
            </div>
            {showThemeMenu && (
              <div className={`absolute top-full left-0 right-0 mt-1 ${isLight ? 'bg-white border-gray-300' : 'bg-[#1a1a1a] border-gray-800'} border rounded-lg shadow-2xl z-50 overflow-hidden`}>
                <button 
                  onClick={() => { updateField('theme', 'light'); setShowThemeMenu(false); }}
                  className={`w-full text-left px-3 py-2 text-sm ${isLight ? 'text-gray-700 hover:bg-gray-100' : 'text-gray-300 hover:bg-white/5'} flex items-center justify-between`}
                >
                  <div className="flex items-center space-x-2"><Sun size={14} /><span>Light</span></div>
                  {settings.theme === 'light' && <Check size={14} className="text-blue-500" />}
                </button>
                <button 
                  onClick={() => { updateField('theme', 'dark'); setShowThemeMenu(false); }}
                  className={`w-full text-left px-3 py-2 text-sm ${isLight ? 'text-gray-700 hover:bg-gray-100' : 'text-gray-300 hover:bg-white/5'} flex items-center justify-between`}
                >
                  <div className="flex items-center space-x-2"><Moon size={14} /><span>Dark</span></div>
                  {settings.theme === 'dark' && <Check size={14} className="text-blue-500" />}
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between group">
          <div className="flex-1">
            <p className={`text-sm font-bold ${isLight ? 'text-gray-900' : 'text-white'}`}>{L.firstDayLabel}</p>
            <p className={`text-xs ${isLight ? 'text-gray-600' : 'text-gray-500'} mt-1`}>{L.firstDayDescription}</p>
          </div>
          <div className="w-48 relative">
            <div 
              onClick={() => { setShowDayMenu(!showDayMenu); setShowThemeMenu(false); setShowLanguageMenu(false); }}
              className={`${isLight ? 'bg-white border-gray-300 text-gray-900' : 'bg-[#1a1a1a] border-gray-800 text-white'} border rounded-lg p-2.5 text-sm flex items-center justify-between cursor-pointer ${isLight ? 'hover:border-gray-400' : 'hover:border-gray-700'}`}
            >
              <span className="capitalize">{settings.firstDayOfWeek}</span>
              <ChevronDown size={14} className={`${isLight ? 'text-gray-600' : 'text-gray-500'} transition-transform ${showDayMenu ? 'rotate-180' : ''}`} />
            </div>
            {showDayMenu && (
              <div className={`absolute top-full left-0 right-0 mt-1 ${isLight ? 'bg-white border-gray-300' : 'bg-[#1a1a1a] border-gray-800'} border rounded-lg shadow-2xl z-50 overflow-hidden`}>
                <button 
                  onClick={() => { updateField('firstDayOfWeek', 'Sunday'); setShowDayMenu(false); }}
                  className={`w-full text-left px-3 py-2 text-sm ${isLight ? 'text-gray-700 hover:bg-gray-100' : 'text-gray-300 hover:bg-white/5'} flex items-center justify-between`}
                >
                  <span>Sunday</span>
                  {settings.firstDayOfWeek === 'Sunday' && <Check size={14} className="text-blue-500" />}
                </button>
                <button 
                  onClick={() => { updateField('firstDayOfWeek', 'Monday'); setShowDayMenu(false); }}
                  className={`w-full text-left px-3 py-2 text-sm ${isLight ? 'text-gray-700 hover:bg-gray-100' : 'text-gray-300 hover:bg-white/5'} flex items-center justify-between`}
                >
                  <span>Monday</span>
                  {settings.firstDayOfWeek === 'Monday' && <Check size={14} className="text-blue-500" />}
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between group">
          <div className="flex-1">
            <p className={`text-sm font-bold ${isLight ? 'text-gray-900' : 'text-white'}`}>{L.languageLabel}</p>
            <p className={`text-xs ${isLight ? 'text-gray-600' : 'text-gray-500'} mt-1`}>{L.languageDescription}</p>
          </div>
          <div className="w-48 relative">
            <div 
              onClick={() => { setShowLanguageMenu(!showLanguageMenu); setShowThemeMenu(false); setShowDayMenu(false); }}
              className={`${isLight ? 'bg-white border-gray-300 text-gray-900' : 'bg-[#1a1a1a] border-gray-800 text-white'} border rounded-lg p-2.5 text-sm flex items-center justify-between cursor-pointer ${isLight ? 'hover:border-gray-400' : 'hover:border-gray-700'}`}
            >
              <span className="capitalize">{settings.language}</span>
              <ChevronDown size={14} className={`${isLight ? 'text-gray-600' : 'text-gray-500'} transition-transform ${showLanguageMenu ? 'rotate-180' : ''}`} />
            </div>
            {showLanguageMenu && (
              <div className={`absolute top-full left-0 right-0 mt-1 ${isLight ? 'bg-white border-gray-300' : 'bg-[#1a1a1a] border-gray-800'} border rounded-lg shadow-2xl z-50 overflow-hidden max-h-64 overflow-y-auto`}>
                {['English', 'Spanish', 'Filipino', 'Japanese', 'Chinese'].map((lang) => (
                  <button 
                    key={lang}
                    onClick={() => { updateField('language', lang); setShowLanguageMenu(false); }}
                    className={`w-full text-left px-3 py-2 text-sm ${isLight ? 'text-gray-700 hover:bg-gray-100' : 'text-gray-300 hover:bg-white/5'} flex items-center justify-between`}
                  >
                    <span>{lang}</span>
                    {settings.language === lang && <Check size={14} className="text-blue-500" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between group">
          <div className="flex-1">
            <p className={`text-sm font-bold ${isLight ? 'text-gray-900' : 'text-white'}`}>{L.journalLabel}</p>
            <p className={`text-xs ${isLight ? 'text-gray-600' : 'text-gray-500'} mt-1`}>{L.journalDescription}</p>
          </div>
          <div className="w-48">
            <input 
              type="text" 
              value={settings.journalName}
              onChange={(e) => updateField('journalName', e.target.value)}
              placeholder="Enter your journal name" 
              className={`w-full ${isLight ? 'bg-white border-gray-300 text-gray-900 placeholder-gray-400' : 'bg-[#1a1a1a] border-gray-800 text-white placeholder-gray-700'} border rounded-lg p-2.5 text-sm outline-none focus:border-[#3b66d4]`}
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderOffMode = () => (
    <div className="h-full flex flex-col relative animate-in fade-in slide-in-from-right-4 duration-300 min-h-[400px]">
      <div className="flex-1 flex flex-col items-center justify-center space-y-6 py-12">
        {settings.offModeEntries.length === 0 ? (
          <>
            <div className={`w-24 h-24 ${isLight ? 'bg-gray-100' : 'bg-white/5'} rounded-full flex items-center justify-center ${isLight ? 'text-gray-400' : 'text-gray-400'}`}>
              <Palmtree size={48} />
            </div>
            <div className="text-center space-y-2">
              <h3 className={`text-lg font-bold ${isLight ? 'text-gray-900' : 'text-white'}`}>{L.offModeEmptyTitle}</h3>
              <p className={`text-sm ${isLight ? 'text-gray-600' : 'text-gray-500'} max-w-sm leading-relaxed`}>
                {L.offModeEmptyDescription}
              </p>
            </div>
          </>
        ) : (
          <div className="w-full space-y-4 px-4">
            <div className="flex items-center space-x-3 mb-6">
              <Palmtree size={24} className="text-blue-500" />
              <h3 className={`text-lg font-bold ${isLight ? 'text-gray-900' : 'text-white'}`}>{L.offModePlannedTitle}</h3>
            </div>
            {settings.offModeEntries.map(entry => (
              <div key={entry.id} className={`w-full ${isLight ? 'bg-white border-gray-300' : 'bg-[#1a1a1a] border-gray-800'} border rounded-xl p-4 flex items-center justify-between ${isLight ? 'hover:border-gray-400' : 'hover:border-gray-700'} transition-colors`}>
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500">
                    <Calendar size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{entry.name}</p>
                    <p className="text-xs text-gray-500">{entry.startDate} - {entry.endDate}</p>
                  </div>
                </div>
                <button 
                  onClick={() => handleDeleteOffMode(entry.id)}
                  className="p-2 text-gray-600 hover:text-red-500 transition-colors"
                >
                  <Trash size={16} />
                </button>
              </div>
            ))}
          </div>
        )}

        <button 
          onClick={() => setShowOffModeCreate(true)}
          className={`flex items-center space-x-2 px-6 py-3 ${isLight ? 'bg-white border-gray-300 text-gray-900 hover:border-gray-400' : 'bg-[#1a1a1a] border-gray-800 text-white hover:border-gray-600'} border rounded-lg transition-all text-sm font-bold`}
        >
          <Plus size={18} />
          <span>{L.offModeAddButton}</span>
        </button>
      </div>

      {/* CREATE OFF MODE OVERLAY (Exactly matching screenshot) */}
      {showOffModeCreate && (
        <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] z-[70] flex items-center justify-center p-4">
          <div className={`w-full max-w-md ${isLight ? 'bg-white border-gray-300' : 'bg-[#222222] border-gray-800'} border rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200`}>
            {/* Header Area */}
            <div className={`p-4 border-b ${isLight ? 'border-gray-300' : 'border-gray-800'} flex items-center space-x-4`}>
               <div className={`w-10 h-10 rounded-lg ${isLight ? 'bg-gray-100' : 'bg-[#333]'} flex items-center justify-center ${isLight ? 'text-gray-600' : 'text-gray-400'}`}>
                 <Palmtree size={20} />
               </div>
               <input 
                 type="text" 
                 value={newOffModeName}
                 onChange={(e) => setNewOffModeName(e.target.value)}
                 className={`flex-1 bg-transparent border-none outline-none text-xl font-bold ${isLight ? 'text-gray-900 placeholder-gray-400' : 'text-white placeholder-gray-700'}`}
                 placeholder="Name"
                 autoFocus
               />
            </div>

            {/* Content Area */}
            <div className="p-6 grid grid-cols-2 gap-6">
              <div className="space-y-3">
                 <p className={`text-[10px] font-black ${isLight ? 'text-gray-600' : 'text-gray-500'} uppercase tracking-widest`}>Start Date</p>
                 <div className="relative">
                    <input 
                      type="text" 
                      value={newOffModeStart}
                      onChange={(e) => setNewOffModeStart(e.target.value)}
                      className={`w-full ${isLight ? 'bg-white border-gray-300 text-gray-900' : 'bg-[#1a1a1a] border-gray-800 text-white'} border rounded-lg px-3 py-3 text-xs font-bold outline-none`}
                    />
                    <Calendar size={14} className={`absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none ${isLight ? 'text-gray-500' : 'text-gray-400'}`} />
                 </div>
              </div>
              <div className="space-y-3">
                 <p className={`text-[10px] font-black ${isLight ? 'text-gray-600' : 'text-gray-500'} uppercase tracking-widest`}>End Date</p>
                 <div className="relative">
                    <input 
                      type="text" 
                      value={newOffModeEnd}
                      onChange={(e) => setNewOffModeEnd(e.target.value)}
                      className={`w-full ${isLight ? 'bg-white border-gray-300 text-gray-900' : 'bg-[#1a1a1a] border-gray-800 text-white'} border rounded-lg px-3 py-3 text-xs font-bold outline-none`}
                    />
                    <Calendar size={14} className={`absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none ${isLight ? 'text-gray-500' : 'text-gray-400'}`} />
                 </div>
              </div>
            </div>

            {/* Footer Area */}
            <div className={`p-4 ${isLight ? 'bg-gray-50 border-gray-300' : 'bg-[#1a1a1a]/50 border-gray-800'} border-t flex justify-end space-x-2`}>
               <button 
                 onClick={() => setShowOffModeCreate(false)}
                 className={`px-6 py-2.5 text-xs font-bold ${isLight ? 'text-gray-700 hover:text-gray-900' : 'text-gray-300 hover:text-white'} transition-colors rounded-lg`}
               >
                 Cancel
               </button>
               <button 
                 onClick={handleSaveOffMode}
                 className="px-6 py-2.5 text-xs font-bold bg-[#3b66d4] text-white hover:bg-[#4d79e9] transition-all rounded-lg shadow-lg shadow-blue-900/20 active:scale-95"
               >
                 Save
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className={`w-full max-w-5xl h-[85vh] ${isLight ? 'bg-white border-gray-300' : 'bg-[#121212] border-gray-800'} border rounded-2xl shadow-2xl flex overflow-hidden animate-in slide-in-from-bottom-4 duration-500`}>
        
        <div className={`w-64 border-r ${isLight ? 'border-gray-300' : 'border-gray-800'} flex flex-col ${isLight ? 'bg-white' : 'bg-[#121212]'}`}>
          <div className={`p-6 border-b ${isLight ? 'border-gray-300' : 'border-gray-800'}`}>
            <h2 className={`text-lg font-black tracking-tight ${isLight ? 'text-gray-900' : 'text-white'}`}>Settings</h2>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-8">
            {tabs.map((section) => (
              <div key={section.section} className="space-y-1">
                <p className={`text-[10px] font-bold ${isLight ? 'text-gray-500' : 'text-gray-600'} uppercase tracking-widest px-2 pb-2`}>{section.section}</p>
                {section.items.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center space-x-3 p-3 rounded-lg text-sm font-bold transition-all ${
                      activeTab === item.id 
                        ? 'bg-[#3b66d4] text-white shadow-lg' 
                        : (isLight ? 'text-gray-700 hover:bg-gray-100' : 'text-gray-400 hover:bg-gray-800')
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className={`flex-1 flex flex-col ${isLight ? 'bg-white' : 'bg-[#121212]'}`}>
          <div className={`h-16 flex items-center justify-end px-6 border-b ${isLight ? 'border-gray-300' : 'border-gray-800'}`}>
            <button 
              onClick={onClose}
              className={`p-2 ${isLight ? 'text-gray-600 hover:text-gray-900' : 'text-gray-500 hover:text-white'} transition-colors`}
            >
              <X size={20} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-12 relative">
             <div className="max-w-2xl mx-auto">
                {activeTab === 'Profile' && renderProfile()}
                {activeTab === 'General' && renderGeneral()}
                {activeTab === 'Off Mode' && renderOffMode()}
                {activeTab === 'Time of Day' && renderTimeOfDay()}
                {!['Profile', 'General', 'Off Mode', 'Time of Day'].includes(activeTab) && (
                  <div className={`h-full flex items-center justify-center ${isLight ? 'text-gray-600' : 'text-gray-500'} italic py-20`}>
                    {activeTab} view coming soon...
                  </div>
                )}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;