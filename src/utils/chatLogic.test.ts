import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyDeleteForEveryone,
  computeUnreadTotal,
  filterChats,
  formatCallDuration,
  formatChatExport,
  isSleepModeActive,
  isStatusActive,
  searchMessages,
  toggleMessageReaction,
} from './chatLogic';
import { isSafeMediaUrl, isValidFirestoreId, isValidPin, sanitizeMessageText } from './validation';
import { ChatMessage, ChatThread, StatusUpdate } from '../types/talkx';
import { THEME_PRESETS } from '../data/themes';

const baseChat = (overrides: Partial<ChatThread>): ChatThread => ({
  id: 'c1',
  type: 'direct',
  name: 'Maya',
  subtitle: 'Architect',
  initials: 'MY',
  avatarColor: '#7c5cff',
  online: true,
  lastSeenLabel: 'Online',
  unreadCount: 0,
  pinned: false,
  archived: false,
  muted: false,
  locked: false,
  disappearingHours: 0,
  memberIds: ['me', 'maya'],
  adminIds: ['me'],
  memberNames: ['You', 'Maya'],
  lastMessageText: 'Hello',
  lastMessageTime: '10:00 AM',
  lastMessageStatus: 'read',
  lastMessageFromMe: false,
  ...overrides,
});

const baseMsg = (overrides: Partial<ChatMessage> = {}): ChatMessage => ({
  id: 'm1',
  chatId: 'c1',
  senderId: 'me',
  senderName: 'You',
  text: 'Launch build looks solid',
  mediaType: 'text',
  reactions: {},
  status: 'read',
  createdAt: '10:05 AM',
  ...overrides,
});

test('theme store contains at least 100 unique theme presets', () => {
  assert.ok(THEME_PRESETS.length >= 100, `Expected >= 100 themes, got ${THEME_PRESETS.length}`);
  const uniqueIds = new Set(THEME_PRESETS.map((t) => t.id));
  assert.equal(uniqueIds.size, THEME_PRESETS.length, 'Theme IDs must be unique');
});

test('filterChats separates groups, archived chats, and sorts pinned first', () => {
  const chats = [
    baseChat({ id: 'a', name: 'Alpha', pinned: false, unreadCount: 5 }),
    baseChat({ id: 'b', name: 'Beta', pinned: true, unreadCount: 0 }),
    baseChat({ id: 'c', name: 'Design Squad', type: 'group', unreadCount: 2 }),
    baseChat({ id: 'd', name: 'Old Chat', archived: true, unreadCount: 3 }),
  ];

  const main = filterChats(chats, { tab: 'chats', query: '', showArchived: false });
  assert.deepEqual(
    main.map((c) => c.id),
    ['b', 'a', 'c']
  );

  const archived = filterChats(chats, { tab: 'chats', query: '', showArchived: true });
  assert.deepEqual(archived.map((c) => c.id), ['d']);

  const groups = filterChats(chats, { tab: 'groups', query: 'design', showArchived: false });
  assert.deepEqual(groups.map((c) => c.id), ['c']);

  assert.equal(computeUnreadTotal(chats), 7);
});

test('toggleMessageReaction adds, swaps, and removes user reactions accurately', () => {
  let msg = baseMsg({ reactions: { '👍': 1 } });
  msg = toggleMessageReaction(msg, '❤️');
  assert.equal(msg.myReaction, '❤️');
  assert.equal(msg.reactions['❤️'], 1);
  assert.equal(msg.reactions['👍'], 1);

  msg = toggleMessageReaction(msg, '🔥');
  assert.equal(msg.myReaction, '🔥');
  assert.equal(msg.reactions['❤️'], undefined);
  assert.equal(msg.reactions['🔥'], 1);

  msg = toggleMessageReaction(msg, '🔥');
  assert.equal(msg.myReaction, undefined);
  assert.equal(msg.reactions['🔥'], undefined);
});

