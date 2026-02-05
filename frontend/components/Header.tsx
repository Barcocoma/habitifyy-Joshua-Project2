
import React, { useState } from 'react';
import { List, LayoutGrid, Search } from 'lucide-react';

interface HeaderProps {
  activeView: 'Grid' | 'List';
  onViewChange: (view: 'Grid' | 'List') => void;
  onSearchChange?: (query: string) => void;
  theme?: 'light' | 'dark';
}

const Header: React.FC<HeaderProps> = ({ activeView, onViewChange, onSearchChange, theme = 'dark' }) => {
  const isLight = theme === 'light';
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (onSearchChange) {
      onSearchChange(value);
    }
  };
  
  return (
    <header className={`h-16 flex items-center justify-center px-4 border-b ${isLight ? 'border-gray-200 bg-white' : 'border-gray-900 bg-[#121212]'} z-10 relative transition-colors duration-300`}>
      <div className={`flex items-center ${isLight ? 'bg-gray-100' : 'bg-[#181818]'} rounded-lg p-1 border ${isLight ? 'border-gray-300' : 'border-gray-700'} shadow-sm`}>
        <button 
          onClick={() => onViewChange('Grid')}
          className={`flex items-center space-x-2 px-3 py-1 rounded-md text-xs font-medium transition-all duration-200 border ${
            activeView === 'Grid' 
              ? (isLight ? 'bg-white text-blue-600 border-blue-400 shadow-sm' : 'bg-gray-800 text-white border-blue-500 shadow-sm') 
              : (isLight ? 'text-gray-500 border-transparent hover:border-gray-300 hover:bg-white' : 'text-gray-400 border-transparent hover:border-gray-600 hover:bg-[#222]')
          }`}
        >
          <LayoutGrid size={14} />
          <span>Grid</span>
        </button>
        <button 
          onClick={() => onViewChange('List')}
          className={`flex items-center space-x-2 px-3 py-1 rounded-md text-xs font-medium transition-all duration-200 border ${
            activeView === 'List' 
              ? (isLight ? 'bg-white text-blue-600 border-blue-400 shadow-sm' : 'bg-gray-800 text-white border-blue-500 shadow-sm') 
              : (isLight ? 'text-gray-500 border-transparent hover:border-gray-300 hover:bg-white' : 'text-gray-400 border-transparent hover:border-gray-600 hover:bg-[#222]')
          }`}
        >
          <List size={14} />
          <span>List</span>
        </button>
      </div>
      {/* Global search – visible for both Grid and List views */}
      <div className="absolute right-4 flex items-center">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
          <input
            type="text"
            placeholder="Search habits..."
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="bg-[#0f0f0f] border border-gray-700 rounded-lg pl-10 pr-3 py-1.5 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-[#3b66d4] w-56"
          />
        </div>
      </div>
    </header>
  );
};

export default Header;
