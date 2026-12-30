import { ChatMessage, ChatThread, StatusUpdate } from '../types/talkx';

export function filterChats(
  chats: ChatThread[],
  options: {
    tab: 'chats' | 'groups';
    query: string;
    showArchived: boolean;
    unreadOnly?: boolean;
  }
): ChatThread[] {
  const q = options.query.trim().toLowerCase();
  const matching = chats.filter((chat) => {
    if (options.tab === 'groups' && chat.type !== 'group') return false;
    if (options.tab === 'chats' && chat.archived !== options.showArchived) return false;
    if (options.unreadOnly && chat.unreadCount === 0) return false;
    if (!q) return true;
    return (
      chat.name.toLowerCase().includes(q) ||
      chat.lastMessageText.toLowerCase().includes(q) ||
      chat.subtitle.toLowerCase().includes(q)
    );
  });

  return [...matching].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.unreadCount - a.unreadCount;
  });
}

export function searchMessages(messages: ChatMessage[], query: string): ChatMessage[] {
  const q = query.trim().toLowerCase();
  const visible = messages.filter((m) => !m.deletedForMe);
  if (!q) return visible;
  return visible.filter(
    (m) =>
      m.text.toLowerCase().includes(q) ||
      m.senderName.toLowerCase().includes(q) ||
      (m.mediaLabel ?? '').toLowerCase().includes(q)
  );
}

export function toggleMessageReaction(
  message: ChatMessage,
  emoji: string
): ChatMessage {
  const nextReactions = { ...message.reactions };
  const prevEmoji = message.myReaction;

  if (prevEmoji && nextReactions[prevEmoji]) {
    const decremented = nextReactions[prevEmoji] - 1;
    if (decremented <= 0) {
      delete nextReactions[prevEmoji];
    } else {
      nextReactions[prevEmoji] = decremented;
    }
  }

  let nextMyReaction: string | undefined;
  if (prevEmoji !== emoji) {
    nextReactions[emoji] = (nextReactions[emoji] ?? 0) + 1;
    nextMyReaction = emoji;
  }

  return {
    ...message,
    reactions: nextReactions,
    myReaction: nextMyReaction,
  };
}

export function applyDeleteForEveryone(
  message: ChatMessage,
  antiDeleteEnabled: boolean
): ChatMessage {
  return {
    ...message,
    antiDeleteOriginalText: antiDeleteEnabled ? message.text : undefined,
    text: 'This message was deleted',
    deletedForEveryone: true,
    pinned: false,
  };
}

export function isStatusActive(status: StatusUpdate, nowMs: number = Date.now()): boolean {
  const expiry = new Date(status.expiresAt).getTime();
  return Number.isFinite(expiry) && expiry > nowMs;
}

export function isSleepModeActive(
  enabled: boolean,
  startHHMM: string,
  endHHMM: string,
  currentMinutes: number
): boolean {
  if (!enabled) return false;
  const parse = (hhmm: string): number | null => {
    const match = /^(\d{2}):(\d{2})$/.exec(hhmm);
    if (!match) return null;
    const h = Number(match[1]);
    const m = Number(match[2]);
    if (h < 0 || h > 23 || m < 0 || m > 59) return null;
    return h * 60 + m;
  };
  const start = parse(startHHMM);
  const end = parse(endHHMM);
  if (start === null || end === null || start === end) return false;
  if (start < end) {
    return currentMinutes >= start && currentMinutes < end;
  }
  // Overnight range, e.g. 22:30 -> 07:00
  return currentMinutes >= start || currentMinutes < end;
}

export function formatCallDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function formatChatExport(chatName: string, messages: ChatMessage[], format: 'txt' | 'json'): string {
  const visible = messages.filter((m) => !m.deletedForMe);
  if (format === 'json') {
    return JSON.stringify(
      {
        app: 'TalkX',
        chat: chatName,
        exportedAt: new Date().toISOString(),
        messages: visible.map((m) => ({
          sender: m.senderName,
          text: m.text,
          mediaType: m.mediaType,
          timestamp: m.createdAt,
          edited: Boolean(m.edited),
        })),
      },
      null,
      2
    );
  }
  const header = `TalkX Chat Export — ${chatName}\n`;
  const lines = visible.map(
    (m) => `[${m.createdAt}] ${m.senderName}: ${m.text}${m.edited ? ' (edited)' : ''}`
  );
  return `${header}${'-'.repeat(40)}\n${lines.join('\n')}`;
}

export function generateInviteCode(prefix = 'TX'): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = `${prefix}-`;
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function computeUnreadTotal(chats: ChatThread[]): number {
  return chats.reduce((sum, c) => sum + (c.archived ? 0 : c.unreadCount), 0);
}
