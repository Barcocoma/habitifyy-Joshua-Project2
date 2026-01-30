
import React, { useState, useMemo, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import MainContent from './components/MainContent';
import AddHabitModal from './components/AddHabitModal';
import SettingsModal from './components/SettingsModal';
import MoodModal from './components/MoodModal';
import LandingPage from './components/LandingPage';
import ManageHabitsView from './components/ManageHabitsView';
import HabitDetailView from './components/HabitDetailView';
import { Habit, TimeOfDay, HabitLog, MoodLog, MoodValue } from './types';

const API_BASE = 'http://localhost:8000/api';

export type SortOption = 'reminder' | 'order' | 'alphabetical_az' | 'alphabetical_za';

export interface TimeSlot {
  id: string;
  label: string;
  startTime: string;
  endTime: string;
  color: string;
  icon: 'Sun' | 'CloudSun' | 'Moon';
}

export interface OffModeEntry {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  firstDayOfWeek: 'Sunday' | 'Monday';
  language: string;
  journalName: string;
  timeSlots: TimeSlot[];
  offModeEntries: OffModeEntry[];
}

const App: React.FC = () => {
  const [showDashboard, setShowDashboard] = useState(false);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<AppSettings>({
    theme: 'dark',
    firstDayOfWeek: 'Sunday',
    language: 'English',
    journalName: '',
    timeSlots: [
      { id: 'morning', label: 'Morning', startTime: '00:00', endTime: '12:00', color: 'bg-[#0095b6]', icon: 'CloudSun' },
      { id: 'afternoon', label: 'Afternoon', startTime: '12:00', endTime: '18:00', color: 'bg-[#d97706]', icon: 'Sun' },
      { id: 'evening', label: 'Evening', startTime: '18:00', endTime: '00:00', color: 'bg-[#7c3aed]', icon: 'Moon' },
    ],
    offModeEntries: []
  });

  const [areas, setAreas] = useState<string[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [moodLogs, setMoodLogs] = useState<MoodLog[]>([]);
  const [selectedHabitId, setSelectedHabitId] = useState<string | null>(null);
  const [sortOption, setSortOption] = useState<SortOption>('order');
  const [habitLogs, setHabitLogs] = useState<Record<string, 'completed' | 'skipped' | 'failed'>>({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [habitsRes, settingsRes, areasRes] = await Promise.all([
          fetch(`${API_BASE}/habits`),
          fetch(`${API_BASE}/settings`),
          fetch(`${API_BASE}/areas`)
        ]);

        if (habitsRes.ok) setHabits(await habitsRes.json());
        if (settingsRes.ok) setSettings(await settingsRes.json());
        if (areasRes.ok) setAreas(await areasRes.json());
      } catch (err) {
        console.error("Backend offline, using local state defaults", err);
      } finally {
        setLoading(false);
      }
    };

    if (showDashboard) fetchData();
  }, [showDashboard]);

  useEffect(() => {
    document.body.style.backgroundColor = settings.theme === 'light' ? '#f9fafb' : '#121212';
    document.body.style.color = settings.theme === 'light' ? '#111827' : '#e5e7eb';
  }, [settings.theme]);

  const [activeView, setActiveView] = useState<string>('Morning');
  const [contentView, setContentView] = useState<'Grid' | 'List'>('List');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMoodModalOpen, setIsMoodModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'Good' | 'Bad'>('Good');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState('Profile');
  const [detailHabitId, setDetailHabitId] = useState<string | null>(null);

  const filteredHabits = useMemo(() => {
    let result = [...habits];
    if (activeView !== 'All Habits') {
      const slotLabels = settings.timeSlots.map(s => s.label);
      if (slotLabels.includes(activeView)) {
        result = result.filter(h => h.timeOfDay.includes(activeView as TimeOfDay));
      } else if (activeView.startsWith('area:')) {
        const areaName = activeView.replace('area:', '');
        result = result.filter(h => h.area === areaName);
      }
    }

    if (sortOption === 'reminder') {
      result.sort((a, b) => (a.reminders[0] || '99:99').localeCompare(b.reminders[0] || '99:99'));
    } else if (sortOption === 'alphabetical_az') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortOption === 'alphabetical_za') {
      result.sort((a, b) => b.name.localeCompare(a.name));
    }
    return result;
  }, [habits, activeView, settings.timeSlots, sortOption]);

  const handleAddHabit = async (habit: Habit) => {
    setHabits(prev => [...prev, habit]);
    setIsModalOpen(false);
    try {
      await fetch(`${API_BASE}/habits`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(habit)
      });
    } catch (err) {
      console.error("Failed to sync habit to backend", err);
    }
  };

  const handleLogMood = (mood: MoodValue, note: string) => {
    const newLog: MoodLog = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString(),
      mood,
      note
    };
    setMoodLogs(prev => [...prev, newLog]);
    setIsMoodModalOpen(false);
  };

  const handleUpdateLog = (id: string, status: 'completed' | 'skipped' | 'failed') => {
    setHabitLogs(prev => ({ ...prev, [id]: status }));
  };

  const handleAddArea = async (name: string) => {
    const trimmed = name.trim();
    if (trimmed && !areas.includes(trimmed)) {
      setAreas(prev => [...prev, trimmed]);
      try {
        await fetch(`${API_BASE}/areas`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: trimmed })
        });
      } catch (err) {
        console.error("Failed to sync area to backend", err);
      }
    }
  };

  const handleUpdateSettings = async (newSettings: AppSettings) => {
    setSettings(newSettings);
    try {
      await fetch(`${API_BASE}/settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSettings)
      });
    } catch (err) {
      console.error("Failed to sync settings to backend", err);
    }
  };

  const openAddHabit = (type: 'Good' | 'Bad') => {
    setModalType(type);
    setIsModalOpen(true);
  };

  const selectedHabit = useMemo(() => habits.find(h => h.id === detailHabitId), [habits, detailHabitId]);

  if (!showDashboard) return <LandingPage onStart={() => setShowDashboard(true)} />;
  if (loading) return (
    <div className="h-screen flex items-center justify-center bg-[#121212] text-white">
      <div className="flex flex-col items-center space-y-4">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-bold tracking-widest uppercase opacity-50">Syncing with backend...</p>
      </div>
    </div>
  );

  const isManageHabitsView = activeView === 'pref:habits';

  return (
    <div className={`flex h-screen overflow-hidden transition-colors duration-300 ${settings.theme === 'light' ? 'bg-[#f9fafb] text-[#111827]' : 'bg-[#121212] text-[#e5e7eb]'} animate-in fade-in duration-500`}>
      <Sidebar 
        activeView={activeView} 
        onSelectView={(view) => {
          setActiveView(view);
          setDetailHabitId(null);
          setSelectedHabitId(null);
        }}
        areas={areas}
        onAddArea={handleAddArea}
        onOpenSettings={(tab) => { setSettingsTab(tab); setIsSettingsOpen(true); }}
        onSignOut={() => setShowDashboard(false)}
        theme={settings.theme}
        timeSlots={settings.timeSlots}
      />
      <div className="flex-1 flex flex-col min-w-0">
        {!isManageHabitsView && !detailHabitId && (
          <Header activeView={contentView} onViewChange={setContentView} theme={settings.theme} />
        )}
        <main className="flex-1 overflow-auto">
          {detailHabitId && selectedHabit ? (
            <HabitDetailView habit={selectedHabit} onBack={() => setDetailHabitId(null)} theme={settings.theme} />
          ) : isManageHabitsView ? (
            <ManageHabitsView habits={habits} timeSlots={settings.timeSlots} areas={areas} theme={settings.theme} onHabitClick={(id) => setDetailHabitId(id)} />
          ) : (
            <MainContent 
              habits={filteredHabits}
              onAddHabitClick={() => openAddHabit('Good')}
              onAddBadHabitClick={() => openAddHabit('Bad')}
              onLogMoodClick={() => setIsMoodModalOpen(true)}
              onHabitClick={(id) => setDetailHabitId(id)}
              selectedHabitId={selectedHabitId}
              onSelectHabit={setSelectedHabitId}
              onUpdateStatus={handleUpdateLog}
              habitLogs={habitLogs}
              currentTimeOfDay={activeView}
              viewMode={contentView}
              theme={settings.theme}
              journalName={settings.journalName}
              firstDayOfWeek={settings.firstDayOfWeek}
              sortOption={sortOption}
              onSortChange={setSortOption}
            />
          )}
        </main>
      </div>
      {isModalOpen && <AddHabitModal type={modalType} onClose={() => setIsModalOpen(false)} onSave={handleAddHabit} />}
      {isMoodModalOpen && <MoodModal onClose={() => setIsMoodModalOpen(false)} onSave={handleLogMood} />}
      {isSettingsOpen && <SettingsModal initialTab={settingsTab} onClose={() => setIsSettingsOpen(false)} settings={settings} onUpdateSettings={handleUpdateSettings} />}
    </div>
  );
};

export default App;
