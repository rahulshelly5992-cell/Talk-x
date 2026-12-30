import React, { useMemo, useRef, useState } from 'react';
import {
  Archive,
  ArrowLeft,
  BellOff,
  Check,
  CheckCheck,
  Copy,
  Download,
  Edit3,
  FileText,
  Forward,
  Info,
  Languages,
  Lock,
  MapPin,
  Mic,
  MoreVertical,
  Paperclip,
  Phone,
  Pin,
  Reply,
  Search,
  Send,
  Shield,
  Smile,
  Star,
  Trash2,
  UserPlus,
  Video,
  X,
} from 'lucide-react';
import {
  ChatMessage,
  ChatThread,
  MediaType,
  MessageStatus,
  TalkXSettings,
} from '../types/talkx';
import { Avatar } from './Avatar';
import { ASSETS, EMOJI_PALETTE, QUICK_REACTIONS, STICKER_PACK } from '../data/seedData';
import { formatChatExport, searchMessages } from '../utils/chatLogic';

interface ChatThreadViewProps {
  chat: ChatThread;
  messages: ChatMessage[];
  allChats: ChatThread[];
  settings: TalkXSettings;
  currentUserId: string;
  useWallpaper: boolean;
  onBackMobile: () => void;
  onSendMessage: (payload: {
    chatId: string;
    text: string;
    mediaType: MediaType;
    mediaUrl?: string;
    mediaLabel?: string;
    replyToId?: string;
    replyPreview?: string;
  }) => void;
  onReact: (chatId: string, msgId: string, emoji: string) => void;
  onEdit: (chatId: string, msgId: string, newText: string) => void;
  onPin: (chatId: string, msgId: string) => void;
  onStar: (chatId: string, msgId: string) => void;
  onDeleteForMe: (chatId: string, msgId: string) => void;
  onDeleteForEveryone: (chatId: string, msgId: string) => void;
  onForward: (targetChatId: string, msg: ChatMessage) => void;
  onUpdateChatFlag: (chatId: string, patch: Partial<ChatThread>) => void;
  onOpenGroupInfo: () => void;
  onStartCall: (type: 'voice' | 'video') => void;
  onClearChat: (chatId: string) => void;
  onNotify: (text: string) => void;
}

const BUBBLE_RADIUS: Record<TalkXSettings['bubbleStyle'], { out: string; in: string }> = {
  rounded: { out: 'rounded-2xl rounded-br-sm', in: 'rounded-2xl rounded-bl-sm' },
  sharp: { out: 'rounded-md', in: 'rounded-md' },
  ios: { out: 'rounded-[22px] rounded-br-md', in: 'rounded-[22px] rounded-bl-md' },
  minimal: { out: 'rounded-xl', in: 'rounded-xl' },
};

