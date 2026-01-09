
import React, { useState, useEffect } from 'react';

const Breathe: React.FC = () => {
  const [phase, setPhase] = useState<'Inhala' | 'Retén' | 'Exhala'>('Inhala');
  const [seconds, setSeconds] = useState(4);

  useEffect(() => {
    const interval = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          if (phase === 'Inhala') {
            setPhase('Retén');
            return 4;
          } else if (phase === 'Retén') {
            setPhase('Exhala');
            return 4;
          } else {
            setPhase('Inhala');
            return 4;
          }
        }
        return s - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [phase]);

  return (
    <div className="flex flex-col items-center justify-center h-[60vh]">
      <div className="relative w-64 h-64 flex items-center justify-center">
        <div 
          className={`absolute inset-0 bg-teal-200 rounded-full transition-all duration-[4000ms] ease-in-out ${
            phase === 'Inhala' ? 'scale-150 opacity-40' : 
            phase === 'Retén' ? 'scale-150 opacity-60' : 
            'scale-100 opacity-20'
          }`}
        ></div>
        <div className="z-10 text-center">
          <h2 className="serif text-3xl text-slate-800 mb-2">{phase}</h2>
          <p className="text-slate-400 font-light">{seconds}s</p>
        </div>
      </div>
      <p className="mt-24 max-w-md text-center text-slate-500 italic">
        "Conecta con tu cuerpo interno a través de la respiración. Siente el aire fluyendo hacia dentro y hacia fuera."
      </p>
    </div>
  );
};

export default Breathe;
