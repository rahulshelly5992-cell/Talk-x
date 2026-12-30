import React, { useState } from 'react';
import { Copy, LogOut, Shield, UserPlus, X } from 'lucide-react';
import { ChatThread } from '../types/talkx';
import { QrCodeSvg } from './QrCodeSvg';

interface CreateGroupModalProps {
  onClose: () => void;
  onCreate: (name: string, description: string, members: string[]) => void;
}

export const CreateGroupModal: React.FC<CreateGroupModalProps> = ({ onClose, onCreate }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [membersRaw, setMembersRaw] = useState('Maya Verma, Arjun Rao');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const members = membersRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    onCreate(name.trim(), description.trim(), ['You', ...members]);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Create group"
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border tx-surface p-6 space-y-4 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold">Create New Group</h3>
          <button
            type="button"
            aria-label="Close create group modal"
            onClick={onClose}
            className="p-1 tx-muted cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>
        <div>
          <label htmlFor="grp-name" className="block text-xs tx-muted mb-1">Group Name</label>
          <input
            id="grp-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Android Release Team"
            className="w-full px-3.5 py-2.5 rounded-xl border tx-surface-alt text-sm"
          />
        </div>
        <div>
          <label htmlFor="grp-desc" className="block text-xs tx-muted mb-1">Description</label>
          <textarea
            id="grp-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What is this group about?"
            className="w-full px-3.5 py-2 rounded-xl border tx-surface-alt text-sm"
          />
        </div>
        <div>
          <label htmlFor="grp-members" className="block text-xs tx-muted mb-1">
            Members (comma separated)
          </label>
          <input
            id="grp-members"
            type="text"
            value={membersRaw}
            onChange={(e) => setMembersRaw(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border tx-surface-alt text-sm"
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border tx-surface-alt text-xs font-medium cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl tx-accent-bg text-xs font-medium cursor-pointer"
          >
            Create Group
          </button>
        </div>
      </form>
    </div>
  );
};

interface GroupInfoDrawerProps {
  chat: ChatThread;
  onClose: () => void;
  onUpdate: (patch: Partial<ChatThread>) => void;
  onLeave: () => void;
  onNotify: (msg: string) => void;
}

export const GroupInfoDrawer: React.FC<GroupInfoDrawerProps> = ({
  chat,
  onClose,
  onUpdate,
  onLeave,
  onNotify,
}) => {
  const [newMember, setNewMember] = useState('');
  const [announcement, setAnnouncement] = useState(chat.announcement || '');
  const inviteUrl = `https://talkx.app/join/${chat.inviteCode || 'TX-INVITE'}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${chat.name} info`}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end"
    >
      <div className="w-full max-w-md h-full border-l tx-surface p-6 overflow-y-auto space-y-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold">
            {chat.type === 'group' ? 'Group Details' : 'Contact Details'}
          </h3>
          <button
            type="button"
            aria-label="Close details panel"
            onClick={onClose}
            className="p-1.5 rounded-lg tx-muted hover:bg-white/10 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-1">
          <h4 className="text-lg font-bold">{chat.name}</h4>
          <p className="text-xs tx-muted">{chat.description || chat.subtitle}</p>
        </div>

        {chat.type === 'group' && (
          <>
            <div className="space-y-2 pt-3 border-t border-[var(--tx-border)]">
              <label htmlFor="grp-ann" className="text-xs font-semibold flex items-center gap-1.5">
                <Shield size={13} className="tx-accent-text" />
                Group Announcement
              </label>
              <textarea
                id="grp-ann"
                rows={2}
                value={announcement}
                onChange={(e) => setAnnouncement(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border tx-surface-alt text-xs"
              />
              <div className="flex items-center justify-between gap-2">
                <label className="flex items-center gap-2 text-xs tx-muted">
                  <input
                    type="checkbox"
                    checked={Boolean(chat.onlyAdminsMessage)}
                    onChange={(e) => onUpdate({ onlyAdminsMessage: e.target.checked })}
                  />
                  Only admins can send messages
                </label>
                <button
                  type="button"
                  onClick={() => {
                    onUpdate({ announcement: announcement.trim() });
                    onNotify('Group announcement updated');
                  }}
                  className="px-3 py-1.5 rounded-lg tx-accent-bg text-xs font-medium cursor-pointer"
                >
                  Save
                </button>
              </div>
            </div>

            <div className="space-y-2 pt-3 border-t border-[var(--tx-border)]">
              <div className="text-xs font-semibold">Members · {chat.memberNames.length}</div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newMember.trim()) return;
                  onUpdate({ memberNames: [...chat.memberNames, newMember.trim()] });
                  setNewMember('');
                  onNotify('Member added to group');
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={newMember}
                  onChange={(e) => setNewMember(e.target.value)}
                  placeholder="Add member name..."
                  className="flex-1 px-3 py-1.5 rounded-xl border tx-surface-alt text-xs"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl tx-accent-bg text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                >
                  <UserPlus size={13} /> Add
                </button>
              </form>
              <div className="divide-y divide-[var(--tx-border)] text-xs">
                {chat.memberNames.map((member, idx) => (
                  <div key={`${member}-${idx}`} className="py-2 flex items-center justify-between">
                    <span>{member}</span>
                    <div className="flex items-center gap-2">
                      {idx < 2 && <span className="tx-accent-text text-[11px]">Admin</span>}
                      {idx >= 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdate({
                              memberNames: chat.memberNames.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-rose-400 hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--tx-border)] flex flex-col items-center gap-3">
              <div className="text-xs font-semibold self-start">Group Invite QR & Link</div>
              <QrCodeSvg value={inviteUrl} size={136} />
              <div className="w-full flex items-center gap-2">
                <input
                  readOnly
                  value={inviteUrl}
                  className="flex-1 px-3 py-1.5 rounded-xl border tx-surface-alt text-[11px] font-mono"
                />
                <button
                  type="button"
                  aria-label="Copy invite link"
                  onClick={() => {
                    navigator.clipboard?.writeText(inviteUrl).catch(() => {});
                    onNotify('Invite link copied');
                  }}
                  className="p-2 rounded-xl border tx-surface-alt cursor-pointer"
                >
                  <Copy size={14} />
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onLeave();
                onClose();
              }}
              className="w-full py-2.5 rounded-xl bg-rose-600/15 text-rose-400 border border-rose-500/30 text-xs font-medium flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut size={14} /> Leave Group
            </button>
          </>
        )}
      </div>
    </div>
  );
};