export const ChatThreadView: React.FC<ChatThreadViewProps> = ({
  chat,
  messages,
  allChats,
  settings,
  currentUserId,
  useWallpaper,
  onBackMobile,
  onSendMessage,
  onReact,
  onEdit,
  onPin,
  onStar,
  onDeleteForMe,
  onDeleteForEveryone,
  onForward,
  onUpdateChatFlag,
  onOpenGroupInfo,
  onStartCall,
  onClearChat,
  onNotify,
}) => {
  const [draft, setDraft] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [attachOpen, setAttachOpen] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [replyingTo, setReplyingTo] = useState<ChatMessage | null>(null);
  const [editingMsg, setEditingMsg] = useState<ChatMessage | null>(null);
  const [forwardMsg, setForwardMsg] = useState<ChatMessage | null>(null);
  const [activeActionMsgId, setActiveActionMsgId] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [translations, setTranslations] = useState<Record<string, string>>({});
  const bottomRef = useRef<HTMLDivElement>(null);

  const visibleMessages = useMemo(
    () => searchMessages(messages, searchQuery),
    [messages, searchQuery]
  );

  const pinnedMessage = useMemo(
    () => messages.find((m) => m.pinned && !m.deletedForMe && !m.deletedForEveryone),
    [messages]
  );

  const radii = BUBBLE_RADIUS[settings.bubbleStyle];

  const renderTicks = (status: MessageStatus) => {
    const readBlue = status === 'read' && !settings.hideBlueTicks;
    const colorCls = readBlue ? 'text-sky-200' : 'text-white/70';

    if (settings.tickStyle === 'minimal') {
      return <span className={`text-[10px] ${colorCls}`}>{status === 'read' ? 'Seen' : 'Sent'}</span>;
    }
    if (settings.tickStyle === 'double-dot') {
      return (
        <span className={`inline-flex gap-0.5 ${colorCls}`} aria-label={`Status: ${status}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-current" />
          {(status === 'delivered' || status === 'read') && (
            <span className="w-1.5 h-1.5 rounded-full bg-current" />
          )}
        </span>
      );
    }
    if (status === 'sending' || status === 'sent') {
      return <Check size={13} className={colorCls} aria-label={status} />;
    }
    return <CheckCheck size={13} className={colorCls} aria-label={status} />;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;

    if (editingMsg) {
      onEdit(chat.id, editingMsg.id, text);
      setEditingMsg(null);
      setDraft('');
      return;
    }

    onSendMessage({
      chatId: chat.id,
      text,
      mediaType: 'text',
      replyToId: replyingTo?.id,
      replyPreview: replyingTo?.text.slice(0, 72),
    });
    setDraft('');
    setReplyingTo(null);
    setEmojiOpen(false);
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
  };

  const handleShareLocation = () => {
    setAttachOpen(false);
    if (!navigator.geolocation) {
      onNotify('Location permission is unavailable in this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onSendMessage({
          chatId: chat.id,
          text: `Shared location (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`,
          mediaType: 'location',
          mediaLabel: 'Live GPS pin · User consent verified',
        });
      },
      () => onNotify('Location access denied — nothing was shared.')
    );
  };

  const handleTranslate = async (msg: ChatMessage) => {
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: msg.text, targetLanguage: settings.appLanguage }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        onNotify(err.error || 'Translation server unavailable — configure GEMINI_API_KEY to enable.');
        return;
      }
      const data = await res.json();
      setTranslations((prev) => ({ ...prev, [msg.id]: data.translatedText }));
    } catch {
      onNotify('Translation requires server connectivity and GEMINI_API_KEY.');
    }
  };

  const handleExport = (format: 'txt' | 'json') => {
    const content = formatChatExport(chat.name, messages, format);
    const blob = new Blob([content], { type: format === 'json' ? 'application/json' : 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `talkx-${chat.name.toLowerCase().replace(/\s+/g, '-')}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
    setMenuOpen(false);
    onNotify(`Exported ${chat.name} as .${format}`);
  };

  return (
    <div className="h-full flex flex-col relative overflow-hidden">
      {/* Chat Header */}
      <header className="h-16 px-4 border-b tx-surface flex items-center justify-between gap-3 shrink-0 z-20">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            aria-label="Back to chats"
            onClick={onBackMobile}
            className="lg:hidden p-2 -ml-1 rounded-xl hover:bg-white/10 tx-muted cursor-pointer"
          >
            <ArrowLeft size={19} />
          </button>
          <button
            type="button"
            onClick={onOpenGroupInfo}
            className="flex items-center gap-3 min-w-0 text-left cursor-pointer"
          >
            <Avatar
              src={chat.photoURL}
              name={chat.name}
              initials={chat.initials}
              color={chat.avatarColor}
              size="md"
              online={chat.online}
              hideOnline={settings.hideOnlineStatus}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="text-sm font-semibold truncate">{chat.name}</h2>
                {chat.locked && <Lock size={12} className="tx-accent-text shrink-0" />}
                {chat.muted && <BellOff size={12} className="tx-muted shrink-0" />}
              </div>
              <p className="text-xs tx-muted truncate">
                {settings.hideLastSeen && chat.type === 'direct'
                  ? 'Encrypted conversation'
                  : chat.lastSeenLabel}
                {chat.disappearingHours > 0 ? ` · ${chat.disappearingHours}h timer` : ''}
              </p>
            </div>
          </button>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            aria-label="Voice call"
            onClick={() => onStartCall('voice')}
            className="p-2 rounded-xl hover:bg-white/10 tx-muted hover:text-[var(--tx-text)] cursor-pointer"
          >
            <Phone size={17} />
          </button>
          <button
            type="button"
            aria-label="Video call"
            onClick={() => onStartCall('video')}
            className="p-2 rounded-xl hover:bg-white/10 tx-muted hover:text-[var(--tx-text)] cursor-pointer"
          >
            <Video size={17} />
          </button>
          <button
            type="button"
            aria-label="Search messages"
            onClick={() => setSearchOpen((o) => !o)}
            className="p-2 rounded-xl hover:bg-white/10 tx-muted hover:text-[var(--tx-text)] cursor-pointer"
          >
            <Search size={17} />
          </button>
          <div className="relative">
            <button
              type="button"
              aria-label="Conversation options"
              onClick={() => setMenuOpen((o) => !o)}
              className="p-2 rounded-xl hover:bg-white/10 tx-muted hover:text-[var(--tx-text)] cursor-pointer"
            >
              <MoreVertical size={17} />
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-2xl border tx-surface shadow-2xl p-1.5 z-30 text-xs space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    onOpenGroupInfo();
                    setMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 rounded-xl hover:bg-white/10 flex items-center gap-2.5 text-left cursor-pointer"
                >
                  <Info size={14} /> {chat.type === 'group' ? 'Group Info & Controls' : 'Contact Info'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateChatFlag(chat.id, { pinned: !chat.pinned });
                    setMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 rounded-xl hover:bg-white/10 flex items-center gap-2.5 text-left cursor-pointer"
                >
                  <Pin size={14} /> {chat.pinned ? 'Unpin chat' : 'Pin chat'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateChatFlag(chat.id, { muted: !chat.muted });
                    setMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 rounded-xl hover:bg-white/10 flex items-center gap-2.5 text-left cursor-pointer"
                >
                  <BellOff size={14} /> {chat.muted ? 'Unmute notifications' : 'Mute notifications'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateChatFlag(chat.id, { archived: !chat.archived });
                    setMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 rounded-xl hover:bg-white/10 flex items-center gap-2.5 text-left cursor-pointer"
                >
                  <Archive size={14} /> {chat.archived ? 'Unarchive chat' : 'Archive chat'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateChatFlag(chat.id, { locked: !chat.locked });
                    setMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 rounded-xl hover:bg-white/10 flex items-center gap-2.5 text-left cursor-pointer"
                >
                  <Lock size={14} /> {chat.locked ? 'Unlock chat' : 'Lock chat with PIN'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const nextHours = chat.disappearingHours === 0 ? 24 : chat.disappearingHours === 24 ? 168 : 0;
                    onUpdateChatFlag(chat.id, { disappearingHours: nextHours });
                    onNotify(nextHours === 0 ? 'Disappearing messages turned off' : `Disappearing timer: ${nextHours}h`);
                    setMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 rounded-xl hover:bg-white/10 flex items-center gap-2.5 text-left cursor-pointer"
                >
                  <Shield size={14} /> Disappearing: {chat.disappearingHours === 0 ? 'Off' : `${chat.disappearingHours}h`}
                </button>
                <button
                  type="button"
                  onClick={() => handleExport('txt')}
                  className="w-full px-3 py-2 rounded-xl hover:bg-white/10 flex items-center gap-2.5 text-left cursor-pointer"
                >
                  <Download size={14} /> Export chat (.txt)
                </button>
                <button
                  type="button"
                  onClick={() => handleExport('json')}
                  className="w-full px-3 py-2 rounded-xl hover:bg-white/10 flex items-center gap-2.5 text-left cursor-pointer"
                >
                  <FileText size={14} /> Export chat (.json)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClearChat(chat.id);
                    setMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 rounded-xl hover:bg-rose-500/15 text-rose-400 flex items-center gap-2.5 text-left cursor-pointer"
                >
                  <Trash2 size={14} /> Clear conversation
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Optional In-Chat Search Bar */}
      {searchOpen && (
        <div className="px-4 py-2 border-b tx-surface flex items-center gap-2 z-10">
          <Search size={14} className="tx-muted" />
          <input
            type="search"
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search messages in this chat..."
            className="flex-1 bg-transparent text-xs focus:outline-none"
          />
          <span className="text-[11px] tx-muted tabular-nums">{visibleMessages.length} found</span>
          <button
            type="button"
            aria-label="Close message search"
            onClick={() => {
              setSearchOpen(false);
              setSearchQuery('');
            }}
            className="p-1 tx-muted cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Pinned Message Banner */}
      {pinnedMessage && (
        <div className="px-4 py-2 border-b tx-surface-alt flex items-center justify-between gap-3 text-xs z-10">
          <div className="flex items-center gap-2 min-w-0">
            <Pin size={13} className="tx-accent-text shrink-0" />
            <span className="font-semibold shrink-0">Pinned:</span>
            <span className="tx-muted truncate">{pinnedMessage.text}</span>
          </div>
          <button
            type="button"
            aria-label="Unpin message"
            onClick={() => onPin(chat.id, pinnedMessage.id)}
            className="tx-muted hover:opacity-80 cursor-pointer shrink-0"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {/* Message Stream */}
      <div
        className="flex-1 overflow-y-auto px-4 lg:px-8 py-5 space-y-3 relative"
        style={
          useWallpaper || chat.customWallpaper
            ? {
                backgroundImage: `linear-gradient(rgba(11,13,23,0.72), rgba(11,13,23,0.78)), url(${chat.customWallpaper || ASSETS.wallpaperSilk})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }
            : undefined
        }
      >
        {/* Subtle E2EE notice */}
        <div className="flex justify-center pb-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] tx-muted tx-surface/90 border tx-border backdrop-blur-sm px-3 py-1 rounded-full">
            <Lock size={11} className="tx-accent-text" />
            End-to-end encryption architecture enabled (ECDH P-256 · AES-256-GCM)
          </span>
        </div>

        {chat.type === 'group' && chat.announcement && (
          <div className="max-w-lg mx-auto rounded-2xl border tx-surface/90 p-3 text-center text-xs tx-muted">
            <span className="font-semibold tx-accent-text">Announcement: </span>
            {chat.announcement}
          </div>
        )}

        {visibleMessages.length === 0 ? (
          <div className="py-16 text-center text-sm tx-muted">
            {searchQuery ? 'No messages match your search.' : 'No messages yet. Say hello on TalkX.'}
          </div>
        ) : (
          visibleMessages.map((msg) => {
            const isMine = msg.senderId === currentUserId || msg.senderId === 'preview_me';
            const reactionEntries = Object.entries(msg.reactions);
            const showActions = activeActionMsgId === msg.id;

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMine ? 'items-end' : 'items-start'} group tx-fade-up`}
              >
                <div className={`max-w-[82%] sm:max-w-[70%] lg:max-w-[60%] relative`}>
                  <div
                    className={`px-3.5 py-2.5 shadow-sm ${
                      isMine ? `tx-bubble-out ${radii.out}` : `tx-bubble-in ${radii.in}`
                    } ${msg.deletedForEveryone ? 'opacity-75 italic' : ''}`}
                  >
                    {chat.type === 'group' && !isMine && (
                      <div className="text-[11px] font-semibold tx-accent-text mb-1">
                        {msg.senderName}
                      </div>
                    )}

                    {msg.forwarded && (
                      <div className="text-[10px] opacity-75 flex items-center gap-1 mb-1">
                        <Forward size={10} /> Forwarded
                      </div>
                    )}

                    {msg.replyPreview && (
                      <div className="mb-2 px-2.5 py-1.5 rounded-lg bg-black/15 dark:bg-black/25 text-[11px] opacity-90 truncate">
                        {msg.replyPreview}
                      </div>
                    )}

                    {/* Media Types */}
                    {msg.mediaType === 'image' && msg.mediaUrl && !msg.deletedForEveryone && (
                      <div className="mb-2 rounded-xl overflow-hidden max-w-xs">
                        <img
                          src={msg.mediaUrl}
                          alt={msg.mediaLabel || msg.text}
                          referrerPolicy="no-referrer"
                          className="w-full h-48 object-cover"
                        />
                      </div>
                    )}

                    {msg.mediaType === 'document' && !msg.deletedForEveryone && (
                      <div className="mb-1.5 flex items-center gap-2.5 p-2.5 rounded-xl bg-black/5 dark:bg-black/25 border border-black/10 dark:border-white/10">
                        <FileText size={18} className="shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-medium truncate">{msg.text}</div>
                          <div className="text-[10px] opacity-75">{msg.mediaLabel || 'Document'}</div>
                        </div>
                      </div>
                    )}

                    {msg.mediaType === 'location' && !msg.deletedForEveryone && (
                      <div className="mb-1 flex items-center gap-2 text-xs font-medium">
                        <MapPin size={15} className="shrink-0" />
                        <span>{msg.text}</span>
                      </div>
                    )}

                    {msg.mediaType === 'sticker' && !msg.deletedForEveryone ? (
                      <div className="text-4xl py-1 px-2 text-center">{msg.text}</div>
                    ) : (
                      msg.mediaType !== 'document' &&
                      msg.mediaType !== 'location' && (
                        <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                          {msg.text}
                        </p>
                      )
                    )}

                    {msg.antiDeleteOriginalText && (
                      <p className="mt-1.5 pt-1.5 border-t border-white/15 text-[11px] not-italic opacity-85">
                        Anti-delete snapshot: {msg.antiDeleteOriginalText}
                      </p>
                    )}

                    {translations[msg.id] && (
                      <p className="mt-1.5 pt-1.5 border-t border-white/15 text-xs italic opacity-90">
                        {translations[msg.id]}
                      </p>
                    )}

                    <div className="mt-1 flex items-center justify-end gap-1.5 text-[10px] opacity-75 tabular-nums">
                      {msg.pinned && <Pin size={10} />}
                      {msg.starred && <Star size={10} />}
                      {msg.edited && <span>edited</span>}
                      <span>{msg.createdAt}</span>
                      {isMine && renderTicks(msg.status)}
                    </div>
                  </div>

                  {/* Reactions Strip */}
                  {reactionEntries.length > 0 && (
                    <div className={`flex items-center gap-1 mt-1 ${isMine ? 'justify-end' : 'justify-start'}`}>
                      {reactionEntries.map(([emoji, count]) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => onReact(chat.id, msg.id, emoji)}
                          className={`px-1.5 py-0.5 rounded-full text-[11px] border cursor-pointer ${
                            msg.myReaction === emoji
                              ? 'border-[var(--tx-accent)] tx-surface-alt'
                              : 'border-[var(--tx-border)] tx-surface'
                          }`}
                        >
                          {emoji} {count}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Quick Hover/Focus Action Toggle */}
                  {!msg.deletedForEveryone && (
                    <div
                      className={`mt-1 flex items-center gap-1 flex-wrap ${
                        isMine ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      <button
                        type="button"
                        aria-label={`Message actions for ${msg.text.slice(0, 20)}`}
                        onClick={() => setActiveActionMsgId(showActions ? null : msg.id)}
                        className="text-[11px] tx-muted hover:text-[var(--tx-text)] px-1.5 py-0.5 rounded-md opacity-60 hover:opacity-100 cursor-pointer"
                      >
                        {showActions ? 'Hide actions' : 'Actions'}
                      </button>
                      {showActions && (
                        <div className="flex items-center gap-1 flex-wrap p-1 rounded-xl border tx-surface shadow-lg">
                          {QUICK_REACTIONS.map((em) => (
                            <button
                              key={em}
                              type="button"
                              aria-label={`React ${em}`}
                              onClick={() => {
                                onReact(chat.id, msg.id, em);
                                setActiveActionMsgId(null);
                              }}
                              className="w-7 h-7 rounded-lg hover:bg-white/10 text-xs cursor-pointer"
                            >
                              {em}
                            </button>
                          ))}
                          <span className="w-px h-4 bg-[var(--tx-border)] mx-0.5" />
                          <button
                            type="button"
                            aria-label="Reply"
                            onClick={() => {
                              setReplyingTo(msg);
                              setActiveActionMsgId(null);
                            }}
                            className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
                          >
                            <Reply size={13} />
                          </button>
                          <button
                            type="button"
                            aria-label="Forward"
                            onClick={() => {
                              setForwardMsg(msg);
                              setActiveActionMsgId(null);
                            }}
                            className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
                          >
                            <Forward size={13} />
                          </button>
                          <button
                            type="button"
                            aria-label="Copy text"
                            onClick={() => {
                              navigator.clipboard?.writeText(msg.text).catch(() => {});
                              onNotify('Message copied');
                              setActiveActionMsgId(null);
                            }}
                            className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
                          >
                            <Copy size={13} />
                          </button>
                          {isMine && (
                            <button
                              type="button"
                              aria-label="Edit message"
                              onClick={() => {
                                setEditingMsg(msg);
                                setDraft(msg.text);
                                setActiveActionMsgId(null);
                              }}
                              className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
                            >
                              <Edit3 size={13} />
                            </button>
                          )}
                          <button
                            type="button"
                            aria-label={msg.pinned ? 'Unpin' : 'Pin'}
                            onClick={() => {
                              onPin(chat.id, msg.id);
                              setActiveActionMsgId(null);
                            }}
                            className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
                          >
                            <Pin size={13} />
                          </button>
                          <button
                            type="button"
                            aria-label={msg.starred ? 'Unstar' : 'Star'}
                            onClick={() => {
                              onStar(chat.id, msg.id);
                              setActiveActionMsgId(null);
                            }}
                            className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
                          >
                            <Star size={13} />
                          </button>
                          <button
                            type="button"
                            aria-label="Translate message"
                            onClick={() => {
                              handleTranslate(msg);
                              setActiveActionMsgId(null);
                            }}
                            className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
                          >
                            <Languages size={13} />
                          </button>
                          <button
                            type="button"
                            aria-label="Delete for me"
                            onClick={() => {
                              onDeleteForMe(chat.id, msg.id);
                              setActiveActionMsgId(null);
                            }}
                            className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-400 cursor-pointer"
                          >
                            <Trash2 size={13} />
                          </button>
                          {isMine && (
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteForEveryone(chat.id, msg.id);
                                setActiveActionMsgId(null);
                              }}
                              className="px-2 py-1 rounded-lg hover:bg-rose-500/20 text-rose-400 text-[10px] font-medium cursor-pointer whitespace-nowrap"
                            >
                              Delete all
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Composer Reply/Edit Context Strip */}
      {(replyingTo || editingMsg) && (
        <div className="px-4 py-2 border-t tx-surface-alt flex items-center justify-between gap-3 text-xs">
          <div className="min-w-0 truncate">
            <span className="font-semibold tx-accent-text">
              {editingMsg ? 'Editing message: ' : `Replying to ${replyingTo?.senderName}: `}
            </span>
            <span className="tx-muted">{editingMsg?.text || replyingTo?.text}</span>
          </div>
          <button
            type="button"
            aria-label="Cancel reply or edit"
            onClick={() => {
              setReplyingTo(null);
              setEditingMsg(null);
              setDraft('');
            }}
            className="p-1 tx-muted cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Emoji & Sticker Tray */}
      {emojiOpen && (
        <div className="p-3 border-t tx-surface space-y-3 z-20">
          <div className="flex flex-wrap gap-1.5">
            {EMOJI_PALETTE.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setDraft((d) => d + em)}
                className="w-9 h-9 rounded-xl hover:bg-white/10 text-lg cursor-pointer"
              >
                {em}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pt-1">
            {STICKER_PACK.map((stk) => (
              <button
                key={stk.id}
                type="button"
                onClick={() => {
                  onSendMessage({ chatId: chat.id, text: stk.glyph, mediaType: 'sticker' });
                  setEmojiOpen(false);
                }}
                className="shrink-0 px-3 py-2 rounded-xl text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                style={{ background: stk.bg }}
              >
                <span>{stk.glyph}</span>
                <span>{stk.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Attachment Tray */}
      {attachOpen && (
        <div className="p-3 border-t tx-surface flex flex-wrap items-center gap-2 z-20 text-xs">
          <button
            type="button"
            onClick={() => {
              onSendMessage({
                chatId: chat.id,
                text: 'Shared twilight design snapshot',
                mediaType: 'image',
                mediaUrl: ASSETS.statusCity,
                mediaLabel: 'Photo · JPEG',
              });
              setAttachOpen(false);
            }}
            className="px-3 py-2 rounded-xl border tx-surface-alt hover:border-[var(--tx-accent)] cursor-pointer"
          >
            Share Photo
          </button>
          <button
            type="button"
            onClick={() => {
              onSendMessage({
                chatId: chat.id,
                text: 'TalkX_Android_Architecture.pdf',
                mediaType: 'document',
                mediaLabel: 'PDF · 860 KB',
              });
              setAttachOpen(false);
            }}
            className="px-3 py-2 rounded-xl border tx-surface-alt hover:border-[var(--tx-accent)] cursor-pointer"
          >
            Share PDF Document
          </button>
          <button
            type="button"
            onClick={handleShareLocation}
            className="px-3 py-2 rounded-xl border tx-surface-alt hover:border-[var(--tx-accent)] flex items-center gap-1.5 cursor-pointer"
          >
            <MapPin size={13} /> Location (consent)
          </button>
          <button
            type="button"
            onClick={() => {
              onSendMessage({
                chatId: chat.id,
                text: 'Contact Card: Maya Verma (@mayav)',
                mediaType: 'contact',
                mediaLabel: 'TalkX Contact',
              });
              setAttachOpen(false);
            }}
            className="px-3 py-2 rounded-xl border tx-surface-alt hover:border-[var(--tx-accent)] flex items-center gap-1.5 cursor-pointer"
          >
            <UserPlus size={13} /> Contact Card
          </button>
        </div>
      )}

      {/* Composer Bar */}
      <form
        onSubmit={handleSubmit}
        className="p-3 lg:px-6 border-t tx-surface flex items-center gap-2 shrink-0 z-20"
      >
        <button
          type="button"
          aria-label="Toggle emoji and stickers"
          onClick={() => {
            setEmojiOpen((o) => !o);
            setAttachOpen(false);
          }}
          className="p-2.5 rounded-xl hover:bg-white/10 tx-muted cursor-pointer"
        >
          <Smile size={19} />
        </button>
        <button
          type="button"
          aria-label="Attach media or document"
          onClick={() => {
            setAttachOpen((o) => !o);
            setEmojiOpen(false);
          }}
          className="p-2.5 rounded-xl hover:bg-white/10 tx-muted cursor-pointer"
        >
          <Paperclip size={19} />
        </button>
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={
            recording
              ? 'Recording voice note...'
              : editingMsg
              ? 'Edit message...'
              : `Message ${chat.name}...`
          }
          className="flex-1 min-w-0 px-4 py-2.5 rounded-xl border tx-surface-alt text-sm focus:outline-none focus:ring-2 focus:ring-[var(--tx-accent)]"
        />
        {draft.trim() ? (
          <button
            type="submit"
            aria-label={editingMsg ? 'Save message edit' : 'Send message'}
            className="min-w-[44px] min-h-[44px] px-3.5 rounded-xl tx-accent-bg flex items-center justify-center cursor-pointer"
          >
            <Send size={17} />
          </button>
        ) : (
          <button
            type="button"
            aria-label={recording ? 'Stop and send voice message' : 'Record voice message'}
            onClick={() => {
              if (recording) {
                setRecording(false);
                onSendMessage({
                  chatId: chat.id,
                  text: 'Voice note (0:06)',
                  mediaType: 'voice',
                  mediaLabel: 'Audio message',
                });
              } else {
                setRecording(true);
                onNotify('Voice note preview recording started (click again to send)');
              }
            }}
            className={`min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center cursor-pointer ${
              recording ? 'bg-rose-600 text-white' : 'border tx-surface-alt tx-muted'
            }`}
          >
            <Mic size={17} />
          </button>
        )}
      </form>

      {/* Forward Message Modal */}
      {forwardMsg && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Forward message"
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm rounded-2xl border tx-surface p-5 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Forward to conversation</h3>
              <button
                type="button"
                aria-label="Close forward modal"
                onClick={() => setForwardMsg(null)}
                className="p-1 tx-muted cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <div className="space-y-1 max-h-64 overflow-y-auto">
              {allChats
                .filter((c) => c.id !== chat.id)
                .map((target) => (
                  <button
                    key={target.id}
                    type="button"
                    onClick={() => {
                      onForward(target.id, forwardMsg);
                      setForwardMsg(null);
                    }}
                    className="w-full p-2.5 rounded-xl hover:bg-white/10 flex items-center gap-3 text-left cursor-pointer"
                  >
                    <Avatar
                      src={target.photoURL}
                      name={target.name}
                      initials={target.initials}
                      color={target.avatarColor}
                      size="sm"
                    />
                    <span className="text-sm font-medium truncate">{target.name}</span>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
