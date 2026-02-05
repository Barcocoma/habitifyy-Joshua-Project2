
import React, { useState, useEffect } from 'react';
import { X, Frown, Meh, Smile, Heart } from 'lucide-react';
import { MoodValue } from '../types';

interface MoodModalProps {
  initialMood?: MoodValue | null;
  onClose: () => void;
  onSave: (mood: MoodValue, note: string) => void;
  onToast?: (message: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
}

const MOODS: { value: MoodValue; icon: React.ReactNode; emoji: string; color: string; bg: string }[] = [
  { value: 'Terrible', icon: <Frown size={32} />, emoji: '😡', color: 'text-red-500', bg: 'bg-red-500/10' },
  { value: 'Bad', icon: <Frown size={32} />, emoji: '☹️', color: 'text-orange-500', bg: 'bg-orange-500/10' },
  { value: 'Okay', icon: <Meh size={32} />, emoji: '😐', color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
  { value: 'Good', icon: <Smile size={32} />, emoji: '😊', color: 'text-green-500', bg: 'bg-green-500/10' },
  { value: 'Great', icon: <Heart size={32} />, emoji: '😍', color: 'text-pink-500', bg: 'bg-pink-500/10' },
];

const MoodModal: React.FC<MoodModalProps> = ({ initialMood, onClose, onSave, onToast }) => {
  const [selectedMood, setSelectedMood] = useState<MoodValue | null>(initialMood || null);
  const [note, setNote] = useState('');

  // Update selectedMood when initialMood changes
  useEffect(() => {
    if (initialMood) {
      setSelectedMood(initialMood);
    } else {
      setSelectedMood(null);
      setNote('');
    }
  }, [initialMood]);

  const handleSave = () => {
    console.log('MoodModal handleSave - selectedMood:', selectedMood, 'note:', note);
    if (selectedMood) {
      onSave(selectedMood, note || '');
    } else {
      console.error("No mood selected");
      onToast?.('Please select a mood first', 'warning');
    }
  };

  const selectedMoodData = selectedMood ? MOODS.find(m => m.value === selectedMood) : null;

  // If mood is pre-selected, show note input screen directly
  if (selectedMood && initialMood) {
    return (
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
        <div className="w-full max-w-md bg-[#121212] border border-gray-800 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
          <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">What have you been up to?</h2>
              {selectedMoodData && <span className="text-2xl">{selectedMoodData.emoji}</span>}
            </div>

            <div className="space-y-2">
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Write your note for this mood"
                className="w-full bg-[#1a1a1a] border-2 border-[#3b66d4] rounded-xl p-4 text-sm text-gray-200 outline-none focus:border-[#4d79e9] transition-colors resize-none h-32"
                autoFocus
              />
            </div>

            <div className="flex justify-end space-x-3">
              <button
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={!selectedMood}
                className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  selectedMood
                    ? 'bg-[#3b66d4] text-white shadow-lg shadow-blue-900/20 hover:bg-[#4d79e9] active:scale-95 cursor-pointer'
                    : 'bg-gray-800 text-gray-600 cursor-not-allowed'
                }`}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show mood selection screen if no mood is pre-selected
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-[#121212] border border-gray-800 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="flex items-center justify-between p-4 border-b border-gray-800">
          <h3 className="text-sm font-black uppercase tracking-widest text-white">Log Daily Mood</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-8 space-y-8">
          <div className="text-center">
            <h2 className="text-xl font-bold text-white mb-2">How are you feeling today?</h2>
            <p className="text-xs text-gray-500">Your mood reflects your progress.</p>
          </div>

          <div className="flex justify-between items-center">
            {MOODS.map((m) => (
              <button
                key={m.value}
                onClick={() => setSelectedMood(m.value)}
                className={`flex flex-col items-center space-y-2 group transition-all transform active:scale-90 ${
                  selectedMood === m.value ? 'scale-110' : 'opacity-40 grayscale hover:opacity-100 hover:grayscale-0'
                }`}
              >
                <div className={`p-3 rounded-full ${m.bg} ${m.color}`}>
                  {m.icon}
                </div>
                <span className={`text-[10px] font-black uppercase tracking-tight ${selectedMood === m.value ? m.color : 'text-gray-600'}`}>
                  {m.value}
                </span>
              </button>
            ))}
          </div>

          <div className="space-y-3">
             <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest">Add a note (optional)</p>
             <textarea
               value={note}
               onChange={(e) => setNote(e.target.value)}
               placeholder="Describe your day in a few words..."
               className="w-full bg-[#1a1a1a] border border-gray-800 rounded-xl p-4 text-xs text-gray-200 outline-none focus:border-[#3b66d4] transition-colors resize-none h-24"
             />
          </div>
        </div>

        <div className="p-4 bg-[#1a1a1a]/50 border-t border-gray-800 flex justify-end">
          <button
            onClick={handleSave}
            disabled={!selectedMood}
            className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
              selectedMood 
                ? 'bg-[#3b66d4] text-white shadow-lg shadow-blue-900/20 hover:bg-[#4d79e9] active:scale-95 cursor-pointer' 
                : 'bg-gray-800 text-gray-600 cursor-not-allowed'
            }`}
          >
            Save Mood
          </button>
        </div>
      </div>
    </div>
  );
};

export default MoodModal;
