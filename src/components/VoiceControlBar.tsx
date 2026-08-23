import React from 'react';
import { motion } from 'motion/react';
import { Mic, MicOff, Square, ShieldAlert } from 'lucide-react';
import { ThemeConfig } from '../types';

interface VoiceControlBarProps {
  isListening: boolean;
  isSpeaking: boolean;
  isThinking: boolean;
  audioLevel: number;
  speechSupported: boolean;
  speechError: string | null;
  themeConfig: ThemeConfig;
  onToggleListening: () => void;
  onStopSpeaking: () => void;
}

export const VoiceControlBar: React.FC<VoiceControlBarProps> = ({
  isListening,
  isSpeaking,
  isThinking,
  audioLevel,
  speechSupported,
  speechError,
  themeConfig,
  onToggleListening,
  onStopSpeaking,
}) => {
  const isHighContrast = themeConfig.colorMode === 'high-contrast';
  const isLight = themeConfig.colorMode === 'light';

  return (
    <section id="voiceControlSection" className="w-full max-w-2xl mx-auto flex flex-col items-center gap-5 select-none text-center">
      <div className="flex flex-col items-center gap-2">
        <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-slate-400">SERA Voice Assistant</span>
        <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
          {isListening ? 'Listening to you' : isSpeaking ? 'SERA is speaking' : isThinking ? 'Processing your request' : 'What can I help with?'}
        </h2>
      </div>

      <div className="relative flex items-center justify-center w-64 h-64 sm:w-72 sm:h-72">
        {isListening && <motion.div animate={{ scale: [1, 1.12 + audioLevel * 0.12, 1], opacity: [0.25, 0.5, 0.25] }} transition={{ repeat: Infinity, duration: 1.8 }} className="absolute inset-4 rounded-full border-2 border-rose-400" />}
        <button
          id="micBtn"
          type="button"
          onClick={onToggleListening}
          disabled={!speechSupported}
          aria-label={isListening ? 'Stop listening' : 'Start listening'}
          className={`relative z-10 flex h-44 w-44 sm:h-52 sm:w-52 items-center justify-center rounded-full border-8 shadow-2xl transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-yellow-300/70 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 ${
            isListening ? 'border-rose-300 bg-rose-600 text-white shadow-rose-900/50' : isHighContrast ? 'border-yellow-300 bg-yellow-400 text-black' : 'border-slate-700 text-slate-950'
          }`}
          style={!isListening && !isHighContrast ? { backgroundColor: themeConfig.accentColor } : undefined}
        >
          {isListening ? <MicOff className="h-16 w-16 sm:h-20 sm:w-20" strokeWidth={2.5} /> : <Mic className="h-16 w-16 sm:h-20 sm:w-20" strokeWidth={2.5} />}
        </button>
      </div>

      <div className="flex min-h-12 flex-col items-center gap-1">
        <p className={`text-base font-bold ${isListening ? 'text-rose-300' : isLight ? 'text-slate-700' : 'text-slate-300'}`}>
          {isListening ? 'Speak now, then tap the button to finish' : speechSupported ? 'Tap the microphone to speak' : 'Speech recognition is unavailable'}
        </p>
        {(speechError || !speechSupported) && <p className="flex max-w-md items-center gap-2 text-sm font-semibold text-amber-300"><ShieldAlert className="h-4 w-4 shrink-0" />{speechError || 'Try a browser with microphone speech recognition.'}</p>}
      </div>

      {isSpeaking && <button id="stop-speaking-btn" type="button" onClick={onStopSpeaking} className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-bold text-slate-200 transition-all hover:bg-slate-700 active:scale-95" title="Stop voice audio"><Square className="h-4 w-4 fill-rose-400 text-rose-400" />Stop Voice</button>}
    </section>
  );
};
