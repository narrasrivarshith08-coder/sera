/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ThemeConfig,
  UserProfile,
  Contact,
  Reminder,
  GroceryItem,
  HistoryItem,
  AppNotification,
  NavView,
  ColorMode,
  FontSize,
  AssistantProcessResult,
} from './types';
import { useSpeechEngine } from './hooks/useSpeechEngine';
import { Sidebar } from './components/Sidebar';
import { TopNav } from './components/TopNav';
import { AssistantHubView } from './components/views/AssistantHubView';
import { ContactsView } from './components/views/ContactsView';
import { RemindersView } from './components/views/RemindersView';
import { GroceriesView } from './components/views/GroceriesView';
import { HistoryView } from './components/views/HistoryView';
import { HealthProfileView } from './components/views/HealthProfileView';
import { SettingsDrawer } from './components/SettingsDrawer';
import { AuthModal } from './components/AuthModal';
import { ProfileModal } from './components/ProfileModal';
import { CallModal } from './components/CallModal';
import { ManualInputModal } from './components/ManualInputModal';
import { playSuccessChime, playEmergencyAlarm } from './utils/audioFeedback';
import {
  auth,
  onAuthStateChanged,
  fbSignOut,
  fetchUserProfileFromCloud,
  saveUserProfileToCloud,
  saveUserDataToCloud,
  loadUserDataFromCloud,
} from './lib/firebase';

const DEFAULT_THEME: ThemeConfig = {
  appName: 'SERA',
  appTagline: 'Making technology as simple as speaking.',
  logoUrl: 'https://api.iconify.design/heroicons:sparkles-solid.svg?color=%2338bdf8',
  accentColor: '#38bdf8',
  colorMode: 'dark',
  fontSize: 'normal',
  speechRate: 0.9,
  speechPitch: 1.0,
  selectedVoiceURI: '',
  soundEffectsEnabled: true,
  useGeminiBrain: true,
};

const DEFAULT_USER_PROFILE: UserProfile = {
  id: 'user_margaret',
  name: 'Margaret Henderson',
  email: 'margaret.h@example.com',
  phone: '(555) 234-5678',
  role: 'senior',
  avatar: '',
  avatarColor: '#38bdf8',
  emergencyContactName: 'Daughter (Sarah)',
  emergencyContactPhone: '(555) 987-6543',
  medicalNotes: 'Take morning blood pressure medication with food. Penicillin allergy.',
  city: 'Boston, MA',
  isLoggedIn: true,
};

const DEFAULT_CONTACTS: Contact[] = [
  { id: '1', name: 'Daughter (Sarah)', relation: 'daughter', phone: '1234567890', avatarColor: '#38bdf8' },
  { id: '2', name: 'Son (David)', relation: 'son', phone: '0987654321', avatarColor: '#818cf8' },
  { id: '3', name: 'Dr. Williams', relation: 'doctor', phone: '1122334455', avatarColor: '#ef4444', isEmergency: true },
  { id: '4', name: 'Caregiver (Elena)', relation: 'caregiver', phone: '9988776655', avatarColor: '#10b981', isEmergency: true },
];

const DEFAULT_REMINDERS: Reminder[] = [
  {
    id: 'r1',
    task: "Doctor's Appointment",
    time: '10:30 AM',
    category: 'appointment',
    createdAt: new Date().toISOString(),
    completed: false,
    priority: 'high',
  },
  {
    id: 'r2',
    task: 'Take morning blood pressure medication',
    time: '8:00 AM',
    category: 'medication',
    createdAt: new Date().toISOString(),
    completed: false,
    priority: 'high',
  },
  {
    id: 'r3',
    task: 'Afternoon garden walk & hydration',
    time: '2:30 PM',
    category: 'daily',
    createdAt: new Date().toISOString(),
    completed: false,
  },
];

const DEFAULT_GROCERIES: GroceryItem[] = [
  { id: 'g1', name: 'Almond Milk', quantity: '1 gallon', category: 'dairy', checked: false, addedAt: new Date().toISOString() },
  { id: 'g2', name: 'Whole wheat bread', quantity: '1 loaf', category: 'bakery', checked: false, addedAt: new Date().toISOString() },
  { id: 'g3', name: 'Fresh Bananas', quantity: '1 bunch', category: 'produce', checked: false, addedAt: new Date().toISOString() },
];

