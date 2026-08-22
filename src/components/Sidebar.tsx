import React from 'react';
import {
  Mic,
  Users,
  Bell,
  ShoppingCart,
  History,
  HeartPulse,
  Settings,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Sparkles,
  User,
  LogOut,
  LogIn,
} from 'lucide-react';
import { NavView, ThemeConfig, UserProfile } from '../types';

interface SidebarProps {
  currentView: NavView;
  onChangeView: (view: NavView) => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  themeConfig: ThemeConfig;
  userProfile: UserProfile;
  onOpenAuthModal: () => void;
  onOpenProfileModal: () => void;
  onEmergencyTrigger: () => void;
  activeRemindersCount: number;
  groceryItemsCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onChangeView,
  collapsed,
  onToggleCollapsed,
  themeConfig,
  userProfile,
  onOpenAuthModal,
  onOpenProfileModal,
  onEmergencyTrigger,
  activeRemindersCount,
  groceryItemsCount,
}) => {
  const isLight = themeConfig.colorMode === 'light';
  const isHighContrast = themeConfig.colorMode === 'high-contrast';

  const navItems = [
    {
      id: 'hub' as NavView,
      label: 'Assistant Hub',
      icon: Mic,
      description: 'Voice microphone & live answers',
    },
    {
      id: 'contacts' as NavView,
      label: 'Speed Contacts',
      icon: Users,
      description: 'Family & doctor voice dialing',
    },
    {
      id: 'reminders' as NavView,
      label: 'Reminders & Meds',
      icon: Bell,
      badge: activeRemindersCount > 0 ? activeRemindersCount : undefined,
      description: 'Daily schedule & medication alarms',
    },
    {
      id: 'groceries' as NavView,
      label: 'Groceries & Cart',
      icon: ShoppingCart,
      badge: groceryItemsCount > 0 ? groceryItemsCount : undefined,
      description: 'Voice shopping list & checkout',
    },
    {
      id: 'history' as NavView,
      label: 'Spoken Activity Log',
      icon: History,
      description: 'Past conversations & replay',
    },
    {
      id: 'health' as NavView,
      label: 'Health & Caregiver',
      icon: HeartPulse,
      description: 'Medical card & SOS hotline',
    },
    {
      id: 'settings' as NavView,
      label: 'Customizer & Theme',
      icon: Settings,
      description: 'Colors, voice speed & fonts',
    },
  ];

  return (
    <aside
      id="mainSidebar"
      className={`relative flex flex-col justify-between transition-all duration-300 border-r z-30 shrink-0 select-none ${
        collapsed ? 'w-20' : 'w-64 sm:w-72'
      } ${
        isHighContrast
          ? 'bg-black border-yellow-400 text-yellow-300'
          : isLight
          ? 'bg-white/90 backdrop-blur-xl border-slate-200/90 text-slate-800 shadow-sm'
          : 'bg-slate-900/90 backdrop-blur-xl border-slate-800/80 text-slate-200 shadow-xl'
      }`}
      style={{ minHeight: '100vh' }}
    >
      {/* Brand Header */}
      <div className="p-4 border-b flex items-center justify-between border-inherit">
        <div
          onClick={() => onChangeView('hub')}
          className="flex items-center gap-3 cursor-pointer overflow-hidden group"
          title="Go to Assistant Hub"
        >
          {themeConfig.logoUrl ? (
            <img
              src={themeConfig.logoUrl}
              alt="Logo"
              className="w-10 h-10 object-contain rounded-xl shrink-0 p-1 bg-slate-800/20 border border-slate-700/30"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          ) : (
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 shadow-md transition-transform group-hover:scale-105"
              style={{ backgroundColor: themeConfig.accentColor }}
            >
              <Sparkles className="w-5 h-5" />
            </div>
          )}

          {!collapsed && (
            <div className="flex flex-col min-w-0">
              <span
                className="text-xl font-extrabold tracking-wider truncate"
                style={{ color: isHighContrast ? '#facc15' : themeConfig.accentColor }}
              >
                {themeConfig.appName || 'SERA'}
              </span>
              <span className="text-[11px] font-medium text-slate-400 dark:text-slate-400 truncate">
                Voice Assistant
              </span>
            </div>
          )}
        </div>

        {/* Collapse button */}
        <button
          id="sidebar-toggle-collapse-btn"
          onClick={onToggleCollapsed}
          className={`p-1.5 rounded-xl border transition-colors ${
            isLight
              ? 'hover:bg-slate-100 border-slate-200 text-slate-600'
              : 'hover:bg-slate-800 border-slate-700/60 text-slate-400 hover:text-white'
          }`}
          title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation Items */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              id={`nav-${item.id}`}
              onClick={() => onChangeView(item.id)}
              className={`w-full flex items-center gap-3.5 px-3 py-3 rounded-2xl font-semibold text-sm transition-all text-left relative group ${
                isActive
                  ? isHighContrast
                    ? 'bg-yellow-400 text-black font-bold shadow-md'
                    : isLight
                    ? 'bg-sky-50 text-sky-700 shadow-sm border border-sky-200'
                    : 'bg-slate-800 text-white shadow-md border border-slate-700/80'
                  : isLight
                  ? 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'
              }`}
              title={item.label}
            >
              <div
                className={`p-2 rounded-xl shrink-0 transition-transform group-hover:scale-110 ${
                  isActive
                    ? isHighContrast
                      ? 'bg-black text-yellow-300'
                      : 'text-white'
                    : isLight
                    ? 'bg-slate-100 text-slate-600'
                    : 'bg-slate-800 text-slate-300'
                }`}
                style={
                  isActive && !isHighContrast
                    ? { backgroundColor: themeConfig.accentColor }
                    : undefined
                }
              >
                <Icon className="w-4 h-4" />
              </div>

              {!collapsed && (
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="font-bold truncate text-sm leading-tight">{item.label}</span>
                  <span
                    className={`text-[11px] truncate ${
                      isActive
                        ? isLight
                          ? 'text-sky-600 font-medium'
                          : 'text-slate-300'
                        : 'text-slate-400'
                    }`}
                  >
                    {item.description}
                  </span>
                </div>
              )}

              {item.badge !== undefined && (
                <span
                  className={`text-xs font-extrabold px-2 py-0.5 rounded-full shrink-0 ${
                    collapsed ? 'absolute top-1.5 right-1.5' : ''
                  } ${
                    isLight
                      ? 'bg-rose-500 text-white shadow-sm'
                      : 'bg-rose-500 text-white shadow-sm'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Footer Area: Emergency SOS & User Profile */}
      <div className="p-3 border-t space-y-2 border-inherit">
        {/* Emergency SOS Callout */}
        <button
          id="sidebar-emergency-btn"
          onClick={onEmergencyTrigger}
          className={`w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl font-extrabold text-xs tracking-wider uppercase transition-all shadow-md active:scale-95 ${
            isHighContrast
              ? 'bg-rose-500 text-black border-2 border-yellow-300'
              : 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/30'
          }`}
          title="One-Tap Emergency SOS Alert & Caregiver Dial"
        >
          <ShieldAlert className="w-4 h-4 shrink-0 animate-pulse" />
          {!collapsed && <span>Emergency SOS</span>}
        </button>

        {/* User Profile Card / Login Button */}
        {userProfile.isLoggedIn ? (
          <div
            onClick={onOpenProfileModal}
            className={`flex items-center gap-3 p-2.5 rounded-2xl cursor-pointer transition-all border ${
              isLight
                ? 'bg-slate-50 hover:bg-slate-100 border-slate-200'
                : 'bg-slate-800/80 hover:bg-slate-800 border-slate-700/70'
            }`}
            title="View & Edit Profile"
          >
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0 shadow"
              style={{ backgroundColor: userProfile.avatarColor || themeConfig.accentColor }}
            >
              {userProfile.name ? userProfile.name.charAt(0).toUpperCase() : 'U'}
            </div>

            {!collapsed && (
              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-xs font-bold truncate">{userProfile.name}</span>
                <span className="text-[10px] text-slate-400 capitalize truncate">
                  {userProfile.role} &bull; {userProfile.city}
                </span>
              </div>
            )}
          </div>
        ) : (
          <button
            id="sidebar-login-btn"
            onClick={onOpenAuthModal}
            className={`w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
              isLight
                ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            {!collapsed && <span>Sign In / Profile</span>}
          </button>
        )}
      </div>
    </aside>
  );
};
