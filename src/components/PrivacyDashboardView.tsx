import React, { useState } from 'react';
import {
  Ban,
  EyeOff,
  Lock,
  Shield,
  ShieldAlert,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { BlockedContact, TalkXSettings, VisibilityOption } from '../types/talkx';
import { isValidPin } from '../utils/validation';

interface PrivacyDashboardViewProps {
  settings: TalkXSettings;
  blocked: BlockedContact[];
  onUpdateSettings: (patch: Partial<TalkXSettings>) => void;
  onAddBlocked: (name: string, reason: string) => void;
  onUnblock: (id: string) => void;
  onLockNow: () => void;
  onNotify: (msg: string) => void;
}

interface ToggleRowProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({ label, description, checked, onChange }) => (
  <div className="flex items-center justify-between gap-4 py-3.5 border-b border-[var(--tx-border)] last:border-b-0">
    <div className="min-w-0">
      <div className="text-sm font-medium">{label}</div>
      <div className="text-xs tx-muted leading-relaxed">{description}</div>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer ${
        checked ? 'tx-accent-bg' : 'bg-slate-600/40'
      }`}
    >
      <span
        className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  </div>
);

export const PrivacyDashboardView: React.FC<PrivacyDashboardViewProps> = ({
  settings,
  blocked,
  onUpdateSettings,
  onAddBlocked,
  onUnblock,
  onLockNow,
  onNotify,
}) => {
  const [pinDraft, setPinDraft] = useState(settings.appLockPin);
  const [blockName, setBlockName] = useState('');
  const [blockReason, setBlockReason] = useState('');

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidPin(pinDraft)) {
      onNotify('PIN must be exactly 4 digits.');
      return;
    }
    onUpdateSettings({ appLockPin: pinDraft, appLockEnabled: true });
    onNotify('App Lock PIN updated.');
  };

  return (
    <div className="h-full overflow-y-auto p-5 lg:p-8 space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <Shield size={20} className="tx-accent-text" />
          Privacy Dashboard
        </h2>
        <p className="text-xs tx-muted mt-0.5">
          Control your visibility, receipts, app lock, anti-delete cache, and blocked contacts.
        </p>
      </div>

      {/* Stealth & Receipts */}
      <section className="rounded-2xl border tx-surface p-5">
        <h3 className="text-sm font-semibold flex items-center gap-2 mb-2">
          <EyeOff size={15} className="tx-accent-text" />
          Activity & Read Receipts
        </h3>
        <ToggleRow
          label="Hide Last Seen"
          description="Prevent others from seeing your last active timestamp."
          checked={settings.hideLastSeen}
          onChange={(v) => onUpdateSettings({ hideLastSeen: v })}
        />
        <ToggleRow
          label="Hide Online Status"
          description="Appear offline even while actively using TalkX."
          checked={settings.hideOnlineStatus}
          onChange={(v) => onUpdateSettings({ hideOnlineStatus: v })}
        />
        <ToggleRow
          label="Hide Blue Ticks"
          description="Suppress blue read indicator styling on outgoing and incoming threads."
          checked={settings.hideBlueTicks}
          onChange={(v) => onUpdateSettings({ hideBlueTicks: v })}
        />
        <ToggleRow
          label="Hide Read Receipts"
          description="Stop sending read confirmation events to peers."
          checked={settings.hideReadReceipts}
          onChange={(v) => onUpdateSettings({ hideReadReceipts: v })}
        />
        <ToggleRow
          label="Hide Typing Indicator"
          description="Do not broadcast typing activity in direct or group chats."
          checked={settings.hideTypingIndicator}
          onChange={(v) => onUpdateSettings({ hideTypingIndicator: v })}
        />
        <ToggleRow
          label="Hide Recording Indicator"
          description="Keep voice message recording private until sent."
          checked={settings.hideRecordingIndicator}
          onChange={(v) => onUpdateSettings({ hideRecordingIndicator: v })}
        />
        <ToggleRow
          label="Hide Status View Receipts"
          description="View updates privately without appearing in viewer counts."
          checked={settings.hideStatusViews}
          onChange={(v) => onUpdateSettings({ hideStatusViews: v })}
        />
      </section>

      {/* Anti-Delete Transparency */}
      <section className="rounded-2xl border tx-surface p-5 space-y-3">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <ShieldAlert size={15} className="tx-accent-text" />
          Anti-Delete Messages
        </h3>
        <ToggleRow
          label="Retain local snapshot when messages are deleted"
          description="Only preserves messages already delivered to this device before revocation. Never bypasses remote sender privacy or server retention rules."
          checked={settings.antiDeleteEnabled}
          onChange={(v) => onUpdateSettings({ antiDeleteEnabled: v })}
        />
      </section>

      {/* App Lock & PIN */}
      <section className="rounded-2xl border tx-surface p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <Lock size={15} className="tx-accent-text" />
            App Lock & Biometrics
          </h3>
          {settings.appLockEnabled && (
            <button
              type="button"
              onClick={onLockNow}
              className="px-3 py-1.5 rounded-lg border tx-surface-alt text-xs font-medium cursor-pointer"
            >
              Lock Now
            </button>
          )}
        </div>
        <ToggleRow
          label="Enable PIN App Lock"
          description="Require your 4-digit PIN before opening TalkX or locked conversations."
          checked={settings.appLockEnabled}
          onChange={(v) => onUpdateSettings({ appLockEnabled: v })}
        />
        <ToggleRow
          label="Prefer Fingerprint Unlock (Android)"
          description="Uses AndroidX BiometricPrompt on native APK builds."
          checked={settings.biometricPreferred}
          onChange={(v) => onUpdateSettings({ biometricPreferred: v })}
        />
        <form onSubmit={handleSavePin} className="flex items-center gap-2 pt-1">
          <label htmlFor="tx-pin-set" className="sr-only">4-digit PIN</label>
          <input
            id="tx-pin-set"
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={pinDraft}
            onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, '').slice(0, 4))}
            placeholder="4-digit PIN"
            className="w-36 px-3.5 py-2 rounded-xl border tx-surface-alt text-sm tabular-nums"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl tx-accent-bg text-xs font-medium cursor-pointer"
          >
            Save PIN
          </button>
        </form>
      </section>

      {/* Profile Visibility */}
      <section className="rounded-2xl border tx-surface p-5 space-y-4">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <UserCheck size={15} className="tx-accent-text" />
          Who Can See My Info
        </h3>
        <div className="grid sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label htmlFor="vis-photo" className="block tx-muted mb-1.5">Profile Photo</label>
            <select
              id="vis-photo"
              value={settings.profilePhotoVisibility}
              onChange={(e) =>
                onUpdateSettings({ profilePhotoVisibility: e.target.value as VisibilityOption })
              }
              className="w-full px-3 py-2 rounded-xl border tx-surface-alt"
            >
              <option value="everyone">Everyone</option>
              <option value="contacts">My Contacts</option>
              <option value="nobody">Nobody</option>
            </select>
          </div>
          <div>
            <label htmlFor="vis-about" className="block tx-muted mb-1.5">About Bio</label>
            <select
              id="vis-about"
              value={settings.aboutVisibility}
              onChange={(e) =>
                onUpdateSettings({ aboutVisibility: e.target.value as VisibilityOption })
              }
              className="w-full px-3 py-2 rounded-xl border tx-surface-alt"
            >
              <option value="everyone">Everyone</option>
              <option value="contacts">My Contacts</option>
              <option value="nobody">Nobody</option>
            </select>
          </div>
          <div>
            <label htmlFor="vis-status" className="block tx-muted mb-1.5">Status Updates</label>
            <select
              id="vis-status"
              value={settings.statusVisibility}
              onChange={(e) =>
                onUpdateSettings({ statusVisibility: e.target.value as TalkXSettings['statusVisibility'] })
              }
              className="w-full px-3 py-2 rounded-xl border tx-surface-alt"
            >
              <option value="everyone">Everyone</option>
              <option value="contacts">My Contacts</option>
              <option value="only">Only Me</option>
            </select>
          </div>
        </div>
      </section>

      {/* Blocked & Reported Contacts */}
      <section className="rounded-2xl border tx-surface p-5 space-y-4">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <Ban size={15} className="text-rose-400" />
          Blocked Contacts · {blocked.length}
        </h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!blockName.trim()) return;
            onAddBlocked(blockName.trim(), blockReason.trim() || 'Blocked by user');
            setBlockName('');
            setBlockReason('');
          }}
          className="flex flex-col sm:flex-row gap-2"
        >
          <input
            type="text"
            value={blockName}
            onChange={(e) => setBlockName(e.target.value)}
            placeholder="Contact name or phone"
            className="flex-1 px-3 py-2 rounded-xl border tx-surface-alt text-xs"
          />
          <input
            type="text"
            value={blockReason}
            onChange={(e) => setBlockReason(e.target.value)}
            placeholder="Reason (optional)"
            className="flex-1 px-3 py-2 rounded-xl border tx-surface-alt text-xs"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-medium cursor-pointer whitespace-nowrap"
          >
            Block & Report
          </button>
        </form>
        <div className="divide-y divide-[var(--tx-border)]">
          {blocked.map((b) => (
            <div key={b.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
              <div className="min-w-0">
                <div className="font-medium truncate">{b.name}</div>
                <div className="tx-muted">
                  {b.reason} · {b.blockedAt}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onUnblock(b.id)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border tx-surface-alt hover:border-[var(--tx-accent)] cursor-pointer shrink-0"
              >
                <Trash2 size={12} /> Unblock
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
