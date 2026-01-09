
import React from 'react';

interface HomeProps {
  onStart: () => void;
}

const Home: React.FC<HomeProps> = ({ onStart }) => {
  return (
    <div className="max-w-4xl mx-auto px-6 text-center h-[70vh] flex flex-col justify-center items-center">
      <div className="relative mb-8">
        <div className="absolute inset-0 bg-blue-100 rounded-full blur-3xl opacity-20 animate-pulse"></div>
        <h1 className="serif text-5xl md:text-7xl font-light mb-4 relative z-10 text-slate-800">
          El Poder del Ahora
        </h1>
      </div>
      <p className="serif italic text-xl md:text-2xl text-slate-500 mb-12 max-w-2xl leading-relaxed">
        "Date cuenta profundamente de que el momento presente es todo lo que tienes. Haz del Ahora el foco principal de tu vida."
      </p>
      <button
        onClick={onStart}
        className="px-8 py-4 bg-slate-800 text-white rounded-full text-lg font-medium hover:bg-slate-900 transition-transform hover:scale-105 shadow-xl"
      >
        Entrar en el Presente
      </button>
      <div className="mt-16 flex space-x-12 grayscale opacity-40">
        <div className="text-center">
          <i className="fas fa-leaf text-2xl mb-2"></i>
          <p className="text-xs uppercase tracking-widest">Paz</p>
        </div>
        <div className="text-center">
          <i className="fas fa-cloud text-2xl mb-2"></i>
          <p className="text-xs uppercase tracking-widest">Calma</p>
        </div>
        <div className="text-center">
          <i className="fas fa-water text-2xl mb-2"></i>
          <p className="text-xs uppercase tracking-widest">Presencia</p>
        </div>
      </div>
    </div>
  );
};

export default Home;
