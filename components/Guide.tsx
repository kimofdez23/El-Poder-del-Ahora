
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';

const Guide: React.FC = () => {
  const [messages, setMessages] = useState<{role: 'user' | 'ai', text: string}[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: userMessage,
        config: {
          systemInstruction: "Eres una guía serena inspirada en las enseñanzas de Eckhart Tolle en 'El Poder del Ahora'. Responde con calma, sabiduría y brevedad. Ayuda al usuario a volver al presente, a observar sus pensamientos y a conectar con su ser interno. Usa un lenguaje poético pero simple. Siempre en español.",
          temperature: 0.7,
        }
      });

      const aiText = response.text || "Lo siento, mi presencia se ha desvanecido por un momento. Respira profundamente.";
      setMessages(prev => [...prev, { role: 'ai', text: aiText }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'ai', text: "Hubo un ruido en la mente del sistema. Vuelve a intentarlo en el Ahora." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-6 flex flex-col h-[70vh]">
      <div className="text-center mb-6">
        <h2 className="serif text-3xl text-slate-800">Presencia Virtual</h2>
        <p className="text-slate-500 text-sm">Conversa con la esencia de las enseñanzas</p>
      </div>

      <div 
        ref={scrollRef}
        className="flex-grow overflow-y-auto space-y-4 mb-6 p-4 bg-white/30 rounded-3xl border border-white/50 shadow-inner"
      >
        {messages.length === 0 && (
          <div className="text-center text-slate-400 mt-20 italic">
            "¿Tienes alguna pregunta sobre el ahora o sobre el ruido de tu mente?"
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] px-6 py-3 rounded-2xl ${
              m.role === 'user' 
                ? 'bg-slate-800 text-white rounded-tr-none' 
                : 'glass text-slate-700 rounded-tl-none border-slate-100'
            }`}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="glass px-6 py-3 rounded-2xl rounded-tl-none text-slate-400 italic animate-pulse">
              La presencia está fluyendo...
            </div>
          </div>
        )}
      </div>

      <form onSubmit={sendMessage} className="flex space-x-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Escribe aquí..."
          className="flex-grow px-6 py-4 rounded-full border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-300 glass"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-slate-800 text-white w-14 h-14 rounded-full flex items-center justify-center hover:bg-slate-900 transition-colors shadow-lg disabled:opacity-50"
        >
          <i className="fas fa-paper-plane"></i>
        </button>
      </form>
    </div>
  );
};

export default Guide;
