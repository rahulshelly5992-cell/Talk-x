import React, { useState } from 'react';
import {
  Bell,
  Clock,
  Database,
  Download,
  Globe,
  LogOut,
  MessageSquareReply,
  Moon,
  QrCode,
  Shield,
  Trash2,
  User,
  Users,
} from 'lucide-react';
import {
  ChatMessage,
  ChatThread,
  LinkedAccount,
  ScheduledMessageItem,
  TalkXSettings,
  UserProfile,
} from '../types/talkx';
import { APP_LANGUAGES, NOTIFICATION_SOUNDS } from '../data/seedData';
import { QrCodeSvg } from './QrCodeSvg';
import { Avatar } from './Avatar';

interface ToolsAndSettingsViewProps {
  mode: 'settings' | 'tools' | 'gallery';
  profile: UserProfile;
  settings: TalkXSettings;
  chats: ChatThread[];
  messagesByChat: Record<string, ChatMessage[]>;
  scheduled: ScheduledMessageItem[];
  accounts: LinkedAccount[];
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onUpdateSettings: (patch: Partial<TalkXSettings>) => void;
  onAddScheduled: (chatId: string, text: string, scheduledFor: string) => void;
  onCancelScheduled: (id: string) => void;
  onLogout: () => void;
  onDeleteAccount: () => void;
  onNotify: (msg: string) => void;
  onOpenPrivacy: () => void;
  onOpenThemes: () => void;
  onOpenAndroid: () => void;
}

