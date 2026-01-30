import React, { useState } from 'react';
import { 
  X, User, CreditCard, Settings, Palmtree, Sun, 
  Trash2, RotateCcw, ChevronDown, Mail, Plus,
  Calendar, Trash, Moon, CloudSun, Check, Globe
} from 'lucide-react';
import { AppSettings, TimeSlot, OffModeEntry } from '../App';

interface SettingsModalProps {
  initialTab: string;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (settings: AppSettings) => void;
}

const IconMap = {
  Sun: Sun,
  CloudSun: CloudSun,
  Moon: Moon
};

const SettingsModal: React.FC<SettingsModalProps> = ({ initialTab, onClose, settings, onUpdateSettings }) => {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [showOffModeCreate, setShowOffModeCreate] = useState(false);
  const [newOffModeName, setNewOffModeName] = useState('Holiday');
  const [newOffModeStart, setNewOffModeStart] = useState('1 / 29 / 2026');
  const [newOffModeEnd, setNewOffModeEnd] = useState('2 / 1 / 2026');
  
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [showDayMenu, setShowDayMenu] = useState(false);
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);

  const tabs = [
    { section: 'ACCOUNT SETTING', items: [
      { name: 'Profile', icon: <User size={18} /> },
      { name: 'Payment', icon: <CreditCard size={18} /> },
    ]},
    { section: 'APP SETTING', items: [
      { name: 'General', icon: <Settings size={18} /> },
      { name: 'Off Mode', icon: <Palmtree size={18} /> },
      { name: 'Time of Day', icon: <Sun size={18} /> },
    ]}
  ];

  const updateField = (field: keyof AppSettings, value: any) => {
    onUpdateSettings({ ...settings, [field]: value });
  };

  const handleUpdateTimeSlot = (id: string, updates: Partial<TimeSlot>) => {
    const newSlots = settings.timeSlots.map(slot => 
      slot.id === id ? { ...slot, ...updates } : slot
    );
    updateField('timeSlots', newSlots);
  };

  const handleDeleteTimeSlot = (id: string) => {
    updateField('timeSlots', settings.timeSlots.filter(s => s.id !== id));
  };

  const handleAddTimeSlot = () => {
    const lastSlot = settings.timeSlots[settings.timeSlots.length - 1];
    const newSlot: TimeSlot = {
      id: Math.random().toString(36).substr(2, 9),
      label: 'New Time Of Day',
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

  const renderTimeOfDay = () => {
    const totalMinutes = 24 * 60;
    const sortedSlots = [...settings.timeSlots].sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

    return (
      <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
        <h3 className="text-lg font-bold">Time of Day</h3>
        
        <div className="relative pt-6 pb-2 px-4">
          <div className="absolute top-0 left-0 right-0 flex justify-between px-4">
            <span className="text-[8px] font-bold text-gray-500 uppercase">12 AM</span>
            <span className="text-[8px] font-bold text-gray-500 uppercase">6 AM</span>
            <span className="text-[8px] font-bold text-gray-500 uppercase">12 PM</span>
            <span className="text-[8px] font-bold text-gray-500 uppercase">6 PM</span>
            <span className="text-[8px] font-bold text-gray-500 uppercase">12 AM</span>
          </div>
          <div className="h-0.5 w-full bg-gray-800 my-2 relative">
            {[0, 0.25, 0.5, 0.75, 1].map(p => (
              <div key={p} className="absolute h-2 w-px bg-gray-700 -top-0.5" style={{ left: `${p*100}%` }}></div>
            ))}
          </div>
          <div className="flex h-10 rounded-md overflow-hidden shadow-inner border border-gray-800 bg-[#1a1a1a] relative">
            {sortedSlots.map((slot) => {
              const start = timeToMinutes(slot.startTime);
              let end = timeToMinutes(slot.endTime);
              if (end === 0) end = 1440;
              if (end < start) end = 1440;

              const left = (start / totalMinutes) * 100;
              const width = ((end - start) / totalMinutes) * 100;
              const Icon = IconMap[slot.icon];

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
            const Icon = IconMap[slot.icon];
            const [startH, startM] = slot.startTime.split(':');
            const [endH, endM] = slot.endTime.split(':');

            return (
              <div key={slot.id} className="flex items-center space-x-4 bg-[#1a1a1a] border border-gray-800 rounded-xl p-3 hover:border-gray-700 transition-colors group">
                <div className={`w-10 h-10 ${slot.color} rounded-full flex items-center justify-center text-white shadow-lg flex-shrink-0`}>
                  <Icon size={18} />
                </div>
                <div className="flex-1 flex items-center space-x-4 min-w-0">
                  <input 
                    type="text" 
                    value={slot.label}
                    onChange={(e) => handleUpdateTimeSlot(slot.id, { label: e.target.value })}
                    className="bg-transparent border-none outline-none font-bold text-sm text-white w-32 flex-shrink-0"
                  />
                  <div className="flex-1 flex items-center justify-end space-x-2">
                    <div className="bg-white/5 border border-gray-800 rounded-md p-2 flex items-center space-x-2">
                      <input 
                        type="text" 
                        value={startH}
                        onChange={(e) => handleUpdateTimeSlot(slot.id, { startTime: `${e.target.value.padStart(2, '0')}:${startM}` })}
                        className="w-5 bg-transparent text-xs text-center outline-none text-white font-mono"
                      />
                      <span className="text-gray-600">:</span>
                      <input 
                        type="text" 
                        value={startM}
                        onChange={(e) => handleUpdateTimeSlot(slot.id, { startTime: `${startH}:${e.target.value.padStart(2, '0')}` })}
                        className="w-5 bg-transparent text-xs text-center outline-none text-white font-mono"
                      />
                    </div>
                    <ChevronDown size={14} className="text-gray-500 rotate-[-90deg] flex-shrink-0" />
                    <div className="bg-white/5 border border-gray-800 rounded-md p-2 flex items-center space-x-2">
                      <input 
                        type="text" 
                        value={endH}
                        onChange={(e) => handleUpdateTimeSlot(slot.id, { endTime: `${e.target.value.padStart(2, '0')}:${endM}` })}
                        className="w-5 bg-transparent text-xs text-center outline-none text-white font-mono"
                      />
                      <span className="text-gray-600">:</span>
                      <input 
                        type="text" 
                        value={endM}
                        onChange={(e) => handleUpdateTimeSlot(slot.id, { endTime: `${endH}:${e.target.value.padStart(2, '0')}` })}
                        className="w-5 bg-transparent text-xs text-center outline-none text-white font-mono"
                      />
                    </div>
                    <button 
                      onClick={() => handleDeleteTimeSlot(slot.id)}
                      className="p-2 text-red-500/40 hover:text-red-500 transition-colors ml-2"
                    >
                      <Trash size={16} />
                    </button>
                  </div>
                </div>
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

  const renderProfile = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
      <div className="flex items-center space-x-6">
        <div className="w-20 h-20 rounded-full bg-blue-500 flex items-center justify-center border-4 border-[#1a1a1a] shadow-xl overflow-hidden">
           <img src="https://i.pravatar.cc/150?u=joshua" alt="User" className="w-full h-full object-cover" />
        </div>
        <div className="flex-1 flex space-x-4">
          <input 
            type="text" 
            defaultValue="Barcoma," 
            className="flex-1 bg-[#1a1a1a] border border-gray-800 rounded-lg p-3 text-sm focus:border-[#3b66d4] outline-none text-white" 
          />
          <input 
            type="text" 
            defaultValue="Joshua D." 
            className="flex-1 bg-[#1a1a1a] border border-gray-800 rounded-lg p-3 text-sm focus:border-[#3b66d4] outline-none text-white" 
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-[#1a1a1a] border border-gray-800 rounded-xl p-4 flex items-center justify-between group hover:border-gray-700 transition-colors">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 flex items-center justify-center">
              <img src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg" className="w-6 h-6" alt="Google" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">Google</p>
              <p className="text-[10px] text-gray-500">barcomajoshua87@gmail.com</p>
            </div>
          </div>
        </div>

        <div className="bg-[#1a1a1a] border border-gray-800 rounded-xl p-4 flex items-center justify-between group hover:border-gray-700 transition-colors">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center text-blue-500">
              <Mail size={20} />
            </div>
            <p className="text-xs font-bold text-white">Email</p>
          </div>
          <button className="text-[10px] font-bold text-gray-400 hover:text-white transition-colors uppercase tracking-widest px-3 py-1 bg-white/5 rounded-md">Link</button>
        </div>
      </div>

      <div className="pt-8 border-t border-gray-800 space-y-6">
        <p className="text-xs font-bold text-red-500 uppercase tracking-widest">Caution Zone</p>
        <div className="flex items-center justify-between py-2">
          <div>
            <p className="text-sm font-bold text-white">Delete Account</p>
            <p className="text-[10px] text-gray-500 mt-1">All of your habit data has been rested.</p>
          </div>
          <button className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/30 rounded-lg text-xs font-bold transition-all">Delete Account</button>
        </div>
      </div>
    </div>
  );

  const renderGeneral = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
      <h3 className="text-lg font-bold">General</h3>
      <div className="space-y-6">
        <div className="flex items-center justify-between group">
          <div className="flex-1">
            <p className="text-sm font-bold text-white">Theme</p>
            <p className="text-xs text-gray-500 mt-1">Change the app theme to light or dark mode.</p>
          </div>
          <div className="w-48 relative">
            <div 
              onClick={() => { setShowThemeMenu(!showThemeMenu); setShowDayMenu(false); setShowLanguageMenu(false); }}
              className="bg-[#1a1a1a] border border-gray-800 rounded-lg p-2.5 text-sm flex items-center justify-between cursor-pointer hover:border-gray-700 text-white"
            >
              <div className="flex items-center space-x-2">
                {settings.theme === 'dark' ? <Moon size={14} className="text-gray-400" /> : <Sun size={14} className="text-yellow-500" />}
                <span className="capitalize">{settings.theme}</span>
              </div>
              <ChevronDown size={14} className={`text-gray-500 transition-transform ${showThemeMenu ? 'rotate-180' : ''}`} />
            </div>
            {showThemeMenu && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-[#1a1a1a] border border-gray-800 rounded-lg shadow-2xl z-50 overflow-hidden">
                <button 
                  onClick={() => { updateField('theme', 'light'); setShowThemeMenu(false); }}
                  className="w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-white/5 flex items-center justify-between"
                >
                  <div className="flex items-center space-x-2"><Sun size={14} /><span>Light</span></div>
                  {settings.theme === 'light' && <Check size={14} className="text-blue-500" />}
                </button>
                <button 
                  onClick={() => { updateField('theme', 'dark'); setShowThemeMenu(false); }}
                  className="w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-white/5 flex items-center justify-between"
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
            <p className="text-sm font-bold text-white">First Day of Week</p>
            <p className="text-xs text-gray-500 mt-1">Choose a day on which a week start in the app.</p>
          </div>
          <div className="w-48 relative">
            <div 
              onClick={() => { setShowDayMenu(!showDayMenu); setShowThemeMenu(false); setShowLanguageMenu(false); }}
              className="bg-[#1a1a1a] border border-gray-800 rounded-lg p-2.5 text-sm flex items-center justify-between cursor-pointer hover:border-gray-700 text-white"
            >
              <span className="capitalize">{settings.firstDayOfWeek}</span>
              <ChevronDown size={14} className={`text-gray-500 transition-transform ${showDayMenu ? 'rotate-180' : ''}`} />
            </div>
            {showDayMenu && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-[#1a1a1a] border border-gray-800 rounded-lg shadow-2xl z-50 overflow-hidden">
                <button 
                  onClick={() => { updateField('firstDayOfWeek', 'Sunday'); setShowDayMenu(false); }}
                  className="w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-white/5 flex items-center justify-between"
                >
                  <span>Sunday</span>
                  {settings.firstDayOfWeek === 'Sunday' && <Check size={14} className="text-blue-500" />}
                </button>
                <button 
                  onClick={() => { updateField('firstDayOfWeek', 'Monday'); setShowDayMenu(false); }}
                  className="w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-white/5 flex items-center justify-between"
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
            <p className="text-sm font-bold text-white">Language</p>
            <p className="text-xs text-gray-500 mt-1">Select your preferred language.</p>
          </div>
          <div className="w-48 relative">
            <div 
              onClick={() => { setShowLanguageMenu(!showLanguageMenu); setShowThemeMenu(false); setShowDayMenu(false); }}
              className="bg-[#1a1a1a] border border-gray-800 rounded-lg p-2.5 text-sm flex items-center justify-between cursor-pointer hover:border-gray-700 text-white"
            >
              <span className="capitalize">{settings.language}</span>
              <ChevronDown size={14} className={`text-gray-500 transition-transform ${showLanguageMenu ? 'rotate-180' : ''}`} />
            </div>
            {showLanguageMenu && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-[#1a1a1a] border border-gray-800 rounded-lg shadow-2xl z-50 overflow-hidden">
                <button 
                  onClick={() => { updateField('language', 'English'); setShowLanguageMenu(false); }}
                  className="w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-white/5 flex items-center justify-between"
                >
                  <span>English</span>
                  {settings.language === 'English' && <Check size={14} className="text-blue-500" />}
                </button>
                <button 
                  onClick={() => { updateField('language', 'Spanish'); setShowLanguageMenu(false); }}
                  className="w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-white/5 flex items-center justify-between"
                >
                  <span>Spanish</span>
                  {settings.language === 'Spanish' && <Check size={14} className="text-blue-500" />}
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between group">
          <div className="flex-1">
            <p className="text-sm font-bold text-white">Journal</p>
            <p className="text-xs text-gray-500 mt-1">Edit the name of your habit journal.</p>
          </div>
          <div className="w-48">
            <input 
              type="text" 
              value={settings.journalName}
              onChange={(e) => updateField('journalName', e.target.value)}
              placeholder="Enter your journal name" 
              className="w-full bg-[#1a1a1a] border border-gray-800 rounded-lg p-2.5 text-sm outline-none focus:border-[#3b66d4] text-white placeholder-gray-700"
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
            <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center text-gray-400">
              <Palmtree size={48} />
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-lg font-bold text-white">No Off Days Set</h3>
              <p className="text-sm text-gray-500 max-w-sm leading-relaxed">
                When you enter off mode, all notifications will be disabled.
              </p>
            </div>
          </>
        ) : (
          <div className="w-full space-y-4 px-4">
            <div className="flex items-center space-x-3 mb-6">
              <Palmtree size={24} className="text-blue-500" />
              <h3 className="text-lg font-bold">Planned Off Days</h3>
            </div>
            {settings.offModeEntries.map(entry => (
              <div key={entry.id} className="w-full bg-[#1a1a1a] border border-gray-800 rounded-xl p-4 flex items-center justify-between hover:border-gray-700 transition-colors">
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
          className="flex items-center space-x-2 px-6 py-3 bg-[#1a1a1a] border border-gray-800 rounded-lg hover:border-gray-600 transition-all text-sm font-bold"
        >
          <Plus size={18} />
          <span>Add New Off Mode</span>
        </button>
      </div>

      {/* CREATE OFF MODE OVERLAY (Exactly matching screenshot) */}
      {showOffModeCreate && (
        <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] z-[70] flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#222222] border border-gray-800 rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Header Area */}
            <div className="p-4 border-b border-gray-800 flex items-center space-x-4">
               <div className="w-10 h-10 rounded-lg bg-[#333] flex items-center justify-center text-gray-400">
                 <Palmtree size={20} />
               </div>
               <input 
                 type="text" 
                 value={newOffModeName}
                 onChange={(e) => setNewOffModeName(e.target.value)}
                 className="flex-1 bg-transparent border-none outline-none text-xl font-bold text-white placeholder-gray-700"
                 placeholder="Name"
                 autoFocus
               />
            </div>

            {/* Content Area */}
            <div className="p-6 grid grid-cols-2 gap-6">
              <div className="space-y-3">
                 <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Start Date</p>
                 <div className="relative">
                    <input 
                      type="text" 
                      value={newOffModeStart}
                      onChange={(e) => setNewOffModeStart(e.target.value)}
                      className="w-full bg-[#1a1a1a] border border-gray-800 rounded-lg px-3 py-3 text-xs font-bold text-white outline-none"
                    />
                    <Calendar size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600" />
                 </div>
              </div>
              <div className="space-y-3">
                 <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">End Date</p>
                 <div className="relative">
                    <input 
                      type="text" 
                      value={newOffModeEnd}
                      onChange={(e) => setNewOffModeEnd(e.target.value)}
                      className="w-full bg-[#1a1a1a] border border-gray-800 rounded-lg px-3 py-3 text-xs font-bold text-white outline-none"
                    />
                    <Calendar size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600" />
                 </div>
              </div>
            </div>

            {/* Footer Area */}
            <div className="p-4 bg-[#1a1a1a]/50 border-t border-gray-800 flex justify-end space-x-2">
               <button 
                 onClick={() => setShowOffModeCreate(false)}
                 className="px-6 py-2.5 text-xs font-bold text-gray-300 hover:text-white transition-colors rounded-lg"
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
      <div className="w-full max-w-5xl h-[85vh] bg-[#121212] border border-gray-800 rounded-2xl shadow-2xl flex overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
        
        <div className="w-64 border-r border-gray-800 flex flex-col bg-[#121212]">
          <div className="p-6 border-b border-gray-800">
            <h2 className="text-lg font-black tracking-tight text-white">Settings</h2>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-8">
            {tabs.map((section) => (
              <div key={section.section} className="space-y-1">
                <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest px-2 pb-2">{section.section}</p>
                {section.items.map((item) => (
                  <button
                    key={item.name}
                    onClick={() => setActiveTab(item.name)}
                    className={`w-full flex items-center space-x-3 p-3 rounded-lg text-sm font-bold transition-all ${
                      activeTab === item.name 
                        ? 'bg-[#3b66d4] text-white shadow-lg' 
                        : 'text-gray-400 hover:bg-gray-800'
                    }`}
                  >
                    {item.icon}
                    <span>{item.name}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="flex-1 flex flex-col bg-[#121212]">
          <div className="h-16 flex items-center justify-end px-6 border-b border-gray-800">
            <button 
              onClick={onClose}
              className="p-2 text-gray-500 hover:text-white transition-colors"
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
                  <div className="h-full flex items-center justify-center text-gray-500 italic py-20">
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