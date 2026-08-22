import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, Copy, Check, Sparkles, User, MessageCircle, ArrowRight, Bot, Clock, Phone, ShoppingCart, ShieldAlert } from 'lucide-react';
import { ThemeConfig } from '../types';

interface StatusDisplayProps {
  transcript: string;
  response: string;
  actionType?: string;
  themeConfig: ThemeConfig;
  onReplayAudio: () => void;
  onQuickPromptClick?: (prompt: string) => void;
}

export const StatusDisplay: React.FC<StatusDisplayProps> = ({
  transcript,
  response,
  actionType,
  themeConfig,
  onReplayAudio,
  onQuickPromptClick,
}) => {
  const [copied, setCopied] = useState(false);
  const isLight = themeConfig.colorMode === 'light';
  const isHighContrast = themeConfig.colorMode === 'high-contrast';

  const handleCopy = () => {
    if (!response) return;
    navigator.clipboard.writeText(response);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Font size classes
  const fontSizes = {
    normal: {
      transcript: 'text-sm sm:text-base',
      response: 'text-base sm:text-xl leading-relaxed',
    },
    large: {
      transcript: 'text-base sm:text-lg',
      response: 'text-lg sm:text-2xl leading-relaxed font-semibold',
    },
    xlarge: {
      transcript: 'text-lg sm:text-xl font-medium',
      response: 'text-xl sm:text-3xl leading-relaxed font-extrabold',
    },
  };

  const currentSizes = fontSizes[themeConfig.fontSize] || fontSizes.normal;

  const hasInteraction = Boolean((transcript && transcript.trim() !== '') || (response && response.trim() !== ''));

  const getActionBadge = (type?: string) => {
    if (!type) return null;
    switch (type) {
      case 'CALL':
        return { label: 'Phone Call', icon: Phone, color: '#10b981' };
      case 'REMINDER':
        return { label: 'Medicine Reminder', icon: Clock, color: '#f59e0b' };
      case 'GROCERY':
        return { label: 'Grocery Cart', icon: ShoppingCart, color: '#10b981' };
      case 'EMERGENCY':
        return { label: 'Emergency Alert', icon: ShieldAlert, color: '#ef4444' };
      default:
        return { label: type, icon: Sparkles, color: themeConfig.accentColor };
    }
  };

  const badgeInfo = getActionBadge(actionType);

  // Time of day greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const quickPrompts = [
    { text: 'Call Daughter', icon: Phone },
    { text: 'Take morning medicine at 8 AM', icon: Clock },
    { text: 'Order almond milk and bread', icon: ShoppingCart },
    { text: 'How is the weather today?', icon: Sparkles },
  ];

  return (
    <div
      id="statusCard"
      className="w-full max-w-2xl mx-auto my-1 transition-all duration-300"
    >
      <AnimatePresence mode="wait">
        {hasInteraction ? (
          /* Active Conversation / Response View */
          <motion.div
            key="active-conversation"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className={`w-full rounded-3xl p-5 sm:p-6 backdrop-blur-xl border shadow-xl flex flex-col gap-4 relative ${
              isHighContrast
                ? 'bg-black border-yellow-400 text-yellow-300 shadow-yellow-500/10'
                : isLight
                ? 'bg-white/95 border-slate-200 text-slate-900 shadow-slate-200/70'
                : 'bg-slate-900/90 border-slate-800 text-slate-100 shadow-black/50'
            }`}
          >
            {/* Top Toolbar */}
            <div className="flex items-center justify-between gap-2 border-b pb-3 border-inherit/40">
              <div className="flex items-center gap-2">
                <div
                  className="p-1.5 rounded-xl text-white shadow-sm flex items-center justify-center"
                  style={{ backgroundColor: themeConfig.accentColor }}
                >
                  <Bot className="w-4 h-4" />
                </div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  SERA Voice Dialogue
                </span>

                {badgeInfo && (
                  <span
                    className="flex items-center gap-1 text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full border shadow-sm"
                    style={{
                      backgroundColor: `${badgeInfo.color}18`,
                      borderColor: `${badgeInfo.color}45`,
                      color: isHighContrast ? '#facc15' : badgeInfo.color,
                    }}
                  >
                    <badgeInfo.icon className="w-3 h-3" />
                    <span>{badgeInfo.label}</span>
                  </span>
                )}
              </div>

              {response && (
                <div className="flex items-center gap-1.5">
                  <button
                    id="replay-voice-btn"
                    onClick={onReplayAudio}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-95 ${
                      isLight
                        ? 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700'
                    }`}
                    title="Repeat spoken reply"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-sky-400" />
                    <span>Hear Again</span>
                  </button>

                  <button
                    id="copy-response-btn"
                    onClick={handleCopy}
                    className={`p-2 rounded-xl transition-all ${
                      isLight
                        ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700'
                    }`}
                    title="Copy response text"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              )}
            </div>

            {/* User Spoken Input Bubble */}
            {transcript && (
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-xl bg-slate-500/15 flex items-center justify-center shrink-0 mt-0.5 text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <div className="flex flex-col gap-0.5 flex-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    You Said
                  </span>
                  <div
                    id="transcript"
                    className={`${currentSizes.transcript} italic text-sky-400 font-medium break-words`}
                  >
                    &ldquo;{transcript}&rdquo;
                  </div>
                </div>
              </div>
            )}

            {/* Assistant Spoken Response */}
            {response && (
              <div className="flex items-start gap-3 pt-1 border-t border-inherit/20">
                <div
                  className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0 mt-1 shadow"
                  style={{
                    backgroundColor: `${themeConfig.accentColor}25`,
                    color: isHighContrast ? '#facc15' : themeConfig.accentColor,
                  }}
                >
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="flex flex-col gap-1 flex-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    SERA Response
                  </span>
                  <div
                    id="response"
                    className={`${currentSizes.response} font-extrabold tracking-tight break-words`}
                    style={{
                      color: isHighContrast ? '#facc15' : isLight ? '#0f172a' : '#f8fafc',
                    }}
                  >
                    {response}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        ) : (
          /* Intelligent Assistant Readiness State (Idle Mode) */
          <motion.div
            key="idle-readiness"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className={`w-full rounded-3xl p-5 sm:p-6 backdrop-blur-xl border shadow-lg flex flex-col gap-3.5 relative ${
              isHighContrast
                ? 'bg-black border-yellow-400 text-yellow-300'
                : isLight
                ? 'bg-white/90 border-slate-200 text-slate-900 shadow-slate-200/50'
                : 'bg-slate-900/80 border-slate-800/90 text-slate-100 shadow-black/40'
            }`}
          >
            {/* Header with live status */}
            <div className="flex items-center justify-between border-b pb-2.5 border-inherit/30">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span
                    className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                    style={{ backgroundColor: themeConfig.accentColor }}
                  />
                  <span
                    className="relative inline-flex rounded-full h-2.5 w-2.5"
                    style={{ backgroundColor: themeConfig.accentColor }}
                  />
                </span>
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  SERA Intelligent Voice System Ready
                </span>
              </div>

              <span className="text-[11px] font-semibold text-slate-400 hidden sm:inline">
                Press <kbd className="px-1.5 py-0.5 rounded bg-slate-500/20 font-mono text-[10px] text-slate-300">Space</kbd> or tap Speak
              </span>
            </div>

            {/* Conversational prompt */}
            <div className="flex flex-col gap-1">
              <h3 className="text-base sm:text-lg font-extrabold tracking-tight">
                {getGreeting()}! How can I assist your day?
              </h3>
              <p className="text-xs sm:text-sm text-slate-400">
                Tap the microphone button above and speak naturally, or tap a quick prompt below:
              </p>
            </div>

            {/* Contextual Quick Suggestions */}
            <div className="flex flex-wrap gap-2 pt-1">
              {quickPrompts.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => onQuickPromptClick && onQuickPromptClick(q.text)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-xs font-semibold border transition-all active:scale-95 ${
                    isHighContrast
                      ? 'bg-black border-yellow-400 text-yellow-300 hover:bg-yellow-400/10'
                      : isLight
                      ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                      : 'bg-slate-800/80 hover:bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
                  }`}
                >
                  <q.icon className="w-3 h-3 text-sky-400 shrink-0" />
                  <span>&ldquo;{q.text}&rdquo;</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