export const ToolsAndSettingsView: React.FC<ToolsAndSettingsViewProps> = ({
  mode,
  profile,
  settings,
  chats,
  messagesByChat,
  scheduled,
  accounts,
  onUpdateProfile,
  onUpdateSettings,
  onAddScheduled,
  onCancelScheduled,
  onLogout,
  onDeleteAccount,
  onNotify,
  onOpenPrivacy,
  onOpenThemes,
  onOpenAndroid,
}) => {
  const [nameDraft, setNameDraft] = useState(profile.displayName);
  const [aboutDraft, setAboutDraft] = useState(profile.about);
  const [phoneDraft, setPhoneDraft] = useState(profile.phone);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [schChat, setSchChat] = useState(chats[0]?.id ?? '');
  const [schText, setSchText] = useState('');
  const [schTime, setSchTime] = useState('Tomorrow · 10:00 AM');

  const allMediaMessages = Object.values(messagesByChat)
    .flat()
    .filter((m) => !m.deletedForMe && (m.mediaType === 'image' || m.mediaType === 'document'));

  if (mode === 'gallery') {
    return (
      <div className="h-full overflow-y-auto p-5 lg:p-8 space-y-6 max-w-5xl">
        <div>
          <h2 className="text-xl font-semibold">Built-in Media Gallery</h2>
          <p className="text-xs tx-muted">{allMediaMessages.length} shared media & document items</p>
        </div>
        {allMediaMessages.length === 0 ? (
          <div className="rounded-2xl border tx-surface p-12 text-center text-sm tx-muted">
            Shared photos and PDFs across your chats appear here.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {allMediaMessages.map((item) => (
              <div key={item.id} className="rounded-2xl border tx-surface overflow-hidden">
                {item.mediaType === 'image' && item.mediaUrl ? (
                  <img
                    src={item.mediaUrl}
                    alt={item.text}
                    referrerPolicy="no-referrer"
                    className="w-full h-44 object-cover"
                  />
                ) : (
                  <div className="h-44 flex items-center justify-center tx-surface-alt text-xs font-medium px-4 text-center">
                    {item.text}
                  </div>
                )}
                <div className="p-3 text-xs">
                  <div className="font-medium truncate">{item.mediaLabel || item.text}</div>
                  <div className="tx-muted">
                    {item.senderName} · {item.createdAt}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (mode === 'tools') {
    return (
      <div className="h-full overflow-y-auto p-5 lg:p-8 space-y-6 max-w-4xl">
        <div>
          <h2 className="text-xl font-semibold">Special Tools & Automation</h2>
          <p className="text-xs tx-muted">
            Auto-reply, scheduled messages, DND, Sleep Mode, QR contact sharing, and accounts.
          </p>
        </div>

        {/* Auto Reply */}
        <section className="rounded-2xl border tx-surface p-5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <MessageSquareReply size={15} className="tx-accent-text" />
              Auto Reply
            </h3>
            <button
              type="button"
              role="switch"
              aria-checked={settings.autoReplyEnabled}
              onClick={() => onUpdateSettings({ autoReplyEnabled: !settings.autoReplyEnabled })}
              className={`w-11 h-6 rounded-full p-0.5 cursor-pointer ${
                settings.autoReplyEnabled ? 'tx-accent-bg' : 'bg-slate-600/40'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                  settings.autoReplyEnabled ? 'translate-x-5' : ''
                }`}
              />
            </button>
          </div>
          <textarea
            rows={2}
            value={settings.autoReplyText}
            onChange={(e) => onUpdateSettings({ autoReplyText: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border tx-surface-alt text-xs"
          />
        </section>

        {/* DND & Sleep Mode */}
        <section className="rounded-2xl border tx-surface p-5 space-y-4">
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <Moon size={15} className="tx-accent-text" />
            DND & Sleep Mode
          </h3>
          <div className="flex items-center justify-between text-xs">
            <span>Do Not Disturb (pause all message alerts)</span>
            <button
              type="button"
              role="switch"
              aria-checked={settings.dndEnabled}
              onClick={() => onUpdateSettings({ dndEnabled: !settings.dndEnabled })}
              className={`w-11 h-6 rounded-full p-0.5 cursor-pointer ${
                settings.dndEnabled ? 'tx-accent-bg' : 'bg-slate-600/40'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                  settings.dndEnabled ? 'translate-x-5' : ''
                }`}
              />
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-2 border-t border-[var(--tx-border)]">
            <div className="flex items-center gap-2">
              <span>Sleep Mode Window:</span>
              <input
                type="time"
                value={settings.sleepStart}
                onChange={(e) => onUpdateSettings({ sleepStart: e.target.value })}
                className="px-2 py-1 rounded-lg border tx-surface-alt tabular-nums"
              />
              <span>to</span>
              <input
                type="time"
                value={settings.sleepEnd}
                onChange={(e) => onUpdateSettings({ sleepEnd: e.target.value })}
                className="px-2 py-1 rounded-lg border tx-surface-alt tabular-nums"
              />
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.sleepModeEnabled}
              onClick={() => onUpdateSettings({ sleepModeEnabled: !settings.sleepModeEnabled })}
              className={`w-11 h-6 rounded-full p-0.5 cursor-pointer ${
                settings.sleepModeEnabled ? 'tx-accent-bg' : 'bg-slate-600/40'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                  settings.sleepModeEnabled ? 'translate-x-5' : ''
                }`}
              />
            </button>
          </div>
        </section>

        {/* Scheduled Messages */}
        <section className="rounded-2xl border tx-surface p-5 space-y-4">
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <Clock size={15} className="tx-accent-text" />
            Scheduled Messages · {scheduled.filter((s) => s.status === 'pending').length} queued
          </h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!schText.trim() || !schChat) return;
              onAddScheduled(schChat, schText.trim(), schTime);
              setSchText('');
            }}
            className="grid sm:grid-cols-4 gap-2 text-xs"
          >
            <select
              value={schChat}
              onChange={(e) => setSchChat(e.target.value)}
              className="px-3 py-2 rounded-xl border tx-surface-alt"
            >
              {chats.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <input
              type="text"
              required
              value={schText}
              onChange={(e) => setSchText(e.target.value)}
              placeholder="Message to schedule..."
              className="sm:col-span-2 px-3 py-2 rounded-xl border tx-surface-alt"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl tx-accent-bg font-medium cursor-pointer"
            >
              Schedule
            </button>
          </form>
          <input
            type="text"
            value={schTime}
            onChange={(e) => setSchTime(e.target.value)}
            aria-label="Scheduled delivery label"
            className="w-full sm:w-64 px-3 py-1.5 rounded-lg border tx-surface-alt text-xs"
          />
          <div className="divide-y divide-[var(--tx-border)]">
            {scheduled.map((s) => (
              <div key={s.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <div className="font-medium truncate">{s.text}</div>
                  <div className="tx-muted">
                    {s.chatName} · {s.scheduledFor} · {s.status}
                  </div>
                </div>
                {s.status === 'pending' && (
                  <button
                    type="button"
                    onClick={() => onCancelScheduled(s.id)}
                    className="px-2.5 py-1 rounded-lg border tx-surface-alt text-rose-400 cursor-pointer shrink-0"
                  >
                    Cancel
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* QR Contact Card & Linked Accounts */}
        <div className="grid md:grid-cols-2 gap-4">
          <section className="rounded-2xl border tx-surface p-5 flex flex-col items-center text-center gap-3">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <QrCode size={15} className="tx-accent-text" />
              My QR Contact Card
            </h3>
            <QrCodeSvg value={`https://talkx.app/u/${profile.uid}`} size={140} />
            <p className="text-xs tx-muted">{profile.displayName} · Scan to open TalkX profile</p>
          </section>

          <section className="rounded-2xl border tx-surface p-5 space-y-3">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <Users size={15} className="tx-accent-text" />
              Multiple Accounts
            </h3>
            {accounts.map((acc) => (
              <div
                key={acc.id}
                className="p-3 rounded-xl border tx-surface-alt flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <Avatar name={acc.displayName} initials={acc.initials} size="sm" />
                  <div>
                    <div className="font-semibold">{acc.displayName}</div>
                    <div className="tx-muted">{acc.email}</div>
                  </div>
                </div>
                <span className="tx-accent-text font-medium">{acc.active ? 'Active' : 'Switch'}</span>
              </div>
            ))}
            <button
              type="button"
              onClick={() => onNotify('Sign out and use Google Sign-In to link an additional account.')}
              className="w-full py-2 rounded-xl border tx-surface-alt text-xs font-medium cursor-pointer"
            >
              Add Another Account
            </button>
          </section>
        </div>
      </div>
    );
  }

  // Default: Settings & Profile
  const handleBackupDownload = () => {
    const payload = JSON.stringify(
      { app: 'TalkX', exportedAt: new Date().toISOString(), profile, settings, chats, messagesByChat },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'talkx-local-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Encrypted-ready JSON backup downloaded.');
  };

  return (
    <div className="h-full overflow-y-auto p-5 lg:p-8 space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-semibold">Settings & Profile</h2>
        <p className="text-xs tx-muted">
          Account details, notifications, storage, language, security policies, and app info.
        </p>
      </div>

      {/* Profile Editor */}
      <section className="rounded-2xl border tx-surface p-5 space-y-4">
        <div className="flex items-center gap-4">
          <Avatar
            src={profile.photoURL}
            name={profile.displayName}
            initials={profile.initials}
            size="lg"
            color="#5b45e0"
          />
          <div>
            <h3 className="text-base font-semibold">{profile.displayName}</h3>
            <p className="text-xs tx-muted">
              {profile.email || 'No email linked'} · {profile.isPreviewMode ? 'Local Preview' : 'Firebase Verified'}
            </p>
            {profile.publicKeyFingerprint && (
              <p className="text-[11px] font-mono tx-accent-text mt-0.5 tabular-nums">
                Key FP: {profile.publicKeyFingerprint}
              </p>
            )}
          </div>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onUpdateProfile({
              displayName: nameDraft.trim() || profile.displayName,
              about: aboutDraft.trim(),
              phone: phoneDraft.trim(),
            });
            onNotify('Profile updated.');
          }}
          className="grid sm:grid-cols-3 gap-3 text-xs"
        >
          <div>
            <label htmlFor="pf-name" className="block tx-muted mb-1">Display Name</label>
            <input
              id="pf-name"
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border tx-surface-alt"
            />
          </div>
          <div>
            <label htmlFor="pf-about" className="block tx-muted mb-1">About</label>
            <input
              id="pf-about"
              value={aboutDraft}
              onChange={(e) => setAboutDraft(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border tx-surface-alt"
            />
          </div>
          <div>
            <label htmlFor="pf-phone" className="block tx-muted mb-1">Phone</label>
            <input
              id="pf-phone"
              value={phoneDraft}
              onChange={(e) => setPhoneDraft(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border tx-surface-alt"
            />
          </div>
          <div className="sm:col-span-3 flex justify-end">
            <button type="submit" className="px-4 py-2 rounded-xl tx-accent-bg font-medium cursor-pointer">
              Save Profile
            </button>
          </div>
        </form>
      </section>

      {/* Quick Navigation Tiles */}
      <div className="grid sm:grid-cols-3 gap-3 text-xs">
        <button
          type="button"
          onClick={onOpenPrivacy}
          className="p-4 rounded-2xl border tx-surface text-left space-y-1 hover:border-[var(--tx-accent)] cursor-pointer"
        >
          <Shield size={16} className="tx-accent-text" />
          <div className="font-semibold text-sm">Privacy & Security</div>
          <div className="tx-muted">Receipts, PIN lock, blocked users</div>
        </button>
        <button
          type="button"
          onClick={onOpenThemes}
          className="p-4 rounded-2xl border tx-surface text-left space-y-1 hover:border-[var(--tx-accent)] cursor-pointer"
        >
          <User size={16} className="tx-accent-text" />
          <div className="font-semibold text-sm">Themes & Appearance</div>
          <div className="tx-muted">108 Light, Dark & AMOLED themes</div>
        </button>
        <button
          type="button"
          onClick={onOpenAndroid}
          className="p-4 rounded-2xl border tx-surface text-left space-y-1 hover:border-[var(--tx-accent)] cursor-pointer"
        >
          <Database size={16} className="tx-accent-text" />
          <div className="font-semibold text-sm">Android Project & Docs</div>
          <div className="tx-muted">Kotlin Compose + Firebase setup</div>
        </button>
      </div>

      {/* Notifications, Language & Storage */}
      <section className="rounded-2xl border tx-surface p-5 grid sm:grid-cols-2 gap-4 text-xs">
        <div>
          <label htmlFor="tx-sound" className="flex items-center gap-1.5 font-medium tx-muted mb-1.5">
            <Bell size={13} /> Notification Sound
          </label>
          <select
            id="tx-sound"
            value={settings.customNotificationSound}
            onChange={(e) => onUpdateSettings({ customNotificationSound: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border tx-surface-alt"
          >
            {NOTIFICATION_SOUNDS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="tx-lang" className="flex items-center gap-1.5 font-medium tx-muted mb-1.5">
            <Globe size={13} /> App Language
          </label>
          <select
            id="tx-lang"
            value={settings.appLanguage}
            onChange={(e) => onUpdateSettings({ appLanguage: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border tx-surface-alt"
          >
            {APP_LANGUAGES.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center justify-between pt-2">
          <span>Data Saver Mode</span>
          <button
            type="button"
            role="switch"
            aria-checked={settings.dataSaverMode}
            onClick={() => onUpdateSettings({ dataSaverMode: !settings.dataSaverMode })}
            className={`w-11 h-6 rounded-full p-0.5 cursor-pointer ${
              settings.dataSaverMode ? 'tx-accent-bg' : 'bg-slate-600/40'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                settings.dataSaverMode ? 'translate-x-5' : ''
              }`}
            />
          </button>
        </div>
        <div className="flex items-center justify-end pt-2">
          <button
            type="button"
            onClick={handleBackupDownload}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border tx-surface-alt font-medium cursor-pointer"
          >
            <Download size={13} /> Export Chat Backup
          </button>
        </div>
      </section>

      {/* About & Policies */}
      <section className="rounded-2xl border tx-surface p-5 text-xs tx-muted space-y-2 leading-relaxed">
        <div className="text-sm font-semibold text-[var(--tx-text)]">About TalkX</div>
        <p>
          TalkX (com.talkx.messenger) — Your Chats. Your Style. Your Rules. Built with original
          branding, owner-isolated Firebase Firestore security rules, Web Crypto ECDH/AES-256-GCM
          helpers, and complete Android Jetpack Compose blueprint documentation.
        </p>
        <p>
          Privacy Policy: Email and phone records are stored in owner-only `user_private` documents.
          Media uploads obey Storage MIME and size limits. No third-party ad trackers.
        </p>
      </section>

      {/* Session Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border tx-surface text-sm font-medium hover:border-[var(--tx-accent)] cursor-pointer"
        >
          <LogOut size={16} /> Log out
        </button>
        <button
          type="button"
          onClick={() => setShowDeleteConfirm(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600/15 text-rose-400 border border-rose-500/30 text-sm font-medium hover:bg-rose-600/25 cursor-pointer"
        >
          <Trash2 size={16} /> Delete Account
        </button>
      </div>

      {showDeleteConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm account deletion"
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm rounded-2xl border tx-surface p-6 space-y-4">
            <h3 className="text-base font-semibold text-rose-400">Delete TalkX Account?</h3>
            <p className="text-xs tx-muted leading-relaxed">
              This clears your local workspace data and signs out of your active session. For
              Firebase Auth accounts, re-authentication may be required.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 rounded-xl border tx-surface-alt text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDeleteConfirm(false);
                  onDeleteAccount();
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-medium cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