const DEFAULT_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif_1',
    title: 'Welcome to SERA',
    message: 'Press Space, tap Speak, or click quick prompts to interact.',
    time: 'Just now',
    type: 'system',
    read: false,
  },
  {
    id: 'notif_2',
    title: 'Appointment Reminder',
    message: "Doctor's Appointment scheduled for 10:30 AM.",
    time: 'Today',
    type: 'reminder',
    read: false,
  },
];

const FASTAPI_ERROR_MESSAGE = 'Sorry, I could not connect right now. Please try again.';

function mapBackendResponse(payload: Record<string, unknown>): AssistantProcessResult {
  const backendTask = String(payload.task ?? payload.action ?? payload.type ?? 'answer').toLowerCase();
  const details = payload.details && typeof payload.details === 'object'
    ? payload.details as Record<string, unknown>
    : undefined;
  const actionType: AssistantProcessResult['actionType'] =
    backendTask === 'grocery_order' || backendTask === 'grocery' ? 'GROCERY' :
    backendTask === 'train_search' || backendTask === 'bus_search' || backendTask === 'travel' ? 'TRAVEL' :
    backendTask === 'reminder' ? 'REMINDER' :
    backendTask === 'message' ? 'CALL' :
    backendTask === 'emergency_sos' || backendTask === 'emergency' ? 'EMERGENCY' :
    backendTask === 'medical_report' ? 'ANSWER' :
    backendTask === 'call' ? 'CALL' :
    'ANSWER';

  const rawItems = payload.items ?? details?.items ?? payload.grocery_items ?? payload.products;
  const items = Array.isArray(rawItems)
    ? rawItems.map((item) => typeof item === 'string' ? item : String((item as Record<string, unknown>)?.name ?? item))
    : undefined;

  return {
    success: payload.success !== false,
    source: 'fastapi',
    actionType,
    spokenText: String(payload.spokenText ?? payload.spoken_text ?? payload.response ?? payload.message ?? 'I am ready to help.'),
    targetName: payload.targetName as string | undefined ?? payload.target_name as string | undefined,
    phoneNumber: payload.phoneNumber as string | undefined ?? payload.phone_number as string | undefined,
    task: actionType === 'REMINDER'
      ? (details?.task as string | undefined) ?? (details?.reminder_text as string | undefined)
      : undefined,
    date: details?.date as string | undefined,
    time: (details?.time as string | undefined) ?? (payload.reminder_time as string | undefined),
    items,
    destination: payload.destination as string | undefined,
    mode: payload.mode as string | undefined ?? backendTask.replace('_search', ''),
    emergency: actionType === 'EMERGENCY' || payload.emergency === true,
  };
}

// Combines a reminder's date and time into one phrase, e.g. "tomorrow at 6 PM".
function formatReminderSchedule(date?: string, time?: string): string {
  const pieces = [date, time ? `at ${time}` : undefined].filter(Boolean) as string[];
  return pieces.join(' ');
}

const REMINDER_TIME_PATTERN = /^(?:at\s+)?(\d{1,2}(?::\d{2})?\s*(?:a\.m\.|p\.m\.|am|pm))$/i;
const REMINDER_DATE_PATTERN =
  /^(day after tomorrow|tomorrow|today|tonight|on\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday))$/i;
const REMINDER_DATE_TIME_PATTERN =
  /^(day after tomorrow|tomorrow|today|tonight|on\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday))\s+(?:at\s+)?(\d{1,2}(?::\d{2})?\s*(?:a\.m\.|p\.m\.|am|pm))$/i;

// Detects a reply that is only a date/time (e.g. "6 pm", repeated back while
// SERA is waiting for the actual task) so it isn't mistaken for the task itself.
function parseScheduleOnlyReply(text: string): { date?: string; time?: string } | null {
  const cleaned = text.trim().replace(/[.,!?]+$/, '');

  const dateTimeMatch = cleaned.match(REMINDER_DATE_TIME_PATTERN);
  if (dateTimeMatch) return { date: dateTimeMatch[1], time: dateTimeMatch[2] };

  const dateMatch = cleaned.match(REMINDER_DATE_PATTERN);
  if (dateMatch) return { date: dateMatch[1] };

  const timeMatch = cleaned.match(REMINDER_TIME_PATTERN);
  if (timeMatch) return { time: timeMatch[1] };

  return null;
}

