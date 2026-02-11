
import React, { useState, useRef, useEffect } from 'react';
import { 
  ChevronLeft, 
  Pencil, 
  MoreHorizontal, 
  Flame, 
  Check, 
  X, 
  ChevronRight,
  Smile,
  Image as ImageIcon,
  Send,
  Calendar as CalendarIcon,
  Bold,
  Italic,
  Type,
  Trash2,
  Clock,
  List,
  Plus,
  Upload
} from 'lucide-react';
import { Habit, MoodValue } from '../types';

interface NoteEntry {
  id: string;
  text: string;
  timestamp: Date;
  imageUrl?: string;
  mood?: MoodValue;
}

interface HabitLogEntry {
  id: string;
  date: string;
  value: number;
  unit: string;
  time: string;
  logId?: number; // Backend log ID for deletion
}

interface HabitLogData {
  id?: number;
  habitId: string;
  date: string;
  status: 'completed' | 'skipped' | 'failed';
  value: number;
  createdAt?: string;
}

interface HabitDetailViewProps {
  habit: Habit;
  onBack: () => void;
  theme: 'light' | 'dark';
  habitLogs: Record<string, 'completed' | 'skipped' | 'failed'>; // Key format: "habitId-date"
  onLogMood?: (mood?: MoodValue) => void;
  onUpdateStatus?: (id: string, status: 'completed' | 'skipped' | 'failed', date?: string) => void;
  authToken?: string | null;
  onToast?: (message: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
}

const HabitDetailView: React.FC<HabitDetailViewProps> = ({ habit, onBack, theme, habitLogs, onLogMood, onUpdateStatus, onEditHabit, authToken, onToast }) => {
  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
  
  const getAuthHeaders = () => {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }
    return headers;
  };
  const [allLogs, setAllLogs] = useState<HabitLogData[]>([]);
  const [statistics, setStatistics] = useState<any>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<'Day' | 'Week' | 'Month' | 'Year'>('Day');
  const formatDateForInput = (date: Date): string => {
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const year = date.getFullYear();
    return `${month} / ${day} / ${year}`;
  };

