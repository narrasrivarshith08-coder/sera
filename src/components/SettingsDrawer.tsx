import React from 'react';
import { Palette, X, Sparkles, Volume2, Type, Sliders, RotateCcw, Check, Sun, Moon, Eye } from 'lucide-react';
import { ThemeConfig, ColorMode } from '../types';

interface SettingsDrawerProps {
  isOpen: boolean;
  themeConfig: ThemeConfig;
  availableVoices: SpeechSynthesisVoice[];
  onClose: () => void;
  onUpdateTheme: (updates: Partial<ThemeConfig>) => void;
  onResetDefaults: () => void;
}

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  isOpen,
  themeConfig,
  availableVoices,
  onClose,
  onUpdateTheme,
  onResetDefaults,
}) => {
  if (!isOpen) return null;

  const isLight = themeConfig.colorMode === 'light';
  const isHighContrast = themeConfig.colorMode === 'high-contrast';

  const colorPresets = [
    { label: 'Sky Blue (Default)', value: '#38bdf8' },
    { label: 'Emerald Green', value: '#10b981' },
    { label: 'Royal Purple', value: '#a855f7' },
    { label: 'Sunset Amber', value: '#f59e0b' },
    { label: 'Rose Pink', value: '#f43f5e' },
    { label: 'Bright Yellow', value: '#eab308' },
    { label: 'Cyan Teal', value: '#06b6d4' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        id="settingsDrawer"
        className={`w-full max-w-md border-l h-full p-6 shadow-2xl flex flex-col justify-between overflow-y-auto ${
          isHighContrast
            ? 'bg-black border-yellow-400 text-yellow-300'
            : isLight
            ? 'bg-white border-slate-200 text-slate-900 shadow-slate-300/50'
            : 'bg-slate-900 border-slate-700 text-slate-100 shadow-black/80'
        }`}
      >
        <div className="flex flex-col gap-5">
          {/* Header */}
          <div className="flex items-center justify-between border-b pb-3 border-inherit">
            <div className="flex items-center gap-2">
              <Palette className="w-5 h-5" style={{ color: themeConfig.accentColor }} />
              <h3 className="text-xl font-extrabold">App Customizer</h3>
            </div>
            <button
              id="close-drawer-btn"
              onClick={onClose}
              className="p-1 rounded-full hover:bg-slate-500/20 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Theme Mode Selector (Dark, Light, High-Contrast) */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Theme Mode
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onUpdateTheme({ colorMode: 'light' })}
                className={`py-2.5 px-3 rounded-2xl flex items-center justify-center gap-2 text-xs font-bold border transition-all ${
                  themeConfig.colorMode === 'light'
                    ? 'bg-sky-600 text-white border-sky-400 shadow'
                    : 'bg-slate-500/10 text-slate-300 border-slate-500/20 hover:text-white'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>Light</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdateTheme({ colorMode: 'dark' })}
                className={`py-2.5 px-3 rounded-2xl flex items-center justify-center gap-2 text-xs font-bold border transition-all ${
                  themeConfig.colorMode === 'dark'
                    ? 'bg-sky-600 text-white border-sky-400 shadow'
                    : 'bg-slate-500/10 text-slate-300 border-slate-500/20 hover:text-white'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>Dark</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdateTheme({ colorMode: 'high-contrast' })}
                className={`py-2.5 px-3 rounded-2xl flex items-center justify-center gap-2 text-xs font-bold border transition-all ${
                  themeConfig.colorMode === 'high-contrast'
                    ? 'bg-yellow-400 text-black border-yellow-300 shadow font-extrabold'
                    : 'bg-slate-500/10 text-slate-300 border-slate-500/20 hover:text-white'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Contrast</span>
              </button>
            </div>
          </div>

          {/* 1. App Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
              App Name
            </label>
            <input
              type="text"
              id="editName"
              value={themeConfig.appName}
              onChange={(e) => onUpdateTheme({ appName: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-slate-500/10 border border-slate-500/20 text-sm focus:outline-none focus:border-sky-400 font-semibold"
              placeholder="e.g. SERA"
            />
          </div>

          {/* 2. Tagline */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Tagline
            </label>
            <input
              type="text"
              id="editTagline"
              value={themeConfig.appTagline}
              onChange={(e) => onUpdateTheme({ appTagline: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-slate-500/10 border border-slate-500/20 text-sm focus:outline-none focus:border-sky-400"
              placeholder="e.g. Making technology as simple as speaking."
            />
          </div>

          {/* 3. Logo Image URL */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Logo Image URL
            </label>
            <input
              type="text"
              id="editLogo"
              value={themeConfig.logoUrl}
              onChange={(e) => onUpdateTheme({ logoUrl: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-slate-500/10 border border-slate-500/20 text-xs focus:outline-none focus:border-sky-400 font-mono"
              placeholder="https://api.iconify.design/heroicons:sparkles-solid.svg?color=%2338bdf8"
            />
          </div>

          {/* 4. Accent Glow Color & Presets */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Accent Glow Color
            </label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                id="editColor"
                value={themeConfig.accentColor}
                onChange={(e) => onUpdateTheme({ accentColor: e.target.value })}
                className="w-12 h-10 rounded-xl bg-slate-800 border border-slate-700 cursor-pointer p-1"
              />
              <span className="text-sm font-mono font-semibold">
                {themeConfig.accentColor}
              </span>
            </div>

            {/* Quick Color Presets */}
            <div className="flex flex-wrap gap-1.5 mt-1">
              {colorPresets.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => onUpdateTheme({ accentColor: c.value })}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-500/10 border border-slate-500/20 hover:border-slate-400 transition-all"
                >
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: c.value }}
                  />
                  <span>{c.label.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 5. Accessibility Font Size */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Display Text Size (Senior-Friendly)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['normal', 'large', 'xlarge'] as const).map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => onUpdateTheme({ fontSize: size })}
                  className={`py-2 rounded-xl text-xs font-bold border capitalize transition-all ${
                    themeConfig.fontSize === size
                      ? 'bg-sky-600 text-white border-sky-400 shadow'
                      : 'bg-slate-500/10 text-slate-300 border-slate-500/20 hover:text-white'
                  }`}
                >
                  {size === 'normal' ? 'Standard' : size === 'large' ? 'Large' : 'Extra Large'}
                </button>
              ))}
            </div>
          </div>

          {/* 6. Speech Rate & Voice Settings */}
          <div className="flex flex-col gap-3 p-3.5 bg-slate-500/10 rounded-2xl border border-slate-500/20">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider">
                Spoken Voice Speed
              </span>
              <span className="text-xs font-mono font-bold text-sky-400">
                {themeConfig.speechRate}x
              </span>
            </div>
            <input
              type="range"
              min="0.7"
              max="1.3"
              step="0.05"
              value={themeConfig.speechRate}
              onChange={(e) => onUpdateTheme({ speechRate: parseFloat(e.target.value) })}
              className="w-full accent-sky-400 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-semibold px-1">
              <span>Slower (Senior Clear)</span>
              <span>Normal</span>
              <span>Faster</span>
            </div>

            {availableVoices.length > 0 && (
              <div className="flex flex-col gap-1 mt-1">
                <label className="text-xs font-bold text-slate-400">Speech Voice</label>
                <select
                  value={themeConfig.selectedVoiceURI}
                  onChange={(e) => onUpdateTheme({ selectedVoiceURI: e.target.value })}
                  className="px-2.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-sky-400"
                >
                  <option value="">Default System Voice</option>
                  {availableVoices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* 7. Sound Effects & Gemini Brain Toggles */}
          <div className="flex flex-col gap-2">
            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-500/10 border border-slate-500/20 cursor-pointer">
              <span className="text-xs font-semibold">
                Tactile Audio Chimes & Sound Effects
              </span>
              <input
                type="checkbox"
                checked={themeConfig.soundEffectsEnabled}
                onChange={(e) => onUpdateTheme({ soundEffectsEnabled: e.target.checked })}
                className="w-4 h-4 rounded text-sky-500 bg-slate-900 border-slate-700"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-500/10 border border-slate-500/20 cursor-pointer">
              <div className="flex flex-col">
                <span className="text-xs font-semibold">
                  Gemini 3.7 Flash AI Intelligence
                </span>
                <span className="text-[10px] text-slate-400">
                  Enables smart context & compassionate answers
                </span>
              </div>
              <input
                type="checkbox"
                checked={themeConfig.useGeminiBrain}
                onChange={(e) => onUpdateTheme({ useGeminiBrain: e.target.checked })}
                className="w-4 h-4 rounded text-sky-500 bg-slate-900 border-slate-700"
              />
            </label>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex items-center justify-between border-t border-inherit pt-4 mt-6">
          <button
            onClick={onResetDefaults}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-all shadow"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
