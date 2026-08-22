import React from 'react';
import { Phone, Clock, ShoppingCart, Train, HeartPulse, CloudSun, Smile } from 'lucide-react';
import { ThemeConfig } from '../types';

interface QuickActionsProps {
  onTriggerAction: (text: string) => void;
  onOpenContactsModal: () => void;
  onToggleGroceriesModal: () => void;
  onToggleRemindersView: () => void;
  themeConfig: ThemeConfig;
}

export const QuickActions: React.FC<QuickActionsProps> = ({
  onTriggerAction,
  themeConfig,
}) => {
  const isLight = themeConfig.colorMode === 'light';
  const isHighContrast = themeConfig.colorMode === 'high-contrast';

  const primaryActions = [
    {
      id: 'quick-call',
      label: 'Call Daughter',
      icon: Phone,
      command: 'call daughter',
    },
    {
      id: 'quick-reminder',
      label: 'Medicine Reminder',
      icon: Clock,
      command: 'remind me to take medicine at 8pm',
    },
    {
      id: 'quick-groceries',
      label: 'Order Groceries',
      icon: ShoppingCart,
      command: 'order milk and bread',
    },
    {
      id: 'quick-travel',
      label: 'Book Train / Travel',
      icon: Train,
      command: 'book train ticket to Mumbai',
    },
  ];

  const speechSuggestions = [
    { label: '📞 Call Doctor', command: 'call doctor' },
    { label: '⏰ Remind 2pm walk', command: 'remind me to go for an afternoon walk at 2pm' },
    { label: '🛒 Buy eggs and bananas', command: 'buy eggs, apples and bananas' },
    { label: '☀️ How is the weather?', command: 'how is the weather today and what should I wear?' },
    { label: '💡 Daily health tip', command: 'give me a simple health and hydration tip for today' },
    { label: '😊 Tell me a joke', command: 'tell me a lighthearted clean joke to cheer up' },
  ];

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-3 my-2" id="quickActionsSection">
      {/* Primary 4 Main Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3" id="quickActionsGrid">
        {primaryActions.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.id}
              id={action.id}
              onClick={() => onTriggerAction(action.command)}
              className={`action-btn group relative flex flex-col items-center justify-center p-3.5 sm:p-4 rounded-3xl border shadow-lg transition-all duration-200 active:scale-95 text-center ${
                isHighContrast
                  ? 'bg-black border-yellow-400 text-yellow-300'
                  : isLight
                  ? 'bg-white/90 border-slate-200 hover:border-sky-300 text-slate-800 hover:shadow-sky-200/50'
                  : 'bg-slate-900/80 border-slate-800 hover:border-slate-700 text-slate-100'
              }`}
            >
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center text-white mb-2 shadow group-hover:scale-105 transition-transform"
                style={{
                  backgroundImage: `linear-gradient(135deg, ${themeConfig.accentColor}cc, #1e1b4b)`,
                }}
              >
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-xs sm:text-sm font-extrabold line-clamp-1">
                {action.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Senior & Accessibility Voice Prompt Suggestions */}
      <div className="flex flex-col gap-1.5 mt-1">
        <div className="text-[11px] uppercase tracking-wider font-bold text-slate-400 text-left px-1">
          Common Spoken Prompts
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {speechSuggestions.map((item, idx) => (
            <button
              key={idx}
              onClick={() => onTriggerAction(item.command)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-all active:scale-95 shadow-sm font-semibold ${
                isHighContrast
                  ? 'bg-black border-yellow-400 text-yellow-300'
                  : isLight
                  ? 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700 hover:text-slate-900'
                  : 'bg-slate-900/90 border-slate-800 hover:bg-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
