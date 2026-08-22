import React, { useState } from 'react';
import { Keyboard, Send, X } from 'lucide-react';
import { ThemeConfig } from '../types';

interface ManualInputModalProps {
  isOpen: boolean;
  themeConfig: ThemeConfig;
  onClose: () => void;
  onSubmitPrompt: (text: string) => void;
}

export const ManualInputModal: React.FC<ManualInputModalProps> = ({
  isOpen,
  themeConfig,
  onClose,
  onSubmitPrompt,
}) => {
  const [inputVal, setInputVal] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;
    onSubmitPrompt(inputVal.trim());
    setInputVal('');
    onClose();
  };

  const suggestions = [
    'Remind me to take medicine at 8pm',
    'Call Daughter',
    'Order milk, bread and eggs',
    'Book train ticket to Mumbai',
    'What should I eat for healthy blood pressure?',
    'Tell me an encouraging thought for today',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl flex flex-col gap-4 text-slate-100">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Keyboard className="w-5 h-5 text-sky-400" />
            <h2 className="text-xl font-extrabold text-white">Type Command to SERA</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-slate-300">
          Type any request below and SERA will process it and read the answer aloud.
        </p>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            placeholder="e.g. Call Doctor, or Remind me to water plants..."
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            className="flex-1 px-4 py-3 rounded-2xl bg-slate-800 border border-slate-700 text-slate-100 text-sm sm:text-base focus:outline-none focus:border-sky-400"
            autoFocus
          />
          <button
            type="submit"
            className="px-5 py-3 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-bold transition-all shadow flex items-center gap-1.5 shrink-0 active:scale-95"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>

        <div className="flex flex-col gap-2 mt-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Quick Examples to try:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {suggestions.map((s, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setInputVal(s);
                }}
                className="text-xs text-left px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/80 transition-all"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
