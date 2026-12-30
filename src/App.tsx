import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  deleteUser,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  Archive,
  BellOff,
  CheckCheck,
  Code2,
  Image as ImageIcon,
  Lock,
  MessageSquare,
  Palette,
  Phone,
  Pin,
  Plus,
  Radio,
  Search,
  Settings,
  Shield,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  AppSection,
  BlockedContact,
  CallEntry,
  ChatMessage,
  ChatThread,
  LinkedAccount,
  MainTab,
  MediaType,
  ScheduledMessageItem,
  StatusPrivacyOption,
  StatusUpdate,
  TalkXSettings,
  UserProfile,
} from './types/talkx';
import {
  DEFAULT_SETTINGS,
  INITIAL_ACCOUNTS,
  INITIAL_BLOCKED,
  INITIAL_CALLS,
  INITIAL_CHATS,
  INITIAL_MESSAGES,
  INITIAL_SCHEDULED,
  INITIAL_STATUSES,
} from './data/seedData';
import { applyThemeToDocument, getThemeById } from './data/themes';
import {
  applyDeleteForEveryone,
  computeUnreadTotal,
  filterChats,
  generateInviteCode,
  isSleepModeActive,
  toggleMessageReaction,
} from './utils/chatLogic';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from './utils/firebase';
import { generateIdentityKeyPair } from './utils/crypto';
import { sanitizeDisplayName, sanitizeMessageText } from './utils/validation';
import { TalkXLogo } from './components/TalkXLogo';
import { Avatar } from './components/Avatar';
import { AuthScreen } from './components/AuthScreen';
import { AppLockOverlay } from './components/AppLockOverlay';
import { ChatThreadView } from './components/ChatThreadView';
import { StatusView } from './components/StatusView';
import { ActiveCallModal, CallsView } from './components/CallsView';
import { CreateGroupModal, GroupInfoDrawer } from './components/GroupsModal';
import { ThemeStoreView } from './components/ThemeStoreView';
import { PrivacyDashboardView } from './components/PrivacyDashboardView';
import { ToolsAndSettingsView } from './components/ToolsAndSettingsView';
import { AndroidProjectHub } from './components/AndroidProjectHub';

const STORAGE_KEY = 'talkx_workspace_v1';

function loadLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY}_${key}`);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveLocal(key: string, value: unknown): void {
  try {
    localStorage.setItem(`${STORAGE_KEY}_${key}`, JSON.stringify(value));
  } catch {
    // Storage quota full or blocked
  }
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'TX';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export default function App() {
  const autoStart = useMemo(
    () => new URLSearchParams(window.location.search).get('autostart') === '1',
    []
  );

  const [firebaseStatus, setFirebaseStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [previewMode, setPreviewMode] = useState<boolean>(
    () => autoStart || loadLocal<boolean>('preview_mode', false)
  );
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [settings, setSettings] = useState<TalkXSettings>(() => ({
    ...DEFAULT_SETTINGS,
    ...loadLocal<Partial<TalkXSettings>>('settings', {}),
  }));
  const [profile, setProfile] = useState<UserProfile>(() =>
    loadLocal<UserProfile>('profile', {
      uid: 'preview_me',
      displayName: 'TalkX Preview',
      email: '',
      phone: '',
      about: 'Your Chats. Your Style. Your Rules.',
      initials: 'TX',
      isPreviewMode: true,
      emailVerified: false,
    })
  );

  const [chats, setChats] = useState<ChatThread[]>(() => loadLocal('chats', INITIAL_CHATS));
  const [messagesByChat, setMessagesByChat] = useState<Record<string, ChatMessage[]>>(() =>
    loadLocal('messages', INITIAL_MESSAGES)
  );
  const [statuses, setStatuses] = useState<StatusUpdate[]>(() =>
    loadLocal('statuses', INITIAL_STATUSES)
  );
  const [calls, setCalls] = useState<CallEntry[]>(() => loadLocal('calls', INITIAL_CALLS));
  const [scheduled, setScheduled] = useState<ScheduledMessageItem[]>(() =>
    loadLocal('scheduled', INITIAL_SCHEDULED)
  );
  const [blocked, setBlocked] = useState<BlockedContact[]>(() =>
    loadLocal('blocked', INITIAL_BLOCKED)
  );
  const [accounts, setAccounts] = useState<LinkedAccount[]>(() =>
    loadLocal('accounts', INITIAL_ACCOUNTS)
  );

  const [activeTab, setActiveTab] = useState<MainTab>('chats');
  const [section, setSection] = useState<AppSection>('main');
  const [activeChatId, setActiveChatId] = useState<string | null>('chat_maya');
  const [mobileShowThread, setMobileShowThread] = useState(false);
  const [chatQuery, setChatQuery] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [unreadOnly, setUnreadOnly] = useState(false);

  const [appLocked, setAppLocked] = useState(false);
  const [lockedChatPromptId, setLockedChatPromptId] = useState<string | null>(null);
  const [createGroupOpen, setCreateGroupOpen] = useState(false);
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [newChatName, setNewChatName] = useState('');
  const [groupDrawerOpen, setGroupDrawerOpen] = useState(false);
  const [activeCall, setActiveCall] = useState<{
    name: string;
    type: 'voice' | 'video';
    avatar?: string;
    initials: string;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Apply active theme preset + font + size across document root
  const activeTheme = useMemo(() => getThemeById(settings.themeId), [settings.themeId]);
  useEffect(() => {
    applyThemeToDocument(activeTheme, settings.fontFamily, settings.fontSize);
  }, [activeTheme, settings.fontFamily, settings.fontSize]);

  // Persist local workspace state
  useEffect(() => {
    saveLocal('settings', settings);
  }, [settings]);
  useEffect(() => {
    saveLocal('profile', profile);
  }, [profile]);
  useEffect(() => {
    saveLocal('chats', chats);
  }, [chats]);
  useEffect(() => {
    saveLocal('messages', messagesByChat);
  }, [messagesByChat]);
  useEffect(() => {
    saveLocal('statuses', statuses);
  }, [statuses]);
  useEffect(() => {
    saveLocal('calls', calls);
  }, [calls]);
  useEffect(() => {
    saveLocal('scheduled', scheduled);
  }, [scheduled]);
  useEffect(() => {
    saveLocal('blocked', blocked);
  }, [blocked]);
  useEffect(() => {
    saveLocal('accounts', accounts);
  }, [accounts]);
  useEffect(() => {
    saveLocal('preview_mode', previewMode);
  }, [previewMode]);

  // Initial Firestore connectivity probe & Auth listener
  useEffect(() => {
    testConnection().then(setFirebaseStatus);
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (user) {
        setPreviewMode(false);
        let fingerprint = profile.publicKeyFingerprint;
        try {
          const kp = await generateIdentityKeyPair();
          fingerprint = kp.fingerprint;
          if (user.emailVerified) {
            await setDoc(
              doc(db, 'users', user.uid),
              {
                uid: user.uid,
                displayName: sanitizeDisplayName(user.displayName || 'TalkX User'),
                photoURL: user.photoURL || '',
                about: 'On TalkX',
                online: true,
                isPublic: true,
                publicKey: kp.publicKeyB64.slice(0, 250),
                lastSeen: serverTimestamp(),
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              },
              { merge: true }
            );
            await setDoc(
              doc(db, 'user_private', user.uid),
              {
                uid: user.uid,
                email: user.email || '',
                phone: user.phoneNumber || '',
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              },
              { merge: true }
            );
          }
        } catch (err) {
          console.error('Profile sync skipped:', err);
        }

        const nextProfile: UserProfile = {
          uid: user.uid,
          displayName: user.displayName || 'TalkX User',
          email: user.email || '',
          phone: user.phoneNumber || '',
          about: 'On TalkX',
          photoURL: user.photoURL || undefined,
          initials: initialsOf(user.displayName || user.email || 'TX'),
          isPreviewMode: false,
          emailVerified: user.emailVerified,
          publicKeyFingerprint: fingerprint,
        };
        setProfile(nextProfile);
        setAccounts([
          {
            id: user.uid,
            displayName: nextProfile.displayName,
            email: nextProfile.email || 'Google account',
            initials: nextProfile.initials,
            active: true,
          },
        ]);
      }
    });
    return unsubscribe;
  }, []);

  // Optional live Firestore sync for authenticated user's chats (bounded query)
  useEffect(() => {
    if (!authReady || !firebaseUser) return;
    const uid = firebaseUser.uid;
    const chatsRef = collection(db, 'chats');
    const q = query(chatsRef, where('memberIds', 'array-contains', uid), limit(50));
    const unsub = onSnapshot(
      q,
      (snap) => {
        if (snap.empty) return;
        const remoteChats: ChatThread[] = snap.docs.map((d) => {
          const data = d.data();
          const name = String(data.name || 'Chat');
          return {
            id: d.id,
            type: data.type === 'group' ? 'group' : 'direct',
            name,
            subtitle: String(data.description || (data.type === 'group' ? 'Group chat' : 'Encrypted chat')),
            initials: initialsOf(name),
            avatarColor: '#5b45e0',
            online: false,
            lastSeenLabel: 'Synced via Firestore',
            unreadCount: 0,
            pinned: false,
            archived: false,
            muted: false,
            locked: false,
            disappearingHours: Number(data.disappearingHours || 0),
            memberIds: Array.isArray(data.memberIds) ? data.memberIds : [uid],
            adminIds: Array.isArray(data.adminIds) ? data.adminIds : [uid],
            memberNames: ['Synced Members'],
            announcement: data.announcement ? String(data.announcement) : undefined,
            inviteCode: data.inviteCode ? String(data.inviteCode) : undefined,
            lastMessageText: String(data.lastMessageText || 'Start chatting'),
            lastMessageTime: 'Live',
            lastMessageStatus: 'delivered',
            lastMessageFromMe: data.lastMessageSenderId === uid,
          };
        });
        setChats((prev) => {
          const remoteIds = new Set(remoteChats.map((c) => c.id));
          return [...remoteChats, ...prev.filter((c) => !remoteIds.has(c.id))];
        });
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'chats');
      }
    );
    return unsub;
  }, [authReady, firebaseUser]);

  // Generate local Web Crypto fingerprint on mount in preview mode
  useEffect(() => {
    if (profile.publicKeyFingerprint) return;
    generateIdentityKeyPair()
      .then(({ fingerprint }) =>
        setProfile((p) => ({ ...p, publicKeyFingerprint: fingerprint }))
      )
      .catch(() => {});
  }, [profile.publicKeyFingerprint]);

  const handleGoogleSignIn = async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in with Google via Firebase Auth.');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Google Sign-In failed.';
      setAuthError(msg);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      if (firebaseUser) await signOut(auth);
    } catch {
      // ignore
    }
    setPreviewMode(false);
    setSection('main');
    setActiveTab('chats');
    showToast('Signed out of TalkX.');
  };

  const handleDeleteAccount = async () => {
    try {
      if (firebaseUser) {
        await deleteUser(firebaseUser);
      }
      localStorage.clear();
      setPreviewMode(false);
      setChats(INITIAL_CHATS);
      setMessagesByChat(INITIAL_MESSAGES);
      setSettings(DEFAULT_SETTINGS);
      showToast('Account data cleared.');
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : 'Re-authentication required before deleting Firebase account.'
      );
    }
  };

  const sleepNowActive = useMemo(() => {
    const d = new Date();
    return isSleepModeActive(
      settings.sleepModeEnabled,
      settings.sleepStart,
      settings.sleepEnd,
      d.getHours() * 60 + d.getMinutes()
    );
  }, [settings.sleepModeEnabled, settings.sleepStart, settings.sleepEnd]);

  const totalUnread = useMemo(() => computeUnreadTotal(chats), [chats]);

  const filteredChats = useMemo(
    () =>
      filterChats(chats, {
        tab: activeTab === 'groups' ? 'groups' : 'chats',
        query: chatQuery,
        showArchived,
        unreadOnly,
      }),
    [chats, activeTab, chatQuery, showArchived, unreadOnly]
  );

  const activeChat = useMemo(
    () => chats.find((c) => c.id === activeChatId) ?? null,
    [chats, activeChatId]
  );

  const handleSelectChat = (chat: ChatThread) => {
    if (chat.locked && settings.appLockEnabled) {
      setLockedChatPromptId(chat.id);
      return;
    }
    setActiveChatId(chat.id);
    setSection('main');
    setMobileShowThread(true);
    setChats((prev) =>
      prev.map((c) => (c.id === chat.id ? { ...c, unreadCount: 0 } : c))
    );
  };

  const handleSendMessage = (payload: {
    chatId: string;
    text: string;
    mediaType: MediaType;
    mediaUrl?: string;
    mediaLabel?: string;
    replyToId?: string;
    replyPreview?: string;
  }) => {
    const cleanText = sanitizeMessageText(payload.text);
    if (!cleanText) return;
    const msg: ChatMessage = {
      id: `m_${Date.now()}`,
      chatId: payload.chatId,
      senderId: firebaseUser ? firebaseUser.uid : 'preview_me',
      senderName: profile.displayName,
      text: cleanText,
      mediaType: payload.mediaType,
      mediaUrl: payload.mediaUrl,
      mediaLabel: payload.mediaLabel,
      replyToId: payload.replyToId,
      replyPreview: payload.replyPreview,
      encrypted: true,
      reactions: {},
      status: 'delivered',
      createdAt: nowTimeLabel(),
    };
    setMessagesByChat((prev) => ({
      ...prev,
      [payload.chatId]: [...(prev[payload.chatId] || []), msg],
    }));
    setChats((prev) =>
      prev.map((c) =>
        c.id === payload.chatId
          ? {
              ...c,
              lastMessageText: cleanText,
              lastMessageTime: msg.createdAt,
              lastMessageStatus: msg.status,
              lastMessageFromMe: true,
            }
          : c
      )
    );
  };

  const handleReact = (chatId: string, msgId: string, emoji: string) => {
    setMessagesByChat((prev) => ({
      ...prev,
      [chatId]: (prev[chatId] || []).map((m) =>
        m.id === msgId ? toggleMessageReaction(m, emoji) : m
      ),
    }));
  };

  const handleEdit = (chatId: string, msgId: string, newText: string) => {
    const clean = sanitizeMessageText(newText);
    if (!clean) return;
    setMessagesByChat((prev) => ({
      ...prev,
      [chatId]: (prev[chatId] || []).map((m) =>
        m.id === msgId ? { ...m, text: clean, edited: true } : m
      ),
    }));
    showToast('Message updated');
  };

  const handlePin = (chatId: string, msgId: string) => {
    setMessagesByChat((prev) => ({
      ...prev,
      [chatId]: (prev[chatId] || []).map((m) =>
        m.id === msgId ? { ...m, pinned: !m.pinned } : m
      ),
    }));
  };

  const handleStar = (chatId: string, msgId: string) => {
    setMessagesByChat((prev) => ({
      ...prev,
      [chatId]: (prev[chatId] || []).map((m) =>
        m.id === msgId ? { ...m, starred: !m.starred } : m
      ),
    }));
  };

  const handleDeleteForMe = (chatId: string, msgId: string) => {
    setMessagesByChat((prev) => ({
      ...prev,
      [chatId]: (prev[chatId] || []).map((m) =>
        m.id === msgId ? { ...m, deletedForMe: true } : m
      ),
    }));
  };

  const handleDeleteForEveryone = (chatId: string, msgId: string) => {
    setMessagesByChat((prev) => ({
      ...prev,
      [chatId]: (prev[chatId] || []).map((m) =>
        m.id === msgId ? applyDeleteForEveryone(m, settings.antiDeleteEnabled) : m
      ),
    }));
  };

  const handleForward = (targetChatId: string, msg: ChatMessage) => {
    const forwarded: ChatMessage = {
      ...msg,
      id: `m_${Date.now()}`,
      chatId: targetChatId,
      senderId: firebaseUser ? firebaseUser.uid : 'preview_me',
      senderName: profile.displayName,
      forwarded: true,
      reactions: {},
      status: 'sent',
      createdAt: nowTimeLabel(),
    };
    setMessagesByChat((prev) => ({
      ...prev,
      [targetChatId]: [...(prev[targetChatId] || []), forwarded],
    }));
    showToast('Message forwarded');
  };

  const handleCreateGroup = (name: string, description: string, memberNames: string[]) => {
    const id = `grp_${Date.now()}`;
    const newGroup: ChatThread = {
      id,
      type: 'group',
      name,
      subtitle: `${memberNames.length} members · Encrypted group`,
      description,
      initials: initialsOf(name),
      avatarColor: '#4f46e5',
      online: true,
      lastSeenLabel: `${memberNames.length} members`,
      unreadCount: 0,
      pinned: false,
      archived: false,
      muted: false,
      locked: false,
      disappearingHours: 0,
      memberIds: [profile.uid],
      adminIds: [profile.uid],
      memberNames,
      announcement: 'Welcome to the group on TalkX!',
      inviteCode: generateInviteCode('TX'),
      lastMessageText: 'Group created',
      lastMessageTime: nowTimeLabel(),
      lastMessageStatus: 'sent',
      lastMessageFromMe: true,
    };
    setChats((prev) => [newGroup, ...prev]);
    setMessagesByChat((prev) => ({ ...prev, [id]: [] }));
    setActiveChatId(id);
    setActiveTab('groups');
    setSection('main');
    setMobileShowThread(true);
    showToast(`Created group "${name}"`);
  };

  const handleCreateDirectChat = (e: React.FormEvent) => {
    e.preventDefault();
    const name = sanitizeDisplayName(newChatName);
    if (!name) return;
    const id = `chat_${Date.now()}`;
    const thread: ChatThread = {
      id,
      type: 'direct',
      name,
      subtitle: 'TalkX contact',
      initials: initialsOf(name),
      avatarColor: '#2563eb',
      online: false,
      lastSeenLabel: 'Recently active',
      unreadCount: 0,
      pinned: false,
      archived: false,
      muted: false,
      locked: false,
      disappearingHours: 0,
      memberIds: [profile.uid],
      adminIds: [profile.uid],
      memberNames: [profile.displayName, name],
      lastMessageText: 'New conversation',
      lastMessageTime: nowTimeLabel(),
      lastMessageStatus: 'sent',
      lastMessageFromMe: true,
    };
    setChats((prev) => [thread, ...prev]);
    setMessagesByChat((prev) => ({ ...prev, [id]: [] }));
    setActiveChatId(id);
    setNewChatName('');
    setNewChatOpen(false);
    setSection('main');
    setActiveTab('chats');
    setMobileShowThread(true);
  };

  const handleAddStatus = (payload: {
    type: 'text' | 'image';
    content: string;
    caption: string;
    bgColor: string;
    privacy: StatusPrivacyOption;
  }) => {
    const now = Date.now();
    const item: StatusUpdate = {
      id: `st_${now}`,
      ownerId: profile.uid,
      ownerName: profile.displayName,
      ownerAvatar: profile.photoURL,
      ownerInitials: profile.initials,
      type: payload.type,
      content: payload.content,
      caption: payload.caption,
      bgColor: payload.bgColor,
      privacy: payload.privacy,
      viewCount: 0,
      viewed: true,
      reactions: [],
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(now + 24 * 3600_000).toISOString(),
    };
    setStatuses((prev) => [item, ...prev]);
    showToast('Status posted (expires in 24h)');
  };

  const handleHangupCall = (durationSec: number) => {
    if (!activeCall) return;
    const entry: CallEntry = {
      id: `call_${Date.now()}`,
      contactName: activeCall.name,
      contactAvatar: activeCall.avatar,
      initials: activeCall.initials,
      avatarColor: '#5b45e0',
      type: activeCall.type,
      direction: 'outgoing',
      durationSec,
      timestamp: `Today, ${nowTimeLabel()}`,
    };
    setCalls((prev) => [entry, ...prev]);
    setActiveCall(null);
    showToast('Call session ended (logged in history).');
  };

  // Show Auth Screen when neither signed in via Firebase nor in explicit Preview Mode
  if (!authReady && !autoStart) {
    return (
      <div className="min-h-screen tx-canvas flex items-center justify-center">
        <TalkXLogo size={44} showWordmark />
      </div>
    );
  }

  if (!firebaseUser && !previewMode) {
    return (
      <AuthScreen
        onGoogleSignIn={handleGoogleSignIn}
        onEnterPreview={() => {
          setPreviewMode(true);
          showToast('Opened Local Preview Workspace — sign in with Google anytime to sync.');
        }}
        authError={authError}
        authBusy={authBusy}
        firebaseStatus={firebaseStatus}
      />
    );
  }

  const navRailItems: Array<{ id: AppSection; label: string; icon: React.ReactNode }> = [
    { id: 'privacy', label: 'Privacy', icon: <Shield size={18} /> },
    { id: 'themes', label: 'Themes', icon: <Palette size={18} /> },
    { id: 'tools', label: 'Tools', icon: <Sparkles size={18} /> },
    { id: 'gallery', label: 'Media', icon: <ImageIcon size={18} /> },
    { id: 'android', label: 'Android', icon: <Code2 size={18} /> },
    { id: 'settings', label: 'Settings', icon: <Settings size={18} /> },
  ];

  const mainTabs: Array<{ id: MainTab; label: string; icon: React.ReactNode; badge?: number }> = [
    { id: 'chats', label: 'Chats', icon: <MessageSquare size={18} />, badge: totalUnread },
    { id: 'updates', label: 'Updates', icon: <Radio size={18} /> },
    { id: 'calls', label: 'Calls', icon: <Phone size={18} /> },
    { id: 'groups', label: 'Groups', icon: <Users size={18} /> },
  ];

  const showChatSplit = section === 'main' && (activeTab === 'chats' || activeTab === 'groups');

  return (
    <div className="h-screen w-full tx-canvas flex flex-col overflow-hidden">
      {/* Subtle Honest Mode Banner (only in Local Preview or when DND/Sleep active) */}
      {(previewMode || settings.dndEnabled || sleepNowActive) && (
        <div className="px-4 py-1.5 text-[11px] border-b tx-surface-alt flex items-center justify-between gap-3 shrink-0">
          <span className="truncate tx-muted">
            {previewMode
              ? 'Local preview workspace · Data stays in your browser until you sign in with Google via Firebase.'
              : ''}
            {settings.dndEnabled ? ' · DND active' : ''}
            {sleepNowActive ? ' · Sleep mode active' : ''}
          </span>
          {previewMode && (
            <button
              type="button"
              onClick={() => setPreviewMode(false)}
              className="tx-accent-text font-semibold whitespace-nowrap cursor-pointer shrink-0"
            >
              Sign in with Google
            </button>
          )}
        </div>
      )}

      {/* Main Responsive App Shell */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Desktop Left Navigation Rail */}
        <aside
          aria-label="TalkX primary navigation"
          className="hidden lg:flex w-20 flex-col items-center justify-between py-4 border-r tx-surface shrink-0"
        >
          <div className="flex flex-col items-center gap-4 w-full">
            <button
              type="button"
              aria-label="TalkX Home"
              onClick={() => {
                setSection('main');
                setActiveTab('chats');
              }}
              className="cursor-pointer"
            >
              <TalkXLogo size={38} />
            </button>

            <nav className="flex flex-col items-center gap-1 w-full px-2">
              {mainTabs.map((t) => {
                const active = section === 'main' && activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-label={t.label}
                    onClick={() => {
                      setSection('main');
                      setActiveTab(t.id);
                    }}
                    className={`relative w-full py-2.5 rounded-xl flex flex-col items-center gap-1 text-[10px] font-medium transition-colors cursor-pointer ${
                      active ? 'tx-accent-bg' : 'tx-muted hover:bg-white/10 hover:text-[var(--tx-text)]'
                    }`}
                  >
                    {t.icon}
                    {settings.navStyle !== 'compact' && <span>{t.label}</span>}
                    {Boolean(t.badge) && t.badge! > 0 && !active && (
                      <span className="absolute top-1.5 right-2.5 min-w-[16px] h-4 px-1 rounded-full tx-accent-bg text-[10px] flex items-center justify-center tabular-nums">
                        {t.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="w-8 h-px bg-[var(--tx-border)] my-1" />

            <nav className="flex flex-col items-center gap-1 w-full px-2">
              {navRailItems.map((item) => {
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={item.label}
                    onClick={() => setSection(item.id)}
                    className={`w-full py-2 rounded-xl flex flex-col items-center gap-1 text-[10px] font-medium transition-colors cursor-pointer ${
                      active ? 'tx-accent-bg' : 'tx-muted hover:bg-white/10 hover:text-[var(--tx-text)]'
                    }`}
                  >
                    {item.icon}
                    {settings.navStyle !== 'compact' && <span>{item.label}</span>}
                  </button>
                );
              })}
            </nav>
          </div>

          <button
            type="button"
            aria-label="Open profile settings"
            onClick={() => setSection('settings')}
            className="cursor-pointer"
          >
            <Avatar
              src={profile.photoURL}
              name={profile.displayName}
              initials={profile.initials}
              size="sm"
              color="#5b45e0"
            />
          </button>
        </aside>

        {/* Secondary Sidebar (Chats / Groups List) */}
        {showChatSplit && (
          <section
            aria-label="Conversation list"
            className={`${
              mobileShowThread ? 'hidden lg:flex' : 'flex'
            } w-full lg:w-80 xl:w-96 flex-col border-r tx-surface shrink-0 min-h-0`}
          >
            <header className="px-4 py-3.5 border-b tx-border flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 lg:hidden">
                <TalkXLogo size={28} showWordmark />
              </div>
              <h1 className="hidden lg:block text-lg font-bold tracking-tight">
                {activeTab === 'groups' ? 'Groups' : 'Chats'}
              </h1>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Open Theme Store"
                  onClick={() => setSection('themes')}
                  className="lg:hidden p-2 rounded-xl hover:bg-white/10 tx-muted cursor-pointer"
                >
                  <Palette size={17} />
                </button>
                <button
                  type="button"
                  aria-label="Open Privacy Dashboard"
                  onClick={() => setSection('privacy')}
                  className="lg:hidden p-2 rounded-xl hover:bg-white/10 tx-muted cursor-pointer"
                >
                  <Shield size={17} />
                </button>
                <button
                  type="button"
                  aria-label="Open Settings"
                  onClick={() => setSection('settings')}
                  className="lg:hidden p-2 rounded-xl hover:bg-white/10 tx-muted cursor-pointer"
                >
                  <Settings size={17} />
                </button>
                <button
                  type="button"
                  aria-label={activeTab === 'groups' ? 'Create group' : 'New chat'}
                  onClick={() =>
                    activeTab === 'groups' ? setCreateGroupOpen(true) : setNewChatOpen(true)
                  }
                  className="p-2 rounded-xl tx-accent-bg cursor-pointer"
                >
                  <Plus size={16} />
                </button>
              </div>
            </header>

            <div className="p-3 space-y-2.5 border-b tx-border shrink-0">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 tx-muted" />
                <input
                  type="search"
                  value={chatQuery}
                  onChange={(e) => setChatQuery(e.target.value)}
                  placeholder="Search all chats..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border tx-surface-alt text-xs focus:outline-none focus:ring-2 focus:ring-[var(--tx-accent)]"
                />
              </div>

              {activeTab === 'chats' && (
                <div className="flex items-center gap-1.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => {
                      setShowArchived(false);
                      setUnreadOnly(false);
                    }}
                    className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                      !showArchived && !unreadOnly ? 'tx-accent-bg' : 'tx-surface-alt tx-muted'
                    }`}
                  >
                    All
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowArchived(false);
                      setUnreadOnly((u) => !u);
                    }}
                    className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                      unreadOnly ? 'tx-accent-bg' : 'tx-surface-alt tx-muted'
                    }`}
                  >
                    Unread
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowArchived((a) => !a);
                      setUnreadOnly(false);
                    }}
                    className={`px-2.5 py-1 rounded-lg inline-flex items-center gap-1 cursor-pointer ${
                      showArchived ? 'tx-accent-bg' : 'tx-surface-alt tx-muted'
                    }`}
                  >
                    <Archive size={11} /> Archived
                  </button>
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-[var(--tx-border)]">
              {filteredChats.length === 0 ? (
                <div className="p-8 text-center space-y-2">
                  <p className="text-sm font-medium">No conversations found</p>
                  <p className="text-xs tx-muted">Try clearing your search or start a new chat.</p>
                </div>
              ) : (
                filteredChats.map((chat) => {
                  const selected = chat.id === activeChatId && section === 'main';
                  return (
                    <button
                      key={chat.id}
                      type="button"
                      onClick={() => handleSelectChat(chat)}
                      className={`w-full px-4 py-3.5 flex items-center gap-3 text-left transition-colors cursor-pointer ${
                        selected ? 'tx-surface-alt' : 'hover:bg-white/5'
                      }`}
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
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold truncate flex items-center gap-1">
                            {chat.name}
                            {chat.pinned && <Pin size={11} className="tx-accent-text shrink-0" />}
                            {chat.locked && <Lock size={11} className="tx-muted shrink-0" />}
                            {chat.muted && <BellOff size={11} className="tx-muted shrink-0" />}
                          </span>
                          <span className="text-[11px] tx-muted shrink-0 tabular-nums">
                            {chat.lastMessageTime}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs tx-muted truncate flex items-center gap-1">
                            {chat.lastMessageFromMe && (
                              <CheckCheck size={12} className="shrink-0 opacity-75" />
                            )}
                            {chat.lastMessageText}
                          </span>
                          {chat.unreadCount > 0 && (
                            <span className="min-w-[18px] h-[18px] px-1.5 rounded-full tx-accent-bg text-[10px] font-semibold flex items-center justify-center shrink-0 tabular-nums">
                              {chat.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </section>
        )}

        {/* Main Content Workspace */}
        <main
          className={`flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden ${
            showChatSplit && !mobileShowThread ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {section === 'privacy' && (
            <PrivacyDashboardView
              settings={settings}
              blocked={blocked}
              onUpdateSettings={(patch) => setSettings((s) => ({ ...s, ...patch }))}
              onAddBlocked={(name, reason) => {
                setBlocked((prev) => [
                  { id: `blk_${Date.now()}`, name, reason, blockedAt: 'Today' },
                  ...prev,
                ]);
                showToast(`${name} blocked & reported`);
              }}
              onUnblock={(id) => setBlocked((prev) => prev.filter((b) => b.id !== id))}
              onLockNow={() => setAppLocked(true)}
              onNotify={showToast}
            />
          )}

          {section === 'themes' && (
            <ThemeStoreView
              settings={settings}
              onUpdateSettings={(patch) => {
                setSettings((s) => ({ ...s, ...patch }));
                if (patch.themeId) {
                  showToast(`Applied theme: ${getThemeById(patch.themeId).name}`);
                }
              }}
            />
          )}

          {(section === 'settings' || section === 'tools' || section === 'gallery') && (
            <ToolsAndSettingsView
              mode={section}
              profile={profile}
              settings={settings}
              chats={chats}
              messagesByChat={messagesByChat}
              scheduled={scheduled}
              accounts={accounts}
              onUpdateProfile={(patch) =>
                setProfile((p) => ({
                  ...p,
                  ...patch,
                  initials: initialsOf(patch.displayName || p.displayName),
                }))
              }
              onUpdateSettings={(patch) => setSettings((s) => ({ ...s, ...patch }))}
              onAddScheduled={(chatId, text, scheduledFor) => {
                const c = chats.find((ch) => ch.id === chatId);
                setScheduled((prev) => [
                  {
                    id: `sch_${Date.now()}`,
                    chatId,
                    chatName: c?.name || 'Chat',
                    text,
                    scheduledFor,
                    status: 'pending',
                  },
                  ...prev,
                ]);
                showToast('Message scheduled');
              }}
              onCancelScheduled={(id) =>
                setScheduled((prev) =>
                  prev.map((s) => (s.id === id ? { ...s, status: 'cancelled' } : s))
                )
              }
              onLogout={handleLogout}
              onDeleteAccount={handleDeleteAccount}
              onNotify={showToast}
              onOpenPrivacy={() => setSection('privacy')}
              onOpenThemes={() => setSection('themes')}
              onOpenAndroid={() => setSection('android')}
            />
          )}

          {section === 'android' && <AndroidProjectHub />}

          {section === 'main' && activeTab === 'updates' && (
            <StatusView
              statuses={statuses}
              currentUserName={profile.displayName}
              currentUserInitials={profile.initials}
              hideStatusViews={settings.hideStatusViews}
              onAddStatus={handleAddStatus}
              onViewStatus={(id) => {
                if (settings.hideStatusViews) return;
                setStatuses((prev) =>
                  prev.map((s) =>
                    s.id === id && !s.viewed
                      ? { ...s, viewed: true, viewCount: s.viewCount + 1 }
                      : s
                  )
                );
              }}
              onReactStatus={(id, emoji) => {
                setStatuses((prev) =>
                  prev.map((s) =>
                    s.id === id ? { ...s, reactions: [...s.reactions, emoji] } : s
                  )
                );
                showToast(`Reacted ${emoji} to status`);
              }}
              onReplyStatus={(ownerName, text) => {
                const target = chats.find((c) => c.name === ownerName);
                if (target) {
                  handleSendMessage({
                    chatId: target.id,
                    text: `Status reply: ${text}`,
                    mediaType: 'text',
                  });
                }
                showToast(`Replied to ${ownerName}'s status`);
              }}
            />
          )}

          {section === 'main' && activeTab === 'calls' && (
            <CallsView
              calls={calls}
              chats={chats}
              onStartCall={(name, type, avatar, initials) =>
                setActiveCall({ name, type, avatar, initials: initials || initialsOf(name) })
              }
            />
          )}

          {showChatSplit &&
            (activeChat ? (
              <ChatThreadView
                chat={activeChat}
                messages={messagesByChat[activeChat.id] || []}
                allChats={chats}
                settings={settings}
                currentUserId={profile.uid}
                useWallpaper={Boolean(activeTheme.useWallpaper)}
                onBackMobile={() => setMobileShowThread(false)}
                onSendMessage={handleSendMessage}
                onReact={handleReact}
                onEdit={handleEdit}
                onPin={handlePin}
                onStar={handleStar}
                onDeleteForMe={handleDeleteForMe}
                onDeleteForEveryone={handleDeleteForEveryone}
                onForward={handleForward}
                onUpdateChatFlag={(chatId, patch) =>
                  setChats((prev) =>
                    prev.map((c) => (c.id === chatId ? { ...c, ...patch } : c))
                  )
                }
                onOpenGroupInfo={() => setGroupDrawerOpen(true)}
                onStartCall={(type) =>
                  setActiveCall({
                    name: activeChat.name,
                    type,
                    avatar: activeChat.photoURL,
                    initials: activeChat.initials,
                  })
                }
                onClearChat={(chatId) => {
                  setMessagesByChat((prev) => ({ ...prev, [chatId]: [] }));
                  showToast('Conversation cleared');
                }}
                onNotify={showToast}
              />
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-8 text-center space-y-3">
                <TalkXLogo size={52} />
                <h2 className="text-lg font-semibold">Select a conversation</h2>
                <p className="text-xs tx-muted max-w-sm">
                  Your Chats. Your Style. Your Rules. Pick a chat or group from the list, or start a
                  new encrypted thread.
                </p>
              </div>
            ))}
        </main>
      </div>

      {/* Mobile Bottom Tab Navigation (4 Tabs, <= 15% height cap) */}
      <nav
        aria-label="Mobile bottom tabs"
        className="lg:hidden grid grid-cols-4 h-16 border-t tx-surface shrink-0"
      >
        {mainTabs.map((t) => {
          const active = section === 'main' && activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setSection('main');
                setActiveTab(t.id);
                setMobileShowThread(false);
              }}
              className={`relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium cursor-pointer ${
                active ? 'tx-accent-text' : 'tx-muted'
              }`}
            >
              <span className="relative inline-flex">
                {t.icon}
                {Boolean(t.badge) && t.badge! > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full tx-accent-bg text-[9px] text-white flex items-center justify-center tabular-nums">
                    {t.badge}
                  </span>
                )}
              </span>
              <span>{t.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Modals & Overlays */}
      {createGroupOpen && (
        <CreateGroupModal
          onClose={() => setCreateGroupOpen(false)}
          onCreate={handleCreateGroup}
        />
      )}

      {newChatOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Start new chat"
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleCreateDirectChat}
            className="w-full max-w-sm rounded-2xl border tx-surface p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold">Start New Chat</h3>
              <button
                type="button"
                aria-label="Close new chat dialog"
                onClick={() => setNewChatOpen(false)}
                className="p-1 tx-muted cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <input
              type="text"
              required
              autoFocus
              value={newChatName}
              onChange={(e) => setNewChatName(e.target.value)}
              placeholder="Contact name..."
              className="w-full px-3.5 py-2.5 rounded-xl border tx-surface-alt text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewChatOpen(false)}
                className="px-4 py-2 rounded-xl border tx-surface-alt text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl tx-accent-bg text-xs font-medium cursor-pointer"
              >
                Create Chat
              </button>
            </div>
          </form>
        </div>
      )}

      {groupDrawerOpen && activeChat && (
        <GroupInfoDrawer
          chat={activeChat}
          onClose={() => setGroupDrawerOpen(false)}
          onUpdate={(patch) =>
            setChats((prev) =>
              prev.map((c) => (c.id === activeChat.id ? { ...c, ...patch } : c))
            )
          }
          onLeave={() => {
            setChats((prev) => prev.filter((c) => c.id !== activeChat.id));
            setActiveChatId(null);
            showToast(`Left ${activeChat.name}`);
          }}
          onNotify={showToast}
        />
      )}

      {activeCall && <ActiveCallModal call={activeCall} onHangup={handleHangupCall} />}

      {appLocked && (
        <AppLockOverlay
          expectedPin={settings.appLockPin}
          biometricPreferred={settings.biometricPreferred}
          onUnlock={() => setAppLocked(false)}
        />
      )}

      {lockedChatPromptId && (
        <AppLockOverlay
          title="Locked Chat"
          expectedPin={settings.appLockPin}
          biometricPreferred={settings.biometricPreferred}
          onUnlock={() => {
            const target = chats.find((c) => c.id === lockedChatPromptId);
            setLockedChatPromptId(null);
            if (target) {
              setActiveChatId(target.id);
              setMobileShowThread(true);
            }
          }}
        />
      )}

      {/* Quiet Toast Feedback */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-slate-900 text-white border border-white/15 shadow-2xl text-xs whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
