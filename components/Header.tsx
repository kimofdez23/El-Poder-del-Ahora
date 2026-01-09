
import React from 'react';
import { ExperienceMode } from '../types';

interface HeaderProps {
  currentMode: ExperienceMode;
  onNavigate: (mode: ExperienceMode) => void;
}

const Header: React.FC<HeaderProps> = ({ currentMode, onNavigate }) => {
  const navItems = [
    { mode: ExperienceMode.HOME, label: 'Inicio', icon: 'fa-home' },
    { mode: ExperienceMode.BREATHE, label: 'Respirar', icon: 'fa-wind' },
    { mode: ExperienceMode.WATCHER, label: 'Observador', icon: 'fa-eye' },
    { mode: ExperienceMode.TEACHINGS, label: 'Enseñanzas', icon: 'fa-book-open' },
    { mode: ExperienceMode.GUIDE, label: 'Guía AI', icon: 'fa-comment-dots' },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex justify-center p-4">
      <div className="glass px-6 py-3 rounded-full shadow-lg flex items-center space-x-1 sm:space-x-4">
        {navItems.map((item) => (
          <button
            key={item.mode}
            onClick={() => onNavigate(item.mode)}
            className={`px-3 py-1.5 rounded-full text-xs sm:text-sm transition-all flex items-center space-x-2 ${
              currentMode === item.mode
                ? 'bg-slate-800 text-white'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            <i className={`fas ${item.icon}`}></i>
            <span className="hidden sm:inline">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};

export default Header;
