import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as fbSignOut,
  onAuthStateChanged,
  User as FirebaseUser,
  sendPasswordResetEmail,
  signInAnonymously
} from "firebase/auth";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  collection,
  onSnapshot
} from "firebase/firestore";
import { UserProfile, Reminder, GroceryItem, Contact, HistoryItem } from "../types";

// User's Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyA0PJ5pA2r4PnZ4mvgabfno_PrsM4Uw8a4",
  authDomain: "sera-d1056.firebaseapp.com",
  projectId: "sera-d1056",
  storageBucket: "sera-d1056.firebasestorage.app",
  messagingSenderId: "464751370337",
  appId: "1:464751370337:web:ba11f8135145e923cf0a20"
};

// Initialize Firebase safely (avoid multiple initializations)
export const firebaseApp = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);
export const googleProvider = new GoogleAuthProvider();

// Save or update user profile in Firestore and localStorage
export async function saveUserProfileToCloud(profile: UserProfile): Promise<void> {
  try {
    localStorage.setItem(`sera_user_profile_${profile.id}`, JSON.stringify(profile));
    if (auth.currentUser) {
      const userRef = doc(db, "users", profile.id);
      await setDoc(userRef, profile, { merge: true });
    }
  } catch (err) {
    console.warn("Could not save profile to cloud, stored locally:", err);
  }
}

// Fetch user profile from cloud with fallback to local storage
export async function fetchUserProfileFromCloud(uid: string): Promise<UserProfile | null> {
  try {
    const userRef = doc(db, "users", uid);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
  } catch (err) {
    console.warn("Cloud profile fetch fallback to localStorage:", err);
  }

  const local = localStorage.getItem(`sera_user_profile_${uid}`);
  if (local) {
    try {
      return JSON.parse(local);
    } catch {
      return null;
    }
  }
  return null;
}

// Save user data collections (reminders, groceries, contacts, history)
export async function saveUserDataToCloud(
  uid: string,
  data: {
    reminders?: Reminder[];
    groceries?: GroceryItem[];
    contacts?: Contact[];
    history?: HistoryItem[];
  }
): Promise<void> {
  if (!uid) return;
  try {
    // Local storage backup per user
    if (data.reminders) localStorage.setItem(`sera_reminders_${uid}`, JSON.stringify(data.reminders));
    if (data.groceries) localStorage.setItem(`sera_groceries_${uid}`, JSON.stringify(data.groceries));
    if (data.contacts) localStorage.setItem(`sera_contacts_${uid}`, JSON.stringify(data.contacts));
    if (data.history) localStorage.setItem(`sera_history_${uid}`, JSON.stringify(data.history));

    if (auth.currentUser) {
      const dataRef = doc(db, "userData", uid);
      await setDoc(dataRef, data, { merge: true });
    }
  } catch (err) {
    console.warn("Error saving user data to cloud:", err);
  }
}

// Load user data collections
export async function loadUserDataFromCloud(uid: string): Promise<{
  reminders?: Reminder[];
  groceries?: GroceryItem[];
  contacts?: Contact[];
  history?: HistoryItem[];
} | null> {
  if (!uid) return null;
  const result: {
    reminders?: Reminder[];
    groceries?: GroceryItem[];
    contacts?: Contact[];
    history?: HistoryItem[];
  } = {};

  // Check local storage first for instant responsiveness
  try {
    const rem = localStorage.getItem(`sera_reminders_${uid}`);
    if (rem) result.reminders = JSON.parse(rem);
    const gro = localStorage.getItem(`sera_groceries_${uid}`);
    if (gro) result.groceries = JSON.parse(gro);
    const con = localStorage.getItem(`sera_contacts_${uid}`);
    if (con) result.contacts = JSON.parse(con);
    const his = localStorage.getItem(`sera_history_${uid}`);
    if (his) result.history = JSON.parse(his);
  } catch {
    // ignore
  }

  try {
    const dataRef = doc(db, "userData", uid);
    const snap = await getDoc(dataRef);
    if (snap.exists()) {
      const cloudData = snap.data();
      if (cloudData.reminders) result.reminders = cloudData.reminders;
      if (cloudData.groceries) result.groceries = cloudData.groceries;
      if (cloudData.contacts) result.contacts = cloudData.contacts;
      if (cloudData.history) result.history = cloudData.history;
    }
  } catch (err) {
    console.warn("Could not load from Firestore, using local cached data:", err);
  }

  return result;
}

export {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  fbSignOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInAnonymously
};
