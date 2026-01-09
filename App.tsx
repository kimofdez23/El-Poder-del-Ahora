
import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Home from './components/Home';
import Breathe from './components/Breathe';
import Watcher from './components/Watcher';
import Teachings from './components/Teachings';
import Guide from './components/Guide';
import { ExperienceMode } from './types';

const App: React.FC = () => {
  const [mode, setMode] = useState<ExperienceMode>(ExperienceMode.HOME);

  // Smooth scroll to top on mode change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [mode]);

  const renderContent = () => {
    switch (mode) {
      case ExperienceMode.HOME:
        return <Home onStart={() => setMode(ExperienceMode.BREATHE)} />;
      case ExperienceMode.BREATHE:
        return <Breathe />;
      case ExperienceMode.WATCHER:
        return <Watcher />;
      case ExperienceMode.TEACHINGS:
        return <Teachings />;
      case ExperienceMode.GUIDE:
        return <Guide />;
      default:
        return <Home onStart={() => setMode(ExperienceMode.BREATHE)} />;
    }
  };

  return (
    <div className="min-h-screen gradient-bg transition-all duration-700 flex flex-col">
      <Header currentMode={mode} onNavigate={setMode} />
      <main className="flex-grow pt-24 pb-12">
        {renderContent()}
      </main>
      <footer className="py-8 text-center text-slate-400 text-sm font-light">
        "En el Ahora no hay problemas." — Eckhart Tolle
      </footer>
    </div>
  );
};

export default App;
