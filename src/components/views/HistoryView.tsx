import React, { useState } from 'react';
import { History, Volume2, Phone, Bell, ShoppingCart, ShieldAlert, Sparkles, Trash2, Copy, Check } from 'lucide-react';
import { HistoryItem, ThemeConfig } from '../../types';

interface HistoryViewProps {
  history: HistoryItem[];
  themeConfig: ThemeConfig;
  onReplayAudio: (text: string) => void;
  onClearHistory: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  history,
  themeConfig,
  onReplayAudio,
  onClearHistory,
}) => {
  const isLight = themeConfig.colorMode === 'light';
  const isHighContrast = themeConfig.colorMode === 'high-contrast';

  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (item: HistoryItem) => {
    navigator.clipboard.writeText(`You: "${item.transcript}"\nSERA: "${item.response}"`);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getActionIcon = (type: HistoryItem['actionType']) => {
    switch (type) {
      case 'CALL':
        return <Phone className="w-3.5 h-3.5 text-emerald-400" />;
      case 'REMINDER':
        return <Bell className="w-3.5 h-3.5 text-amber-400" />;
      case 'GROCERY':
        return <ShoppingCart className="w-3.5 h-3.5 text-emerald-400" />;
      case 'EMERGENCY':
        return <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />;
      default:
        return <Sparkles className="w-3.5 h-3.5 text-sky-400" />;
    }
  };

  return (
    <div className="w-full flex flex-col gap-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Voice Activity & Transcripts</h1>
          <p className="text-xs sm:text-sm text-slate-400">
            A full record of what you spoke to SERA and the spoken responses.
          </p>
        </div>

        {history.length > 0 && (
          <button
            onClick={onClearHistory}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-rose-400 transition-colors self-start sm:self-auto"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear History</span>
          </button>
        )}
      </div>

      {/* Timeline List */}
      <div className="space-y-3.5">
        {history.map((item) => (
          <div
            key={item.id}
            className={`p-5 rounded-3xl border flex flex-col gap-3 shadow-md transition-all hover:scale-[1.005] ${
              isHighContrast
                ? 'bg-black border-yellow-400'
                : isLight
                ? 'bg-white border-slate-200 shadow-slate-200/50'
                : 'bg-slate-900/90 border-slate-800 shadow-lg'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-slate-500/10 border border-slate-500/20">
                  {getActionIcon(item.actionType)}
                </span>
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  {item.actionType}
                </span>
              </div>

              <span className="text-[11px] font-mono text-slate-400">
                {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>

            {/* You Spoke */}
            <div className="p-3 rounded-2xl bg-slate-500/10 border border-slate-500/20 flex flex-col gap-0.5">
              <span className="text-[10px] font-bold uppercase text-slate-400">You Spoke</span>
              <p className="text-sm font-semibold text-sky-400 italic">"{item.transcript}"</p>
            </div>

            {/* Assistant Response */}
            <div className="p-3 rounded-2xl bg-slate-500/5 border border-slate-500/15 flex flex-col gap-0.5">
              <span className="text-[10px] font-bold uppercase text-slate-400">SERA Response</span>
              <p className="text-sm text-slate-200 leading-relaxed font-medium">{item.response}</p>
            </div>

            {/* Action Bar */}
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                onClick={() => handleCopy(item)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-500/10 text-slate-300 hover:text-white text-xs font-semibold"
              >
                {copiedId === item.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>

              <button
                onClick={() => onReplayAudio(item.response)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Hear Voice</span>
              </button>
            </div>
          </div>
        ))}

        {history.length === 0 && (
          <div className="py-12 text-center text-slate-400 text-sm">
            No voice history yet. Tap the microphone orb on the Assistant Hub and ask a question!
          </div>
        )}
      </div>
    </div>
  );
};
