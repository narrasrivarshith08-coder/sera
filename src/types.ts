export type ColorMode = 'dark' | 'light' | 'high-contrast';
export type FontSize = 'normal' | 'large' | 'xlarge';
export type NavView = 'hub' | 'contacts' | 'reminders' | 'groceries' | 'history' | 'health' | 'settings';

export interface ThemeConfig {
  appName: string;
  appTagline: string;
  logoUrl: string;
  accentColor: string;
  colorMode: ColorMode;
  fontSize: FontSize;
  speechRate: number;
  speechPitch: number;
  selectedVoiceURI: string;
  soundEffectsEnabled: boolean;
  useGeminiBrain: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'senior' | 'caregiver' | 'family';
  avatar: string;
  avatarColor: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  medicalNotes: string;
  city: string;
  isLoggedIn: boolean;
}

export interface Contact {
  id: string;
  name: string;
  relation: string;
  phone: string;
  avatarColor: string;
  isEmergency?: boolean;
  avatarUrl?: string;
}

export interface Reminder {
  id: string;
  task: string;
  time?: string;
  category?: 'medication' | 'appointment' | 'daily' | 'other';
  createdAt: string;
  completed: boolean;
  priority?: 'normal' | 'high';
}

export interface GroceryItem {
  id: string;
  name: string;
  quantity?: string;
  category?: 'dairy' | 'produce' | 'bakery' | 'pharmacy' | 'household' | 'other';
  checked: boolean;
  addedAt: string;
}

export interface HistoryItem {
  id: string;
  timestamp: string;
  transcript: string;
  response: string;
  actionType: 'CALL' | 'REMINDER' | 'GROCERY' | 'TRAVEL' | 'EMERGENCY' | 'ANSWER';
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'reminder' | 'call' | 'grocery' | 'system' | 'emergency';
  read: boolean;
}

export interface AssistantProcessResult {
  success: boolean;
  source?: 'fastapi' | 'gemini' | 'rule-engine';
  actionType: 'CALL' | 'REMINDER' | 'GROCERY' | 'TRAVEL' | 'EMERGENCY' | 'ANSWER';
  spokenText: string;
  targetName?: string;
  phoneNumber?: string;
  task?: string;
  date?: string;
  time?: string;
  items?: string[];
  destination?: string;
  mode?: string;
  emergency?: boolean;
}
