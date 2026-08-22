import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, MicOff, Volume2, Square, Sparkles, Radio } from 'lucide-react';
import { ThemeConfig } from '../types';

interface VoiceControlBarProps {
  isListening: boolean;
  isSpeaking: boolean;
  isThinking: boolean;
  audioLevel: number;
  speechSupported: boolean;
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
  themeConfig,
  onToggleListening,
  onStopSpeaking,
}) => {
  const isHighContrast = themeConfig.colorMode === 'high-contrast';
  const isLight = themeConfig.colorMode === 'light';

  return (
    <div
      id="voiceControlSection"
      className="w-full max-w-2xl mx-auto flex flex-col items-center gap-3 select-none"
    >
      <div
        className={`w-full p-4 sm:p-5 rounded-3xl border shadow-md flex flex-col sm:flex-row items-center justify-between gap-4 transition-all ${
          isHighContrast
            ? 'bg-black border-yellow-400 text-yellow-300'
            : isListening
            ? 'bg-rose-950/40 border-rose-500/60 shadow-rose-500/10'
            : isSpeaking
            ? 'bg-sky-950/40 border-sky-500/60 shadow-sky-500/10'
            : isLight
            ? 'bg-white/95 border-slate-200 text-slate-900 shadow-slate-200/50'
            : 'bg-slate-900/90 border-slate-800 text-slate-100 shadow-black/40'
        }`}
      >
        {/* Status indicator & descriptive label */}
        <div className="flex items-center gap-3.5">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-md transition-all shrink-0 ${
              isListening
                ? 'bg-rose-600 animate-pulse'
                : isSpeaking
                ? 'bg-sky-600'
                : isThinking
                ? 'bg-amber-600'
                : isHighContrast
                ? 'bg-yellow-400 text-black font-bold'
                : 'bg-slate-800 border border-slate-700 text-slate-300'
            }`}
          >
            {isListening ? (
              <Mic className="w-6 h-6 animate-bounce" />
            ) : isSpeaking ? (
              <Volume2 className="w-6 h-6" />
            ) : isThinking ? (
              <Sparkles className="w-6 h-6 animate-spin" />
            ) : (
              <Mic className="w-6 h-6" />
            )}
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-sm sm:text-base tracking-tight">
                {isListening
                  ? 'Listening to you...'
                  : isSpeaking
                  ? 'SERA is speaking'
                  : isThinking
                  ? 'Processing request...'
                  : 'SERA Voice Assistant'}
              </span>

              {isListening && (
                <span className="flex h-2.5 w-2.5 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500" />
                </span>
              )}
            </div>

            <p className="text-xs text-slate-400">
              {isListening
                ? 'Speak clearly into your microphone'
                : isSpeaking
                ? 'Click "Stop Voice" to interrupt'
                : 'Tap "Speak to SERA" or press Spacebar'}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
          {isSpeaking && (
            <button
              id="stop-speaking-btn"
              onClick={onStopSpeaking}
              className="flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition-all active:scale-95 shadow-sm"
              title="Stop voice audio"
            >
              <Square className="w-4 h-4 text-rose-400 fill-rose-400" />
              <span>Stop Voice</span>
            </button>
          )}

          <button
            id="micBtn"
            onClick={onToggleListening}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2.5 px-6 py-3 rounded-2xl font-extrabold text-xs sm:text-sm shadow-md transition-all active:scale-95 select-none ${
              isListening
                ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/30'
                : isHighContrast
                ? 'bg-yellow-400 text-black border border-yellow-300 font-bold hover:bg-yellow-300'
                : 'text-white hover:brightness-110 shadow-lg'
            }`}
            style={{
              backgroundColor: !isListening && !isHighContrast ? themeConfig.accentColor : undefined,
            }}
          >
            {isListening ? (
              <>
                <MicOff className="w-4 h-4" />
                <span>Finish Speaking</span>
              </>
            ) : (
              <>
                <Mic className="w-4 h-4" />
                <span>Speak to SERA</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
