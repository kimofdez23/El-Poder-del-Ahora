
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, Modality, LiveServerMessage, Blob } from '@google/genai';

const LiveSession: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [transcription, setTranscription] = useState<string[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  // Funciones de codificación/decodificación según especificaciones de la guía
  function encode(bytes: Uint8Array) {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  function decode(base64: string) {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  }

  async function decodeAudioData(
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number,
    numChannels: number,
  ): Promise<AudioBuffer> {
    // Aseguramos que el buffer tenga un tamaño par para Int16
    const arrayBuffer = data.buffer;
    const length = Math.floor(arrayBuffer.byteLength / 2);
    const dataInt16 = new Int16Array(arrayBuffer, 0, length);
    
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  }

  function createBlob(data: Float32Array): Blob {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
      int16[i] = data[i] * 32768;
    }
    return {
      data: encode(new Uint8Array(int16.buffer)),
      mimeType: 'audio/pcm;rate=16000',
    };
  }

  const stopSession = useCallback(() => {
    if (sessionRef.current) {
      try { sessionRef.current.close(); } catch (e) {}
      sessionRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    if (outputAudioContextRef.current) {
      outputAudioContextRef.current.close().catch(() => {});
      outputAudioContextRef.current = null;
    }
    sourcesRef.current.forEach(s => {
      try { s.stop(); } catch (e) {}
    });
    sourcesRef.current.clear();
    setIsActive(false);
    setIsConnecting(false);
    setIsSpeaking(false);
    nextStartTimeRef.current = 0;
  }, []);

  const startSession = async () => {
    try {
      setIsConnecting(true);
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      // Forzar activación tras interacción
      await inputCtx.resume();
      await outputCtx.resume();
      
      audioContextRef.current = inputCtx;
      outputAudioContextRef.current = outputCtx;

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
          systemInstruction: "Eres una voz serena. Eres Eckhart Tolle. Tu objetivo es llevar al usuario al Ahora. Habla con calma extrema, haz pausas largas. Ayúdale a sentir la energía de su cuerpo interno. Responde siempre en español.",
          inputAudioTranscription: {},
          outputAudioTranscription: {},
        },
        callbacks: {
          onopen: () => {
            setIsConnecting(false);
            setIsActive(true);
            const source = inputCtx.createMediaStreamSource(stream);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const pcmBlob = createBlob(inputData);
              sessionPromise.then(session => {
                if (session && session.sendRealtimeInput) {
                  session.sendRealtimeInput({ media: pcmBlob });
                }
              });
            };
            
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            // Transcripciones
            if (message.serverContent?.outputTranscription) {
               setTranscription(prev => [...prev.slice(-4), `Guía: ${message.serverContent?.outputTranscription?.text}`]);
            }
            if (message.serverContent?.inputTranscription) {
               setTranscription(prev => [...prev.slice(-4), `Tú: ${message.serverContent?.inputTranscription?.text}`]);
            }

            // Procesamiento de Audio
            const parts = message.serverContent?.modelTurn?.parts || [];
            for (const part of parts) {
              if (part.inlineData?.data && outputAudioContextRef.current) {
                setIsSpeaking(true);
                const ctx = outputAudioContextRef.current;
                
                if (ctx.state === 'suspended') await ctx.resume();

                const audioBuffer = await decodeAudioData(decode(part.inlineData.data), ctx, 24000, 1);
                const source = ctx.createBufferSource();
                source.buffer = audioBuffer;
                source.connect(ctx.destination);
                
                nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
                source.start(nextStartTimeRef.current);
                nextStartTimeRef.current += audioBuffer.duration;
                
                sourcesRef.current.add(source);
                source.onended = () => {
                  sourcesRef.current.delete(source);
                  if (sourcesRef.current.size === 0) setIsSpeaking(false);
                };
              }
            }

            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => {
                try { s.stop(); } catch(e) {}
              });
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
              setIsSpeaking(false);
            }
          },
          onerror: (e) => {
            console.error('API Live Error:', e);
            stopSession();
          },
          onclose: () => stopSession(),
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error('Error inicializando audio:', err);
      setIsConnecting(false);
      alert("No se pudo iniciar la sesión. Por favor, asegúrate de permitir el acceso al micrófono.");
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-6 text-center">
      <div className="mb-12">
        <h2 className="serif text-4xl text-slate-800 mb-4">La Voz de la Presencia</h2>
        <p className="text-slate-500">
          Entra en un diálogo silencioso con el momento presente.
        </p>
      </div>

      <div className="relative flex justify-center items-center h-64 mb-12">
        {/* Visualizador de estado */}
        <div className={`absolute w-48 h-48 rounded-full border border-slate-100 transition-all duration-1000 ${isActive ? 'scale-110' : 'scale-100'}`}></div>
        <div className={`absolute w-64 h-64 bg-teal-50 rounded-full blur-3xl transition-opacity duration-1000 ${isSpeaking ? 'opacity-60' : 'opacity-0'}`}></div>
        
        {isActive ? (
          <div className="flex items-center space-x-2">
            {[...Array(5)].map((_, i) => (
              <div 
                key={i} 
                className={`w-1.5 bg-slate-800 rounded-full transition-all duration-300 ${isSpeaking ? 'animate-pulse' : 'h-2'}`}
                style={{ height: isSpeaking ? `${30 + Math.random() * 50}px` : '8px' }}
              ></div>
            ))}
          </div>
        ) : (
          <i className="fas fa-microphone text-slate-200 text-5xl"></i>
        )}
      </div>

      <div className="mb-8 min-h-[120px] flex flex-col justify-end glass p-6 rounded-3xl border border-slate-50 shadow-inner">
        {transcription.map((t, i) => (
          <p key={i} className={`text-sm mb-1 ${t.startsWith('Tú') ? 'text-slate-400' : 'text-slate-700 italic'}`}>
            {t}
          </p>
        ))}
        {isActive && transcription.length === 0 && (
          <p className="text-slate-300 italic text-sm">Escuchando el silencio...</p>
        )}
      </div>

      {!isActive ? (
        <button
          onClick={startSession}
          disabled={isConnecting}
          className="px-10 py-5 bg-slate-800 text-white rounded-full text-xl font-medium hover:bg-slate-900 transition-all shadow-xl disabled:bg-slate-300"
        >
          {isConnecting ? "Conectando..." : "Escuchar el Ahora"}
        </button>
      ) : (
        <button
          onClick={stopSession}
          className="px-10 py-5 bg-white text-slate-800 border border-slate-200 rounded-full text-xl font-medium hover:bg-slate-50 transition-all"
        >
          Detener Sesión
        </button>
      )}

      <div className="mt-12 text-[10px] uppercase tracking-[0.2em] text-slate-400 font-medium">
        Recomendado: Usar auriculares en un lugar tranquilo
      </div>
    </div>
  );
};

export default LiveSession;
