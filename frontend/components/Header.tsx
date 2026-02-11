
import React, { useState } from 'react';
import { List, LayoutGrid, Search } from 'lucide-react';
import { getLanguageStrings } from '../i18n';

interface HeaderProps {
  activeView: 'Grid' | 'List';
  onViewChange: (view: 'Grid' | 'List') => void;
  onSearchChange?: (query: string) => void;
  theme?: 'light' | 'dark';
  language?: string;
}

const Header: React.FC<HeaderProps> = ({ activeView, onViewChange, onSearchChange, theme = 'dark', language = 'English' }) => {
  const isLight = theme === 'light';
  const L = getLanguageStrings(language);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (onSearchChange) {
      onSearchChange(value);
    }
  };
  
  return (
    <header className={`h-16 flex items-center justify-center px-4 border-b ${isLight ? 'border-gray-200 bg-white' : 'border-gray-900 bg-[#121212]'} z-10 relative transition-colors duration-300`}>
      <div className={`flex items-center ${isLight ? 'bg-white' : 'bg-[#181818]'} rounded-lg p-1 border ${isLight ? 'border-gray-300' : 'border-gray-700'} shadow-sm`}>
        <button 
          onClick={() => onViewChange('Grid')}
          className={`flex items-center space-x-2 px-3 py-1 rounded-md text-xs font-medium transition-all duration-200 border ${
            activeView === 'Grid' 
              ? (isLight ? 'bg-blue-50 text-blue-600 border-blue-400 shadow-sm' : 'bg-gray-800 text-white border-blue-500 shadow-sm') 
              : (isLight ? 'text-gray-500 border-transparent hover:border-gray-300 hover:bg-gray-50' : 'text-gray-400 border-transparent hover:border-gray-600 hover:bg-[#222]')
          }`}
        >
          <LayoutGrid size={14} />
          <span>{L.headerGridLabel}</span>
        </button>
        <button 
          onClick={() => onViewChange('List')}
          className={`flex items-center space-x-2 px-3 py-1 rounded-md text-xs font-medium transition-all duration-200 border ${
            activeView === 'List' 
              ? (isLight ? 'bg-blue-50 text-blue-600 border-blue-400 shadow-sm' : 'bg-gray-800 text-white border-blue-500 shadow-sm') 
              : (isLight ? 'text-gray-500 border-transparent hover:border-gray-300 hover:bg-gray-50' : 'text-gray-400 border-transparent hover:border-gray-600 hover:bg-[#222]')
          }`}
        >
          <List size={14} />
          <span>{L.headerListLabel}</span>
        </button>
      </div>
      {/* Global search – visible for both Grid and List views */}
      <div className="absolute right-4 flex items-center">
        <div className="relative">
          <Search className={`absolute left-3 top-1/2 -translate-y-1/2 ${isLight ? 'text-gray-400' : 'text-gray-500'}`} size={16} />
          <input
            type="text"
            placeholder={L.headerSearchPlaceholder}
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            className={`${isLight ? 'bg-white border border-gray-300 text-gray-900 placeholder-gray-400' : 'bg-[#0f0f0f] border border-gray-700 text-gray-200 placeholder-gray-500'} rounded-lg pl-10 pr-3 py-1.5 text-sm focus:outline-none focus:border-[#3b66d4] w-56`}
          />
        </div>
      </div>
    </header>
  );
};

export default Header;
