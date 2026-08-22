import React, { useState } from 'react';
import { Phone, Plus, Trash2, X, User, HeartPulse, Edit2, Check } from 'lucide-react';
import { Contact, ThemeConfig } from '../types';

interface ContactsModalProps {
  isOpen: boolean;
  contacts: Contact[];
  themeConfig: ThemeConfig;
  onClose: () => void;
  onCallContact: (contact: Contact) => void;
  onAddContact: (contact: Omit<Contact, 'id'>) => void;
  onDeleteContact: (id: string) => void;
}

export const ContactsModal: React.FC<ContactsModalProps> = ({
  isOpen,
  contacts,
  themeConfig,
  onClose,
  onCallContact,
  onAddContact,
  onDeleteContact,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('');
  const [phone, setPhone] = useState('');
  const [isEmergency, setIsEmergency] = useState(false);

  if (!isOpen) return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;

    onAddContact({
      name: name.trim(),
      relation: relation.trim() || 'Family',
      phone: phone.trim(),
      avatarColor: isEmergency ? '#ef4444' : '#38bdf8',
      isEmergency,
    });

    setName('');
    setRelation('');
    setPhone('');
    setIsEmergency(false);
    setIsAdding(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl flex flex-col gap-4 text-slate-100 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Phone className="w-5 h-5 text-sky-400" />
            <h2 className="text-xl font-extrabold text-white">Voice Speed Contacts</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-slate-300">
          You can say &ldquo;Call Daughter&rdquo; or &ldquo;Call Doctor&rdquo; with voice anytime to dial these contacts.
        </p>

        {/* Contact List */}
        <div className="flex flex-col gap-2.5 my-1">
          {contacts.map((contact) => (
            <div
              key={contact.id}
              className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700/80 hover:border-slate-600 transition-all gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shrink-0 shadow"
                  style={{ backgroundColor: contact.avatarColor || '#38bdf8' }}
                >
                  {contact.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-100 text-sm sm:text-base truncate">
                      {contact.name}
                    </span>
                    {contact.isEmergency && (
                      <span className="text-[10px] bg-rose-500/30 border border-rose-500/50 text-rose-300 px-1.5 py-0.2 rounded-full font-bold">
                        SOS
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-400 truncate">
                    {contact.relation} &bull; {contact.phone}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => onCallContact(contact)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow active:scale-95"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call</span>
                </button>
                <button
                  onClick={() => onDeleteContact(contact.id)}
                  className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-slate-700/60 rounded-lg transition-colors"
                  title="Remove contact"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Add Contact Form Toggle */}
        {!isAdding ? (
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center justify-center gap-2 py-3 rounded-2xl border-2 border-dashed border-slate-700 hover:border-sky-400 text-slate-300 hover:text-sky-400 font-bold text-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Contact</span>
          </button>
        ) : (
          <form onSubmit={handleAdd} className="flex flex-col gap-3 p-4 bg-slate-800 rounded-2xl border border-slate-700">
            <h4 className="text-sm font-bold text-slate-200">New Contact Details</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Name (e.g. Caregiver Sarah)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-sky-400"
                required
              />
              <input
                type="text"
                placeholder="Relation (e.g. Caregiver, Doctor)"
                value={relation}
                onChange={(e) => setRelation(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-sky-400"
              />
            </div>
            <input
              type="tel"
              placeholder="Phone Number (e.g. +1 555 0192)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-sky-400"
              required
            />
            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={isEmergency}
                onChange={(e) => setIsEmergency(e.target.checked)}
                className="w-4 h-4 rounded text-rose-500 bg-slate-900 border-slate-700"
              />
              <span>Mark as Primary Emergency / SOS Contact</span>
            </label>
            <div className="flex items-center justify-end gap-2 mt-2">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-3 py-1.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow"
              >
                Save Contact
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
