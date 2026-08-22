import React from 'react';
import { Sparkles, PhoneCall, Sliders, Type, Sun, Moon, Keyboard } from 'lucide-react';
import { ThemeConfig } from '../types';

interface HeaderProps {
  themeConfig: ThemeConfig;
  onOpenSettings: () => void;
  onOpenContacts: () => void;
  onOpenManualInput: () => void;
  onEmergencyTrigger: () => void;
  onChangeFontSize: (size: 'normal' | 'large' | 'xlarge') => void;
  onToggleHighContrast: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  themeConfig,
  onOpenSettings,
  onOpenContacts,
  onOpenManualInput,
  onEmergencyTrigger,
  onChangeFontSize,
  onToggleHighContrast,
}) => {
  return (
    <header className="w-full max-w-4xl mx-auto flex flex-col items-center gap-3 pt-2 pb-1" id="appHeader">
      {/* Top Bar with quick accessibility & utility controls */}
      <div className="w-full flex items-center justify-between gap-2 px-2">
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Font Size Selector for Accessibility */}
          <div className="flex items-center bg-slate-800/80 border border-slate-700/60 rounded-xl p-0.5 text-xs font-semibold text-slate-300">
            <button
              id="font-size-normal"
              onClick={() => onChangeFontSize('normal')}
              className={`px-2 py-1 rounded-lg transition-all ${
                themeConfig.fontSize === 'normal'
                  ? 'bg-slate-700 text-white font-bold shadow-sm'
                  : 'hover:text-white'
              }`}
              title="Normal Text Size"
            >
              A
            </button>
            <button
              id="font-size-large"
              onClick={() => onChangeFontSize('large')}
              className={`px-2.5 py-1 rounded-lg transition-all text-sm ${
                themeConfig.fontSize === 'large'
                  ? 'bg-slate-700 text-white font-bold shadow-sm'
                  : 'hover:text-white'
              }`}
              title="Large Text Size for Easier Reading"
            >
              A+
            </button>
            <button
              id="font-size-xlarge"
              onClick={() => onChangeFontSize('xlarge')}
              className={`px-3 py-1 rounded-lg transition-all text-base ${
                themeConfig.fontSize === 'xlarge'
                  ? 'bg-slate-700 text-white font-bold shadow-sm'
                  : 'hover:text-white'
              }`}
              title="Extra Large Text for Seniors"
            >
              A++
            </button>
          </div>

          {/* High Contrast Toggle */}
          <button
            id="high-contrast-toggle"
            onClick={onToggleHighContrast}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
              themeConfig.highContrast
                ? 'bg-yellow-400 text-black border-yellow-300 font-bold'
                : 'bg-slate-800/80 border-slate-700/60 text-slate-300 hover:text-white'
            }`}
            title="Toggle High Contrast Mode"
          >
            {themeConfig.highContrast ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">Contrast</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {/* Keyboard Manual Input Button */}
          <button
            id="open-manual-input-btn"
            onClick={onOpenManualInput}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 border border-slate-700/60 text-slate-200 text-xs font-semibold transition-all shadow-sm"
            title="Type a command manually"
          >
            <Keyboard className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden sm:inline">Type</span>
          </button>

          {/* Emergency SOS Button */}
          <button
            id="emergency-sos-btn"
            onClick={onEmergencyTrigger}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-600/90 hover:bg-rose-500 text-white text-xs font-bold transition-all shadow-md hover:shadow-rose-500/30 active:scale-95 animate-pulse"
            title="Quick Emergency Alert / Call Doctor & Family"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>SOS Help</span>
          </button>
        </div>
      </div>

      {/* Main App Brand & Tagline */}
      <div className="flex flex-col items-center gap-2 mt-1">
        <div className="flex items-center gap-3">
          {themeConfig.logoUrl ? (
            <img
              id="appLogo"
              src={themeConfig.logoUrl}
              alt="App Logo"
              className="w-11 h-11 object-contain rounded-xl shadow-md p-1 bg-slate-800/60 border border-slate-700/50"
              onError={(e) => {
                // Fallback to sparkles if broken url
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          ) : (
            <div className="w-11 h-11 rounded-xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-sky-400 shadow-md">
              <Sparkles className="w-6 h-6" />
            </div>
          )}
          <h1
            id="appName"
            className="text-4xl sm:text-5xl font-extrabold tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-sky-300 drop-shadow-sm"
            style={{
              backgroundImage: `linear-gradient(135deg, #ffffff 30%, ${themeConfig.accentColor} 100%)`,
            }}
          >
            {themeConfig.appName || 'SERA'}
          </h1>
        </div>
        <p
          id="appTagline"
          className="text-sm sm:text-base text-slate-300 font-medium max-w-md text-center px-4"
        >
          {themeConfig.appTagline || 'Making technology as simple as speaking.'}
        </p>
      </div>
    </header>
  );
};
