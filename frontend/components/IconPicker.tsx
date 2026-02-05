import React, { useMemo, useState } from 'react';

export interface IconOption {
  key: string;
  label: string;
  // React icon component (e.g. a Lucide icon)
  Icon: React.ComponentType<{ size?: number }>;
}

interface IconPickerProps {
  options: IconOption[];
  onSelect: (key: string) => void;
}

/**
 * Reusable icon picker panel used for:
 * - Time of Day icons in Settings
 * - Area icons in the sidebar
 *
 * It renders a search field and a dense grid of icons,
 * similar to the screenshot you provided.
 */
const IconPicker: React.FC<IconPickerProps> = ({ options, onSelect }) => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, query]);

  return (
    <div className="w-64 bg-[#222222] border border-gray-800 rounded-xl shadow-2xl p-2.5 space-y-2.5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold text-gray-200 uppercase tracking-widest">Icon</p>
        <div className="w-3 h-3 rounded-full bg-[#18a4ff]" />
      </div>

      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search..."
          className="w-full bg-[#1a1a1a] border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-gray-200 placeholder-gray-500 outline-none focus:border-[#3b66d4]"
        />
      </div>

      <div className="grid grid-cols-7 gap-1.5 max-h-44 overflow-y-auto pt-0.5">
        {filtered.map((opt) => (
          <button
            key={opt.key}
            type="button"
            onClick={() => onSelect(opt.key)}
            className="flex items-center justify-center rounded-md bg-transparent text-[#18a4ff] hover:bg-[#333333] transition-colors h-7 w-7"
          >
            <opt.Icon size={16} />
          </button>
        ))}
      </div>
    </div>
  );
};

export default IconPicker;


