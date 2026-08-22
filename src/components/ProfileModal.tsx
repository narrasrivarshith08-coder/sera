import React, { useState } from 'react';
import { X, User, Phone, MapPin, Heart, ShieldAlert, LogOut, Edit3, Check } from 'lucide-react';
import { UserProfile, ThemeConfig } from '../types';

interface ProfileModalProps {
  isOpen: boolean;
  userProfile: UserProfile;
  themeConfig: ThemeConfig;
  onClose: () => void;
  onUpdateProfile: (updated: Partial<UserProfile>) => void;
  onSignOut: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  userProfile,
  themeConfig,
  onClose,
  onUpdateProfile,
  onSignOut,
}) => {
  if (!isOpen) return null;

  const isLight = themeConfig.colorMode === 'light';
  const isHighContrast = themeConfig.colorMode === 'high-contrast';

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(userProfile.name);
  const [city, setCity] = useState(userProfile.city);
  const [emergencyName, setEmergencyName] = useState(userProfile.emergencyContactName);
  const [emergencyPhone, setEmergencyPhone] = useState(userProfile.emergencyContactPhone);
  const [medicalNotes, setMedicalNotes] = useState(userProfile.medicalNotes);

  const handleSave = () => {
    onUpdateProfile({
      name,
      city,
      emergencyContactName: emergencyName,
      emergencyContactPhone: emergencyPhone,
      medicalNotes,
    });
    setIsEditing(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-150">
      <div
        id="profileModalContainer"
        className={`w-full max-w-md rounded-3xl p-6 shadow-2xl border flex flex-col gap-5 ${
          isHighContrast
            ? 'bg-black border-yellow-400 text-yellow-300'
            : isLight
            ? 'bg-white border-slate-200 text-slate-900 shadow-slate-300/60'
            : 'bg-slate-900 border-slate-700/80 text-slate-100 shadow-black/80'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b pb-3 border-inherit">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-white text-xl font-extrabold shadow"
              style={{ backgroundColor: userProfile.avatarColor || themeConfig.accentColor }}
            >
              {userProfile.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex flex-col">
              <h2 className="text-lg font-extrabold tracking-tight">{userProfile.name}</h2>
              <span className="text-xs text-slate-400 capitalize">
                {userProfile.role} &bull; {userProfile.city || 'User'}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-500/20 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Details */}
        {!isEditing ? (
          <div className="flex flex-col gap-3.5 text-xs sm:text-sm">
            <div className="p-3.5 rounded-2xl bg-slate-500/10 border border-slate-500/20 flex flex-col gap-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Emergency Hotline & Contact
              </span>
              <div className="flex items-center justify-between font-bold">
                <span className="text-rose-400">{userProfile.emergencyContactName}</span>
                <span className="font-mono text-slate-300">
                  {userProfile.emergencyContactPhone}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-500/10 border border-slate-500/20 flex flex-col gap-1.5">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 text-rose-400" />
                Medical & Daily Care Notes
              </span>
              <p className="text-slate-300 leading-relaxed italic">
                "{userProfile.medicalNotes || 'No specific care instructions'}"
              </p>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-400 px-1">
              <span>Account Email: {userProfile.email}</span>
              <span>Role: {userProfile.role}</span>
            </div>

            <button
              onClick={() => setIsEditing(true)}
              className="w-full py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center gap-2 border border-slate-700 transition-all mt-2"
            >
              <Edit3 className="w-4 h-4" />
              <span>Edit Personal Details</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3 text-xs">
            <div className="flex flex-col gap-1">
              <label className="font-bold text-slate-400">Display Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-100"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-bold text-slate-400">City / Location</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-100"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-bold text-slate-400">Emergency Contact Name</label>
              <input
                type="text"
                value={emergencyName}
                onChange={(e) => setEmergencyName(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-100"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-bold text-slate-400">Emergency Phone</label>
              <input
                type="text"
                value={emergencyPhone}
                onChange={(e) => setEmergencyPhone(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-100"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-bold text-slate-400">Medical Notes</label>
              <textarea
                rows={2}
                value={medicalNotes}
                onChange={(e) => setMedicalNotes(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-100"
              />
            </div>

            <div className="flex items-center gap-2 mt-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="flex-1 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold border border-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="flex-1 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold shadow"
              >
                Save
              </button>
            </div>
          </div>
        )}

        {/* Sign Out Button */}
        <div className="pt-3 border-t border-inherit flex items-center justify-between">
          <button
            onClick={() => {
              onSignOut();
              onClose();
            }}
            className="flex items-center gap-1.5 text-xs font-bold text-rose-400 hover:text-rose-300 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out Profile</span>
          </button>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
