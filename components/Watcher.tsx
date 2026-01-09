
import React, { useState, useEffect, useCallback, useRef, memo } from 'react';
import { Thought } from '../types';

// Componente optimizado para el cielo de pensamientos
// Se encarga solo de la renderización de las nubes de pensamientos
const ThoughtSky = memo(({ thoughts }: { thoughts: Thought[] }) => {
  return (
    <div className="h-[40vh] md:h-[50vh] relative overflow-hidden bg-slate-50/50 rounded-3xl border border-slate-100 shadow-inner mb-8">
      {thoughts.map(t => (
        <div
          key={t.id}
          className="absolute p-4 glass rounded-2xl shadow-sm text-slate-600 transition-opacity pointer-events-none select-none"
          style={{
            left: `${t.x}%`,
            top: `${t.y}%`,
            opacity: t.opacity,
            transform: 'translate(-50%, -50%)',
            maxWidth: '200px',
            zIndex: 10
          }}
        >
          {t.text}
        </div>
      ))}
      {thoughts.length === 0 && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-300 italic">
          <i className="fas fa-cloud-sun text-4xl mb-4 opacity-20"></i>
          <p>Tu cielo mental está despejado...</p>
        </div>
      )}
    </div>
  );
});

const Watcher: React.FC = () => {
  const [thoughts, setThoughts] = useState<Thought[]>([]);
  const [inputValue, setInputValue] = useState('');
  
  // Usamos un ref para el loop de animación para mayor rendimiento
  const requestRef = useRef<number>();

  const addThought = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const newThought: Thought = {
      id: Math.random().toString(36).substr(2, 9),
      text: inputValue,
      x: 20 + Math.random() * 60, // Aparecen más centrados
      y: 90, // Comienzan desde abajo
      velocity: {
        x: (Math.random() - 0.5) * 0.08,
        y: -0.15 - Math.random() * 0.1
      },
      opacity: 1
    };

    setThoughts(prev => [...prev, newThought]);
    setInputValue('');
  };

  const updateThoughts = useCallback(() => {
    setThoughts((prev) => 
      prev
        .map(t => ({
          ...t,
          x: t.x + t.velocity.x,
          y: t.y + t.velocity.y,
          opacity: t.y < 20 ? t.opacity - 0.015 : t.opacity
        }))
        .filter(t => t.opacity > 0 && t.y > -10)
    );
    requestRef.current = requestAnimationFrame(updateThoughts);
  }, []);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(updateThoughts);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [updateThoughts]);

  return (
    <div className="max-w-4xl mx-auto px-6">
      <div className="text-center mb-8">
        <h2 className="serif text-3xl md:text-4xl mb-4 text-slate-800">Conviértete en el Observador</h2>
        <p className="text-slate-500 max-w-xl mx-auto text-sm md:text-base">
          Escribe tus preocupaciones, miedos o simples ideas. 
          Al ponerlos en palabras y verlos pasar, dejas de identificarte con ellos.
        </p>
      </div>

      <ThoughtSky thoughts={thoughts} />

      <div className="max-w-lg mx-auto">
        <form onSubmit={addThought} className="relative flex items-center">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="¿Qué estás pensando ahora?"
            className="w-full px-6 py-4 rounded-full border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-400 glass shadow-sm transition-all"
            autoFocus
          />
          <button
            type="submit"
            disabled={!inputValue.trim()}
            className="absolute right-2 bg-slate-800 text-white p-3 rounded-full hover:bg-slate-900 transition-colors disabled:bg-slate-300 disabled:cursor-not-allowed"
            title="Dejar ir"
          >
            <i className="fas fa-arrow-up"></i>
          </button>
        </form>
        <p className="text-center mt-4 text-[10px] text-slate-400 uppercase tracking-widest">
          Escribe y presiona Enter para liberar
        </p>
      </div>
      
      <div className="mt-12 p-6 rounded-2xl bg-blue-50/50 border border-blue-100/50 text-slate-600 text-sm italic text-center">
        "El pensamiento es solo una pequeña parte de la inmensidad de la conciencia que eres."
      </div>
    </div>
  );
};

export default Watcher;
