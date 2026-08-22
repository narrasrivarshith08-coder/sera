import React, { useState } from 'react';
import { X, User, Mail, Lock, Heart, Shield, Check, Sparkles, LogIn, UserPlus, AlertCircle, Loader2, KeyRound } from 'lucide-react';
import { UserProfile, ThemeConfig } from '../types';
import {
  auth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  googleProvider,
  saveUserProfileToCloud,
  sendPasswordResetEmail,
  signInAnonymously
} from '../lib/firebase';

interface AuthModalProps {
  isOpen: boolean;
  themeConfig: ThemeConfig;
  currentUserProfile?: UserProfile | null;
  onClose: () => void;
  onLogin: (profile: UserProfile) => void;
}

const PRESET_PROFILES: UserProfile[] = [
  {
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
  },
  {
    id: 'user_george',
    name: 'George Reynolds',
    email: 'george.reynolds@example.com',
    phone: '(555) 345-6789',
    role: 'senior',
    avatar: '',
    avatarColor: '#10b981',
    emergencyContactName: 'Son (David)',
    emergencyContactPhone: '(555) 876-5432',
    medicalNotes: 'Diabetic routine check at 2:00 PM. Needs cane for long walks.',
    city: 'Seattle, WA',
    isLoggedIn: true,
  },
  {
    id: 'user_sarah',
    name: 'Sarah Miller (Caregiver)',
    email: 'sarah.caregiver@example.com',
    phone: '(555) 987-6543',
    role: 'caregiver',
    avatar: '',
    avatarColor: '#a855f7',
    emergencyContactName: 'Dr. Williams',
    emergencyContactPhone: '(555) 112-2334',
    medicalNotes: 'Managing medication schedules and grocery supplies for seniors.',
    city: 'Boston, MA',
    isLoggedIn: true,
  },
];

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  themeConfig,
  currentUserProfile,
  onClose,
  onLogin,
}) => {
  if (!isOpen) return null;

  const [mode, setMode] = useState<'signin' | 'signup' | 'presets' | 'forgot'>('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<'senior' | 'caregiver' | 'family'>('senior');
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [city, setCity] = useState('');
  const [medicalNotes, setMedicalNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const isLight = themeConfig.colorMode === 'light';
  const isHighContrast = themeConfig.colorMode === 'high-contrast';

  // Handle Firebase Sign Up with Email & Password
  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email || !password) {
      setErrorMsg('Please provide both email and password.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const userCred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const uid = userCred.user.uid;

      const newProfile: UserProfile = {
        id: uid,
        name: name.trim() || 'Senior Member',
        email: email.trim(),
        phone: phone.trim() || '',
        role,
        avatar: userCred.user.photoURL || '',
        avatarColor: themeConfig.accentColor || '#38bdf8',
        emergencyContactName: emergencyName.trim() || 'Family Caregiver',
        emergencyContactPhone: emergencyPhone.trim() || '911',
        medicalNotes: medicalNotes.trim() || 'No specific allergies listed.',
        city: city.trim() || 'My City',
        isLoggedIn: true,
      };

      await saveUserProfileToCloud(newProfile);
      onLogin(newProfile);
      setSuccessMsg('Account created successfully! Welcome to SERA.');
      setTimeout(() => onClose(), 800);
    } catch (err: any) {
      console.error('Sign up error:', err);
      if (err.code === 'auth/email-already-in-use') {
        setErrorMsg('This email is already registered. Please click "Sign In".');
      } else if (err.code === 'auth/weak-password') {
        setErrorMsg('Password is too weak. Please use at least 6 characters.');
      } else if (err.code === 'auth/invalid-email') {
        setErrorMsg('Please enter a valid email address.');
      } else {
        // Fallback for offline/unconfigured domain demo
        const fallbackProfile: UserProfile = {
          id: 'user_' + Date.now(),
          name: name.trim() || 'Senior Member',
          email: email.trim(),
          phone: phone.trim(),
          role,
          avatar: '',
          avatarColor: themeConfig.accentColor || '#38bdf8',
          emergencyContactName: emergencyName.trim() || 'Family Caregiver',
          emergencyContactPhone: emergencyPhone.trim() || '911',
          medicalNotes: medicalNotes.trim() || '',
          city: city.trim() || '',
          isLoggedIn: true,
        };
        await saveUserProfileToCloud(fallbackProfile);
        onLogin(fallbackProfile);
        onClose();
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle Firebase Sign In
  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email || !password) {
      setErrorMsg('Please enter your email and password.');
      return;
    }

    setLoading(true);
    try {
      const userCred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const uid = userCred.user.uid;

      // Load profile or initialize standard profile
      const userProfile: UserProfile = {
        id: uid,
        name: userCred.user.displayName || email.split('@')[0] || 'User',
        email: email.trim(),
        phone: phone || '',
        role: 'senior',
        avatar: userCred.user.photoURL || '',
        avatarColor: '#38bdf8',
        emergencyContactName: 'Daughter / Family',
        emergencyContactPhone: '555-0199',
        medicalNotes: '',
        city: '',
        isLoggedIn: true,
      };

      onLogin(userProfile);
      setSuccessMsg('Signed in successfully!');
      setTimeout(() => onClose(), 600);
    } catch (err: any) {
      console.error('Sign in error:', err);
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setErrorMsg('Invalid email or password. Please try again.');
      } else {
        setErrorMsg(err.message || 'Could not sign in. Please verify your connection.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle Google Sign In
  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      const userCred = await signInWithPopup(auth, googleProvider);
      const user = userCred.user;
      const profile: UserProfile = {
        id: user.uid,
        name: user.displayName || 'Google User',
        email: user.email || '',
        phone: user.phoneNumber || '',
        role: 'senior',
        avatar: user.photoURL || '',
        avatarColor: '#ea4335',
        emergencyContactName: 'Emergency Contact',
        emergencyContactPhone: '911',
        medicalNotes: '',
        city: '',
        isLoggedIn: true,
      };
      await saveUserProfileToCloud(profile);
      onLogin(profile);
      onClose();
    } catch (err: any) {
      console.error('Google Sign In error:', err);
      if (err.code !== 'auth/popup-closed-by-user') {
        setErrorMsg(err.message || 'Google sign in was cancelled or blocked.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle Guest / Instant Access (Senior friendly 1-click)
  const handleGuestSignIn = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      let uid = 'guest_' + Date.now();
      try {
        const userCred = await signInAnonymously(auth);
        uid = userCred.user.uid;
      } catch {
        // local guest fallback
      }
      const profile: UserProfile = {
        id: uid,
        name: 'Guest Senior',
        email: '',
        phone: '',
        role: 'senior',
        avatar: '',
        avatarColor: '#10b981',
        emergencyContactName: 'Family Member',
        emergencyContactPhone: '911',
        medicalNotes: '',
        city: 'Local',
        isLoggedIn: true,
      };
      await saveUserProfileToCloud(profile);
      onLogin(profile);
      onClose();
    } catch (err: any) {
      console.error('Guest access error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Handle Forgot Password
  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setErrorMsg('Please enter your email to receive a password reset link.');
      return;
    }
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setSuccessMsg('Password reset email sent! Check your inbox.');
    } catch (err: any) {
      setErrorMsg(err.message || 'Could not send reset email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-150">
      <div
        id="authModalContainer"
        className={`w-full max-w-lg rounded-3xl p-6 shadow-2xl border flex flex-col gap-4 max-h-[92vh] overflow-y-auto ${
          isHighContrast
            ? 'bg-black border-yellow-400 text-yellow-300'
            : isLight
            ? 'bg-white border-slate-200 text-slate-900 shadow-slate-300/60'
            : 'bg-slate-900 border-slate-700/80 text-slate-100 shadow-black/80'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b pb-3 border-inherit">
          <div className="flex items-center gap-2.5">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center text-white font-bold shadow"
              style={{ backgroundColor: themeConfig.accentColor }}
            >
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold tracking-tight">
                {mode === 'signup'
                  ? 'Create Your Personal Account'
                  : mode === 'signin'
                  ? 'Sign In to Your Account'
                  : mode === 'forgot'
                  ? 'Reset Your Password'
                  : 'Quick Senior Profiles'}
              </h2>
              <p className="text-xs text-slate-400">
                {mode === 'signup'
                  ? 'Personalize reminders, emergency contacts & health care.'
                  : 'Access your saved reminders, groceries, and family contacts.'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-500/20 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error / Success Notifications */}
        {errorMsg && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-xs text-rose-400 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-xs text-emerald-400 flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Tab Toggle */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-slate-500/10 border border-slate-500/20 text-xs font-bold">
          <button
            type="button"
            onClick={() => { setMode('signup'); setErrorMsg(null); }}
            className={`py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              mode === 'signup'
                ? 'bg-sky-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            Sign Up
          </button>
          <button
            type="button"
            onClick={() => { setMode('signin'); setErrorMsg(null); }}
            className={`py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              mode === 'signin'
                ? 'bg-sky-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode('presets'); setErrorMsg(null); }}
            className={`py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              mode === 'presets'
                ? 'bg-sky-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Demo Profiles
          </button>
        </div>

        {/* Google & Instant Guest Access Buttons */}
        {(mode === 'signin' || mode === 'signup') && (
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-2xl bg-white text-slate-800 hover:bg-slate-100 font-bold text-xs flex items-center justify-center gap-2 border border-slate-300 shadow-sm transition active:scale-98"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              Continue with Google Account
            </button>

            <div className="flex items-center gap-2 my-1">
              <div className="flex-1 h-px bg-slate-700/60"></div>
              <span className="text-[11px] text-slate-400 uppercase font-semibold">Or with Email</span>
              <div className="flex-1 h-px bg-slate-700/60"></div>
            </div>
          </div>
        )}

        {/* Mode 1: Sign Up Form with Full Personalization */}
        {mode === 'signup' && (
          <form onSubmit={handleEmailSignUp} className="flex flex-col gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-slate-400">Full Name *</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Margaret Vance"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border bg-slate-800/60 border-slate-700 text-sm focus:outline-none focus:border-sky-400"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-slate-400">Email Address *</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="margaret@example.com"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border bg-slate-800/60 border-slate-700 text-sm focus:outline-none focus:border-sky-400"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-slate-400">Password (6+ chars) *</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border bg-slate-800/60 border-slate-700 text-sm focus:outline-none focus:border-sky-400"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-slate-400">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="555-0143"
                  className="px-3.5 py-2 rounded-xl border bg-slate-800/60 border-slate-700 text-sm focus:outline-none focus:border-sky-400"
                />
              </div>
            </div>

            {/* Profile Role */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-slate-400">I am using SERA as:</label>
              <div className="grid grid-cols-3 gap-2">
                {(['senior', 'caregiver', 'family'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`py-1.5 rounded-xl text-xs font-bold border capitalize transition-all ${
                      role === r
                        ? 'bg-sky-600 text-white border-sky-400 shadow'
                        : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {/* Emergency Info for Personalization */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-slate-800">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-slate-400">Emergency Contact Name</label>
                <input
                  type="text"
                  value={emergencyName}
                  onChange={(e) => setEmergencyName(e.target.value)}
                  placeholder="e.g. Sarah (Daughter)"
                  className="px-3.5 py-2 rounded-xl border bg-slate-800/60 border-slate-700 text-sm focus:outline-none focus:border-sky-400"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-slate-400">Emergency Phone Number</label>
                <input
                  type="tel"
                  value={emergencyPhone}
                  onChange={(e) => setEmergencyPhone(e.target.value)}
                  placeholder="555-0199"
                  className="px-3.5 py-2 rounded-xl border bg-slate-800/60 border-slate-700 text-sm focus:outline-none focus:border-sky-400"
                />
              </div>
            </div>

            {/* Medical / Health Notes */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-slate-400">
                Medical & Daily Care Notes (Read by Assistant)
              </label>
              <textarea
                value={medicalNotes}
                onChange={(e) => setMedicalNotes(e.target.value)}
                placeholder="e.g. Takes blood pressure pill at 8 AM. Needs cane for balance."
                rows={2}
                className="px-3.5 py-2 rounded-xl border bg-slate-800/60 border-slate-700 text-sm focus:outline-none focus:border-sky-400"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-2xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white font-extrabold text-sm transition-all shadow-lg flex items-center justify-center gap-2 active:scale-98 mt-1"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating Personalized Account...
                </>
              ) : (
                'Create Personalized Account'
              )}
            </button>
          </form>
        )}

        {/* Mode 2: Sign In */}
        {mode === 'signin' && (
          <form onSubmit={handleEmailSignIn} className="flex flex-col gap-3.5">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-slate-400">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="margaret@example.com"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border bg-slate-800/60 border-slate-700 text-sm focus:outline-none focus:border-sky-400"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-400">Password</label>
                <button
                  type="button"
                  onClick={() => setMode('forgot')}
                  className="text-xs text-sky-400 hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border bg-slate-800/60 border-slate-700 text-sm focus:outline-none focus:border-sky-400"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-2xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white font-extrabold text-sm transition-all shadow-lg flex items-center justify-center gap-2 active:scale-98 mt-1"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing In...
                </>
              ) : (
                'Sign In to Account'
              )}
            </button>
          </form>
        )}

        {/* Mode 3: Forgot Password */}
        {mode === 'forgot' && (
          <form onSubmit={handleForgotPassword} className="flex flex-col gap-3.5">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-slate-400">Enter your registered email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your-email@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border bg-slate-800/60 border-slate-700 text-sm focus:outline-none focus:border-sky-400"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-2xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white font-extrabold text-sm transition-all shadow-lg"
            >
              {loading ? 'Sending...' : 'Send Password Reset Link'}
            </button>
            <button
              type="button"
              onClick={() => setMode('signin')}
              className="text-xs text-center text-slate-400 hover:text-slate-200"
            >
              Back to Sign In
            </button>
          </form>
        )}

        {/* Mode 4: Quick Senior Demo Profiles */}
        {mode === 'presets' && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Select a profile for 1-click access:
              </span>
              <button
                type="button"
                onClick={handleGuestSignIn}
                className="text-xs text-emerald-400 font-bold hover:underline"
              >
                + Quick Guest Mode
              </button>
            </div>
            {PRESET_PROFILES.map((preset) => (
              <div
                key={preset.id}
                onClick={() => {
                  onLogin(preset);
                  onClose();
                }}
                className={`p-4 rounded-2xl border flex items-center justify-between cursor-pointer transition-all hover:scale-[1.01] hover:shadow-lg ${
                  isLight
                    ? 'bg-slate-50 hover:bg-sky-50/60 border-slate-200'
                    : 'bg-slate-800/80 hover:bg-slate-800 border-slate-700/80'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-white text-lg font-extrabold shadow"
                    style={{ backgroundColor: preset.avatarColor }}
                  >
                    {preset.name.charAt(0)}
                  </div>
                  <div className="flex flex-col">
                    <span className="font-extrabold text-sm sm:text-base">{preset.name}</span>
                    <span className="text-xs text-slate-400">
                      {preset.role.toUpperCase()} &bull; {preset.city}
                    </span>
                    <span className="text-[11px] text-sky-400 font-medium truncate max-w-xs mt-0.5">
                      Emergency: {preset.emergencyContactName}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className="px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow"
                >
                  Use Profile
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
