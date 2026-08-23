import React from 'react';
import { VoiceControlBar } from '../VoiceControlBar';
import { StatusDisplay } from '../StatusDisplay';
import { QuickActions } from '../QuickActions';
import { ThemeConfig, Reminder, GroceryItem } from '../../types';
import { Bell, ShoppingCart, ArrowRight, ShieldAlert, Sparkles, CheckCircle2 } from 'lucide-react';

interface AssistantHubViewProps {
  themeConfig: ThemeConfig;
  isListening: boolean;
  isSpeaking: boolean;
  isThinking: boolean;
  speechSupported: boolean;
  speechError: string | null;
  audioLevel: number;
  transcript: string;
  response: string;
  activeActionType: string;
  reminders: Reminder[];
  groceries: GroceryItem[];
  onToggleListening: () => void;
  onStopSpeaking: () => void;
  onReplayAudio: () => void;
  onTriggerAction: (cmd: string) => void;
  onNavigate: (view: 'reminders' | 'groceries' | 'contacts') => void;
  onEmergencySOS: () => void;
}

export const AssistantHubView: React.FC<AssistantHubViewProps> = ({
  themeConfig,
  isListening,
  isSpeaking,
  isThinking,
  speechSupported,
  speechError,
  audioLevel,
  transcript,
  response,
  activeActionType,
  reminders,
  groceries,
  onToggleListening,
  onStopSpeaking,
  onReplayAudio,
  onTriggerAction,
  onNavigate,
  onEmergencySOS,
}) => {
  const isLight = themeConfig.colorMode === 'light';
  const isHighContrast = themeConfig.colorMode === 'high-contrast';

  const pendingReminders = reminders.filter((r) => !r.completed);
  const uncheckedGroceries = groceries.filter((g) => !g.checked);

  // Helper to ensure proper capitalization in schedule preview (e.g. Doctor's Appointment)
  const formatTaskTitle = (task: string) => {
    return task.replace(/\bdoctor\b/gi, 'Doctor');
  };

  return (
    <div className="w-full flex flex-col items-center gap-6 animate-in fade-in duration-200">
      {/* Central Interactive Voice Control Bar */}
      <VoiceControlBar
        isListening={isListening}
        isSpeaking={isSpeaking}
        isThinking={isThinking}
        speechSupported={speechSupported}
        speechError={speechError}
        audioLevel={audioLevel}
        themeConfig={themeConfig}
        onToggleListening={onToggleListening}
        onStopSpeaking={onStopSpeaking}
      />

      {/* Live Status Transcript & Spoken Response */}
      <StatusDisplay
        transcript={transcript}
        response={response}
        actionType={activeActionType}
        themeConfig={themeConfig}
        onReplayAudio={onReplayAudio}
        onQuickPromptClick={onTriggerAction}
      />

      {/* Senior-Friendly Quick Voice Action Cards */}
      <QuickActions
        themeConfig={themeConfig}
        onTriggerAction={onTriggerAction}
        onOpenContactsModal={() => onNavigate('contacts')}
        onToggleGroceriesModal={() => onNavigate('groceries')}
        onToggleRemindersView={() => onNavigate('reminders')}
      />

      {/* At-a-Glance Hub Widgets: Next Medicine & Cart Preview */}
      <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Next Medicine / Reminder Card */}
        <div
          onClick={() => onNavigate('reminders')}
          className={`p-4 rounded-3xl border transition-all cursor-pointer hover:scale-[1.01] ${
            isHighContrast
              ? 'bg-black border-yellow-400 text-yellow-300'
              : isLight
              ? 'bg-white/90 border-slate-200 shadow-sm hover:border-sky-300'
              : 'bg-slate-900/80 border-slate-800/90 shadow-lg hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
                <Bell className="w-4 h-4" />
              </div>
              <span className="font-bold text-xs uppercase tracking-wider text-slate-400">
                Next Schedule ({pendingReminders.length} pending)
              </span>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </div>

          {pendingReminders.length > 0 ? (
            <div className="flex flex-col gap-1">
              <span className="font-extrabold text-sm sm:text-base leading-snug">
                {formatTaskTitle(pendingReminders[0].task)}
              </span>
              <span className="text-xs text-amber-500 font-semibold">
                Due: {pendingReminders[0].time || 'Today'}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs text-emerald-500 font-semibold py-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>All reminders completed for today!</span>
            </div>
          )}
        </div>

        {/* Grocery & Supplies Preview */}
        <div
          onClick={() => onNavigate('groceries')}
          className={`p-4 rounded-3xl border transition-all cursor-pointer hover:scale-[1.01] ${
            isHighContrast
              ? 'bg-black border-yellow-400 text-yellow-300'
              : isLight
              ? 'bg-white/90 border-slate-200 shadow-sm hover:border-sky-300'
              : 'bg-slate-900/80 border-slate-800/90 shadow-lg hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
                <ShoppingCart className="w-4 h-4" />
              </div>
              <span className="font-bold text-xs uppercase tracking-wider text-slate-400">
                Grocery Cart ({uncheckedGroceries.length} items)
              </span>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </div>

          {uncheckedGroceries.length > 0 ? (
            <div className="flex flex-wrap gap-1.5 py-0.5">
              {uncheckedGroceries.slice(0, 4).map((g) => (
                <span
                  key={g.id}
                  className="px-2.5 py-1 rounded-xl text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                >
                  {g.name}
                </span>
              ))}
              {uncheckedGroceries.length > 4 && (
                <span className="text-xs text-slate-400 self-center">
                  +{uncheckedGroceries.length - 4} more
                </span>
              )}
            </div>
          ) : (
            <div className="text-xs text-slate-400 py-1">
              Pantry cart is empty. Say "Order milk and bread" to add items.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
