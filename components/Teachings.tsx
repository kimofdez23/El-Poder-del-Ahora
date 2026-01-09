
import React from 'react';
import { Teaching } from '../types';

const TEACHINGS: Teaching[] = [
  {
    title: "El Cuerpo del Dolor",
    subtitle: "Sanando el pasado",
    content: "Una acumulación de dolor emocional antiguo que vive en tu mente y cuerpo. Se alimenta del pensamiento negativo y el drama. Al observarlo sin juzgarlo, pierde su poder sobre ti.",
    quote: "La libertad comienza cuando te das cuenta de que no eres la entidad posesora - el pensador."
  },
  {
    title: "El Ego",
    subtitle: "La falsa identidad",
    content: "El ego es una auto-imagen derivada de la mente, basada en la comparación, la posesión y la identificación con el pasado. Siempre necesita más para sentirse completo.",
    quote: "Dondequiera que estés, estate allí totalmente."
  },
  {
    title: "El Cuerpo Interno",
    subtitle: "Conexión con el Ser",
    content: "Siente la vida dentro de ti. Dirigir tu atención al cuerpo físico interno te ancla en el presente y detiene el ruido mental incesante.",
    quote: "Siente la vibración de vida en tus manos, en tus pies, en cada célula."
  },
  {
    title: "La Aceptación",
    subtitle: "Rendición no es derrota",
    content: "Aceptar el momento presente tal como es. Si puedes cambiar algo, actúa. Si no, ríndete a lo que 'es'. La resistencia crea sufrimiento.",
    quote: "Acepta — luego actúa. Lo que sea que contenga el momento presente, acéptalo como si lo hubieras elegido."
  }
];

const Teachings: React.FC = () => {
  return (
    <div className="max-w-6xl mx-auto px-6">
      <h2 className="serif text-4xl text-center mb-16 text-slate-800">Conceptos Fundamentales</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {TEACHINGS.map((t, i) => (
          <div key={i} className="glass p-8 rounded-3xl shadow-sm hover:shadow-md transition-shadow">
            <span className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2 block">{t.subtitle}</span>
            <h3 className="serif text-2xl mb-4 text-slate-700">{t.title}</h3>
            <p className="text-slate-600 mb-6 leading-relaxed">{t.content}</p>
            <div className="border-l-4 border-slate-200 pl-4 py-1 italic text-slate-500 text-sm">
              "{t.quote}"
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Teachings;
