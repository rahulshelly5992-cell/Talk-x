import React, { useEffect, useState } from 'react';
import {
  Clock,
  Eye,
  Heart,
  Image as ImageIcon,
  Plus,
  Send,
  Type,
  X,
} from 'lucide-react';
import { StatusPrivacyOption, StatusUpdate } from '../types/talkx';
import { Avatar } from './Avatar';
import { isStatusActive } from '../utils/chatLogic';

interface StatusViewProps {
  statuses: StatusUpdate[];
  currentUserName: string;
  currentUserInitials: string;
  hideStatusViews: boolean;
  onAddStatus: (payload: {
    type: 'text' | 'image';
    content: string;
    caption: string;
    bgColor: string;
    privacy: StatusPrivacyOption;
  }) => void;
  onViewStatus: (id: string) => void;
  onReactStatus: (id: string, emoji: string) => void;
  onReplyStatus: (ownerName: string, text: string) => void;
}

const BG_CHOICES = [
  'linear-gradient(135deg, #6d28d9 0%, #2563eb 100%)',
  'linear-gradient(135deg, #0f766e 0%, #1d4ed8 100%)',
  'linear-gradient(135deg, #be185d 0%, #7e22ce 100%)',
  'linear-gradient(135deg, #1e293b 0%, #4338ca 100%)',
  'linear-gradient(135deg, #c2410c 0%, #be123c 100%)',
];

