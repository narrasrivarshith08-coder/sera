import React, { useEffect, useState } from 'react';
import { Phone, PhoneOff, Mic, MicOff, Volume2, VolumeX, User } from 'lucide-react';
import { Contact, ThemeConfig } from '../types';

interface CallModalProps {
  contact: Contact | { name: string; phone?: string; relation?: string };
  isOpen: boolean;
  themeConfig: ThemeConfig;
  onEndCall: () => void;
}

export const CallModal: React.FC<CallModalProps> = ({
  contact,
  isOpen,
  themeConfig,
  onEndCall,
}) => {
  const [callDuration, setCallDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaker, setIsSpeaker] = useState(true);
  const [callStatus, setCallStatus] = useState<'CONNECTING' | 'CONNECTED'>('CONNECTING');

  useEffect(() => {
    if (!isOpen) {
      setCallDuration(0);
      setCallStatus('CONNECTING');
      return;
    }

    const timer1 = setTimeout(() => {
      setCallStatus('CONNECTED');
    }, 1800);

    const interval = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);

    return () => {
      clearTimeout(timer1);
      clearInterval(interval);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const formatDuration = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-sm bg-gradient-to-b from-slate-900 via-slate-800 to-slate-950 border border-slate-700 rounded-3xl p-6 shadow-2xl flex flex-col items-center justify-between text-center min-h-[460px] relative">
        {/* Top Header */}
        <div className="flex flex-col items-center gap-1 mt-4">
          <span className="text-xs uppercase tracking-widest font-bold text-emerald-400">
            {callStatus === 'CONNECTING' ? 'DIALING...' : 'IN CALL'}
          </span>
          <h2 className="text-2xl font-extrabold text-white mt-1">{contact.name}</h2>
          <p className="text-sm text-slate-400">
            {contact.phone || 'Cellular Voice Call'}
          </p>
          <span className="text-base font-mono font-bold text-slate-300 mt-2">
            {callStatus === 'CONNECTING' ? 'Ringing...' : formatDuration(callDuration)}
          </span>
        </div>

        {/* Center Animated Avatar */}
        <div className="relative my-6 flex items-center justify-center">
          <div className="absolute w-32 h-32 rounded-full bg-emerald-500/20 animate-ping" />
          <div className="w-28 h-28 rounded-full bg-slate-800 border-4 border-emerald-500/40 flex items-center justify-center text-4xl font-bold text-white shadow-xl">
            {contact.name.charAt(0).toUpperCase()}
          </div>
        </div>

        {/* Controls Grid */}
        <div className="w-full flex flex-col gap-6">
          <div className="flex items-center justify-center gap-6">
            <button
              onClick={() => setIsMuted(!isMuted)}
              className={`p-3.5 rounded-full transition-all border ${
                isMuted
                  ? 'bg-rose-600 border-rose-500 text-white'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
              }`}
              title={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
            </button>

            <button
              onClick={() => setIsSpeaker(!isSpeaker)}
              className={`p-3.5 rounded-full transition-all border ${
                isSpeaker
                  ? 'bg-sky-600 border-sky-500 text-white'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
              }`}
              title={isSpeaker ? 'Speaker On' : 'Speaker Off'}
            >
              {isSpeaker ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}
            </button>
          </div>

          {/* End Call Big Red Button */}
          <button
            onClick={onEndCall}
            className="w-full py-4 rounded-2xl bg-rose-600 hover:bg-rose-500 active:scale-95 text-white font-extrabold text-lg flex items-center justify-center gap-2 shadow-lg shadow-rose-600/40 transition-all"
          >
            <PhoneOff className="w-6 h-6" />
            <span>End Call</span>
          </button>
        </div>
      </div>
    </div>
  );
};
