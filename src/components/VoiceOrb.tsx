import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, Volume2, Square, Sparkles, Activity, Radio } from 'lucide-react';
import { ThemeConfig } from '../types';

interface VoiceOrbProps {
  isListening: boolean;
  isSpeaking: boolean;
  isThinking: boolean;
  audioLevel: number;
  speechSupported: boolean;
  themeConfig: ThemeConfig;
  onToggleListening: () => void;
  onStopSpeaking: () => void;
}

export const VoiceOrb: React.FC<VoiceOrbProps> = ({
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

  // Status configuration
  let statusBadge = {
    text: 'Tap to Speak',
    dotColor: '#10b981', // emerald
    labelColor: isHighContrast ? '#facc15' : isLight ? '#0f172a' : '#f1f5f9',
    subtext: 'or press Spacebar anytime',
  };

  if (isListening) {
    statusBadge = {
      text: 'Listening to your voice...',
      dotColor: '#ef4444', // red
      labelColor: '#f87171',
      subtext: 'Speak clearly into your microphone',
    };
  } else if (isThinking) {
    statusBadge = {
      text: 'SERA is processing...',
      dotColor: '#f59e0b', // amber
      labelColor: '#fbbf24',
      subtext: 'Understanding your request',
    };
  } else if (isSpeaking) {
    statusBadge = {
      text: 'SERA is speaking',
      dotColor: themeConfig.accentColor,
      labelColor: themeConfig.accentColor,
      subtext: 'Tap orb or "Stop Voice" to pause',
    };
  }

  // Audio level amplification
  const normalizedLevel = Math.min(1, Math.max(0, audioLevel));
  const dynamicGlowRadius = isListening ? 30 + normalizedLevel * 40 : 25;

  return (
    <div className="relative flex flex-col items-center justify-center my-2 sm:my-4 select-none" id="orbContainer">
      {/* Outer Sonic Wave Halos */}
      <div className="relative flex items-center justify-center">
        {/* Ambient Idle Breathe Aura */}
        {!isListening && !isSpeaking && !isThinking && (
          <motion.div
            animate={{
              scale: [1, 1.08, 1],
              opacity: isHighContrast ? [0.2, 0.4, 0.2] : [0.35, 0.65, 0.35],
            }}
            transition={{
              duration: 3.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute w-44 h-44 sm:w-56 sm:h-56 rounded-full blur-2xl pointer-events-none"
            style={{
              backgroundColor: isHighContrast ? '#facc15' : themeConfig.accentColor,
            }}
          />
        )}

        {/* Listening Sonic Ripples */}
        <AnimatePresence>
          {isListening && (
            <>
              <motion.div
                initial={{ scale: 0.8, opacity: 0.8 }}
                animate={{ scale: [1, 1.45, 1.8], opacity: [0.7, 0.3, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
                className="absolute w-40 h-40 sm:w-48 sm:h-48 rounded-full border-2 border-rose-500/80 pointer-events-none"
              />
              <motion.div
                initial={{ scale: 0.8, opacity: 0.8 }}
                animate={{ scale: [1, 1.3, 1.55], opacity: [0.8, 0.4, 0] }}
                transition={{ duration: 1.8, delay: 0.5, repeat: Infinity, ease: 'easeOut' }}
                className="absolute w-40 h-40 sm:w-48 sm:h-48 rounded-full bg-rose-500/20 blur-sm pointer-events-none"
              />
              <motion.div
                animate={{ scale: 1 + normalizedLevel * 0.35 }}
                transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                className="absolute w-44 h-44 sm:w-52 sm:h-52 rounded-full bg-rose-600/30 blur-xl pointer-events-none"
              />
            </>
          )}
        </AnimatePresence>

        {/* Speaking Voice Aura */}
        <AnimatePresence>
          {isSpeaking && (
            <>
              <motion.div
                animate={{ scale: [1, 1.25, 1], opacity: [0.5, 0.8, 0.5] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute w-44 h-44 sm:w-56 sm:h-56 rounded-full blur-xl pointer-events-none"
                style={{ backgroundColor: `${themeConfig.accentColor}40` }}
              />
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
                className="absolute w-48 h-48 sm:w-56 sm:h-56 rounded-full border border-dashed opacity-40 pointer-events-none"
                style={{ borderColor: themeConfig.accentColor }}
              />
            </>
          )}
        </AnimatePresence>

        {/* Thinking Orb Ring */}
        <AnimatePresence>
          {isThinking && (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
              className="absolute w-48 h-48 sm:w-56 sm:h-56 rounded-full border-4 border-dashed opacity-75 pointer-events-none"
              style={{ borderColor: themeConfig.accentColor }}
            />
          )}
        </AnimatePresence>

        {/* Central High-Fidelity Voice Orb Button */}
        <motion.button
          id="micBtn"
          onClick={onToggleListening}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 400, damping: 20 }}
          style={{
            borderColor: isHighContrast
              ? isListening
                ? '#ef4444'
                : '#facc15'
              : isListening
              ? '#fda4af'
              : `${themeConfig.accentColor}cc`,
            boxShadow: isHighContrast
              ? `0 0 ${dynamicGlowRadius}px #facc15`
              : isListening
              ? `0 0 ${dynamicGlowRadius}px rgba(244, 63, 94, 0.75), inset 0 2px 8px rgba(255, 255, 255, 0.4)`
              : `0 12px 35px ${themeConfig.accentColor}40, 0 0 ${dynamicGlowRadius}px ${themeConfig.accentColor}35, inset 0 2px 10px rgba(255, 255, 255, 0.35)`,
          }}
          className={`relative w-36 h-36 sm:w-44 sm:h-44 rounded-full flex flex-col items-center justify-center cursor-pointer transition-colors duration-300 border-4 outline-none select-none group z-10 ${
            isHighContrast
              ? isListening
                ? 'bg-red-950 text-white'
                : 'bg-black text-yellow-300'
              : isListening
              ? 'bg-gradient-to-br from-rose-500 via-red-600 to-rose-700 text-white'
              : isSpeaking
              ? 'bg-gradient-to-br from-sky-500 via-indigo-600 to-purple-700 text-white'
              : 'bg-gradient-to-br from-slate-900 via-sky-950 to-slate-900 text-white hover:from-slate-800 hover:to-sky-900'
          }`}
          aria-label={isListening ? 'Stop listening' : 'Start speaking to SERA'}
          title={isListening ? 'Click to finish speaking' : 'Click to talk to SERA'}
        >
          {/* Glass Gloss Shimmer Overlay */}
          <div className="absolute inset-1 rounded-full bg-gradient-to-b from-white/25 via-white/5 to-transparent pointer-events-none" />

          {/* Central Animated Mic & Iconography */}
          <div className="relative z-10 flex flex-col items-center justify-center">
            {/* Dynamic Sound Wave Arcs left & right when active */}
            <div className="relative flex items-center justify-center mb-1">
              {/* Left Acoustic Arc */}
              {(isListening || isSpeaking) && (
                <motion.span
                  animate={{
                    opacity: [0.3, 1, 0.3],
                    scale: [0.9, 1.15, 0.9],
                  }}
                  transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute -left-6 sm:-left-7 text-xs font-mono font-bold tracking-tighter"
                  style={{ color: isListening ? '#fca5a5' : '#7dd3fc' }}
                >
                  (((
                </motion.span>
              )}

              {/* Main Center Icon */}
              {isListening ? (
                <motion.div
                  animate={{
                    scale: [1, 1.12, 1],
                  }}
                  transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut' }}
                  className="p-3 rounded-full bg-white/15 backdrop-blur-md shadow-inner"
                >
                  <Mic className="w-9 h-9 sm:w-11 sm:h-11 text-white stroke-[2.5]" />
                </motion.div>
              ) : isSpeaking ? (
                <motion.div
                  animate={{
                    scale: [1, 1.08, 1],
                  }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="p-3 rounded-full bg-white/15 backdrop-blur-md shadow-inner"
                >
                  <Volume2 className="w-9 h-9 sm:w-11 sm:h-11 text-sky-200 stroke-[2.5]" />
                </motion.div>
              ) : isThinking ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                  className="p-3 rounded-full bg-white/10 backdrop-blur-md"
                >
                  <Sparkles className="w-9 h-9 sm:w-11 sm:h-11 text-amber-300 stroke-[2.5]" />
                </motion.div>
              ) : (
                <div className="p-3.5 rounded-full bg-white/10 group-hover:bg-white/20 transition-all backdrop-blur-md shadow-inner">
                  <Mic
                    className="w-9 h-9 sm:w-11 sm:h-11 group-hover:scale-110 transition-transform stroke-[2.3]"
                    style={{ color: isHighContrast ? '#facc15' : '#ffffff' }}
                  />
                </div>
              )}

              {/* Right Acoustic Arc */}
              {(isListening || isSpeaking) && (
                <motion.span
                  animate={{
                    opacity: [0.3, 1, 0.3],
                    scale: [0.9, 1.15, 0.9],
                  }}
                  transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
                  className="absolute -right-6 sm:-right-7 text-xs font-mono font-bold tracking-tighter"
                  style={{ color: isListening ? '#fca5a5' : '#7dd3fc' }}
                >
                  )))
                </motion.span>
              )}
            </div>

            {/* In-Orb Minimal Status Label */}
            <span
              id="micStatus"
              className="text-[11px] sm:text-xs font-black tracking-wider uppercase px-2 text-center drop-shadow-md text-white/95"
            >
              {isListening ? 'LISTENING' : isSpeaking ? 'SPEAKING' : isThinking ? 'PROCESSING' : 'TAP & SPEAK'}
            </span>
          </div>
        </motion.button>
      </div>

      {/* Modern Status Pill & Audio Visualizer */}
      <div className="flex flex-col items-center gap-2 mt-3.5">
        {/* Status Pill Badge */}
        <div
          className={`flex items-center gap-2 px-4 py-1.5 rounded-full border shadow-sm transition-all ${
            isHighContrast
              ? 'bg-black border-yellow-400 text-yellow-300'
              : isLight
              ? 'bg-white/90 border-slate-200 shadow-slate-200/60'
              : 'bg-slate-900/90 border-slate-800 shadow-black/50'
          }`}
        >
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{
              backgroundColor: statusBadge.dotColor,
              boxShadow: `0 0 8px ${statusBadge.dotColor}`,
              animation: isListening || isThinking || isSpeaking ? 'pulse 1.2s infinite' : 'none',
            }}
          />
          <span className="text-xs sm:text-sm font-extrabold tracking-wide" style={{ color: statusBadge.labelColor }}>
            {statusBadge.text}
          </span>
          <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">&bull; {statusBadge.subtext}</span>
        </div>

        {/* Live Audio Equalizer Waveform */}
        <div
          id="audioWave"
          className={`flex items-center gap-1.5 h-6 transition-opacity duration-300 ${
            isListening || isSpeaking ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const delays = [0, 0.1, 0.2, 0.3, 0.35, 0.2, 0.1, 0];
            return (
              <motion.span
                key={i}
                animate={
                  isListening || isSpeaking
                    ? {
                        scaleY: [0.3, 1.2 + (i % 3) * 0.4, 0.4],
                        opacity: [0.5, 1, 0.5],
                      }
                    : { scaleY: 0.2, opacity: 0.2 }
                }
                transition={{
                  duration: 0.7,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: delays[i],
                }}
                className="w-1.5 h-5 rounded-full origin-bottom"
                style={{
                  backgroundColor: isListening ? '#f43f5e' : themeConfig.accentColor,
                }}
              />
            );
          })}
        </div>

        {/* Stop Voice Button when Speaking */}
        {isSpeaking && (
          <motion.button
            id="stop-speaking-btn"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            onClick={onStopSpeaking}
            className="flex items-center gap-2 px-4 py-1.5 bg-rose-600/90 hover:bg-rose-500 text-white rounded-full text-xs font-bold transition-all shadow-md active:scale-95 border border-rose-400/40"
          >
            <Square className="w-3.5 h-3.5 fill-white" />
            <span>Stop Speaking Audio</span>
          </motion.button>
        )}

        {/* Web Speech Warning if unsupported */}
        {!speechSupported && (
          <div className="mt-2 text-xs text-amber-300 bg-amber-950/60 border border-amber-800/80 px-3.5 py-2 rounded-xl max-w-sm text-center">
            Voice mic not natively supported in this browser. You can click any quick prompt or use the <strong>Type</strong> button!
          </div>
        )}
      </div>
    </div>
  );
};