  // Format number: whole numbers show without decimals, others show one decimal place
  // For "times" unit, always show as whole number (rounded)
  const formatAverageNumber = (num: number, unit?: string): string => {
    if (num === 0) return '0';
    
    // Units that should always be whole numbers
    const wholeNumberUnits = ['times', 'pages'];
    
    // If unit requires whole numbers, round it
    if (unit && wholeNumberUnits.includes(unit.toLowerCase())) {
      return Math.round(num).toString();
    }
    
    // Check if it's a whole number
    if (num % 1 === 0) {
      return num.toString();
    }
    // Otherwise, show one decimal place
    return num.toFixed(1);
  };
  const [logDate, setLogDate] = useState(formatDateForInput(new Date()));
  const [logValue, setLogValue] = useState('1');
  const [activeTab, setActiveTab] = useState<'Notes' | 'Log History' | 'About'>('Notes');
  const [note, setNote] = useState('');
  const [notesHistory, setNotesHistory] = useState<NoteEntry[]>([]);
  const [description, setDescription] = useState(habit.description || '');
  const [actionList, setActionList] = useState<Array<{ id: string; time: string; label: string }>>(
    habit.actionList || []
  );
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedMood, setSelectedMood] = useState<MoodValue | undefined>(undefined);
  const [showMoodPicker, setShowMoodPicker] = useState(false);
  const [showActionTimePicker, setShowActionTimePicker] = useState(false);
  const [newActionTime, setNewActionTime] = useState('');
  const [newActionDate, setNewActionDate] = useState('');
  const [newActionText, setNewActionText] = useState('');
  const [selectedLogEntries, setSelectedLogEntries] = useState<Set<string>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Fetch all logs, statistics, notes, and about data for this habit
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch logs
        const logsResponse = await fetch(`${API_BASE}/habit-logs?habit_id=${habit.id}`, {
          headers: getAuthHeaders()
        });
        if (logsResponse.ok) {
          const logs = await logsResponse.json();
          setAllLogs(logs);
        }
        
        // Fetch statistics
        const statsResponse = await fetch(`${API_BASE}/habits/${habit.id}/statistics`, {
          headers: getAuthHeaders()
        });
        if (statsResponse.ok) {
          const stats = await statsResponse.json();
          setStatistics(stats);
        }
        
        // Fetch notes
        const notesResponse = await fetch(`${API_BASE}/habits/${habit.id}/notes`, {
          headers: getAuthHeaders()
        });
        if (notesResponse.ok) {
          const notes = await notesResponse.json();
          setNotesHistory(notes.map((n: any) => ({
            id: n.id,
            text: n.text,
            timestamp: n.timestamp ? new Date(n.timestamp) : new Date(),
            imageUrl: n.imageUrl,
            mood: n.mood
          })));
        }
        
        // Set description and action list from habit
        setDescription(habit.description || '');
        setActionList(habit.actionList || []);
      } catch (err) {
        console.error('Failed to fetch habit data:', err);
      }
    };
    fetchData();
  }, [habit.id, habitLogs, habit.description, habit.actionList]);
  
  const isLight = theme === 'light';
  const bgClass = isLight ? 'bg-white' : 'bg-[#121212]';
  const borderClass = isLight ? 'border-gray-200' : 'border-gray-800';
  const textClass = isLight ? 'text-gray-900' : 'text-white';
  const mutedTextClass = isLight ? 'text-gray-500' : 'text-gray-400';

  // Get current month and previous month
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
  const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;
  
  // Get days in current and previous month
  const getDaysInMonth = (month: number, year: number) => {
    return new Date(year, month + 1, 0).getDate();
  };
  
  const currentMonthDays = Array.from({ length: getDaysInMonth(currentMonth, currentYear) }, (_, i) => i + 1);
  const prevMonthDays = Array.from({ length: getDaysInMonth(prevMonth, prevYear) }, (_, i) => i + 1);
  
  const getMonthName = (month: number) => {
    return new Date(2000, month, 1).toLocaleDateString('en-US', { month: 'long' });
  };
  
  const getMonthAbbr = (month: number) => {
    return new Date(2000, month, 1).toLocaleDateString('en-US', { month: 'short' });
  };

  const formatTimestamp = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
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
        const month = parseInt(parts[0]) - 1;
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

  // Calculate streak (consecutive completed days on scheduled days)
  // Keep this logic in sync with streak calculation in MainContent
  const calculateStreak = (): number => {
    let streak = 0;
    let foundCompleted = false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Start from today and go backwards
    for (let i = 0; i < 365; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() - i);
      
      // Only consider scheduled days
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
        // If today's scheduled day is still pending (no status yet), don't reset streak.
        // Keep scanning backward for the most recent completed scheduled days.
        continue;
      } else {
        // If we hit a scheduled day that's not completed, break the streak
        if (i === 0) {
          // For today, if not completed, return 0 (no current streak)
          return foundCompleted ? streak : 0;
        }
        break;
      }
    }
    
    // If we have at least one completed day, return the streak value
    return foundCompleted ? streak : 0;
  };

  // Use statistics from backend, fallback to frontend calculation if not available
  const stats = statistics || {
    completed: 0,
    failed: 0,
    skipped: 0,
    totalValue: 0,
    dailyAverages: { day: 0, week: 0, month: 0, year: 0 }
  };
  // Always use the frontend streak calculation so it's consistent with the main view
  const streak = calculateStreak();

  const handleAddNote = async () => {
    if (!note.trim() && !selectedImage) return;
    
    const noteId = Math.random().toString(36).substr(2, 9);
    const newNote: NoteEntry = {
      id: noteId,
      text: note.trim(),
      timestamp: new Date(),
      imageUrl: selectedImage || undefined,
      mood: selectedMood
    };
    
    try {
      const response = await fetch(`${API_BASE}/habits/${habit.id}/notes`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          id: noteId,
          habitId: habit.id,
          text: note.trim(),
          imageUrl: selectedImage || undefined,
          mood: selectedMood
        })
      });
      
      if (response.ok) {
        const savedNote = await response.json();
        setNotesHistory([{
          id: savedNote.id,
          text: savedNote.text,
          timestamp: savedNote.timestamp ? new Date(savedNote.timestamp) : new Date(),
          imageUrl: savedNote.imageUrl,
          mood: savedNote.mood
        }, ...notesHistory]);
        setNote('');
        setSelectedImage(null);
        setSelectedMood(undefined);
      }
    } catch (err) {
      console.error('Failed to save note:', err);
      // Still add to local state even if backend fails
      setNotesHistory([newNote, ...notesHistory]);
      setNote('');
      setSelectedImage(null);
      setSelectedMood(undefined);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Get habit log entries grouped by date - show all separate entries
  const getLogHistory = (): Array<{ date: string; entries: HabitLogEntry[] }> => {
    const logsByDate: Record<string, HabitLogEntry[]> = {};
    
    // Use allLogs from API which has value information
    // Show all separate log entries, not aggregated
    allLogs
      .filter(log => log.habitId === habit.id && log.status === 'completed')
      .forEach((log) => {
        if (!logsByDate[log.date]) {
          logsByDate[log.date] = [];
        }
        
        // Get time from created_at if available, otherwise use current local time
        // Backend stores created_at in UTC without timezone info, so we need to treat it as UTC
        let timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
        if (log.createdAt) {
          try {
            const iso = typeof log.createdAt === 'string' ? log.createdAt : String(log.createdAt);
            const utcString = iso.endsWith('Z') ? iso : `${iso}Z`;
            const createdDate = new Date(utcString);
            if (!isNaN(createdDate.getTime())) {
              timeStr = createdDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
            }
          } catch (e) {
            // Fallback to current time if parsing fails
          }
        }
        
        // Use backend log ID as the entry ID to ensure uniqueness
        // If no backend ID, create a unique fallback ID using timestamp
        const entryId = log.id ? `log-${log.id}` : `${log.habitId}-${log.date}-${log.createdAt || new Date().toISOString()}-${Math.random().toString(36).substr(2, 9)}`;
        
        logsByDate[log.date].push({
          id: entryId,
          date: log.date,
          value: log.value || 1,
          unit: habit.goal.unit,
          time: timeStr,
          logId: log.id // Store the backend ID for deletion (must be unique)
        });
      });

    // Sort by date (newest first), then by time within each date
    return Object.keys(logsByDate)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())
      .map(date => ({
        date,
        entries: logsByDate[date].sort((a, b) => {
          // Sort by time (newest first)
          const timeA = a.time.split(' ')[0].split(':').map(Number);
          const timeB = b.time.split(' ')[0].split(':').map(Number);
          const hourA = timeA[0] + (a.time.includes('PM') && timeA[0] !== 12 ? 12 : 0) - (a.time.includes('AM') && timeA[0] === 12 ? 12 : 0);
          const hourB = timeB[0] + (b.time.includes('PM') && timeB[0] !== 12 ? 12 : 0) - (b.time.includes('AM') && timeB[0] === 12 ? 12 : 0);
          if (hourB !== hourA) return hourB - hourA;
          return timeB[1] - timeA[1];
        })
      }));
  };
  
  const handleDeleteLogEntries = async () => {
    if (selectedLogEntries.size === 0) return;
    
    // Get all log history entries to find backend IDs
    const logHistory = getLogHistory();
    const entriesMap = new Map<string, HabitLogEntry>();
    logHistory.forEach(({ entries }) => {
      entries.forEach(entry => {
        entriesMap.set(entry.id, entry);
      });
    });
    
    // Collect unique log IDs to delete (avoid duplicates)
    const logIdsToDelete = new Set<number>();
    const invalidEntries: string[] = [];
    
    for (const entryId of selectedLogEntries) {
      const entry = entriesMap.get(entryId);
      if (entry && entry.logId && typeof entry.logId === 'number') {
        logIdsToDelete.add(entry.logId);
      } else {
        invalidEntries.push(entryId);
        console.warn(`Entry ${entryId} has no valid logId, skipping deletion`);
      }
    }
    
    if (logIdsToDelete.size === 0) {
      console.warn('No valid log IDs to delete');
      setSelectedLogEntries(new Set());
      return;
    }
    
    // Delete each unique log ID one at a time to ensure proper deletion
    let deletedCount = 0;
    for (const logId of logIdsToDelete) {
      try {
        const response = await fetch(`${API_BASE}/habit-logs?log_id=${logId}`, {
          method: 'DELETE',
          headers: getAuthHeaders()
        });
        
        if (response.ok) {
          deletedCount++;
        } else {
          const errorText = await response.text();
          console.error(`Failed to delete log entry ${logId}:`, errorText);
        }
      } catch (err) {
        console.error(`Failed to delete log entry ${logId}:`, err);
      }
    }
    
    if (deletedCount === 0) {
      console.warn('No entries were deleted');
      return;
    }
    
    // Refresh logs after all deletions
    const logsResponse = await fetch(`${API_BASE}/habit-logs?habit_id=${habit.id}`, {
      headers: getAuthHeaders()
    });
    if (logsResponse.ok) {
      const logs = await logsResponse.json();
      setAllLogs(logs);
    }
    
    // Refresh statistics
    const statsResponse = await fetch(`${API_BASE}/habits/${habit.id}/statistics`, {
      headers: getAuthHeaders()
    });
    if (statsResponse.ok) {
      const stats = await statsResponse.json();
      setStatistics(stats);
    }
    
    // Clear selection after deletion
    setSelectedLogEntries(new Set());
  };

  const handleAddLog = async () => {
    if (!logDate || !logValue) return;
    
    // Parse date from "M / D / YYYY" format or use YYYY-MM-DD
    let dateStr = logDate;
    let parsedDate: Date | null = null;
    
    if (logDate.includes('/')) {
      const parts = logDate.split('/').map(s => s.trim());
      if (parts.length === 3) {
        const month = parseInt(parts[0]) - 1; // JavaScript months are 0-indexed
        const day = parseInt(parts[1]);
        const year = parseInt(parts[2]);
        parsedDate = new Date(year, month, day);
        const formattedMonth = String(parseInt(parts[0])).padStart(2, '0');
        const formattedDay = String(parseInt(parts[1])).padStart(2, '0');
        dateStr = `${year}-${formattedMonth}-${formattedDay}`;
      }
    } else {
      // Try to parse as YYYY-MM-DD
      parsedDate = new Date(dateStr + 'T00:00:00');
    }
    
    // Validate that the date is from start date to today (not before start date, not future)
    if (parsedDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      parsedDate.setHours(0, 0, 0, 0);
      
      // Check if date is in the future
      if (parsedDate > today) {
        onToast?.('Bawal ang advance na date. Pwede lang ang ngayon o nakaraan.', 'error');
        return;
      }
      
      // Check if date is before start date
      const startDate = parseStartDate(habit.startDate);
      if (startDate) {
        startDate.setHours(0, 0, 0, 0);
        if (parsedDate < startDate) {
          onToast?.(`Bawal ang date bago sa start date (${habit.startDate}). Pwede lang mula sa start date hanggang today.`, 'error');
          return;
        }
      }
    }
    
    const value = parseFloat(logValue) || 1;
    
    // Create a new log entry via API - manual addition from Log History (always creates new entry)
    try {
      const response = await fetch(`${API_BASE}/habit-logs?manual_add=true`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          habitId: habit.id,
          date: dateStr,
          status: 'completed',
          value: value
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: 'Failed to add log' }));
        if (errorData.detail && errorData.detail.includes('future')) {
          onToast?.('Bawal ang advance na date. Pwede lang ang ngayon o nakaraan.', 'error');
        } else {
          onToast?.('Failed to add log: ' + (errorData.detail || 'Unknown error'), 'error');
        }
        return;
      }
    } catch (err) {
      console.error('Failed to add log:', err);
      onToast?.('Failed to add log. Please try again.', 'error');
      return;
    }
    
    // Refresh logs and statistics
    try {
      const logsResponse = await fetch(`${API_BASE}/habit-logs?habit_id=${habit.id}`, {
        headers: getAuthHeaders()
      });
      if (logsResponse.ok) {
        const logs = await logsResponse.json();
        setAllLogs(logs);
      }
      
      const statsResponse = await fetch(`${API_BASE}/habits/${habit.id}/statistics`, {
        headers: getAuthHeaders()
      });
      if (statsResponse.ok) {
        const stats = await statsResponse.json();
        setStatistics(stats);
      }
      
      setLogDate(formatDateForInput(new Date()));
      setLogValue('1');
    } catch (err) {
      console.error('Failed to refresh data:', err);
    }
  };

  const formatDateForDisplay = (dateStr: string): string => {
    const date = new Date(dateStr + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.getTime() === today.getTime()) {
      return 'TODAY';
    } else if (date.getTime() === yesterday.getTime()) {
      return 'YESTERDAY';
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();
    }
  };

  const getMoodEmoji = (mood?: MoodValue): string => {
    switch (mood) {
      case 'Great': return '😍';
      case 'Good': return '😊';
      case 'Okay': return '😐';
      case 'Bad': return '☹️';
      case 'Terrible': return '😡';
      default: return '';
    }
  };

  const applyFormat = (prefix: string, suffix: string = prefix) => {
    if (!textareaRef.current) return;
    const start = textareaRef.current.selectionStart;
    const end = textareaRef.current.selectionEnd;
    const selectedText = note.substring(start, end);
    const newText = note.substring(0, start) + prefix + selectedText + suffix + note.substring(end);
    setNote(newText);
    
    // Reset focus and selection
    setTimeout(() => {
      textareaRef.current?.focus();
      textareaRef.current?.setSelectionRange(start + prefix.length, end + prefix.length);
    }, 0);
  };

  const deleteNote = async (id: string) => {
    try {
      const response = await fetch(`${API_BASE}/habits/${habit.id}/notes/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      
      if (response.ok) {
        setNotesHistory(notesHistory.filter(n => n.id !== id));
      }
    } catch (err) {
      console.error('Failed to delete note:', err);
      // Still remove from local state even if backend fails
      setNotesHistory(notesHistory.filter(n => n.id !== id));
    }
  };
  
  const handleSaveDescription = async () => {
    try {
      const response = await fetch(`${API_BASE}/habits/${habit.id}/about`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          description: description,
          actionList: actionList
        })
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Failed to save description:', response.status, errorText);
      }
    } catch (err) {
      console.error('Failed to save description:', err);
    }
  };
  
  const handleAddAction = () => {
    setShowActionTimePicker(true);
    setNewActionText('');
    setNewActionTime('09:00');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setNewActionDate(formatDateForInput(tomorrow));
  };
  
  const handleSaveAction = () => {
    if (!newActionText.trim() || !newActionTime || !newActionDate) return;
    
    // Format the label with date and time
    const dateObj = parseStartDate(newActionDate);
    const formattedDate = dateObj ? dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : newActionDate;
    const label = `${formattedDate} ${newActionTime}`;
    
    const newAction = {
      id: Math.random().toString(36).substr(2, 9),
      time: newActionTime,
      label: label
    };
    const updated = [...actionList, newAction];
    setActionList(updated);
    setShowActionTimePicker(false);
    setNewActionText('');
    setNewActionTime('09:00');
    setNewActionDate(formatDateForInput(new Date()));
    handleSaveDescription();
  };

  // Simple formatter to handle bold/italic in display
  const renderFormattedText = (text: string) => {
    return text.split('\n').map((line, i) => {
      let formattedLine = line
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>');
      return <p key={i} dangerouslySetInnerHTML={{ __html: formattedLine }} className="mb-1 last:mb-0" />;
    });
  };

  return (
    <div className={`h-full flex flex-col ${bgClass} animate-in fade-in duration-500`}>
      <div className={`min-h-[64px] flex items-center px-4 md:px-6 border-b ${borderClass} justify-between sticky top-0 z-50 ${isLight ? 'bg-white/80' : 'bg-[#121212]/80'} backdrop-blur-md`}>
        <div className="flex items-center space-x-3 md:space-x-6 min-w-0">
          <button onClick={onBack} className="p-2 -ml-2 text-gray-500 hover:text-white transition-colors shrink-0">
            <ChevronLeft size={20} />
          </button>
          <h1 className="text-xs md:text-sm font-bold tracking-tight text-white truncate">{habit.name}</h1>
        </div>
        <div className="flex items-center space-x-2 md:space-x-6">
          <button className="hidden sm:flex items-center space-x-2 text-blue-500 text-xs font-bold px-3 py-1.5 hover:bg-blue-500/5 rounded-lg transition-colors">
            <span>{getMonthName(currentMonth)} {currentYear}</span>
          </button>
          <div className="flex items-center space-x-1 md:space-x-2 shrink-0">
            <button 
              onClick={() => onEditHabit && onEditHabit(habit)}
              className="p-2 text-gray-500 hover:text-white transition-colors"
            >
              <Pencil size={18} />
            </button>
            <button className="p-2 text-gray-500 hover:text-white transition-colors"><MoreHorizontal size={18} /></button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
          <div className={`grid grid-cols-2 md:grid-cols-4 gap-px ${isLight ? 'bg-gray-200 border border-gray-300' : 'bg-gray-800 border border-gray-800'} rounded-xl overflow-hidden shadow-xl`}>
             <div className={`${isLight ? 'bg-white' : 'bg-[#1a1a1a]'} p-3 md:p-4 flex flex-col items-center justify-center`}>
                <p className="text-[8px] md:text-[9px] font-black text-gray-600 uppercase tracking-widest flex items-center space-x-1">
                   <Check size={10} className="text-green-500" />
                   <span>Completed</span>
                </p>
                <p className="text-xs md:text-sm font-bold mt-1">
                  {stats.completed}d {stats.completed > 0 ? <span className="text-green-500 text-[9px] md:text-[10px]">▲ {stats.completed}d</span> : <span className="text-gray-500 text-[9px] md:text-[10px]">---</span>}
                </p>
             </div>
             <div className={`${isLight ? 'bg-white' : 'bg-[#1a1a1a]'} p-3 md:p-4 flex flex-col items-center justify-center`}>
                <p className="text-[8px] md:text-[9px] font-black text-gray-600 uppercase tracking-widest flex items-center space-x-1">
                   <X size={10} className="text-red-500" />
                   <span>Failed</span>
                </p>
                <p className="text-xs md:text-sm font-bold mt-1">
                  {stats.failed}d {stats.failed > 0 ? <span className="text-red-500 text-[9px] md:text-[10px]">▲ {stats.failed}d</span> : <span className="text-gray-500 text-[9px] md:text-[10px]">---</span>}
                </p>
             </div>
             <div className={`${isLight ? 'bg-white' : 'bg-[#1a1a1a]'} p-3 md:p-4 flex flex-col items-center justify-center`}>
                <p className="text-[8px] md:text-[9px] font-black text-gray-600 uppercase tracking-widest flex items-center space-x-1">
                   <ChevronRight size={10} className="text-blue-500" />
                   <span>Skipped</span>
                </p>
                <p className="text-xs md:text-sm font-bold mt-1">
                  {stats.skipped}d {stats.skipped > 0 ? <span className="text-blue-500 text-[9px] md:text-[10px]">▲ {stats.skipped}d</span> : <span className="text-gray-500 text-[9px] md:text-[10px]">---</span>}
                </p>
             </div>
             <div className={`${isLight ? 'bg-white' : 'bg-[#1a1a1a]'} p-3 md:p-4 flex flex-col items-center justify-center`}>
                <p className="text-[8px] md:text-[9px] font-black text-gray-600 uppercase tracking-widest flex items-center space-x-1">
                   <MoreHorizontal size={10} className="text-gray-400" />
                   <span>Total</span>
                </p>
                <p className="text-xs md:text-sm font-bold mt-1">
                  {formatAverageNumber(stats.totalValue, habit.goal.unit)} {habit.goal.unit} {stats.totalValue > 0 ? <span className="text-green-500 text-[9px] md:text-[10px]">▲ {formatAverageNumber(stats.totalValue, habit.goal.unit)} {habit.goal.unit}</span> : <span className="text-gray-500 text-[9px] md:text-[10px]">---</span>}
                </p>
             </div>
          </div>

          <div className="flex flex-col xl:flex-row gap-6">
            <div className={`xl:w-1/3 ${isLight ? 'bg-white border border-gray-300' : 'bg-[#1a1a1a] border border-gray-800'} rounded-2xl p-6 md:p-8 flex flex-col items-center justify-center relative overflow-hidden group`}>
               <div className="absolute inset-0 bg-gradient-to-b from-orange-500/5 to-transparent pointer-events-none"></div>
               <div className="relative z-10 flex flex-col items-center">
                  <div className="w-20 h-20 md:w-24 md:h-24 mb-6 relative flex items-center justify-center">
                     <div className="absolute inset-0 bg-orange-500/20 blur-2xl rounded-full"></div>
                     <Flame size={48} className="text-orange-500 md:hidden" fill="currentColor" />
                     <Flame size={64} className="text-orange-500 hidden md:block" fill="currentColor" />
                     <span className="absolute bottom-2 md:bottom-3 text-xl md:text-2xl font-black text-[#1a1a1a]">{streak}</span>
                  </div>
                  <h3 className="text-lg md:text-xl font-black tracking-tight text-white mb-2">{streak === 1 ? 'day' : 'days'} streak</h3>
                  <p className="text-[10px] text-gray-500 text-center leading-relaxed max-w-[140px] font-medium">
                    Small progress is still progress. Keep it going day after day!
                  </p>
               </div>
               <div className="mt-8 flex items-center space-x-1.5 md:space-x-2">
                 {['Fr', 'Sa', 'Su', 'Mo', 'Tu', 'We', 'Th'].map((day, i) => {
                   // Map index to day of week: Fr=5, Sa=6, Su=0, Mo=1, Tu=2, We=3, Th=4
                   const dayOfWeek = i === 0 ? 5 : i === 1 ? 6 : i === 2 ? 0 : i - 2;
                   const today = new Date();
                   const checkDate = new Date(today);
                   // Find the most recent occurrence of this day of week
                   const daysSince = (today.getDay() - dayOfWeek + 7) % 7;
                   checkDate.setDate(today.getDate() - daysSince);
                   checkDate.setHours(0, 0, 0, 0);
                   
                   const dateString = formatDateString(checkDate);
                   const logKey = `${habit.id}-${dateString}`;
                   const status = habitLogs[logKey];
                   const isCompleted = status === 'completed';
                   const isToday = daysSince === 0;
                   
                   return (
                     <div key={day} className="flex flex-col items-center space-y-1">
                        <span className="text-[7px] md:text-[8px] font-black text-gray-600 uppercase">{day}</span>
                        <div className={`w-5 h-5 md:w-6 md:h-6 rounded-full flex items-center justify-center border transition-all ${
                          isCompleted 
                            ? 'bg-orange-500 border-orange-500 text-white shadow-lg shadow-orange-900/40' 
                            : 'bg-gray-800/30 border-gray-800 text-gray-600'
                        }`}>
                           {isCompleted && (
                             <>
                               <Check size={8} strokeWidth={4} className="md:hidden" />
                               <Check size={10} strokeWidth={4} className="hidden md:block" />
                             </>
                           )}
                        </div>
                     </div>
                   );
                 })}
               </div>
            </div>

            <div className={`xl:flex-1 ${isLight ? 'bg-white border border-gray-300' : 'bg-[#1a1a1a] border border-gray-800'} rounded-2xl p-4 md:p-6 flex flex-col overflow-x-auto`}>
              <div className="flex items-center justify-between mb-6 px-2 min-w-[500px]">
                 <button className="p-1 text-gray-600 hover:text-white transition-colors"><ChevronLeft size={16} /></button>
                 <div className="flex space-x-12 md:space-x-32">
                    <span className="text-[9px] md:text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">{getMonthAbbr(prevMonth)} {prevYear}</span>
                    <span className="text-[9px] md:text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">{getMonthAbbr(currentMonth)} {currentYear}</span>
                 </div>
                 <button className="p-1 text-gray-600 hover:text-white transition-colors"><ChevronRight size={16} /></button>
              </div>
              <div className="flex-1 gap-8 md:gap-12 text-[8px] md:text-[10px] font-black px-2 min-w-[500px]">
                 <div className="flex-1 grid grid-cols-7 gap-y-3 md:gap-y-4">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => <span key={d} className="text-center text-gray-600">{d}</span>)}
                    {(() => {
                      const firstDayOfPrevMonth = new Date(prevYear, prevMonth, 1).getDay();
                      return Array.from({ length: firstDayOfPrevMonth }).map((_, i) => <div key={i}></div>);
                    })()}
                    {prevMonthDays.map(d => {
                      const date = new Date(prevYear, prevMonth, d);
                      const dateString = formatDateString(date);
                      const logKey = `${habit.id}-${dateString}`;
                      const status = habitLogs[logKey];
                      const isScheduled = isDateScheduled(habit, date);
                      
                      return (
                        <div 
                          key={d} 
                          className={`text-center p-1 flex items-center justify-center h-5 md:h-6 rounded-full transition-all ${
                            status === 'completed' 
                              ? 'bg-[#3b66d4] text-white' 
                              : status === 'skipped'
                                ? 'bg-gray-700/60 border border-gray-600/50'
                                : status === 'failed'
                                  ? 'bg-red-500/30 border border-red-500/50'
                                  : isScheduled
                                    ? 'text-gray-400'
                                    : 'text-gray-600 opacity-30'
                          }`}
                        >
                          {d}
                        </div>
                      );
                    })}
                 </div>
                 <div className="flex-1 grid grid-cols-7 gap-y-3 md:gap-y-4">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => <span key={d} className="text-center text-gray-600">{d}</span>)}
                    {(() => {
                      const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
                      return Array.from({ length: firstDayOfMonth }).map((_, i) => <div key={i}></div>);
                    })()}
                    {currentMonthDays.map(d => {
                      const date = new Date(currentYear, currentMonth, d);
                      const dateString = formatDateString(date);
                      const logKey = `${habit.id}-${dateString}`;
                      const status = habitLogs[logKey];
                      const isScheduled = isDateScheduled(habit, date);
                      const isToday = date.getDate() === now.getDate() && date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
                      
                      return (
                        <div 
                          key={d} 
                          className={`text-center p-1 flex items-center justify-center h-5 md:h-6 rounded-full transition-all ${
                            isToday
                              ? 'bg-[#3b66d4] text-white shadow-lg'
                              : status === 'completed' 
                                ? 'bg-[#3b66d4] text-white' 
                                : status === 'skipped'
                                  ? 'bg-gray-700/60 border border-gray-600/50'
                                  : status === 'failed'
                                    ? 'bg-red-500/30 border border-red-500/50'
                                    : isScheduled
                                      ? 'text-gray-400'
                                      : 'text-gray-600 opacity-30'
                          }`}
                        >
                          {d}
                        </div>
                      );
                    })}
                 </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6">
            <div className={`${isLight ? 'bg-white border border-gray-300' : 'bg-[#1a1a1a] border border-gray-800'} rounded-2xl p-5 md:p-6 flex flex-col min-h-[200px] md:min-h-[240px]`}>
              <h4 className="text-[10px] font-black text-white uppercase tracking-widest mb-4">Streaks</h4>
              {(() => {
                // If current streak is 0, don't show any streaks
                if (streak === 0) {
                  return (
                    <div className="flex-1 flex flex-col items-center justify-center space-y-3 opacity-30">
                      <p className="text-[9px] md:text-[10px] font-bold text-gray-500 uppercase mt-4">No streaks available</p>
                    </div>
                  );
                }
                
                // Calculate all streaks from logs
                const streaks: Array<{ start: string; end: string; length: number }> = [];
                const completedLogs = allLogs
                  .filter(l => l.habitId === habit.id && l.status === 'completed')
                  .map(l => {
                    try {
                      return { date: new Date(l.date + 'T00:00:00'), value: l.value };
                    } catch {
                      return null;
                    }
                  })
                  .filter((l): l is { date: Date; value: number } => l !== null)
                  .sort((a, b) => a.date.getTime() - b.date.getTime());
                
                if (completedLogs.length === 0) {
                  return (
                    <div className="flex-1 flex flex-col items-center justify-center space-y-3 opacity-30">
                      <p className="text-[9px] md:text-[10px] font-bold text-gray-500 uppercase mt-4">No data available in this period</p>
                    </div>
                  );
                }
                
                // Find consecutive streaks
                let currentStreakStart = completedLogs[0].date;
                let currentStreakEnd = completedLogs[0].date;
                let currentStreakLength = 1;
                
                for (let i = 1; i < completedLogs.length; i++) {
                  const prevDate = completedLogs[i - 1].date;
                  const currDate = completedLogs[i].date;
                  const daysDiff = Math.floor((currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
                  
                  if (daysDiff === 1) {
                    // Consecutive day
                    currentStreakEnd = currDate;
                    currentStreakLength++;
                  } else {
                    // Break in streak
                    if (currentStreakLength > 1) {
                      streaks.push({
                        start: currentStreakStart.toISOString().split('T')[0],
                        end: currentStreakEnd.toISOString().split('T')[0],
                        length: currentStreakLength
                      });
                    }
                    currentStreakStart = currDate;
                    currentStreakEnd = currDate;
                    currentStreakLength = 1;
                  }
                }
                
                // Add final streak
                if (currentStreakLength > 1) {
                  streaks.push({
                    start: currentStreakStart.toISOString().split('T')[0],
                    end: currentStreakEnd.toISOString().split('T')[0],
                    length: currentStreakLength
                  });
                }
                
                // Sort by length (longest first) and take top 6
                const topStreaks = streaks.sort((a, b) => b.length - a.length).slice(0, 6);
                
                if (topStreaks.length === 0) {
                  return (
                    <div className="flex-1 flex flex-col items-center justify-center space-y-3 opacity-30">
                      <p className="text-[9px] md:text-[10px] font-bold text-gray-500 uppercase mt-4">No streaks available</p>
                    </div>
                  );
                }
                
                const maxStreak = Math.max(...topStreaks.map(s => s.length), 1);
                
                return (
                  <div className="flex-1 flex flex-col justify-center space-y-2">
                    {topStreaks.map((streak, idx) => {
                      const startDate = new Date(streak.start);
                      const endDate = new Date(streak.end);
                      const startStr = startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase();
                      const endStr = endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase();
                      const widthPercent = (streak.length / maxStreak) * 100;
                      
                      return (
                        <div key={idx} className="relative">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[8px] md:text-[9px] font-bold text-gray-500 uppercase">{startStr}</span>
                            <span className="text-[8px] md:text-[9px] font-bold text-white">{streak.length}</span>
                            <span className="text-[8px] md:text-[9px] font-bold text-gray-500 uppercase">{endStr}</span>
                          </div>
                          <div className={`w-full h-4 md:h-6 ${isLight ? 'bg-gray-200' : 'bg-gray-800'} rounded-full overflow-hidden`}>
                            <div 
                              className="h-full bg-[#3b66d4] rounded-full transition-all"
                              style={{ width: `${widthPercent}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            <div className={`${isLight ? 'bg-white border border-gray-300' : 'bg-[#1a1a1a] border border-gray-800'} rounded-2xl p-5 md:p-6 flex flex-col min-h-[200px] md:min-h-[240px]`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                   <h4 className="text-[10px] font-black text-gray-500 uppercase tracking-widest">
                     {selectedPeriod === 'Day' ? 'Daily Average' : 
                      selectedPeriod === 'Week' ? 'Weekly Average' :
                      selectedPeriod === 'Month' ? 'Monthly Average' :
                      'Yearly Average'}
                   </h4>
                   <p className="text-xs md:text-sm font-bold text-white mt-1">
                     {stats.dailyAverages?.[selectedPeriod.toLowerCase()] 
                       ? formatAverageNumber(stats.dailyAverages[selectedPeriod.toLowerCase()], habit.goal.unit)
                       : '0'} {habit.goal.unit}
                   </p>
                </div>
                <div className={`${isLight ? 'bg-gray-100 border border-gray-300' : 'bg-[#222] border border-gray-800'} rounded-lg p-0.5 flex self-start sm:self-auto overflow-x-auto scrollbar-hide shrink-0`}>
                   {(['Day', 'Week', 'Month', 'Year'] as const).map((t) => (
                     <button 
                       key={t}
                       onClick={() => setSelectedPeriod(t)}
                       className={`px-2 py-1 text-[8px] md:text-[9px] font-black uppercase rounded-md transition-all whitespace-nowrap ${
                         selectedPeriod === t ? (isLight ? 'bg-blue-100 text-blue-700' : 'bg-[#333] text-white') : (isLight ? 'text-gray-600 hover:text-gray-800' : 'text-gray-600 hover:text-gray-300')
                       }`}
                     >
                       {t}
                     </button>
                   ))}
                </div>
              </div>
              <div className="flex-1 relative flex items-end px-4">
                 {(() => {
                   const completedLogs = allLogs.filter(l => l.habitId === habit.id && l.status === 'completed');

                   // Build totals per day (YYYY-MM-DD)
                   const totalsByDay: Record<string, number> = {};
                   completedLogs.forEach((log) => {
                     const dateStr = String(log.date).split('T')[0];
                     const value = typeof log.value === 'number' ? log.value : 1;
                     totalsByDay[dateStr] = (totalsByDay[dateStr] || 0) + value;
                   });

                   const dayEntries = Object.entries(totalsByDay)
                     .map(([date, value]) => ({ date, value }))
                     .sort((a, b) => a.date.localeCompare(b.date));

                   // Use latest log date as base; fallback to today
                   const baseDate = dayEntries.length
                     ? new Date(dayEntries[dayEntries.length - 1].date + 'T00:00:00')
                     : new Date();
                   const baseYear = baseDate.getFullYear();
                   const baseMonth = baseDate.getMonth(); // 0-indexed

                   const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

                   const isoWeekNumber = (date: Date): number => {
                     const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
                     // Thursday in current week decides the year.
                     const dayNum = d.getUTCDay() || 7;
                     d.setUTCDate(d.getUTCDate() + 4 - dayNum);
                     const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
                     return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
                   };

                   type Point = { label: string; tooltip: string; value: number };
                   let points: Point[] = [];

                   if (selectedPeriod === 'Day') {
                     // Day: show only days-with-logs in the base month
                     points = dayEntries
                       .filter(({ date }) => {
                         const d = new Date(date + 'T00:00:00');
                         return d.getFullYear() === baseYear && d.getMonth() === baseMonth;
                       })
                       .map(({ date, value }) => {
                         const d = new Date(date + 'T00:00:00');
                         return {
                           label: `${monthNames[d.getMonth()]} ${String(d.getDate()).padStart(2, '0')}`,
                           tooltip: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                           value
                         };
                       });
                   } else if (selectedPeriod === 'Week') {
                     // Week: aggregate to week buckets (only weeks that have logs) in the base month
                     const totalsByWeek: Record<number, number> = {};
                     dayEntries.forEach(({ date, value }) => {
                       const d = new Date(date + 'T00:00:00');
                       if (d.getFullYear() !== baseYear || d.getMonth() !== baseMonth) return;
                       const w = isoWeekNumber(d);
                       totalsByWeek[w] = (totalsByWeek[w] || 0) + value;
                     });
                     points = Object.entries(totalsByWeek)
                       .map(([week, value]) => ({
                         label: `W${week}`,
                         tooltip: `Week ${week}, ${monthNames[baseMonth]} ${baseYear}`,
                         value
                       }))
                       .sort((a, b) => {
                         const wa = parseInt(a.label.replace('W', ''), 10);
                         const wb = parseInt(b.label.replace('W', ''), 10);
                         return wa - wb;
                       });
                   } else if (selectedPeriod === 'Month') {
                     // Month: aggregate to month buckets (only months that have logs) in the base year
                     const totalsByMonth: Record<number, number> = {};
                     dayEntries.forEach(({ date, value }) => {
                       const d = new Date(date + 'T00:00:00');
                       if (d.getFullYear() !== baseYear) return;
                       const m = d.getMonth();
                       totalsByMonth[m] = (totalsByMonth[m] || 0) + value;
                     });
                     points = Object.entries(totalsByMonth)
                       .map(([m, value]) => {
                         const mi = parseInt(m, 10);
                         return {
                           label: monthNames[mi],
                           tooltip: `${monthNames[mi]} ${baseYear}`,
                           value
                         };
                       })
                       .sort((a, b) => monthNames.indexOf(a.label) - monthNames.indexOf(b.label));
                   } else if (selectedPeriod === 'Year') {
                     // Year: aggregate to year buckets (only years that have logs)
                     const totalsByYear: Record<number, number> = {};
                     dayEntries.forEach(({ date, value }) => {
                       const d = new Date(date + 'T00:00:00');
                       const y = d.getFullYear();
                       totalsByYear[y] = (totalsByYear[y] || 0) + value;
                     });
                     points = Object.entries(totalsByYear)
                       .map(([y, value]) => ({
                         label: y,
                         tooltip: String(y),
                         value
                       }))
                       .sort((a, b) => Number(a.label) - Number(b.label));
                   }

                   const chartData = points.map(p => p.value);
                   const chartLabels = points.map(p => p.label);
                   const tooltipLabels = points.map(p => p.tooltip);

                   const hasData = chartData.some(value => value > 0);
                   const maxValue = hasData ? Math.max(...chartData) : 0;
                   const maxHeight = maxValue > 0 ? maxValue : 0;
                   
                   return (
                     <>
                       {!hasData ? (
                         <div className="flex-1 flex items-center justify-center text-[10px] text-gray-600 font-bold uppercase tracking-widest opacity-60">
                           No data
                         </div>
                       ) : (
                         <>
                           <div className="flex-1 flex items-end justify-around h-20 md:h-24 gap-1">
                             {chartData.map((value, index) => (
                               <div 
                                 key={index}
                                 className="flex-1 bg-[#3b66d4] rounded-t-sm relative group transition-all hover:bg-[#4d79e9]"
                                 style={{ height: `${Math.max((value / maxHeight) * 100, value > 0 ? 5 : 0)}%` }}
                               >
                                 {/* Custom tooltip */}
                                 <div className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 rounded bg-black/80 text-white text-[9px] font-bold opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                                   {tooltipLabels[index]}: {formatAverageNumber(value, habit.goal.unit)} {habit.goal.unit}
                                 </div>
                               </div>
                             ))}
                           </div>
                           <div className="absolute bottom-[-18px] left-0 right-0 flex justify-around text-[7px] md:text-[8px] font-black text-gray-600 uppercase">
                             {chartLabels.map((label, idx) => (
                               <span key={idx} className="flex-1 text-center truncate px-0.5">
                                 {label}
                               </span>
                             ))}
                           </div>
                         </>
                       )}
                       <div className="absolute top-0 bottom-0 left-0 w-full flex flex-col justify-between pointer-events-none">
                         <div className="border-t border-dashed border-gray-800 w-full flex justify-end">
                           <span className="text-[7px] text-gray-700 mr-2 -translate-y-1">
                             {formatAverageNumber(hasData ? maxHeight : 0, habit.goal.unit)}
                           </span>
                         </div>
                         <div className="border-t border-dashed border-gray-800 w-full flex justify-end">
                           <span className="text-[7px] text-gray-700 mr-2 -translate-y-1">
                             {formatAverageNumber(hasData ? maxHeight / 2 : 0, habit.goal.unit)}
                           </span>
                         </div>
                         <div className="border-t border-gray-800 w-full flex justify-end"><span className="text-[7px] text-gray-700 mr-2 -translate-y-1">0</span></div>
                       </div>
                     </>
                   );
                 })()}
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar Column: Notes/Log History/About Tabs */}
        <div className={`w-full lg:w-80 border-t lg:border-t-0 lg:border-l ${borderClass} flex flex-col ${isLight ? 'bg-white' : 'bg-[#121212]'} shrink-0 min-h-[400px]`}>
          {/* Tab Navigation */}
          <div className={`flex border-b ${borderClass} ${isLight ? 'bg-white' : 'bg-[#1a1a1a]'}`}>
            {(['Notes', 'Log History', 'About'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 px-4 py-3 text-xs font-bold transition-colors ${
                  activeTab === tab
                    ? (isLight ? 'text-blue-700 bg-blue-50 border-b-2 border-[#3b66d4]' : 'text-white bg-[#121212] border-b-2 border-[#3b66d4]')
                    : (isLight ? 'text-gray-500 hover:text-gray-700' : 'text-gray-500 hover:text-gray-300')
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto">
            {activeTab === 'Notes' && (
              <div className="flex flex-col h-full">
                <div className="flex-1 p-4 md:p-6 overflow-y-auto">
                  <div className="space-y-4">
                    {notesHistory.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center opacity-10 select-none py-20">
                        <CalendarIcon size={48} className="mb-4" />
                        <p className="text-[10px] md:text-xs font-bold uppercase tracking-widest">No Notes Yet</p>
                      </div>
                    ) : (
                      notesHistory.map((n) => (
                        <div key={n.id} className={`${isLight ? 'bg-white border border-gray-300' : 'bg-[#1a1a1a] border border-gray-800'} rounded-xl p-4 space-y-3 group relative`}>
                          <div className="flex items-start justify-between">
                            <div className="flex items-center space-x-2">
                              {n.mood && <span className="text-lg">{getMoodEmoji(n.mood)}</span>}
                              <span className="text-[10px] font-black text-gray-500 uppercase">
                                {formatDate(n.timestamp)}
                              </span>
                            </div>
                            <button 
                              onClick={() => deleteNote(n.id)}
                              className="opacity-0 group-hover:opacity-100 transition-opacity p-1 text-gray-600 hover:text-red-500"
                            >
                              <MoreHorizontal size={14} />
                            </button>
                          </div>
                          {n.imageUrl && (
                            <img src={n.imageUrl} alt="Note attachment" className="w-full rounded-lg object-cover max-h-48" />
                          )}
                          <div className={`text-xs ${isLight ? 'text-gray-700' : 'text-gray-300'} leading-relaxed font-medium`}>
                            {n.text}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className={`p-4 border-t ${borderClass} ${isLight ? 'bg-white' : 'bg-[#1a1a1a]'}`}>
                  <textarea 
                    ref={textareaRef}
                    placeholder="Enter your thoughts..."
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="w-full bg-transparent border-none outline-none text-xs text-gray-200 placeholder-gray-600 resize-none min-h-[80px]"
                  />
                  {selectedImage && (
                    <div className="relative mb-2">
                      <img src={selectedImage} alt="Preview" className="w-full rounded-lg object-cover max-h-32" />
                      <button
                        onClick={() => setSelectedImage(null)}
                        className="absolute top-2 right-2 p-1 bg-black/50 rounded-full text-white hover:bg-black/70"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  )}
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-800">
                    <div className="flex items-center space-x-3 text-gray-500">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                      <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="hover:text-blue-500 transition-colors"
                      >
                        <ImageIcon size={16} />
                      </button>
                      <div className="relative">
                        <button 
                          onClick={() => setShowMoodPicker(!showMoodPicker)}
                          className={`hover:text-blue-500 transition-colors ${selectedMood ? 'text-blue-500' : ''}`}
                        >
                          <Smile size={16} />
                        </button>
                        {showMoodPicker && (
                          <div className={`absolute bottom-full left-0 mb-2 ${isLight ? 'bg-white border border-gray-300' : 'bg-[#1a1a1a] border border-gray-800'} rounded-lg p-2 shadow-xl z-50`}>
                            <div className="grid grid-cols-5 gap-2">
                              {(['Terrible', 'Bad', 'Okay', 'Good', 'Great'] as MoodValue[]).map((mood) => (
                                <button
                                  key={mood}
                                  onClick={() => {
                                    setSelectedMood(mood);
                                    setShowMoodPicker(false);
                                  }}
                                  className={`p-2 rounded-lg transition-colors ${
                                    selectedMood === mood ? 'bg-blue-500/20 border border-blue-500' : (isLight ? 'hover:bg-gray-100' : 'hover:bg-gray-800')
                                  }`}
                                >
                                  <span className="text-lg">{getMoodEmoji(mood)}</span>
                                </button>
                              ))}
                            </div>
                            {selectedMood && (
                              <button
                                onClick={() => {
                                  setSelectedMood(undefined);
                                  setShowMoodPicker(false);
                                }}
                                className="mt-2 w-full text-xs text-gray-500 hover:text-white"
                              >
                                Clear
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    <button 
                      onClick={handleAddNote}
                      className={`p-2 rounded-full transition-all ${(note.trim() || selectedImage) ? 'bg-[#3b66d4] text-white shadow-lg shadow-blue-900/40' : (isLight ? 'bg-gray-200 text-gray-500' : 'bg-gray-800 text-gray-600')}`}
                      disabled={!note.trim() && !selectedImage}
                    >
                      <Send size={16} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'Log History' && (
              <div className="p-4 md:p-6 space-y-6">
                {getLogHistory().length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center opacity-10 select-none py-20">
                    <List size={48} className="mb-4" />
                    <p className="text-[10px] md:text-xs font-bold uppercase tracking-widest">No Logs Yet</p>
                  </div>
                ) : (
                  getLogHistory().map(({ date, entries }) => (
                    <div key={date} className="space-y-3">
                      <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest">
                        {formatDateForDisplay(date)}
                      </h3>
                      {entries.map((entry) => (
                        <div 
                          key={entry.id} 
                          className={`group flex items-center space-x-3 ${isLight ? 'bg-white border border-gray-300' : 'bg-[#1a1a1a] border border-gray-800'} rounded-lg p-3 cursor-pointer transition-colors ${
                            selectedLogEntries.has(entry.id) 
                              ? 'border-blue-500 bg-blue-500/10' 
                              : 'border-gray-800 hover:border-gray-700'
                          }`}
                          onClick={() => {
                            const newSelected = new Set(selectedLogEntries);
                            if (newSelected.has(entry.id)) {
                              newSelected.delete(entry.id);
                            } else {
                              newSelected.add(entry.id);
                            }
                            setSelectedLogEntries(newSelected);
                          }}
                        >
                          <div className={`w-4 h-4 border rounded flex items-center justify-center ${
                            selectedLogEntries.has(entry.id) 
                              ? 'border-blue-500 bg-blue-500' 
                              : 'border-gray-700'
                          }`}>
                            {selectedLogEntries.has(entry.id) && <Check size={10} className="text-white" />}
                          </div>
                          <List size={16} className="text-gray-500" />
                          <span className={`flex-1 text-xs ${isLight ? 'text-gray-700' : 'text-gray-300'} font-medium`}>
                            {entry.value} {entry.unit}
                          </span>
                          <span className="text-[10px] text-gray-500 font-bold">
                            {entry.time}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              const newSelected = new Set([entry.id]);
                              setSelectedLogEntries(newSelected);
                              handleDeleteLogEntries();
                            }}
                            className="opacity-0 group-hover:opacity-100 p-1 text-gray-600 hover:text-red-500 transition-opacity"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                      {selectedLogEntries.size > 0 && (
                        <div className="flex items-center justify-between p-3 bg-blue-500/10 border border-blue-500 rounded-lg">
                          <span className="text-xs text-blue-400 font-medium">
                            {selectedLogEntries.size} selected
                          </span>
                          <button
                            onClick={handleDeleteLogEntries}
                            className="text-xs text-red-400 hover:text-red-300 font-medium"
                          >
                            Delete Selected
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
                <div className={`${isLight ? 'bg-white border border-gray-300' : 'bg-[#1a1a1a] border border-gray-800'} rounded-lg p-4 space-y-3`}>
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      placeholder="1 / 31 / 2026"
                      value={logDate}
                      onChange={(e) => setLogDate(e.target.value)}
                      className={`flex-1 ${isLight ? 'bg-white border border-gray-300 text-gray-900' : 'bg-[#121212] border border-gray-800 text-gray-300'} rounded px-3 py-2 text-xs outline-none focus:border-[#3b66d4]`}
                    />
                    <input
                      type="text"
                      placeholder={habit.goal.unit}
                      value={logValue}
                      onChange={(e) => setLogValue(e.target.value)}
                      className={`w-20 ${isLight ? 'bg-white border border-gray-300 text-gray-900' : 'bg-[#121212] border border-gray-800 text-gray-300'} rounded px-3 py-2 text-xs outline-none focus:border-[#3b66d4]`}
                    />
                  </div>
                  <button 
                    onClick={handleAddLog}
                    disabled={!logDate || !logValue}
                    className={`w-full text-white text-xs font-bold py-2.5 rounded-lg transition-colors ${
                      logDate && logValue
                        ? 'bg-[#3b66d4] hover:bg-[#4d79e9]'
                        : (isLight ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-gray-800 text-gray-600 cursor-not-allowed')
                    }`}
                  >
                    Add Log
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'About' && (
              <div className="p-4 md:p-6 space-y-6">
                <div className="space-y-3">
                  <h3 className="text-xs font-black text-white uppercase tracking-widest">Description</h3>
                  <textarea
                    value={description}
                    onChange={(e) => {
                      setDescription(e.target.value);
                      // Auto-save after a delay
                      setTimeout(() => handleSaveDescription(), 1000);
                    }}
                    onBlur={handleSaveDescription}
                    placeholder="Write a short description about your habit and what it means to you"
                    className={`w-full ${isLight ? 'bg-white border border-gray-300 text-gray-900 placeholder-gray-400' : 'bg-[#1a1a1a] border border-gray-800 text-gray-300 placeholder-gray-600'} rounded-lg p-3 text-xs resize-none min-h-[100px] outline-none focus:border-[#3b66d4]`}
                  />
                </div>

                <div className="space-y-3">
                  <h3 className="text-xs font-black text-white uppercase tracking-widest">Action List</h3>
                  <button 
                    onClick={handleAddAction}
                    className="flex items-center space-x-2 text-[#3b66d4] hover:text-[#4d79e9] transition-colors text-xs font-bold"
                  >
                    <Plus size={14} />
                    <span>Add new action</span>
                  </button>
                  
                  {showActionTimePicker && (
                    <div className={`${isLight ? 'bg-white border border-gray-300' : 'bg-[#1a1a1a] border border-gray-800'} rounded-lg p-4 space-y-3`}>
                      <input
                        type="text"
                        placeholder="Action description"
                        value={newActionText}
                        onChange={(e) => setNewActionText(e.target.value)}
                        className="w-full bg-[#121212] border border-gray-800 rounded px-3 py-2 text-xs text-gray-300 outline-none focus:border-[#3b66d4]"
                      />
                      <div className="flex items-center space-x-2">
                        <input
                          type="text"
                          placeholder="M / D / YYYY"
                          value={newActionDate}
                          onChange={(e) => setNewActionDate(e.target.value)}
                          className={`flex-1 ${isLight ? 'bg-white border border-gray-300 text-gray-900' : 'bg-[#121212] border border-gray-800 text-gray-300'} rounded px-3 py-2 text-xs outline-none focus:border-[#3b66d4]`}
                        />
                        <CalendarIcon 
                          size={16} 
                          className="text-gray-500 cursor-pointer hover:text-white"
                          onClick={() => {
                            // Open date picker
                            const input = document.createElement('input');
                            input.type = 'date';
                            input.onchange = (e: any) => {
                              const date = new Date(e.target.value);
                              setNewActionDate(formatDateForInput(date));
                            };
                            input.click();
                          }}
                        />
                        <input
                          type="time"
                          value={newActionTime}
                          onChange={(e) => setNewActionTime(e.target.value)}
                          className="w-24 bg-[#121212] border border-gray-800 rounded px-3 py-2 text-xs text-gray-300 outline-none focus:border-[#3b66d4]"
                        />
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={handleSaveAction}
                          disabled={!newActionText.trim() || !newActionTime || !newActionDate}
                          className={`flex-1 text-white text-xs font-bold py-2 rounded-lg transition-colors ${
                            newActionText.trim() && newActionTime && newActionDate
                              ? 'bg-[#3b66d4] hover:bg-[#4d79e9]'
                              : (isLight ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-gray-800 text-gray-600 cursor-not-allowed')
                          }`}
                        >
                          Save
                        </button>
                        <button
                          onClick={() => {
                            setShowActionTimePicker(false);
                            setNewActionText('');
                            setNewActionTime('09:00');
                            setNewActionDate(formatDateForInput(new Date()));
                          }}
                          className="px-4 py-2 text-xs text-gray-400 hover:text-white"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                  
                  <div className="space-y-2">
                    {actionList.map((action) => (
                      <div key={action.id} className={`${isLight ? 'bg-white border border-gray-300' : 'bg-[#1a1a1a] border border-gray-800'} rounded-lg p-3 flex items-center justify-between`}>
                        <div className="flex items-center space-x-2">
                          <Clock size={14} className="text-gray-500" />
                          <span className="text-xs text-gray-300 font-medium">{action.label}</span>
                        </div>
                        <button
                          onClick={() => {
                            const updated = actionList.filter(a => a.id !== action.id);
                            setActionList(updated);
                            handleSaveDescription();
                          }}
                          className="text-gray-600 hover:text-red-500"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-xs font-black text-white uppercase tracking-widest">Info</h3>
                  <div className="space-y-3">
                    {(() => {
                      const startDate = parseStartDate(habit.startDate);
                      const daysSince = startDate ? Math.floor((new Date().getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) : 0;
                      const formattedDate = startDate ? startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : habit.startDate;
                      
                      return (
                        <>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500">Created at</span>
                            <div className="text-right">
                              <div className="text-xs text-gray-300 font-medium">
                                {formattedDate}
                              </div>
                              <div className="text-[10px] text-gray-500">
                                {daysSince} days
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500">Started</span>
                            <div className="text-right">
                              <div className="text-xs text-gray-300 font-medium">
                                {formattedDate}
                              </div>
                              <div className="text-[10px] text-gray-500">
                                {daysSince} days
                              </div>
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HabitDetailView;
