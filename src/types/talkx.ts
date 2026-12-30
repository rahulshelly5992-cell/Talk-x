export type ThemeMode = 'light' | 'dark' | 'amoled';

export type ThemeCategory = 'Core' | 'Gradient' | 'Vivid' | 'Monochrome' | 'Pastel' | 'Midnight';

export interface ThemePreset {
  id: string;
  name: string;
  category: ThemeCategory;
  mode: ThemeMode;
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  accent: string;
  accentHover: string;
  accentGradient: string;
  bubbleOut: string;
  bubbleOutText: string;
  bubbleIn: string;
  bubbleInText: string;
  useWallpaper?: boolean;
}

export type MainTab = 'chats' | 'updates' | 'calls' | 'groups';

export type AppSection =
  | 'main'
  | 'privacy'
  | 'themes'
  | 'settings'
  | 'tools'
  | 'android'
  | 'gallery';

export type BubbleStyle = 'rounded' | 'sharp' | 'ios' | 'minimal';
export type TickStyle = 'classic' | 'double-dot' | 'check-circle' | 'minimal';
export type FontSizeOption = 'sm' | 'md' | 'lg' | 'xl';
export type VisibilityOption = 'everyone' | 'contacts' | 'nobody';
export type StatusPrivacyOption = 'everyone' | 'contacts' | 'only';

export type MediaType =
  | 'text'
  | 'image'
  | 'video'
  | 'audio'
  | 'voice'
  | 'document'
  | 'location'
  | 'contact'
  | 'gif'
  | 'sticker';

export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read';

export interface MessageReaction {
  emoji: string;
  users: string[];
}

export interface ChatMessage {
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  text: string;
  mediaType: MediaType;
  mediaUrl?: string;
  mediaLabel?: string;
  replyToId?: string;
  replyPreview?: string;
  forwarded?: boolean;
  edited?: boolean;
  deletedForEveryone?: boolean;
  antiDeleteOriginalText?: string;
  deletedForMe?: boolean;
  pinned?: boolean;
  starred?: boolean;
  encrypted?: boolean;
  iv?: string;
  reactions: Record<string, number>;
  myReaction?: string;
  status: MessageStatus;
  createdAt: string;
  disappearsAt?: string;
}

export interface ChatThread {
  id: string;
  type: 'direct' | 'group';
  name: string;
  subtitle: string;
  description?: string;
  photoURL?: string;
  initials: string;
  avatarColor: string;
  online: boolean;
  lastSeenLabel: string;
  typing?: boolean;
  recording?: boolean;
  unreadCount: number;
  pinned: boolean;
  archived: boolean;
  muted: boolean;
  locked: boolean;
  disappearingHours: number;
  customWallpaper?: string;
  memberIds: string[];
  adminIds: string[];
  memberNames: string[];
  announcement?: string;
  inviteCode?: string;
  onlyAdminsMessage?: boolean;
  lastMessageText: string;
  lastMessageTime: string;
  lastMessageStatus: MessageStatus;
  lastMessageFromMe: boolean;
}

export interface StatusUpdate {
  id: string;
  ownerId: string;
  ownerName: string;
  ownerAvatar?: string;
  ownerInitials: string;
  type: 'text' | 'image' | 'video';
  content: string;
  caption?: string;
  bgColor: string;
  privacy: StatusPrivacyOption;
  viewCount: number;
  viewed: boolean;
  reactions: string[];
  createdAt: string;
  expiresAt: string;
}

export interface CallEntry {
  id: string;
  contactName: string;
  contactAvatar?: string;
  initials: string;
  avatarColor: string;
  type: 'voice' | 'video';
  direction: 'incoming' | 'outgoing' | 'missed';
  durationSec: number;
  timestamp: string;
  chatId?: string;
}

export interface ScheduledMessageItem {
  id: string;
  chatId: string;
  chatName: string;
  text: string;
  scheduledFor: string;
  status: 'pending' | 'sent' | 'cancelled';
}

export interface BlockedContact {
  id: string;
  name: string;
  reason: string;
  blockedAt: string;
}

export interface LinkedAccount {
  id: string;
  displayName: string;
  email: string;
  initials: string;
  active: boolean;
}

export interface TalkXSettings {
  themeId: string;
  fontFamily: string;
  fontSize: FontSizeOption;
  bubbleStyle: BubbleStyle;
  tickStyle: TickStyle;
  appIconStyle: 'indigo' | 'amoled' | 'aurora' | 'cobalt';
  navStyle: 'standard' | 'compact' | 'labels-only';
  statusBarStyle: 'match' | 'translucent' | 'dark';
  hideLastSeen: boolean;
  hideOnlineStatus: boolean;
  hideBlueTicks: boolean;
  hideReadReceipts: boolean;
  hideTypingIndicator: boolean;
  hideRecordingIndicator: boolean;
  hideStatusViews: boolean;
  antiDeleteEnabled: boolean;
  appLockEnabled: boolean;
  appLockPin: string;
  biometricPreferred: boolean;
  dndEnabled: boolean;
  sleepModeEnabled: boolean;
  sleepStart: string;
  sleepEnd: string;
  autoReplyEnabled: boolean;
  autoReplyText: string;
  customNotificationSound: string;
  notificationPreview: boolean;
  contactOnlineAlerts: boolean;
  dataSaverMode: boolean;
  autoDownloadMedia: boolean;
  appLanguage: string;
  profilePhotoVisibility: VisibilityOption;
  aboutVisibility: VisibilityOption;
  statusVisibility: StatusPrivacyOption;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  about: string;
  photoURL?: string;
  initials: string;
  isPreviewMode: boolean;
  emailVerified: boolean;
  publicKeyFingerprint?: string;
}
