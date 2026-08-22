import React, { useState } from 'react';
import { Bell, Check, Trash2, Plus, Clock, Pill, Calendar, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Reminder, ThemeConfig } from '../../types';

interface RemindersViewProps {
  reminders: Reminder[];
  themeConfig: ThemeConfig;
  onToggleReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
  onAddReminder: (task: string, time?: string, category?: Reminder['category']) => void;
  onClearCompleted: () => void;
}

export const RemindersView: React.FC<RemindersViewProps> = ({
  reminders,
  themeConfig,
  onToggleReminder,
  onDeleteReminder,
  onAddReminder,
  onClearCompleted,
}) => {
  const isLight = themeConfig.colorMode === 'light';
  const isHighContrast = themeConfig.colorMode === 'high-contrast';

  const [newTask, setNewTask] = useState('');
  const [newTime, setNewTime] = useState('');
  const [newCategory, setNewCategory] = useState<Reminder['category']>('medication');
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    onAddReminder(newTask.trim(), newTime.trim() || 'Today', newCategory);
    setNewTask('');
    setNewTime('');
  };

  const filteredReminders = reminders.filter((r) => {
    if (filter === 'pending') return !r.completed;
    if (filter === 'completed') return r.completed;
    return true;
  });

  const completedCount = reminders.filter((r) => r.completed).length;
  const pendingCount = reminders.filter((r) => !r.completed).length;

  return (
    <div className="w-full flex flex-col gap-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Reminders & Daily Schedule</h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Say "Remind me to take blood pressure pill at 8 PM" or schedule tasks below.
          </p>
        </div>

        {completedCount > 0 && (
          <button
            onClick={onClearCompleted}
            className="text-xs font-bold text-slate-400 hover:text-rose-400 transition-colors self-start sm:self-auto"
          >
            Clear Completed ({completedCount})
          </button>
        )}
      </div>

      {/* Quick Add Bar */}
      <form
        onSubmit={handleAdd}
        className={`p-4 rounded-3xl border flex flex-col sm:flex-row gap-3 shadow-md ${
          isHighContrast
            ? 'bg-black border-yellow-400'
            : isLight
            ? 'bg-white border-slate-200 shadow-slate-200/50'
            : 'bg-slate-900 border-slate-800'
        }`}
      >
        <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-2xl bg-slate-500/10 border border-slate-500/20">
          <Pill className="w-4 h-4 text-sky-400 shrink-0" />
          <input
            type="text"
            required
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="e.g. Take morning calcium pill..."
            className="w-full bg-transparent text-sm focus:outline-none"
          />
        </div>

        <div className="w-full sm:w-48 flex items-center gap-2 px-3 py-2 rounded-2xl bg-slate-500/10 border border-slate-500/20">
          <Clock className="w-4 h-4 text-amber-400 shrink-0" />
          <input
            type="text"
            value={newTime}
            onChange={(e) => setNewTime(e.target.value)}
            placeholder="Time (e.g. 8:00 AM)"
            className="w-full bg-transparent text-sm focus:outline-none"
          />
        </div>

        <button
          type="submit"
          className="px-6 py-2.5 rounded-2xl text-white font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
          style={{ backgroundColor: themeConfig.accentColor }}
        >
          <Plus className="w-4 h-4" />
          <span>Add Reminder</span>
        </button>
      </form>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border ${
            filter === 'all'
              ? 'bg-sky-600 text-white border-sky-400 shadow-sm'
              : 'bg-slate-500/10 text-slate-400 border-transparent hover:text-slate-200'
          }`}
        >
          All ({reminders.length})
        </button>
        <button
          onClick={() => setFilter('pending')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border ${
            filter === 'pending'
              ? 'bg-sky-600 text-white border-sky-400 shadow-sm'
              : 'bg-slate-500/10 text-slate-400 border-transparent hover:text-slate-200'
          }`}
        >
          Pending ({pendingCount})
        </button>
        <button
          onClick={() => setFilter('completed')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border ${
            filter === 'completed'
              ? 'bg-sky-600 text-white border-sky-400 shadow-sm'
              : 'bg-slate-500/10 text-slate-400 border-transparent hover:text-slate-200'
          }`}
        >
          Completed ({completedCount})
        </button>
      </div>

      {/* Reminders List */}
      <div className="space-y-3">
        {filteredReminders.map((reminder) => (
          <div
            key={reminder.id}
            onClick={() => onToggleReminder(reminder.id)}
            className={`p-4 sm:p-5 rounded-3xl border flex items-center justify-between gap-4 cursor-pointer transition-all hover:scale-[1.005] group ${
              reminder.completed
                ? isLight
                  ? 'bg-slate-100/70 border-slate-200 opacity-60'
                  : 'bg-slate-900/40 border-slate-800/60 opacity-50'
                : isHighContrast
                ? 'bg-black border-yellow-400'
                : isLight
                ? 'bg-white border-slate-200 shadow-sm hover:border-sky-300'
                : 'bg-slate-900/90 border-slate-800 shadow-lg hover:border-slate-700'
            }`}
          >
            <div className="flex items-center gap-4 flex-1">
              <div
                className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all ${
                  reminder.completed
                    ? 'bg-emerald-500 border-emerald-500 text-white'
                    : 'border-slate-500 group-hover:border-sky-400'
                }`}
              >
                {reminder.completed && <Check className="w-4 h-4" />}
              </div>

              <div className="flex flex-col">
                <span
                  className={`font-extrabold text-sm sm:text-base ${
                    reminder.completed ? 'line-through text-slate-500' : ''
                  }`}
                >
                  {reminder.task.replace(/\bdoctor\b/gi, 'Doctor')}
                </span>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs font-semibold text-amber-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {reminder.time || 'Today'}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onDeleteReminder(reminder.id);
              }}
              className="opacity-0 group-hover:opacity-100 p-2 text-slate-500 hover:text-rose-400 transition-opacity"
              title="Delete Reminder"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}

        {filteredReminders.length === 0 && (
          <div className="py-12 text-center text-slate-400 text-sm">
            No reminders in this view. Say "Remind me to take my vitamins" to set one!
          </div>
        )}
      </div>
    </div>
  );
};