export const StatusView: React.FC<StatusViewProps> = ({
  statuses,
  currentUserName,
  currentUserInitials,
  hideStatusViews,
  onAddStatus,
  onViewStatus,
  onReactStatus,
  onReplyStatus,
}) => {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [replyText, setReplyText] = useState('');
  const [composerOpen, setComposerOpen] = useState(false);
  const [draftType, setDraftType] = useState<'text' | 'image'>('text');
  const [draftContent, setDraftContent] = useState('');
  const [draftCaption, setDraftCaption] = useState('');
  const [draftBg, setDraftBg] = useState(BG_CHOICES[0]);
  const [draftPrivacy, setDraftPrivacy] = useState<StatusPrivacyOption>('contacts');

  const activeStatuses = statuses.filter((s) => isStatusActive(s));
  const viewedStatus = viewerIndex !== null ? activeStatuses[viewerIndex] : null;

  useEffect(() => {
    if (viewerIndex === null) return;
    setProgress(0);
    const interval = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          if (viewerIndex < activeStatuses.length - 1) {
            setViewerIndex(viewerIndex + 1);
            onViewStatus(activeStatuses[viewerIndex + 1].id);
            return 0;
          }
          setViewerIndex(null);
          return 100;
        }
        return prev + 2;
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, [viewerIndex, activeStatuses.length]);

  const handleOpen = (idx: number) => {
    setViewerIndex(idx);
    onViewStatus(activeStatuses[idx].id);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const content = draftContent.trim();
    if (!content) return;
    onAddStatus({
      type: draftType,
      content,
      caption: draftCaption.trim(),
      bgColor: draftBg,
      privacy: draftPrivacy,
    });
    setDraftContent('');
    setDraftCaption('');
    setComposerOpen(false);
  };

  const formatAgo = (iso: string) => {
    const mins = Math.max(1, Math.floor((Date.now() - Date.parse(iso)) / 60000));
    if (mins < 60) return `${mins}m ago`;
    return `${Math.floor(mins / 60)}h ago`;
  };

  return (
    <div className="h-full overflow-y-auto p-5 lg:p-8 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">Updates</h2>
          <p className="text-xs tx-muted">
            24-hour status updates {hideStatusViews ? '· Stealth views active' : '· View receipts on'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setComposerOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl tx-accent-bg text-sm font-medium cursor-pointer whitespace-nowrap"
        >
          <Plus size={16} />
          New Status
        </button>
      </div>

      {/* My Status Card */}
      <button
        type="button"
        onClick={() => setComposerOpen(true)}
        className="w-full text-left flex items-center gap-4 p-4 rounded-2xl border tx-surface hover:opacity-95 transition-opacity cursor-pointer"
      >
        <div className="relative">
          <Avatar name={currentUserName} initials={currentUserInitials} color="#4f46e5" size="lg" />
          <span className="absolute bottom-0 right-0 w-5 h-5 rounded-full tx-accent-bg flex items-center justify-center ring-2 ring-[var(--tx-surface)]">
            <Plus size={12} />
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-semibold text-sm">My Status</div>
          <p className="text-xs tx-muted truncate">
            Share a photo, text update, or caption that expires in 24 hours
          </p>
        </div>
      </button>

      {/* Active Updates Grid */}
      <section className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider tx-muted">
          Recent Updates · {activeStatuses.length}
        </h3>
        {activeStatuses.length === 0 ? (
          <div className="rounded-2xl border tx-surface p-10 text-center space-y-2">
            <Clock size={24} className="mx-auto tx-muted" />
            <p className="text-sm font-medium">No active status updates</p>
            <p className="text-xs tx-muted">Updates expire automatically after 24 hours.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {activeStatuses.map((status, idx) => (
              <button
                key={status.id}
                type="button"
                onClick={() => handleOpen(idx)}
                className="group text-left rounded-2xl border tx-surface overflow-hidden flex flex-col hover:border-[var(--tx-accent)] transition-colors cursor-pointer"
              >
                <div
                  className="h-44 relative flex items-center justify-center p-5 overflow-hidden"
                  style={{
                    background: status.type === 'text' ? status.bgColor : '#0f172a',
                  }}
                >
                  {status.type === 'image' ? (
                    <img
                      src={status.content}
                      alt={status.caption || `${status.ownerName} status`}
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <p className="text-white text-center font-semibold text-sm leading-relaxed line-clamp-4">
                      {status.content}
                    </p>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center gap-2.5 text-white">
                    <Avatar
                      src={status.ownerAvatar}
                      name={status.ownerName}
                      initials={status.ownerInitials}
                      size="sm"
                      ring={!status.viewed}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{status.ownerName}</div>
                      <div className="text-[11px] text-white/75">
                        {formatAgo(status.createdAt)} · {status.privacy}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="p-3.5 flex items-center justify-between gap-2 text-xs tx-muted">
                  <span className="truncate">{status.caption || 'Tap to view'}</span>
                  <span className="inline-flex items-center gap-1 tabular-nums shrink-0">
                    <Eye size={13} />
                    {status.viewCount}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Create Status Modal */}
      {composerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Create status update"
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleCreate}
            className="w-full max-w-md rounded-2xl border tx-surface p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold">Post Status Update</h3>
              <button
                type="button"
                aria-label="Close status composer"
                onClick={() => setComposerOpen(false)}
                className="p-1.5 rounded-lg tx-muted hover:opacity-80 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDraftType('text')}
                className={`py-2 px-3 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 border cursor-pointer ${
                  draftType === 'text' ? 'tx-accent-bg border-transparent' : 'tx-surface-alt'
                }`}
              >
                <Type size={14} /> Text Status
              </button>
              <button
                type="button"
                onClick={() => setDraftType('image')}
                className={`py-2 px-3 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 border cursor-pointer ${
                  draftType === 'image' ? 'tx-accent-bg border-transparent' : 'tx-surface-alt'
                }`}
              >
                <ImageIcon size={14} /> Photo URL
              </button>
            </div>

            {draftType === 'text' ? (
              <>
                <div
                  className="h-32 rounded-xl p-4 flex items-center justify-center text-white text-center font-semibold text-sm"
                  style={{ background: draftBg }}
                >
                  {draftContent || 'Preview your status text here'}
                </div>
                <div className="flex items-center gap-2">
                  {BG_CHOICES.map((bg) => (
                    <button
                      key={bg}
                      type="button"
                      aria-label="Select background gradient"
                      onClick={() => setDraftBg(bg)}
                      className={`w-7 h-7 rounded-full cursor-pointer ${
                        draftBg === bg ? 'ring-2 ring-white ring-offset-2 ring-offset-[var(--tx-surface)]' : ''
                      }`}
                      style={{ background: bg }}
                    />
                  ))}
                </div>
                <textarea
                  rows={3}
                  required
                  value={draftContent}
                  onChange={(e) => setDraftContent(e.target.value)}
                  placeholder="Write what's on your mind..."
                  className="w-full px-3.5 py-2.5 rounded-xl border tx-surface-alt text-sm focus:outline-none focus:ring-2 focus:ring-[var(--tx-accent)]"
                />
              </>
            ) : (
              <input
                type="url"
                required
                value={draftContent}
                onChange={(e) => setDraftContent(e.target.value)}
                placeholder="https://example.com/photo.jpg"
                className="w-full px-3.5 py-2.5 rounded-xl border tx-surface-alt text-sm focus:outline-none focus:ring-2 focus:ring-[var(--tx-accent)]"
              />
            )}

            <input
              type="text"
              value={draftCaption}
              onChange={(e) => setDraftCaption(e.target.value)}
              placeholder="Optional caption"
              className="w-full px-3.5 py-2.5 rounded-xl border tx-surface-alt text-sm focus:outline-none focus:ring-2 focus:ring-[var(--tx-accent)]"
            />

            <div className="flex items-center justify-between gap-3">
              <label htmlFor="st-privacy" className="text-xs tx-muted">
                Visibility
              </label>
              <select
                id="st-privacy"
                value={draftPrivacy}
                onChange={(e) => setDraftPrivacy(e.target.value as StatusPrivacyOption)}
                className="px-3 py-1.5 rounded-lg border tx-surface-alt text-xs"
              >
                <option value="everyone">Everyone</option>
                <option value="contacts">My contacts</option>
                <option value="only">Only me</option>
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="px-4 py-2 rounded-xl border tx-surface-alt text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl tx-accent-bg text-xs font-medium cursor-pointer"
              >
                Post Update
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Fullscreen Animated Status Viewer */}
      {viewedStatus && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Status from ${viewedStatus.ownerName}`}
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md h-[84vh] rounded-3xl overflow-hidden relative flex flex-col justify-between shadow-2xl border border-white/10">
            {/* Background */}
            {viewedStatus.type === 'image' ? (
              <img
                src={viewedStatus.content}
                alt={viewedStatus.caption || viewedStatus.ownerName}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <div
                className="absolute inset-0 flex items-center justify-center p-8"
                style={{ background: viewedStatus.bgColor }}
              >
                <p className="text-white text-2xl font-semibold text-center leading-snug">
                  {viewedStatus.content}
                </p>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-black/80 pointer-events-none" />

            {/* Top Progress + Owner */}
            <div className="relative z-10 p-4 space-y-3">
              <div className="h-1 bg-white/25 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white transition-all duration-100"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-white">
                <div className="flex items-center gap-2.5">
                  <Avatar
                    src={viewedStatus.ownerAvatar}
                    name={viewedStatus.ownerName}
                    initials={viewedStatus.ownerInitials}
                    size="sm"
                  />
                  <div>
                    <div className="text-sm font-semibold">{viewedStatus.ownerName}</div>
                    <div className="text-[11px] text-white/75">
                      {formatAgo(viewedStatus.createdAt)} · {viewedStatus.privacy}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close status viewer"
                  onClick={() => setViewerIndex(null)}
                  className="p-2 rounded-full bg-black/40 hover:bg-black/60 text-white cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Bottom Caption, React & Reply */}
            <div className="relative z-10 p-4 space-y-3">
              {viewedStatus.caption && (
                <p className="text-sm text-white text-center">{viewedStatus.caption}</p>
              )}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={`Reply to ${viewedStatus.ownerName}...`}
                  className="flex-1 px-4 py-2.5 rounded-full bg-white/15 backdrop-blur-md text-white placeholder:text-white/65 text-xs focus:outline-none focus:ring-2 focus:ring-white/40"
                />
                <button
                  type="button"
                  aria-label="React with heart"
                  onClick={() => onReactStatus(viewedStatus.id, '❤️')}
                  className="p-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                >
                  <Heart size={16} />
                </button>
                <button
                  type="button"
                  aria-label="Send status reply"
                  onClick={() => {
                    if (!replyText.trim()) return;
                    onReplyStatus(viewedStatus.ownerName, replyText.trim());
                    setReplyText('');
                    setViewerIndex(null);
                  }}
                  className="p-2.5 rounded-full tx-accent-bg text-white cursor-pointer"
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
