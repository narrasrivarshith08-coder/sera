import React, { useState } from 'react';
import { Bell, Plus, Trash2, CheckCircle2, Circle, Clock } from 'lucide-react';
import { Reminder, ThemeConfig } from '../types';

interface RemindersSectionProps {
  reminders: Reminder[];
  themeConfig: ThemeConfig;
  onToggleReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
  onAddReminder: (task: string, time?: string) => void;
  onClearCompleted: () => void;
}

export const RemindersSection: React.FC<RemindersSectionProps> = ({
  reminders,
  themeConfig,
  onToggleReminder,
  onDeleteReminder,
  onAddReminder,
  onClearCompleted,
}) => {
  const [newTask, setNewTask] = useState('');
  const [newTime, setNewTime] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    onAddReminder(newTask.trim(), newTime.trim() || undefined);
    setNewTask('');
    setNewTime('');
    setIsAdding(false);
  };

  if (reminders.length === 0 && !isAdding) {
    return null;
  }

  const activeReminders = reminders.filter((r) => !r.completed);
  const completedReminders = reminders.filter((r) => r.completed);

  return (
    <div
      id="reminderContainer"
      className="w-full max-w-2xl mx-auto mt-3 rounded-2xl bg-slate-900/70 border border-slate-800 p-4 sm:p-5 shadow-lg backdrop-blur-md text-left"
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-amber-400" />
          <h3 className="text-sm sm:text-base font-bold text-slate-200">
            Saved Reminders ({activeReminders.length})
          </h3>
        </div>
        <div className="flex items-center gap-2">
          {completedReminders.length > 0 && (
            <button
              onClick={onClearCompleted}
              className="text-xs text-slate-400 hover:text-slate-200 transition-colors"
            >
              Clear Done
            </button>
          )}
          <button
            onClick={() => setIsAdding(!isAdding)}
            className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 font-semibold border border-slate-700 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isAdding ? 'Cancel' : 'New'}</span>
          </button>
        </div>
      </div>

      {/* Inline Quick Add Form */}
      {isAdding && (
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 mb-3 p-3 bg-slate-800/80 rounded-xl border border-slate-700">
          <input
            type="text"
            placeholder="e.g. Drink water and take blood pressure pill"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            className="flex-1 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-sky-400"
            autoFocus
          />
          <input
            type="text"
            placeholder="Time (e.g. 8:00 PM)"
            value={newTime}
            onChange={(e) => setNewTime(e.target.value)}
            className="w-full sm:w-36 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-sky-400"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-bold transition-all shadow"
          >
            Save
          </button>
        </form>
      )}

      {/* Reminder List Items */}
      <div id="reminderList" className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1">
        {reminders.map((reminder) => (
          <div
            key={reminder.id}
            className={`reminder-item flex items-center justify-between gap-3 p-3 rounded-xl border transition-all ${
              reminder.completed
                ? 'bg-slate-900/40 border-slate-800/60 opacity-60'
                : 'bg-slate-800/60 border-slate-700/60 hover:border-slate-600'
            }`}
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <button
                onClick={() => onToggleReminder(reminder.id)}
                className="text-slate-400 hover:text-sky-400 transition-colors shrink-0"
                title={reminder.completed ? 'Mark as active' : 'Mark as completed'}
              >
                {reminder.completed ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-400" />
                )}
              </button>
              <div className="flex flex-col min-w-0">
                <span
                  className={`text-sm font-medium break-words ${
                    reminder.completed ? 'line-through text-slate-400' : 'text-slate-100'
                  }`}
                >
                  {reminder.task}
                </span>
                {reminder.time && (
                  <div className="flex items-center gap-1 text-xs text-sky-400 font-semibold mt-0.5">
                    <Clock className="w-3 h-3" />
                    <span>{reminder.time}</span>
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={() => onDeleteReminder(reminder.id)}
              className="text-slate-500 hover:text-rose-400 p-1.5 rounded-lg hover:bg-slate-700/50 transition-colors shrink-0"
              title="Delete reminder"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
