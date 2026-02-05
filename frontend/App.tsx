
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
import LoginModal from './components/LoginModal';
import SignUpModal from './components/SignUpModal';
import { Habit, TimeOfDay, HabitLog, MoodLog, MoodValue, User } from './types';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export type SortOption = 'reminder' | 'order' | 'alphabetical_az' | 'alphabetical_za';

export interface TimeSlot {
  id: string;
  label: string;
  startTime: string;
  endTime: string;
  color: string;
  // Icon key used for rendering (mapped to Lucide icons in Sidebar/Settings)
  icon: string;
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

type ToastType = 'success' | 'error' | 'info' | 'warning';

interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignUpModal, setShowSignUpModal] = useState(false);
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
  // Store habit logs by habitId-date key (e.g., "habitId-2026-01-30")
  const [habitLogs, setHabitLogs] = useState<Record<string, 'completed' | 'skipped' | 'failed'>>({});

  // Check for existing authentication on mount
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      setAuthToken(token);
      try {
        const parsed: User = JSON.parse(userData);
        setUser(parsed);
      } catch {
        // If parsing fails, clear invalid data
        localStorage.removeItem('user');
        setUser(null);
      }
      setIsAuthenticated(true);
      setShowDashboard(true);
    } else {
      setLoading(false);
    }
  }, []);

  // Helper function to get auth headers
  const getAuthHeaders = () => {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }
    return headers;
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!isAuthenticated || !authToken) {
        setLoading(false);
        return;
      }

      try {
        const headers = getAuthHeaders();
        const [habitsRes, settingsRes, areasRes, moodLogsRes, habitLogsRes] = await Promise.all([
          fetch(`${API_BASE}/habits`, { headers }),
          fetch(`${API_BASE}/settings`, { headers }),
          fetch(`${API_BASE}/areas`, { headers }),
          fetch(`${API_BASE}/mood-logs`, { headers }),
          fetch(`${API_BASE}/habit-logs`, { headers })
        ]);

        if (habitsRes.ok) setHabits(await habitsRes.json());
        if (settingsRes.ok) {
          const loadedSettings = await settingsRes.json();
          setSettings(loadedSettings);
          
          // Auto-select current time slot after settings are loaded
          if (loadedSettings.timeSlots && loadedSettings.timeSlots.length > 0) {
            const currentSlotId = getCurrentActiveTimeSlotId(loadedSettings.timeSlots);
            setActiveView(currentSlotId);
          }
        }
        if (areasRes.ok) setAreas(await areasRes.json());
        if (moodLogsRes.ok) {
          const logs = await moodLogsRes.json();
          setMoodLogs(logs);
        }
        if (habitLogsRes.ok) {
          const logs = await habitLogsRes.json();
          // Store all logs by habitId-date key
          // API returns logs ordered by date DESC, created_at DESC (newest first),
          // so we keep the first status we see per (habitId, date) and ignore older ones.
          const allLogs: Record<string, 'completed' | 'skipped' | 'failed'> = {};
          logs.forEach((log: any) => {
            // Ensure date is in YYYY-MM-DD format
            const dateStr = log.date.split('T')[0]; // Handle both YYYY-MM-DD and ISO format
            const key = `${log.habitId}-${dateStr}`;
            if (!(key in allLogs)) {
              allLogs[key] = log.status as 'completed' | 'skipped' | 'failed';
            }
          });
          setHabitLogs(allLogs);
        }
      } catch (err) {
        console.error("Backend offline, using local state defaults", err);
      } finally {
        setLoading(false);
      }
    };

    if (showDashboard && isAuthenticated) fetchData();
  }, [showDashboard, isAuthenticated, authToken]);

  useEffect(() => {
    document.body.style.backgroundColor = settings.theme === 'light' ? '#f9fafb' : '#121212';
    document.body.style.color = settings.theme === 'light' ? '#111827' : '#e5e7eb';
  }, [settings.theme]);

  // Function to get current active time slot ID based on current time
  const getCurrentActiveTimeSlotId = (timeSlots: TimeSlot[]): string => {
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentTime = currentHour * 60 + currentMinute; // Convert to minutes
    
    // Find the time slot that matches the current time
    for (const slot of timeSlots) {
      const [startHour, startMinute] = slot.startTime.split(':').map(Number);
      const [endHour, endMinute] = slot.endTime.split(':').map(Number);
      const startTime = startHour * 60 + startMinute;
      let endTime = endHour * 60 + endMinute;
      
      // Handle case where endTime is 00:00 (next day)
      if (endTime === 0) {
        endTime = 24 * 60; // 24:00 = 1440 minutes
      }
      
      // Check if current time falls within this slot's range
      let isInRange = false;
      if (startTime <= endTime) {
        // Normal case: startTime < endTime (e.g., 12:00 to 18:00)
        isInRange = currentTime >= startTime && currentTime < endTime;
      } else {
        // Wraps around midnight (e.g., 18:00 to 00:00)
        isInRange = currentTime >= startTime || currentTime < endTime;
      }
      
      if (isInRange) {
        return `timeSlot:${slot.id}`;
      }
    }
    
    // Default to first time slot if none match
    return timeSlots.length > 0 ? `timeSlot:${timeSlots[0].id}` : 'All Habits';
  };

  const [activeView, setActiveView] = useState<string>('All Habits');
  const [contentView, setContentView] = useState<'Grid' | 'List'>('List');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMoodModalOpen, setIsMoodModalOpen] = useState(false);
  const [initialMood, setInitialMood] = useState<MoodValue | null>(null);
  const [modalType, setModalType] = useState<'Good' | 'Bad'>('Good');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState('Profile');
  const [detailHabitId, setDetailHabitId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = (message: string, type: ToastType = 'info') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3500);
  };

  const filteredHabits = useMemo(() => {
    let result = [...habits];

    // Apply search filter (by name, description, or area)
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(h => 
        h.name.toLowerCase().includes(query) ||
        (h.description && h.description.toLowerCase().includes(query)) ||
        (h.area && h.area.toLowerCase().includes(query))
      );
    }

    if (activeView !== 'All Habits') {
      if (activeView.startsWith('timeSlot:')) {
        // Handle time slot selection by ID
        const slotId = activeView.replace('timeSlot:', '');
        const selectedSlot = settings.timeSlots.find(s => s.id === slotId);
        if (selectedSlot) {
          // Filter by exact label match - only show habits that have this specific time slot label
          result = result.filter(h => {
            if (!h.timeOfDay || !Array.isArray(h.timeOfDay)) {
              return false;
            }
            // Use exact string match to avoid partial matches
            return h.timeOfDay.some(timeSlot => timeSlot === selectedSlot.label);
          });
        } else {
          // If slot not found, show no habits
          result = [];
        }
      } else if (activeView.startsWith('area:')) {
        const areaName = activeView.replace('area:', '');
        result = result.filter(h => h.area === areaName);
      } else {
        // Fallback for old format (label-based) - for backward compatibility
        const slotLabels = settings.timeSlots.map(s => s.label);
        if (slotLabels.includes(activeView)) {
          result = result.filter(h => h.timeOfDay.includes(activeView as TimeOfDay));
        }
      }
    }

    // Hide archived habits from the main views.
    // Archived items are only shown inside ManageHabitsView (Active/Archived tabs).
    result = result.filter(h => h.area !== 'Archived');

    if (sortOption === 'reminder') {
      result.sort((a, b) => (a.reminders[0] || '99:99').localeCompare(b.reminders[0] || '99:99'));
    } else if (sortOption === 'alphabetical_az') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortOption === 'alphabetical_za') {
      result.sort((a, b) => b.name.localeCompare(a.name));
    }
    return result;
  }, [habits, activeView, settings.timeSlots, sortOption, searchQuery]);

  const handleAddHabit = async (habit: Habit) => {
    setHabits(prev => [...prev, habit]);
    setIsModalOpen(false);
    setEditingHabit(null);
    try {
      await fetch(`${API_BASE}/habits`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(habit)
      });
    } catch (err) {
      console.error("Failed to sync habit to backend", err);
    }
  };

  // Open the Add Habit modal for either a Good or Bad habit
  const openAddHabit = (type: 'Good' | 'Bad') => {
    setModalType(type);
    setEditingHabit(null);
    setIsModalOpen(true);
  };

  const handleEditHabit = async (habit: Habit) => {
    setHabits(prev => prev.map(h => h.id === habit.id ? habit : h));
    setIsModalOpen(false);
    setEditingHabit(null);
    try {
      await fetch(`${API_BASE}/habits/${habit.id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(habit)
      });
    } catch (err) {
      console.error("Failed to update habit in backend", err);
    }
  };

  const handleDeleteHabit = async (habitId: string) => {
    setHabits(prev => prev.filter(h => h.id !== habitId));
    try {
      await fetch(`${API_BASE}/habits/${habitId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
    } catch (err) {
      console.error('Failed to delete habit in backend', err);
    }
  };

  const handleArchiveHabit = async (habit: Habit) => {
    // Remember where the habit came from so we can restore it on unarchive
    const archivedHabit: Habit = {
      ...habit,
      previousArea: habit.previousArea || habit.area,
      area: 'Archived',
    };

    // Update local state
    setHabits(prev => prev.map(h => (h.id === habit.id ? archivedHabit : h)));

    // Sync with backend
    try {
      await fetch(`${API_BASE}/habits/${habit.id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(archivedHabit),
      });
    } catch (err) {
      console.error('Failed to archive habit in backend', err);
    }
  };

  const handleUnarchiveHabit = async (habit: Habit) => {
    // Restore to the previous area, or fall back to a generic area
    const restoredArea = habit.previousArea || 'General';
    const unarchivedHabit: Habit = {
      ...habit,
      area: restoredArea,
      previousArea: undefined,
    };

    // Update local state
    setHabits(prev => prev.map(h => (h.id === habit.id ? unarchivedHabit : h)));

    // Sync with backend
    try {
      await fetch(`${API_BASE}/habits/${habit.id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(unarchivedHabit),
      });
    } catch (err) {
      console.error('Failed to unarchive habit in backend', err);
    }
  };

  const openEditHabit = (habit: Habit) => {
    setModalType(habit.type);
    setEditingHabit(habit);
    setIsModalOpen(true);
  };

  const handleLogMood = async (mood: MoodValue, note: string) => {
    const newLog: MoodLog = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString().split('T')[0], // Use date only (YYYY-MM-DD)
      mood,
      note: note || undefined
    };
    
    try {
      const response = await fetch(`${API_BASE}/mood-logs`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(newLog)
      });
      
      if (response.ok) {
        const savedLog = await response.json();
        setMoodLogs(prev => {
          // Remove any existing log for the same date and add the new one
          const filtered = prev.filter(log => log.date !== newLog.date);
          return [...filtered, savedLog];
        });
        setIsMoodModalOpen(false);
        setInitialMood(null);
      } else {
        const errorText = await response.text();
        console.error("Failed to save mood log:", response.status, errorText);
        // Still update local state even if backend fails
        setMoodLogs(prev => {
          const filtered = prev.filter(log => log.date !== newLog.date);
          return [...filtered, newLog];
        });
        setIsMoodModalOpen(false);
        setInitialMood(null);
      }
    } catch (err) {
      console.error("Failed to sync mood log to backend", err);
      // Still update local state even if backend fails
      setMoodLogs(prev => {
        const filtered = prev.filter(log => log.date !== newLog.date);
        return [...filtered, newLog];
      });
      setIsMoodModalOpen(false);
      setInitialMood(null);
    }
  };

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

  // Check if a date is scheduled for a habit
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

  const handleUpdateLog = async (id: string, status: 'completed' | 'skipped' | 'failed', date?: string) => {
    const logDate = date || formatDateString(new Date());
    
    // Validate that the date is not in the future
    const selectedDateObj = new Date(logDate + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    selectedDateObj.setHours(0, 0, 0, 0);
    
    if (selectedDateObj > today) {
      showToast('Bawal ang advance na date. Pwede lang ang ngayon o nakaraan.', 'error');
      return;
    }
    
    // Validate that the date is scheduled for this habit
    const habit = habits.find(h => h.id === id);
    if (habit) {
      const isScheduled = isDateScheduled(habit, selectedDateObj);
      
      if (!isScheduled) {
        console.warn('Attempted to log habit on non-scheduled day');
        return; // Silently fail - validation should happen in UI
      }
    }
    
    const logKey = `${id}-${logDate}`;
    setHabitLogs(prev => ({ ...prev, [logKey]: status }));
    try {
      const response = await fetch(`${API_BASE}/habit-logs`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          habitId: id,
          date: logDate,
          status: status,
          value: status === 'completed' ? 1.0 : 0.0
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: 'Failed to update log' }));
        if (errorData.detail && errorData.detail.includes('future')) {
          showToast('Bawal ang advance na date. Pwede lang ang ngayon o nakaraan.', 'error');
          // Revert the local state change
          setHabitLogs(prev => {
            const updated = { ...prev };
            delete updated[logKey];
            return updated;
          });
        }
      }
    } catch (err) {
      console.error("Failed to sync habit log to backend", err);
      // Revert the local state change on error
      setHabitLogs(prev => {
        const updated = { ...prev };
        delete updated[logKey];
        return updated;
      });
    }
  };

  const handleAddArea = async (name: string) => {
    const trimmed = name.trim();
    if (trimmed && !areas.includes(trimmed)) {
      setAreas(prev => [...prev, trimmed]);
      try {
        await fetch(`${API_BASE}/areas`, {
          method: 'POST',
          headers: getAuthHeaders(),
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
        headers: getAuthHeaders(),
        body: JSON.stringify(newSettings)
      });
    } catch (err) {
      console.error("Failed to sync settings to backend", err);
    }
  };


  // Get current area from activeView if it's an area view
  const getCurrentArea = () => {
    if (activeView.startsWith('area:')) {
      return activeView.replace('area:', '');
    }
    return null;
  };

  // Get current time slot from activeView if it's a time slot view
  const getCurrentTimeSlot = (): TimeOfDay[] => {
    if (activeView.startsWith('timeSlot:')) {
      const slotId = activeView.replace('timeSlot:', '');
      const selectedSlot = settings.timeSlots.find(s => s.id === slotId);
      if (selectedSlot) {
        return [selectedSlot.label as TimeOfDay];
      }
    } else if (activeView !== 'All Habits' && !activeView.startsWith('area:') && !activeView.startsWith('pref:')) {
      // Fallback for old format (label-based)
      const slotLabels = settings.timeSlots.map(s => s.label);
      if (slotLabels.includes(activeView)) {
        return [activeView as TimeOfDay];
      }
    }
    return [];
  };

  // Get display name for current view
  const getCurrentViewDisplayName = (): string => {
    if (activeView === 'All Habits') {
      return settings.journalName || 'All Habits';
    } else if (activeView.startsWith('timeSlot:')) {
      const slotId = activeView.replace('timeSlot:', '');
      const selectedSlot = settings.timeSlots.find(s => s.id === slotId);
      return selectedSlot ? selectedSlot.label : activeView;
    } else if (activeView.startsWith('area:')) {
      return activeView.replace('area:', '');
    } else if (activeView.startsWith('pref:')) {
      return 'Preferences';
    }
    return activeView;
  };

  const selectedHabit = useMemo(() => habits.find(h => h.id === detailHabitId), [habits, detailHabitId]);

  // Authentication handlers
  const handleLoginSuccess = (token: string, userData: any) => {
    const typedUser: User = userData;
    setAuthToken(token);
    setUser(typedUser);
    setIsAuthenticated(true);
    setShowDashboard(true);
    setShowLoginModal(false);
  };

  const handleSignUpSuccess = (token: string, userData: any) => {
    const typedUser: User = userData;
    setAuthToken(token);
    setUser(typedUser);
    setIsAuthenticated(true);
    setShowDashboard(true);
    setShowSignUpModal(false);
  };

  const handleSignOut = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    setAuthToken(null);
    setUser(null);
    setIsAuthenticated(false);
    setShowDashboard(false);
  };

  // Update profile information (First Name / Last Name) via backend
  const handleUpdateUserProfile = async (updates: { firstName?: string; lastName?: string; userType?: string }) => {
    if (!authToken || !user) return;

    const body: any = {};
    if (updates.firstName !== undefined) body.firstName = updates.firstName;
    if (updates.lastName !== undefined) body.lastName = updates.lastName;
    if (updates.userType !== undefined) body.userType = updates.userType;

    const response = await fetch(`${API_BASE}/auth/me`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      console.error('Failed to update user profile', response.status, errorText);
      throw new Error('Failed to update profile');
    }

    const updatedUser: User = await response.json();
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  if (!isAuthenticated) {
    return (
      <>
        <LandingPage 
          onStart={() => setShowLoginModal(true)} 
          onSignInClick={() => setShowLoginModal(true)}
          onSignUpClick={() => setShowSignUpModal(true)}
        />
        <LoginModal
          isOpen={showLoginModal}
          onClose={() => setShowLoginModal(false)}
          onSwitchToSignup={() => {
            setShowLoginModal(false);
            setShowSignUpModal(true);
          }}
          onLoginSuccess={handleLoginSuccess}
        />
        <SignUpModal
          isOpen={showSignUpModal}
          onClose={() => setShowSignUpModal(false)}
          onSwitchToLogin={() => {
            setShowSignUpModal(false);
            setShowLoginModal(true);
          }}
          onSignupSuccess={handleSignUpSuccess}
        />
      </>
    );
  }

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
  const isOverlayOpen = isModalOpen || isMoodModalOpen || isSettingsOpen;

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
        onSignOut={handleSignOut}
        theme={settings.theme}
        timeSlots={settings.timeSlots}
        user={user || undefined}
      />
      <div className="flex-1 flex flex-col min-w-0">
        {!isManageHabitsView && !detailHabitId && (
          <Header 
            activeView={contentView} 
            onViewChange={setContentView} 
            onSearchChange={setSearchQuery} 
            theme={settings.theme} 
          />
        )}
        <main className="flex-1 overflow-auto">
          {detailHabitId && selectedHabit ? (
            <HabitDetailView 
              habit={selectedHabit} 
              onBack={() => setDetailHabitId(null)} 
              theme={settings.theme} 
              habitLogs={habitLogs}
              onLogMood={(mood) => {
                setInitialMood(mood || null);
                setIsMoodModalOpen(true);
              }}
              onUpdateStatus={handleUpdateLog}
              onEditHabit={(habit) => {
                openEditHabit(habit);
              }}
              authToken={authToken}
              onToast={showToast}
            />
          ) : isManageHabitsView ? (
            <ManageHabitsView 
              habits={habits} 
              timeSlots={settings.timeSlots} 
              areas={areas} 
              theme={settings.theme} 
              habitLogs={habitLogs}
              onHabitClick={(id) => setDetailHabitId(id)} 
              onArchiveHabit={handleArchiveHabit}
              onUnarchiveHabit={handleUnarchiveHabit}
            />
          ) : (
            <MainContent 
              habits={filteredHabits}
              onAddHabitClick={() => openAddHabit('Good')}
              onAddBadHabitClick={() => openAddHabit('Bad')}
              onLogMoodClick={(mood) => {
                setInitialMood(mood || null);
                setIsMoodModalOpen(true);
              }}
              onHabitClick={(id) => setDetailHabitId(id)}
              selectedHabitId={selectedHabitId}
              onSelectHabit={setSelectedHabitId}
              onUpdateStatus={handleUpdateLog}
              onEditHabit={(habit) => openEditHabit(habit)}
              habitLogs={habitLogs}
              moodLogs={moodLogs}
              currentTimeOfDay={getCurrentViewDisplayName()}
              viewMode={contentView}
              theme={settings.theme}
              journalName={settings.journalName}
              firstDayOfWeek={settings.firstDayOfWeek}
              sortOption={sortOption}
              onSortChange={setSortOption}
              onToast={showToast}
              isOverlayOpen={isOverlayOpen}
            />
          )}
        </main>
      </div>
      {isModalOpen && (
        <AddHabitModal
          type={modalType}
          editingHabit={editingHabit}
          onClose={() => {
            setIsModalOpen(false);
            setEditingHabit(null);
          }}
          onSave={editingHabit ? handleEditHabit : handleAddHabit}
          onDelete={editingHabit ? handleDeleteHabit : undefined}
          onArchive={editingHabit ? handleArchiveHabit : undefined}
          areas={areas}
          defaultArea={getCurrentArea()}
          defaultTimeSlots={getCurrentTimeSlot()}
          timeSlots={settings.timeSlots}
          onToast={showToast}
        />
      )}
      {isMoodModalOpen && (
        <MoodModal
          initialMood={initialMood}
          onClose={() => {
            setIsMoodModalOpen(false);
            setInitialMood(null);
          }}
          onSave={handleLogMood}
          onToast={showToast}
        />
      )}
      {isSettingsOpen && (
        <SettingsModal
          initialTab={settingsTab}
          onClose={() => setIsSettingsOpen(false)}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          user={user || undefined}
          onUpdateUser={handleUpdateUserProfile}
        />
      )}
    </div>
  );
};

export default App;
