
import React, { useState, useRef } from 'react';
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
  Clock
} from 'lucide-react';
import { Habit } from '../types';

interface NoteEntry {
  id: string;
  text: string;
  timestamp: Date;
}

interface HabitDetailViewProps {
  habit: Habit;
  onBack: () => void;
  theme: 'light' | 'dark';
}

const HabitDetailView: React.FC<HabitDetailViewProps> = ({ habit, onBack, theme }) => {
  const [activeTab, setActiveTab] = useState<'Notes' | 'Log History' | 'About'>('Notes');
  const [note, setNote] = useState('');
  const [notesHistory, setNotesHistory] = useState<NoteEntry[]>([
    {
      id: '1',
      text: 'Starting this habit today! Feeling motivated to stay hydrated.',
      timestamp: new Date(Date.now() - 3600000 * 2) // 2 hours ago
    }
  ]);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  const isLight = theme === 'light';
  const bgClass = isLight ? 'bg-[#f9fafb]' : 'bg-[#121212]';
  const borderClass = isLight ? 'border-gray-200' : 'border-gray-800';
  const textClass = isLight ? 'text-gray-900' : 'text-white';
  const mutedTextClass = isLight ? 'text-gray-500' : 'text-gray-400';

  const janDays = Array.from({ length: 31 }, (_, i) => i + 1);
  const decDays = Array.from({ length: 31 }, (_, i) => i + 1);

  const formatTimestamp = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  const handleAddNote = () => {
    if (!note.trim()) return;
    const newNote: NoteEntry = {
      id: Math.random().toString(36).substr(2, 9),
      text: note.trim(),
      timestamp: new Date()
    };
    setNotesHistory([newNote, ...notesHistory]);
    setNote('');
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

  const deleteNote = (id: string) => {
    setNotesHistory(notesHistory.filter(n => n.id !== id));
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
      <div className={`min-h-[64px] flex items-center px-4 md:px-6 border-b ${borderClass} justify-between sticky top-0 z-50 bg-[#121212]/80 backdrop-blur-md`}>
        <div className="flex items-center space-x-3 md:space-x-6 min-w-0">
          <button onClick={onBack} className="p-2 -ml-2 text-gray-500 hover:text-white transition-colors shrink-0">
            <ChevronLeft size={20} />
          </button>
          <h1 className="text-xs md:text-sm font-bold tracking-tight text-white truncate">{habit.name}</h1>
        </div>
        <div className="flex items-center space-x-2 md:space-x-6">
          <button className="hidden sm:flex items-center space-x-2 text-blue-500 text-xs font-bold px-3 py-1.5 hover:bg-blue-500/5 rounded-lg transition-colors">
            <span>January 2026</span>
          </button>
          <div className="flex items-center space-x-1 md:space-x-2 shrink-0">
            <button className="p-2 text-gray-500 hover:text-white transition-colors"><Pencil size={18} /></button>
            <button className="p-2 text-gray-500 hover:text-white transition-colors"><MoreHorizontal size={18} /></button>
          </div>
          <div className="hidden lg:flex items-center space-x-4 ml-6 border-l border-gray-800 pl-6">
            {(['Notes', 'Log History', 'About'] as const).map(tab => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`text-xs font-bold transition-colors ${activeTab === tab ? 'text-white underline decoration-2 underline-offset-8 decoration-blue-500' : 'text-gray-500 hover:text-gray-300'}`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-gray-800 border border-gray-800 rounded-xl overflow-hidden shadow-xl">
             <div className="bg-[#1a1a1a] p-3 md:p-4 flex flex-col items-center justify-center">
                <p className="text-[8px] md:text-[9px] font-black text-gray-600 uppercase tracking-widest flex items-center space-x-1">
                   <Check size={10} className="text-green-500" />
                   <span>Completed</span>
                </p>
                <p className="text-xs md:text-sm font-bold mt-1">1d <span className="text-green-500 text-[9px] md:text-[10px]">▲ 1d</span></p>
             </div>
             <div className="bg-[#1a1a1a] p-3 md:p-4 flex flex-col items-center justify-center">
                <p className="text-[8px] md:text-[9px] font-black text-gray-600 uppercase tracking-widest flex items-center space-x-1">
                   <X size={10} className="text-red-500" />
                   <span>Failed</span>
                </p>
                <p className="text-xs md:text-sm font-bold mt-1 text-gray-500">0d ---</p>
             </div>
             <div className="bg-[#1a1a1a] p-3 md:p-4 flex flex-col items-center justify-center">
                <p className="text-[8px] md:text-[9px] font-black text-gray-600 uppercase tracking-widest flex items-center space-x-1">
                   <ChevronRight size={10} className="text-blue-500" />
                   <span>Skipped</span>
                </p>
                <p className="text-xs md:text-sm font-bold mt-1 text-gray-500">0d ---</p>
             </div>
             <div className="bg-[#1a1a1a] p-3 md:p-4 flex flex-col items-center justify-center">
                <p className="text-[8px] md:text-[9px] font-black text-gray-600 uppercase tracking-widest flex items-center space-x-1">
                   <MoreHorizontal size={10} className="text-gray-400" />
                   <span>Total</span>
                </p>
                <p className="text-xs md:text-sm font-bold mt-1">1 glass <span className="text-green-500 text-[9px] md:text-[10px]">▲ 1 glass</span></p>
             </div>
          </div>

          <div className="flex flex-col xl:flex-row gap-6">
            <div className="xl:w-1/3 bg-[#1a1a1a] border border-gray-800 rounded-2xl p-6 md:p-8 flex flex-col items-center justify-center relative overflow-hidden group">
               <div className="absolute inset-0 bg-gradient-to-b from-orange-500/5 to-transparent pointer-events-none"></div>
               <div className="relative z-10 flex flex-col items-center">
                  <div className="w-20 h-20 md:w-24 md:h-24 mb-6 relative flex items-center justify-center">
                     <div className="absolute inset-0 bg-orange-500/20 blur-2xl rounded-full"></div>
                     <Flame size={48} className="text-orange-500 md:hidden" fill="currentColor" />
                     <Flame size={64} className="text-orange-500 hidden md:block" fill="currentColor" />
                     <span className="absolute bottom-2 md:bottom-3 text-xl md:text-2xl font-black text-[#1a1a1a]">1</span>
                  </div>
                  <h3 className="text-lg md:text-xl font-black tracking-tight text-white mb-2">day streak</h3>
                  <p className="text-[10px] text-gray-500 text-center leading-relaxed max-w-[140px] font-medium">
                    Small progress is still progress. Keep it going day after day!
                  </p>
               </div>
               <div className="mt-8 flex items-center space-x-1.5 md:space-x-2">
                 {['Fr', 'Sa', 'Su', 'Mo', 'Tu', 'We', 'Th'].map((day, i) => (
                   <div key={day} className="flex flex-col items-center space-y-1">
                      <span className="text-[7px] md:text-[8px] font-black text-gray-600 uppercase">{day}</span>
                      <div className={`w-5 h-5 md:w-6 md:h-6 rounded-full flex items-center justify-center border transition-all ${i === 5 ? 'bg-orange-500 border-orange-500 text-white shadow-lg shadow-orange-900/40' : 'bg-gray-800/30 border-gray-800 text-gray-600'}`}>
                         {i === 5 && (
                           <>
                             <Check size={8} strokeWidth={4} className="md:hidden" />
                             <Check size={10} strokeWidth={4} className="hidden md:block" />
                           </>
                         )}
                      </div>
                   </div>
                 ))}
               </div>
            </div>

            <div className="xl:flex-1 bg-[#1a1a1a] border border-gray-800 rounded-2xl p-4 md:p-6 flex flex-col overflow-x-auto">
              <div className="flex items-center justify-between mb-6 px-2 min-w-[500px]">
                 <button className="p-1 text-gray-600 hover:text-white transition-colors"><ChevronLeft size={16} /></button>
                 <div className="flex space-x-12 md:space-x-32">
                    <span className="text-[9px] md:text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Dec 2025</span>
                    <span className="text-[9px] md:text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Jan 2026</span>
                 </div>
                 <button className="p-1 text-gray-600 hover:text-white transition-colors"><ChevronRight size={16} /></button>
              </div>
              <div className="flex-1 gap-8 md:gap-12 text-[8px] md:text-[10px] font-black px-2 min-w-[500px]">
                 <div className="flex-1 grid grid-cols-7 gap-y-3 md:gap-y-4">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => <span key={d} className="text-center text-gray-600">{d}</span>)}
                    {Array.from({ length: 1 }).map((_, i) => <div key={i}></div>)}
                    {decDays.map(d => (
                      <div key={d} className="text-center text-gray-400 p-1 flex items-center justify-center h-5 md:h-6">{d}</div>
                    ))}
                 </div>
                 <div className="flex-1 grid grid-cols-7 gap-y-3 md:gap-y-4">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => <span key={d} className="text-center text-gray-600">{d}</span>)}
                    {Array.from({ length: 4 }).map((_, i) => <div key={i}></div>)}
                    {janDays.map(d => (
                      <div key={d} className={`text-center p-1 flex items-center justify-center h-5 md:h-6 rounded-full transition-all ${d === 28 ? 'bg-[#3b66d4] text-white shadow-lg' : 'text-gray-400'}`}>
                        {d}
                      </div>
                    ))}
                 </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6">
            <div className="bg-[#1a1a1a] border border-gray-800 rounded-2xl p-5 md:p-6 flex flex-col min-h-[200px] md:min-h-[240px]">
              <h4 className="text-[10px] font-black text-white uppercase tracking-widest mb-4">Streaks</h4>
              <div className="flex-1 flex flex-col items-center justify-center space-y-3 opacity-30">
                 <div className="w-1/2 h-4 md:h-6 bg-gray-800 rounded-full"></div>
                 <div className="w-2/3 h-4 md:h-6 bg-gray-800 rounded-full"></div>
                 <div className="w-full h-4 md:h-6 bg-gray-800 rounded-full"></div>
                 <p className="text-[9px] md:text-[10px] font-bold text-gray-500 uppercase mt-4">No data available in this period</p>
              </div>
            </div>

            <div className="bg-[#1a1a1a] border border-gray-800 rounded-2xl p-5 md:p-6 flex flex-col min-h-[200px] md:min-h-[240px]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                   <h4 className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Daily Average</h4>
                   <p className="text-xs md:text-sm font-bold text-white mt-1">1 glass</p>
                </div>
                <div className="bg-[#222] border border-gray-800 rounded-lg p-0.5 flex self-start sm:self-auto overflow-x-auto scrollbar-hide shrink-0">
                   {['Day', 'Week', 'Month', 'Year'].map((t, i) => (
                     <button key={t} className={`px-2 py-1 text-[8px] md:text-[9px] font-black uppercase rounded-md transition-all whitespace-nowrap ${i === 0 ? 'bg-[#333] text-white' : 'text-gray-600 hover:text-gray-300'}`}>
                       {t}
                     </button>
                   ))}
                </div>
              </div>
              <div className="flex-1 relative flex items-end px-4">
                 <div className="flex-1 flex items-end justify-around h-20 md:h-24">
                    <div className="w-1/3 bg-[#3b66d4] rounded-t-sm h-[80%] relative group">
                    </div>
                    <div className="w-1/3 bg-gray-800 h-1"></div>
                 </div>
                 <div className="absolute bottom-[-18px] left-0 right-0 flex justify-around text-[7px] md:text-[8px] font-black text-gray-600 uppercase">
                    <span>Jan 28</span>
                    <span>Jan 29</span>
                 </div>
                 <div className="absolute top-0 bottom-0 left-0 w-full flex flex-col justify-between pointer-events-none">
                    <div className="border-t border-dashed border-gray-800 w-full flex justify-end"><span className="text-[7px] text-gray-700 mr-2 -translate-y-1">1</span></div>
                    <div className="border-t border-dashed border-gray-800 w-full flex justify-end"><span className="text-[7px] text-gray-700 mr-2 -translate-y-1">0.5</span></div>
                    <div className="border-t border-gray-800 w-full flex justify-end"><span className="text-[7px] text-gray-700 mr-2 -translate-y-1">0</span></div>
                 </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar Column: Enhanced Notes Section */}
        <div className={`w-full lg:w-80 border-t lg:border-t-0 lg:border-l ${borderClass} flex flex-col bg-[#121212] shrink-0 min-h-[400px]`}>
          <div className="flex-1 p-4 md:p-6 overflow-y-auto">
             <div className="space-y-4">
                {notesHistory.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center opacity-10 select-none py-20">
                    <CalendarIcon size={48} className="mb-4" />
                    <p className="text-[10px] md:text-xs font-bold uppercase tracking-widest">No Notes Yet</p>
                  </div>
                ) : (
                  notesHistory.map((n) => (
                    <div key={n.id} className="bg-[#1a1a1a] border border-gray-800 rounded-xl p-4 space-y-2 group relative animate-in slide-in-from-top-2 duration-300">
                      <div className="flex items-center justify-between">
                         <div className="flex items-center space-x-2">
                           <Clock size={12} className="text-gray-600" />
                           <span className="text-[10px] font-black text-gray-500 uppercase">{formatTimestamp(n.timestamp)} • {formatDate(n.timestamp)}</span>
                         </div>
                         <button 
                           onClick={() => deleteNote(n.id)}
                           className="opacity-0 group-hover:opacity-100 transition-opacity p-1 text-gray-600 hover:text-red-500"
                         >
                           <Trash2 size={12} />
                         </button>
                      </div>
                      <div className="text-xs text-gray-300 leading-relaxed font-medium">
                        {renderFormattedText(n.text)}
                      </div>
                    </div>
                  ))
                )}
             </div>
          </div>

          <div className={`p-4 border-t ${borderClass} bg-[#1a1a1a]`}>
            {/* Formatting Toolbar */}
            <div className="flex items-center space-x-1 mb-2">
               <button 
                 onClick={() => applyFormat('**')}
                 className="p-1.5 text-gray-500 hover:text-white hover:bg-white/5 rounded transition-all"
                 title="Bold (**text**)"
               >
                 <Bold size={14} />
               </button>
               <button 
                 onClick={() => applyFormat('*')}
                 className="p-1.5 text-gray-500 hover:text-white hover:bg-white/5 rounded transition-all"
                 title="Italic (*text*)"
               >
                 <Italic size={14} />
               </button>
               <button 
                 onClick={() => applyFormat('\n- ')}
                 className="p-1.5 text-gray-500 hover:text-white hover:bg-white/5 rounded transition-all"
                 title="List item"
               >
                 <Type size={14} />
               </button>
            </div>

            <div className="relative">
              <textarea 
                ref={textareaRef}
                placeholder="Enter your thoughts... (Supports *Italic* and **Bold**)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                    handleAddNote();
                  }
                }}
                className="w-full bg-transparent border-none outline-none text-xs text-gray-200 placeholder-gray-600 resize-none min-h-[100px]"
              />
              <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-800">
                 <div className="flex items-center space-x-3 text-gray-500">
                    <button className="hover:text-blue-500 transition-colors"><ImageIcon size={16} /></button>
                    <button className="hover:text-blue-500 transition-colors"><Smile size={16} /></button>
                 </div>
                 <div className="flex items-center space-x-2">
                    <span className="text-[9px] font-black text-gray-700 uppercase hidden sm:inline">⌘ + Enter to send</span>
                    <button 
                      onClick={handleAddNote}
                      className={`p-2 rounded-full transition-all ${note.trim() ? 'bg-[#3b66d4] text-white shadow-lg shadow-blue-900/40' : 'bg-gray-800 text-gray-600'}`}
                      disabled={!note.trim()}
                    >
                       <Send size={16} />
                    </button>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HabitDetailView;
