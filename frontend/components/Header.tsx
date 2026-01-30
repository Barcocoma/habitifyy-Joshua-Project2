
import React from 'react';
import { Search, List, LayoutGrid } from 'lucide-react';

interface HeaderProps {
  activeView: 'Grid' | 'List';
  onViewChange: (view: 'Grid' | 'List') => void;
  theme?: 'light' | 'dark';
}

const Header: React.FC<HeaderProps> = ({ activeView, onViewChange, theme = 'dark' }) => {
  const isLight = theme === 'light';
  
  return (
    <header className={`h-16 flex items-center justify-center px-4 border-b ${isLight ? 'border-gray-200 bg-white' : 'border-gray-800 bg-[#121212]'} z-10 relative transition-colors duration-300`}>
      <div className={`flex items-center ${isLight ? 'bg-gray-100' : 'bg-[#1f1f1f]'} rounded-lg p-1 border ${isLight ? 'border-gray-200' : 'border-gray-800'}`}>
        <button 
          onClick={() => onViewChange('Grid')}
          className={`flex items-center space-x-2 px-3 py-1 rounded-md text-xs font-medium transition-all duration-200 ${
            activeView === 'Grid' 
              ? (isLight ? 'bg-white text-blue-600 shadow-sm' : 'bg-gray-800 text-white shadow-sm') 
              : 'text-gray-400 hover:text-gray-500'
          }`}
        >
          <LayoutGrid size={14} />
          <span>Grid</span>
        </button>
        <button 
          onClick={() => onViewChange('List')}
          className={`flex items-center space-x-2 px-3 py-1 rounded-md text-xs font-medium transition-all duration-200 ${
            activeView === 'List' 
              ? (isLight ? 'bg-white text-blue-600 shadow-sm' : 'bg-gray-800 text-white shadow-sm') 
              : 'text-gray-400 hover:text-gray-500'
          }`}
        >
          <List size={14} />
          <span>List</span>
        </button>
      </div>
      <div className="absolute right-4 flex items-center space-x-4">
        <button className="text-gray-400 hover:text-blue-500 transition-colors p-2 hover:bg-blue-500/5 rounded-full">
          <Search size={18} />
        </button>
      </div>
    </header>
  );
};

export default Header;
