import React, { useState } from 'react';
import { Phone, UserPlus, Search, ShieldAlert, Heart, Trash2, Plus, UserCheck } from 'lucide-react';
import { Contact, ThemeConfig } from '../../types';

interface ContactsViewProps {
  contacts: Contact[];
  themeConfig: ThemeConfig;
  onCallContact: (contact: Contact) => void;
  onAddContact: (contact: Omit<Contact, 'id'>) => void;
  onDeleteContact: (id: string) => void;
}

export const ContactsView: React.FC<ContactsViewProps> = ({
  contacts,
  themeConfig,
  onCallContact,
  onAddContact,
  onDeleteContact,
}) => {
  const isLight = themeConfig.colorMode === 'light';
  const isHighContrast = themeConfig.colorMode === 'high-contrast';

  const [searchTerm, setSearchTerm] = useState('');
  const [filterRelation, setFilterRelation] = useState<string>('all');
  const [isAdding, setIsAdding] = useState(false);

  // Form states
  const [newName, setNewName] = useState('');
  const [newRelation, setNewRelation] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [isEmergency, setIsEmergency] = useState(false);
  const [avatarColor, setAvatarColor] = useState('#38bdf8');

  const filteredContacts = contacts.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.relation.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.phone.includes(searchTerm);
    const matchesRelation =
      filterRelation === 'all' ||
      (filterRelation === 'emergency' && c.isEmergency) ||
      c.relation.toLowerCase().includes(filterRelation.toLowerCase());
    return matchesSearch && matchesRelation;
  });

  const handleCreateContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddContact({
      name: newName.trim(),
      relation: newRelation.trim() || 'friend',
      phone: newPhone.trim() || '555-0100',
      avatarColor,
      isEmergency,
    });
    setNewName('');
    setNewRelation('');
    setNewPhone('');
    setIsEmergency(false);
    setIsAdding(false);
  };

  return (
    <div className="w-full flex flex-col gap-6 animate-in fade-in duration-200">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Speed Contacts & Dialing</h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Say "Call Daughter" or tap any contact card to initiate an in-app audio call.
          </p>
        </div>

        <button
          id="add-contact-btn"
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-2xl text-white font-bold text-xs shadow-lg active:scale-95 transition-all self-start sm:self-auto"
          style={{ backgroundColor: themeConfig.accentColor }}
        >
          <UserPlus className="w-4 h-4" />
          <span>{isAdding ? 'Close Form' : 'Add New Contact'}</span>
        </button>
      </div>

      {/* Add Contact Accordion Form */}
      {isAdding && (
        <form
          onSubmit={handleCreateContact}
          className={`p-5 rounded-3xl border flex flex-col gap-4 shadow-xl ${
            isHighContrast
              ? 'bg-black border-yellow-400 text-yellow-300'
              : isLight
              ? 'bg-white border-slate-200 text-slate-900 shadow-slate-200/50'
              : 'bg-slate-900 border-slate-700/80 text-slate-100 shadow-black/80'
          }`}
        >
          <span className="font-extrabold text-sm uppercase tracking-wider">
            Add New Speed Dial Contact
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-slate-400">Full Name *</label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Sarah Miller"
                className="px-3.5 py-2.5 rounded-xl bg-slate-800/60 border border-slate-700 text-sm focus:outline-none focus:border-sky-400"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-slate-400">Relationship / Role</label>
              <input
                type="text"
                value={newRelation}
                onChange={(e) => setNewRelation(e.target.value)}
                placeholder="e.g. daughter, doctor, neighbor"
                className="px-3.5 py-2.5 rounded-xl bg-slate-800/60 border border-slate-700 text-sm focus:outline-none focus:border-sky-400"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-slate-400">Phone Number</label>
              <input
                type="tel"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="(555) 123-4567"
                className="px-3.5 py-2.5 rounded-xl bg-slate-800/60 border border-slate-700 text-sm focus:outline-none focus:border-sky-400"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={isEmergency}
                onChange={(e) => setIsEmergency(e.target.checked)}
                className="w-4 h-4 rounded text-rose-500 bg-slate-800 border-slate-700"
              />
              <span className="text-rose-400 font-bold">Mark as Priority Emergency Contact</span>
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 text-slate-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-xs font-bold text-white shadow"
                style={{ backgroundColor: themeConfig.accentColor }}
              >
                Save Contact
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, relation or phone..."
            className={`w-full pl-10 pr-4 py-2.5 rounded-2xl border text-xs sm:text-sm focus:outline-none ${
              isLight
                ? 'bg-white border-slate-200 text-slate-800 focus:border-sky-500'
                : 'bg-slate-900 border-slate-800 text-slate-100 focus:border-sky-400'
            }`}
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          {['all', 'family', 'doctor', 'caregiver', 'emergency'].map((filter) => (
            <button
              key={filter}
              onClick={() => setFilterRelation(filter)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize border transition-all shrink-0 ${
                filterRelation === filter
                  ? 'bg-sky-600 text-white border-sky-400 shadow-sm'
                  : isLight
                  ? 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Contacts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredContacts.map((contact) => (
          <div
            key={contact.id}
            className={`p-5 rounded-3xl border flex flex-col justify-between gap-4 transition-all hover:scale-[1.01] hover:shadow-xl group ${
              contact.isEmergency
                ? isHighContrast
                  ? 'border-2 border-rose-500 bg-black'
                  : 'border-rose-500/40 bg-rose-500/5'
                : isLight
                ? 'bg-white border-slate-200 shadow-sm'
                : 'bg-slate-900/80 border-slate-800 shadow-lg'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center text-white text-xl font-extrabold shadow-md shrink-0 transition-transform group-hover:scale-105"
                  style={{ backgroundColor: contact.avatarColor || '#38bdf8' }}
                >
                  {contact.name.charAt(0)}
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold text-base leading-tight">
                      {contact.name}
                    </span>
                    {contact.isEmergency && (
                      <span className="p-1 rounded-md bg-rose-500/20 text-rose-500" title="Emergency SOS Contact">
                        <ShieldAlert className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-semibold text-sky-400 capitalize">
                    {contact.relation}
                  </span>
                  <span className="text-xs font-mono text-slate-400 mt-1">
                    {contact.phone}
                  </span>
                </div>
              </div>

              <button
                onClick={() => onDeleteContact(contact.id)}
                className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-slate-500 hover:text-rose-400 transition-opacity"
                title="Delete Contact"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            {/* Dial Button */}
            <button
              onClick={() => onCallContact(contact)}
              className={`w-full py-3 rounded-2xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition-all active:scale-95 ${
                contact.isEmergency
                  ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/30'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30'
              }`}
            >
              <Phone className="w-4 h-4 animate-bounce" />
              <span>Call {contact.name.split(' ')[0]}</span>
            </button>
          </div>
        ))}
      </div>

      {filteredContacts.length === 0 && (
        <div className="py-12 text-center text-slate-400 text-sm">
          No contacts match your query. Try searching or adding a new contact above.
        </div>
      )}
    </div>
  );
};
