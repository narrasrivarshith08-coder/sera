import React, { useState, useEffect } from 'react';
import {
  Sun,
  Moon,
  SunMoon,
  Eye,
  Type,
  Bell,
  Keyboard,
  Settings,
  Sparkles,
  User,
  ShieldAlert,
  CloudSun,
  Menu,
} from 'lucide-react';
import { ThemeConfig, UserProfile, FontSize, ColorMode, AppNotification } from '../types';

interface TopNavProps {
  themeConfig: ThemeConfig;
  userProfile: UserProfile;
  notifications: AppNotification[];
  onToggleSidebarMobile: () => void;
  onOpenSettings: () => void;
  onOpenAuthModal: () => void;
  onOpenProfileModal: () => void;
  onOpenManualInput: () => void;
  onEmergencyTrigger: () => void;
  onChangeColorMode: (mode: ColorMode) => void;
  onChangeFontSize: (size: FontSize) => void;
  onMarkNotificationsRead: () => void;
  onClearNotification: (id: string) => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  themeConfig,
  userProfile,
  notifications,
  onToggleSidebarMobile,
  onOpenSettings,
  onOpenAuthModal,
  onOpenProfileModal,
  onOpenManualInput,
  onEmergencyTrigger,
  onChangeColorMode,
  onChangeFontSize,
  onMarkNotificationsRead,
  onClearNotification,
}) => {
  const isLight = themeConfig.colorMode === 'light';
  const isHighContrast = themeConfig.colorMode === 'high-contrast';

  const [currentTime, setCurrentTime] = useState<string>('');
  const [currentDate, setCurrentDate] = useState<string>('');
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      );
      setCurrentDate(
        now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 10000);
    return () => clearInterval(interval);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header
      id="topNavbar"
      className={`w-full px-4 sm:px-6 py-3 border-b flex items-center justify-between gap-3 select-none transition-colors duration-200 ${
        isHighContrast
          ? 'bg-black border-yellow-400 text-yellow-300'
          : isLight
          ? 'bg-white/80 backdrop-blur-md border-slate-200/80 text-slate-800'
          : 'bg-slate-900/80 backdrop-blur-md border-slate-800/80 text-slate-100'
      }`}
    >
      {/* Left: Mobile Toggle & Personalized Greeting */}
      <div className="flex items-center gap-3">
        <button
          id="mobile-sidebar-toggle-btn"
          onClick={onToggleSidebarMobile}
          className={`md:hidden p-2 rounded-xl border transition-colors ${
            isLight
              ? 'border-slate-200 text-slate-700 bg-slate-100'
              : 'border-slate-700 text-slate-200 bg-slate-800'
          }`}
          title="Open Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-sm sm:text-base tracking-tight">
              {userProfile.isLoggedIn
                ? `Hello, ${userProfile.name}`
                : `Welcome to ${themeConfig.appName}`}
            </span>
            {userProfile.isLoggedIn && (
              <span
                className="hidden sm:inline-block text-[10px] uppercase font-bold px-2 py-0.5 rounded-full"
                style={{
                  backgroundColor: `${themeConfig.accentColor}20`,
                  color: isHighContrast ? '#facc15' : themeConfig.accentColor,
                }}
              >
                {userProfile.role}
              </span>
            )}
          </div>
          <span className="text-xs text-slate-400 truncate hidden sm:inline">
            {themeConfig.appTagline}
          </span>
        </div>
      </div>

      {/* Center: Live Senior-Friendly Clock & Weather */}
      <div className="hidden lg:flex items-center gap-3 px-4 py-1.5 rounded-2xl border bg-slate-500/5 border-slate-500/10">
        <div className="text-right">
          <div className="text-base font-extrabold font-mono tracking-tight leading-none">
            {currentTime}
          </div>
          <div className="text-[11px] font-semibold text-slate-400">{currentDate}</div>
        </div>

        <div className="h-6 w-[1px] bg-slate-500/20" />

        <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-500">
          <CloudSun className="w-4 h-4" />
          <span>22°C Sunny</span>
        </div>
      </div>

      {/* Right Controls: Font Scaling, Theme Switcher, Notifications, Profile */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* Dark / Light / High-Contrast Mode Toggle */}
        <div
          className={`flex items-center p-1 rounded-xl border ${
            isLight
              ? 'bg-slate-100 border-slate-200'
              : 'bg-slate-800/90 border-slate-700/80'
          }`}
          title="Switch Color Theme"
        >
          <button
            id="theme-light-btn"
            onClick={() => onChangeColorMode('light')}
            className={`p-1.5 rounded-lg text-xs font-bold transition-all ${
              themeConfig.colorMode === 'light'
                ? 'bg-white text-sky-600 shadow-sm'
                : 'text-slate-400 hover:text-slate-100'
            }`}
            title="Light Mode"
          >
            <Sun className="w-4 h-4" />
          </button>
          <button
            id="theme-dark-btn"
            onClick={() => onChangeColorMode('dark')}
            className={`p-1.5 rounded-lg text-xs font-bold transition-all ${
              themeConfig.colorMode === 'dark'
                ? 'bg-slate-700 text-sky-400 shadow-sm'
                : 'text-slate-400 hover:text-slate-100'
            }`}
            title="Dark Mode"
          >
            <Moon className="w-4 h-4" />
          </button>
          <button
            id="theme-highcontrast-btn"
            onClick={() => onChangeColorMode('high-contrast')}
            className={`p-1.5 rounded-lg text-xs font-bold transition-all ${
              themeConfig.colorMode === 'high-contrast'
                ? 'bg-yellow-400 text-black shadow-sm'
                : 'text-slate-400 hover:text-slate-100'
            }`}
            title="High Contrast Mode"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>

        {/* Font Size Adjuster (A, A+, A++) */}
        <div
          className={`hidden sm:flex items-center p-1 rounded-xl border ${
            isLight
              ? 'bg-slate-100 border-slate-200'
              : 'bg-slate-800/90 border-slate-700/80'
          }`}
          title="Accessibility Font Size"
        >
          {(['normal', 'large', 'xlarge'] as FontSize[]).map((size) => (
            <button
              key={size}
              id={`font-size-${size}-btn`}
              onClick={() => onChangeFontSize(size)}
              className={`px-2 py-1 rounded-lg text-xs font-bold transition-all ${
                themeConfig.fontSize === size
                  ? isLight
                    ? 'bg-white text-sky-600 shadow-sm'
                    : 'bg-slate-700 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {size === 'normal' ? 'A' : size === 'large' ? 'A+' : 'A++'}
            </button>
          ))}
        </div>

        {/* Type / Keyboard Command */}
        <button
          id="keyboard-prompt-btn"
          onClick={onOpenManualInput}
          className={`p-2 rounded-xl border transition-all ${
            isLight
              ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
              : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
          }`}
          title="Type a message or command (for quiet environments)"
        >
          <Keyboard className="w-4 h-4" />
        </button>

        {/* Notification Center */}
        <div className="relative">
          <button
            id="notifications-toggle-btn"
            onClick={() => {
              setIsNotifOpen(!isNotifOpen);
              if (!isNotifOpen) onMarkNotificationsRead();
            }}
            className={`relative p-2 rounded-xl border transition-all ${
              isLight
                ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
            }`}
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white font-bold text-[10px] rounded-full flex items-center justify-center animate-bounce">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown Panel */}
          {isNotifOpen && (
            <div
              className={`absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl p-4 shadow-2xl border z-50 animate-in fade-in zoom-in-95 duration-150 ${
                isHighContrast
                  ? 'bg-black border-yellow-400 text-yellow-300'
                  : isLight
                  ? 'bg-white border-slate-200 text-slate-800 shadow-slate-200/50'
                  : 'bg-slate-900 border-slate-700 text-slate-100 shadow-black/80'
              }`}
            >
              <div className="flex items-center justify-between pb-3 border-b border-inherit">
                <span className="font-extrabold text-sm">Notifications & Reminders</span>
                <button
                  onClick={() => setIsNotifOpen(false)}
                  className="text-xs text-slate-400 hover:text-slate-100"
                >
                  Close
                </button>
              </div>

              <div className="max-h-64 overflow-y-auto divide-y divide-inherit py-2 space-y-1">
                {notifications.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-400">
                    No new notifications
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className="py-2.5 flex items-start justify-between gap-2 text-xs"
                    >
                      <div className="flex flex-col gap-0.5">
                        <span className="font-bold">{notif.title}</span>
                        <span className="text-slate-400">{notif.message}</span>
                        <span className="text-[10px] text-slate-500 font-mono mt-1">
                          {notif.time}
                        </span>
                      </div>
                      <button
                        onClick={() => onClearNotification(notif.id)}
                        className="text-[10px] text-slate-400 hover:text-rose-400 px-1.5 py-0.5"
                      >
                        Dismiss
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Avatar Button */}
        {userProfile.isLoggedIn ? (
          <button
            id="top-profile-btn"
            onClick={onOpenProfileModal}
            className="flex items-center gap-2 p-1.5 rounded-xl border border-transparent hover:border-slate-500/30 transition-all"
            title="Account & Health Profile"
          >
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center text-white font-bold text-xs shadow"
              style={{ backgroundColor: userProfile.avatarColor || themeConfig.accentColor }}
            >
              {userProfile.name.charAt(0).toUpperCase()}
            </div>
          </button>
        ) : (
          <button
            id="top-login-btn"
            onClick={onOpenAuthModal}
            className="px-3 py-1.5 rounded-xl text-xs font-bold text-white shadow-md hover:brightness-110 active:scale-95 transition-all"
            style={{ backgroundColor: themeConfig.accentColor }}
          >
            Sign In
          </button>
        )}
      </div>
    </header>
  );
};