export default function App() {
  // Navigation View
  const [currentView, setCurrentView] = useState<NavView>('hub');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Theme Config
  const [themeConfig, setThemeConfig] = useState<ThemeConfig>(() => {
    try {
      const saved = localStorage.getItem('sera_theme_config');
      return saved ? { ...DEFAULT_THEME, ...JSON.parse(saved) } : DEFAULT_THEME;
    } catch {
      return DEFAULT_THEME;
    }
  });

  // User Profile State
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem('sera_user_profile');
      return saved ? JSON.parse(saved) : DEFAULT_USER_PROFILE;
    } catch {
      return DEFAULT_USER_PROFILE;
    }
  });

  // Contacts
  const [contacts, setContacts] = useState<Contact[]>(() => {
    try {
      const saved = localStorage.getItem('sera_contacts');
      return saved ? JSON.parse(saved) : DEFAULT_CONTACTS;
    } catch {
      return DEFAULT_CONTACTS;
    }
  });

  // Reminders
  const [reminders, setReminders] = useState<Reminder[]>(() => {
    try {
      const saved = localStorage.getItem('sera_reminders');
      return saved ? JSON.parse(saved) : DEFAULT_REMINDERS;
    } catch {
      return DEFAULT_REMINDERS;
    }
  });

  // Groceries
  const [groceries, setGroceries] = useState<GroceryItem[]>(() => {
    try {
      const saved = localStorage.getItem('sera_groceries');
      return saved ? JSON.parse(saved) : DEFAULT_GROCERIES;
    } catch {
      return DEFAULT_GROCERIES;
    }
  });

  // History Activity Logs
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('sera_history');
      return saved
        ? JSON.parse(saved)
        : [
            {
              id: 'h1',
              timestamp: new Date().toISOString(),
              transcript: 'What is my morning medication?',
              response: 'Your morning schedule includes blood pressure medication with breakfast.',
              actionType: 'ANSWER',
            },
          ];
    } catch {
      return [];
    }
  });

  // Notifications
  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    try {
      const saved = localStorage.getItem('sera_notifications');
      return saved ? JSON.parse(saved) : DEFAULT_NOTIFICATIONS;
    } catch {
      return DEFAULT_NOTIFICATIONS;
    }
  });

  // Assistant Interaction State
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState('');
  const [activeActionType, setActiveActionType] = useState<string>('');
  const [isThinking, setIsThinking] = useState(false);

  // Remembers a reminder's date/time while SERA is waiting for the user to
  // answer "what should I remind you about?" so the next reply can be
  // stitched back into a complete reminder request.
  const [pendingReminderClarification, setPendingReminderClarification] = useState<{
    date?: string;
    time?: string;
  } | null>(null);

  // Modals
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isManualInputOpen, setIsManualInputOpen] = useState(false);
  const [activeCallContact, setActiveCallContact] = useState<Contact | { name: string; phone?: string } | null>(null);

  // Listen to Firebase Auth state on mount
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const cloudProfile = await fetchUserProfileFromCloud(fbUser.uid);
        if (cloudProfile) {
          setUserProfile({ ...cloudProfile, isLoggedIn: true });
        } else {
          setUserProfile((prev) => ({
            ...prev,
            id: fbUser.uid,
            name: fbUser.displayName || prev.name || 'Senior Member',
            email: fbUser.email || prev.email,
            avatar: fbUser.photoURL || '',
            isLoggedIn: true,
          }));
        }

        // Load personal data for this specific user
        const userData = await loadUserDataFromCloud(fbUser.uid);
        if (userData) {
          if (userData.reminders && userData.reminders.length > 0) setReminders(userData.reminders);
          if (userData.groceries && userData.groceries.length > 0) setGroceries(userData.groceries);
          if (userData.contacts && userData.contacts.length > 0) setContacts(userData.contacts);
          if (userData.history && userData.history.length > 0) setHistory(userData.history);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  // Sync to local storage & cloud
  useEffect(() => {
    try {
      localStorage.setItem('sera_theme_config', JSON.stringify(themeConfig));
      document.documentElement.style.setProperty('--accent-color', themeConfig.accentColor);
    } catch (_) {}
  }, [themeConfig]);

  useEffect(() => {
    try {
      localStorage.setItem('sera_user_profile', JSON.stringify(userProfile));
      if (userProfile.isLoggedIn && userProfile.id) {
        saveUserProfileToCloud(userProfile);
      }
    } catch (_) {}
  }, [userProfile]);

  useEffect(() => {
    try {
      localStorage.setItem('sera_contacts', JSON.stringify(contacts));
      if (userProfile.isLoggedIn && userProfile.id) {
        saveUserDataToCloud(userProfile.id, { contacts });
      }
    } catch (_) {}
  }, [contacts, userProfile.id, userProfile.isLoggedIn]);

  useEffect(() => {
    try {
      localStorage.setItem('sera_reminders', JSON.stringify(reminders));
      if (userProfile.isLoggedIn && userProfile.id) {
        saveUserDataToCloud(userProfile.id, { reminders });
      }
    } catch (_) {}
  }, [reminders, userProfile.id, userProfile.isLoggedIn]);

  useEffect(() => {
    try {
      localStorage.setItem('sera_groceries', JSON.stringify(groceries));
      if (userProfile.isLoggedIn && userProfile.id) {
        saveUserDataToCloud(userProfile.id, { groceries });
      }
    } catch (_) {}
  }, [groceries, userProfile.id, userProfile.isLoggedIn]);

  useEffect(() => {
    try {
      localStorage.setItem('sera_history', JSON.stringify(history));
      if (userProfile.isLoggedIn && userProfile.id) {
        saveUserDataToCloud(userProfile.id, { history });
      }
    } catch (_) {}
  }, [history, userProfile.id, userProfile.isLoggedIn]);

  useEffect(() => {
    try {
      localStorage.setItem('sera_notifications', JSON.stringify(notifications));
    } catch (_) {}
  }, [notifications]);

  // Handle Login or Profile Selection
  const handleUserLogin = async (profile: UserProfile) => {
    setUserProfile(profile);
    await saveUserProfileToCloud(profile);

    // Load personal user records
    const userData = await loadUserDataFromCloud(profile.id);
    if (userData) {
      if (userData.reminders) setReminders(userData.reminders);
      if (userData.groceries) setGroceries(userData.groceries);
      if (userData.contacts) setContacts(userData.contacts);
      if (userData.history) setHistory(userData.history);
    }

    const welcome = `Welcome, ${profile.name}. SERA is now personalized for your schedule.`;
    setResponse(welcome);
    speak(welcome);
    playSuccessChime();
  };

  // Handle Sign Out
  const handleUserSignOut = async () => {
    try {
      await fbSignOut(auth);
    } catch (err) {
      console.warn('Firebase signout error:', err);
    }

    setUserProfile({
      ...DEFAULT_USER_PROFILE,
      id: 'guest_' + Date.now(),
      name: 'Guest User',
      isLoggedIn: false,
    });
    setReminders(DEFAULT_REMINDERS);
    setGroceries(DEFAULT_GROCERIES);
    setContacts(DEFAULT_CONTACTS);

    const byeMsg = 'You have signed out. Using standard guest profile.';
    setResponse(byeMsg);
    speak(byeMsg);
  };

  // Command Processing Engine
  const processCommand = useCallback(
    async (spokenInput: string) => {
      if (!spokenInput || spokenInput.trim() === '') return;

      const trimmed = spokenInput.trim();
      setTranscript(trimmed);

      // If SERA is waiting for a reminder task and this reply is only a
      // date/time (e.g. the user repeating "6 pm"), it's not the task —
      // just update what we're waiting on and keep waiting, instead of
      // turning the fragment into its own reminder.
      if (pendingReminderClarification) {
        const scheduleOnly = parseScheduleOnlyReply(trimmed);
        if (scheduleOnly) {
          setPendingReminderClarification((prev: { date?: string; time?: string } | null) => ({
            date: scheduleOnly.date ?? prev?.date,
            time: scheduleOnly.time ?? prev?.time,
          }));
          return;
        }
      }

      setIsThinking(true);
      setResponse('');

      // If SERA just asked "what would you like me to remind you about...",
      // treat this reply as the missing task and rebuild a full sentence
      // (e.g. "remind me to take my medicine tomorrow at 6 PM") instead of
      // sending the short answer on its own.
      let messageToSend = trimmed;
      if (pendingReminderClarification) {
        const schedule = formatReminderSchedule(pendingReminderClarification.date, pendingReminderClarification.time);
        messageToSend = schedule ? `remind me to ${trimmed} ${schedule}` : `remind me to ${trimmed}`;
      }

      try {
        let result: AssistantProcessResult;

        const res = await fetch('/api/request', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: messageToSend }),
        });

        if (!res.ok) throw new Error('FastAPI returned ' + res.status);
        result = mapBackendResponse(await res.json());

        setIsThinking(false);
        setResponse(result.spokenText);
        setActiveActionType(result.actionType);

        // Once the reply isn't about a reminder anymore, stop treating the
        // next message as an answer to an old clarification question.
        if (result.actionType !== 'REMINDER') {
          setPendingReminderClarification(null);
        }

        // Record into history
        const newHistItem: HistoryItem = {
          id: 'hist_' + Date.now(),
          timestamp: new Date().toISOString(),
          transcript: trimmed,
          response: result.spokenText,
          actionType: result.actionType,
        };
        setHistory((prev) => [newHistItem, ...prev]);

        if (themeConfig.soundEffectsEnabled) {
          if (result.actionType === 'EMERGENCY') {
            playEmergencyAlarm();
          } else {
            playSuccessChime();
          }
        }

        // Execute action effects
        if (result.actionType === 'CALL') {
          const contactMatch = contacts.find(
            (c) =>
              (result.targetName && c.name.toLowerCase().includes(result.targetName.toLowerCase())) ||
              (result.targetName && c.relation.toLowerCase().includes(result.targetName.toLowerCase()))
          );
          const activeContact = contactMatch || {
            name: result.targetName || 'Contact',
            phone: result.phoneNumber || '1234567890',
          };

          speak(result.spokenText, () => {
            setActiveCallContact(activeContact);
          });
        } else if (result.actionType === 'REMINDER') {
          if (result.task) {
            const newReminder: Reminder = {
              id: 'rem_' + Date.now(),
              task: result.task,
              time: formatReminderSchedule(result.date, result.time) || 'Today',
              createdAt: new Date().toISOString(),
              completed: false,
              category: 'medication',
            };
            setReminders((prev) => [newReminder, ...prev]);

            setNotifications((prev) => [
              {
                id: 'notif_' + Date.now(),
                title: 'New Reminder Set',
                message: result.task || '',
                time: 'Just now',
                type: 'reminder',
                read: false,
              },
              ...prev,
            ]);

            // The reminder is complete now, so forget the pending clarification.
            setPendingReminderClarification(null);
          } else {
            // Still no task — remember the date/time so the user's next
            // reply can be combined with it instead of being sent alone.
            setPendingReminderClarification({
              date: result.date,
              time: result.time,
            });
          }
          speak(result.spokenText);
        } else if (result.actionType === 'GROCERY') {
          if (result.items && result.items.length > 0) {
            const newItems: GroceryItem[] = result.items.map((itemStr, index) => ({
              id: 'g_' + (Date.now() + index),
              name: itemStr,
              checked: false,
              addedAt: new Date().toISOString(),
            }));
            setGroceries((prev) => [...newItems, ...prev]);
          }
          speak(result.spokenText);
        } else if (result.actionType === 'TRAVEL') {
          speak(result.spokenText, () => {
            try {
              window.open('https://askdisha.irctc.co.in/', '_blank');
            } catch (_) {}
          });
        } else if (result.actionType === 'EMERGENCY') {
          const emergencyDoc = contacts.find((c) => c.isEmergency) || contacts[0];
          speak(result.spokenText, () => {
            setActiveCallContact(emergencyDoc);
          });
        } else {
          speak(result.spokenText);
        }
      } catch (err: any) {
        console.error('Processing error:', err);
        setIsThinking(false);
        const fallbackText = FASTAPI_ERROR_MESSAGE;
        setResponse(fallbackText);
        speak(fallbackText);
      }
    },
    [contacts, reminders, groceries, userProfile, themeConfig, pendingReminderClarification]
  );

  // Speech Recognition Hook
  const {
    isListening,
    isSpeaking,
    speechSupported,
    speechError,
    audioLevel,
    availableVoices,
    toggleListening,
    speak,
    stopSpeaking,
  } = useSpeechEngine({
    themeConfig,
    onTranscriptRecognized: (recognizedText) => {
      processCommand(recognizedText);
    },
    onTranscriptUpdate: (liveText) => {
      setTranscript(liveText);
    },
  });

  const handleReplayAudio = (text?: string) => {
    const speechTarget = text || response;
    if (speechTarget) {
      speak(speechTarget);
    }
  };

  const handleTriggerAction = (cmd: string) => {
    setTranscript(`Action: ${cmd}`);
    processCommand(cmd);
  };

  const handleCallContact = (contact: Contact) => {
    const text = `Calling ${contact.name} now.`;
    setTranscript(`Call ${contact.name}`);
    setResponse(text);
    setActiveActionType('CALL');
    speak(text, () => {
      setActiveCallContact(contact);
    });
  };

  const handleEmergencySOS = () => {
    const sosContact = contacts.find((c) => c.isEmergency) || contacts[0];
    const text = `Emergency SOS activated. Dialing ${sosContact.name} immediately and alerting support.`;
    setTranscript('🚨 SOS EMERGENCY HELP');
    setResponse(text);
    setActiveActionType('EMERGENCY');
    if (themeConfig.soundEffectsEnabled) {
      playEmergencyAlarm();
    }
    speak(text, () => {
      setActiveCallContact(sosContact);
    });
  };

  // Reminder operations
  const handleToggleReminder = (id: string) => {
    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, completed: !r.completed } : r))
    );
  };

  const handleDeleteReminder = (id: string) => {
    setReminders((prev) => prev.filter((r) => r.id !== id));
  };

  const handleAddReminder = (task: string, time?: string, category?: Reminder['category']) => {
    const newRem: Reminder = {
      id: 'rem_' + Date.now(),
      task,
      time: time || 'Today',
      category: category || 'medication',
      createdAt: new Date().toISOString(),
      completed: false,
    };
    setReminders((prev) => [newRem, ...prev]);
    const confirmation = `Set reminder for: ${task}`;
    setResponse(confirmation);
    speak(confirmation);
  };

  // Grocery operations
  const handleToggleGrocery = (id: string) => {
    setGroceries((prev) =>
      prev.map((g) => (g.id === id ? { ...g, checked: !g.checked } : g))
    );
  };

  const handleDeleteGrocery = (id: string) => {
    setGroceries((prev) => prev.filter((g) => g.id !== id));
  };

  const handleAddGrocery = (name: string, quantity?: string, category?: GroceryItem['category']) => {
    const newG: GroceryItem = {
      id: 'g_' + Date.now(),
      name,
      quantity,
      category,
      checked: false,
      addedAt: new Date().toISOString(),
    };
    setGroceries((prev) => [newG, ...prev]);
    const confirmation = `Added ${name} to your grocery cart.`;
    setResponse(confirmation);
    speak(confirmation);
  };

  const handleSimulateOrder = () => {
    const orderText = 'Your grocery order has been placed. Expected delivery within two hours.';
    setResponse(orderText);
    speak(orderText);
  };

  // Spacebar hotkey
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        toggleListening();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleListening]);

  const activeRemindersCount = reminders.filter((r) => !r.completed).length;
  const groceryItemsCount = groceries.filter((g) => !g.checked).length;

  const canvasClass =
    themeConfig.colorMode === 'high-contrast'
      ? 'sera-canvas-highcontrast'
      : themeConfig.colorMode === 'light'
      ? 'sera-canvas-light'
      : 'sera-canvas-dark';

  return (
    <div
      className={`min-h-screen w-full flex overflow-x-hidden transition-colors duration-300 font-sans ${canvasClass}`}
    >
      {/* Sidebar Navigation */}
      <div className="hidden md:flex shrink-0">
        <Sidebar
          currentView={currentView}
          onChangeView={(v) => {
            if (v === 'settings') {
              setIsSettingsOpen(true);
            } else {
              setCurrentView(v);
            }
          }}
          collapsed={sidebarCollapsed}
          onToggleCollapsed={() => setSidebarCollapsed(!sidebarCollapsed)}
          themeConfig={themeConfig}
          userProfile={userProfile}
          onOpenAuthModal={() => setIsAuthModalOpen(true)}
          onOpenProfileModal={() => setIsProfileModalOpen(true)}
          onEmergencyTrigger={handleEmergencySOS}
          activeRemindersCount={activeRemindersCount}
          groceryItemsCount={groceryItemsCount}
        />
      </div>

      {/* Mobile Drawer Sidebar */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="relative w-72 h-full z-10">
            <Sidebar
              currentView={currentView}
              onChangeView={(v) => {
                setMobileSidebarOpen(false);
                if (v === 'settings') {
                  setIsSettingsOpen(true);
                } else {
                  setCurrentView(v);
                }
              }}
              collapsed={false}
              onToggleCollapsed={() => setMobileSidebarOpen(false)}
              themeConfig={themeConfig}
              userProfile={userProfile}
              onOpenAuthModal={() => {
                setMobileSidebarOpen(false);
                setIsAuthModalOpen(true);
              }}
              onOpenProfileModal={() => {
                setMobileSidebarOpen(false);
                setIsProfileModalOpen(true);
              }}
              onEmergencyTrigger={() => {
                setMobileSidebarOpen(false);
                handleEmergencySOS();
              }}
              activeRemindersCount={activeRemindersCount}
              groceryItemsCount={groceryItemsCount}
            />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top Utility Nav */}
        <TopNav
          themeConfig={themeConfig}
          userProfile={userProfile}
          notifications={notifications}
          onToggleSidebarMobile={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenAuthModal={() => setIsAuthModalOpen(true)}
          onOpenProfileModal={() => setIsProfileModalOpen(true)}
          onOpenManualInput={() => setIsManualInputOpen(true)}
          onEmergencyTrigger={handleEmergencySOS}
          onChangeColorMode={(mode: ColorMode) =>
            setThemeConfig((prev) => ({ ...prev, colorMode: mode }))
          }
          onChangeFontSize={(size: FontSize) =>
            setThemeConfig((prev) => ({ ...prev, fontSize: size }))
          }
          onMarkNotificationsRead={() =>
            setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
          }
          onClearNotification={(id) =>
            setNotifications((prev) => prev.filter((n) => n.id !== id))
          }
        />

        {/* Dynamic Viewport with Framer Motion View Transitions */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-5xl w-full mx-auto flex flex-col justify-between">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 10, scale: 0.995 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.995 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="w-full flex-1 flex flex-col"
            >
              {currentView === 'hub' && (
                <AssistantHubView
                  themeConfig={themeConfig}
                  isListening={isListening}
                  isSpeaking={isSpeaking}
                  isThinking={isThinking}
                  speechSupported={speechSupported}
                  speechError={speechError}
                  audioLevel={audioLevel}
                  transcript={transcript}
                  response={response}
                  activeActionType={activeActionType}
                  reminders={reminders}
                  groceries={groceries}
                  onToggleListening={toggleListening}
                  onStopSpeaking={stopSpeaking}
                  onReplayAudio={() => handleReplayAudio()}
                  onTriggerAction={handleTriggerAction}
                  onNavigate={(v) => setCurrentView(v)}
                  onEmergencySOS={handleEmergencySOS}
                />
              )}

              {currentView === 'contacts' && (
                <ContactsView
                  contacts={contacts}
                  themeConfig={themeConfig}
                  onCallContact={handleCallContact}
                  onAddContact={(newC) =>
                    setContacts((prev) => [...prev, { ...newC, id: 'c_' + Date.now() }])
                  }
                  onDeleteContact={(id) => setContacts((prev) => prev.filter((c) => c.id !== id))}
                />
              )}

              {currentView === 'reminders' && (
                <RemindersView
                  reminders={reminders}
                  themeConfig={themeConfig}
                  onToggleReminder={handleToggleReminder}
                  onDeleteReminder={handleDeleteReminder}
                  onAddReminder={handleAddReminder}
                  onClearCompleted={() => setReminders((prev) => prev.filter((r) => !r.completed))}
                />
              )}

              {currentView === 'groceries' && (
                <GroceriesView
                  groceries={groceries}
                  themeConfig={themeConfig}
                  onToggleGrocery={handleToggleGrocery}
                  onDeleteGrocery={handleDeleteGrocery}
                  onAddGrocery={handleAddGrocery}
                  onClearAll={() => setGroceries([])}
                  onSimulateOrder={handleSimulateOrder}
                />
              )}

              {currentView === 'history' && (
                <HistoryView
                  history={history}
                  themeConfig={themeConfig}
                  onReplayAudio={handleReplayAudio}
                  onClearHistory={() => setHistory([])}
                />
              )}

              {currentView === 'health' && (
                <HealthProfileView
                  userProfile={userProfile}
                  themeConfig={themeConfig}
                  onEmergencySOS={handleEmergencySOS}
                  onOpenProfileEdit={() => setIsProfileModalOpen(true)}
                />
              )}
            </motion.div>
          </AnimatePresence>

          {/* Accessible Footer */}
          <footer className="mt-8 pt-4 border-t border-slate-500/20 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2">
            <div className="flex items-center gap-3">
              <span>
                Personalized for <strong>{userProfile.name}</strong>
              </span>
              <span>&bull;</span>
              <span className="hidden sm:inline">
                Press <kbd className="px-1.5 py-0.5 rounded bg-slate-500/20 font-mono text-[10px]">Space</kbd> to Speak
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span>SERA Voice Core 3.0</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
          </footer>
        </main>
      </div>

      {/* Floating Customizer Button */}
      <button
        id="settingsToggle"
        onClick={() => setIsSettingsOpen(true)}
        className="fixed bottom-5 right-5 flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 px-4 py-2.5 rounded-full font-bold text-xs sm:text-sm shadow-2xl hover:shadow-sky-500/20 transition-all active:scale-95 z-40"
        title="Customize Theme, Accent Colors, Voice, and Fonts"
      >
        <span
          className="w-2.5 h-2.5 rounded-full"
          style={{ backgroundColor: themeConfig.accentColor }}
        />
        <span>Edit App UI</span>
      </button>

      {/* Customizer Drawer */}
      <SettingsDrawer
        isOpen={isSettingsOpen}
        themeConfig={themeConfig}
        availableVoices={availableVoices}
        onClose={() => setIsSettingsOpen(false)}
        onUpdateTheme={(updates) => setThemeConfig((prev) => ({ ...prev, ...updates }))}
        onResetDefaults={() => setThemeConfig(DEFAULT_THEME)}
      />

      {/* Auth & Personalization Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        themeConfig={themeConfig}
        currentUserProfile={userProfile}
        onClose={() => setIsAuthModalOpen(false)}
        onLogin={handleUserLogin}
      />

      {/* Profile Details Modal */}
      <ProfileModal
        isOpen={isProfileModalOpen}
        userProfile={userProfile}
        themeConfig={themeConfig}
        onClose={() => setIsProfileModalOpen(false)}
        onUpdateProfile={(updated) => {
          setUserProfile((prev) => {
            const next = { ...prev, ...updated };
            saveUserProfileToCloud(next);
            return next;
          });
        }}
        onSignOut={handleUserSignOut}
      />

      {/* In-App Simulated Phone Call Overlay */}
      {activeCallContact && (
        <CallModal
          contact={activeCallContact}
          isOpen={!!activeCallContact}
          themeConfig={themeConfig}
          onEndCall={() => setActiveCallContact(null)}
        />
      )}

      {/* Manual Keyboard Command Input */}
      <ManualInputModal
        isOpen={isManualInputOpen}
        themeConfig={themeConfig}
        onClose={() => setIsManualInputOpen(false)}
        onSubmitPrompt={(prompt) => processCommand(prompt)}
      />
    </div>
  );
}
