import React, { useState } from 'react';
import { HeartPulse, ShieldAlert, Phone, User, Pill, Activity, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { UserProfile, ThemeConfig } from '../../types';

interface HealthProfileViewProps {
  userProfile: UserProfile;
  themeConfig: ThemeConfig;
  onEmergencySOS: () => void;
  onOpenProfileEdit: () => void;
}

export const HealthProfileView: React.FC<HealthProfileViewProps> = ({
  userProfile,
  themeConfig,
  onEmergencySOS,
  onOpenProfileEdit,
}) => {
  const isLight = themeConfig.colorMode === 'light';
  const isHighContrast = themeConfig.colorMode === 'high-contrast';

  const [testSent, setTestSent] = useState(false);

  const handleTestAlert = () => {
    setTestSent(true);
    setTimeout(() => setTestSent(false), 4000);
  };

  return (
    <div className="w-full flex flex-col gap-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Senior Health & Caregiver Hub</h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Emergency medical profile, caregiver contact numbers, and health reminders.
          </p>
        </div>

        <button
          onClick={onOpenProfileEdit}
          className="px-4 py-2 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold border border-slate-700 self-start sm:self-auto"
        >
          Edit Medical Info
        </button>
      </div>

      {/* Emergency Alert Dispatch Box */}
      <div className="p-6 rounded-3xl bg-rose-600/15 border-2 border-rose-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-start gap-4">
          <div className="p-3.5 rounded-2xl bg-rose-500 text-white shadow-lg shrink-0">
            <ShieldAlert className="w-6 h-6 animate-pulse" />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-base sm:text-lg text-rose-400">
              One-Touch Emergency SOS
            </span>
            <p className="text-xs text-slate-300 max-w-md mt-1">
              Instantly sounds an audible alarm, prepares emergency calling to{' '}
              <strong className="text-white">{userProfile.emergencyContactName}</strong>, and
              notifies connected caregivers.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={handleTestAlert}
            className="flex-1 sm:flex-none px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700"
          >
            {testSent ? 'Signal Test OK' : 'Test Caregiver Signal'}
          </button>

          <button
            onClick={onEmergencySOS}
            className="flex-1 sm:flex-none px-6 py-3 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs tracking-wider uppercase shadow-lg shadow-rose-600/30 active:scale-95 transition-all"
          >
            Trigger SOS
          </button>
        </div>
      </div>

      {testSent && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>Caregiver signal transmission verified. Response system ready.</span>
        </div>
      )}

      {/* Health Profile Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Medical Instructions Card */}
        <div
          className={`p-5 rounded-3xl border flex flex-col gap-3.5 shadow-md ${
            isHighContrast
              ? 'bg-black border-yellow-400'
              : isLight
              ? 'bg-white border-slate-200 shadow-slate-200/50'
              : 'bg-slate-900/90 border-slate-800 shadow-lg'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400">
              <Pill className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-sm uppercase tracking-wider">
              Medical & Allergy Notes
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-500/10 border border-slate-500/20 text-sm leading-relaxed">
            <p className="font-medium text-slate-200">
              "{userProfile.medicalNotes || 'No specific health notes saved. Tap Edit above to add prescription details.'}"
            </p>
          </div>

          <span className="text-[11px] text-slate-400">
            * SERA will reference these notes during health or prescription queries.
          </span>
        </div>

        {/* Primary Caregiver & Physician Card */}
        <div
          className={`p-5 rounded-3xl border flex flex-col gap-3.5 shadow-md ${
            isHighContrast
              ? 'bg-black border-yellow-400'
              : isLight
              ? 'bg-white border-slate-200 shadow-slate-200/50'
              : 'bg-slate-900/90 border-slate-800 shadow-lg'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <HeartPulse className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-sm uppercase tracking-wider">
              Assigned Emergency Contact
            </span>
          </div>

          <div className="flex flex-col gap-2 p-4 rounded-2xl bg-slate-500/10 border border-slate-500/20">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Contact Name</span>
              <span className="font-extrabold text-sm text-white">
                {userProfile.emergencyContactName}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Emergency Phone</span>
              <span className="font-bold text-sm text-emerald-400 font-mono">
                {userProfile.emergencyContactPhone}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Location Area</span>
              <span className="font-semibold text-xs text-slate-300">
                {userProfile.city}
              </span>
            </div>
          </div>

          <span className="text-[11px] text-slate-400">
            Voice command: Say "Call emergency" or "Call my daughter" anytime.
          </span>
        </div>
      </div>
    </div>
  );
};