test('applyDeleteForEveryone preserves anti-delete snapshot only when enabled', () => {
  const msg = baseMsg({ text: 'Secret draft', pinned: true });
  const withAnti = applyDeleteForEveryone(msg, true);
  assert.equal(withAnti.deletedForEveryone, true);
  assert.equal(withAnti.text, 'This message was deleted');
  assert.equal(withAnti.antiDeleteOriginalText, 'Secret draft');
  assert.equal(withAnti.pinned, false);

  const withoutAnti = applyDeleteForEveryone(msg, false);
  assert.equal(withoutAnti.antiDeleteOriginalText, undefined);
});

test('searchMessages hides deletedForMe messages and matches text or sender', () => {
  const msgs = [
    baseMsg({ id: '1', text: 'Ship Kotlin module' }),
    baseMsg({ id: '2', text: 'Hidden message', deletedForMe: true }),
    baseMsg({ id: '3', text: 'Checking Gradle sync', senderName: 'Maya' }),
  ];
  assert.equal(searchMessages(msgs, 'hidden').length, 0);
  assert.deepEqual(
    searchMessages(msgs, 'maya').map((m) => m.id),
    ['3']
  );
});

test('isSleepModeActive handles overnight and daytime schedules', () => {
  assert.equal(isSleepModeActive(true, '22:30', '07:00', 23 * 60), true);
  assert.equal(isSleepModeActive(true, '22:30', '07:00', 6 * 60 + 30), true);
  assert.equal(isSleepModeActive(true, '22:30', '07:00', 12 * 60), false);
  assert.equal(isSleepModeActive(false, '22:30', '07:00', 23 * 60), false);
  assert.equal(isSleepModeActive(true, '09:00', '11:00', 10 * 60), true);
});

test('isStatusActive checks 24h expiry window', () => {
  const now = Date.parse('2026-12-30T12:00:00Z');
  const active: StatusUpdate = {
    id: 's1', ownerId: 'u1', ownerName: 'Maya', ownerInitials: 'MY',
    type: 'text', content: 'Hi', bgColor: '#7c5cff', privacy: 'everyone',
    viewCount: 1, viewed: false, reactions: [],
    createdAt: '2026-12-30T08:00:00Z',
    expiresAt: '2026-12-31T08:00:00Z',
  };
  const expired: StatusUpdate = { ...active, id: 's2', expiresAt: '2026-12-30T10:00:00Z' };
  assert.equal(isStatusActive(active, now), true);
  assert.equal(isStatusActive(expired, now), false);
});

test('formatCallDuration and formatChatExport work reliably', () => {
  assert.equal(formatCallDuration(125), '2:05');
  assert.equal(formatCallDuration(-5), '0:00');
  const txt = formatChatExport('Maya', [baseMsg({ text: 'Hello TalkX' })], 'txt');
  assert.ok(txt.includes('TalkX Chat Export — Maya'));
  assert.ok(txt.includes('Hello TalkX'));
  const json = JSON.parse(formatChatExport('Maya', [baseMsg({ text: 'Hi' })], 'json'));
  assert.equal(json.app, 'TalkX');
  assert.equal(json.messages.length, 1);
});

test('validation helpers block unsafe IDs, URLs, and oversized payloads', () => {
  assert.equal(isValidFirestoreId('chat_123-abc'), true);
  assert.equal(isValidFirestoreId('bad/id space'), false);
  assert.equal(isValidFirestoreId('a'.repeat(130)), false);
  assert.equal(isSafeMediaUrl('https://example.com/photo.jpg'), true);
  assert.equal(isSafeMediaUrl('/src/assets/images/test.jpg'), true);
  assert.equal(isSafeMediaUrl('javascript:alert(1)'), false);
  assert.equal(isSafeMediaUrl('data:text/html,<script>'), false);
  assert.equal(isValidPin('2468'), true);
  assert.equal(isValidPin('12a4'), false);
  assert.equal(sanitizeMessageText('x'.repeat(5000)).length, 4000);
});
