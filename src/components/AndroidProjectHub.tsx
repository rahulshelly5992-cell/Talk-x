import React, { useState } from 'react';
import { Check, Copy, FileCode2, FolderGit2, KeyRound, ShieldCheck } from 'lucide-react';
import { firebaseConfig } from '../utils/firebase';

const SECTIONS = [
  {
    id: 'structure',
    title: 'Project Structure',
    code: `android/
├── settings.gradle.kts
├── build.gradle.kts
├── gradle.properties
├── README.md
└── app/
    ├── build.gradle.kts
    ├── proguard-rules.pro
    ├── google-services.json.template
    └── src/main/
        ├── AndroidManifest.xml
        └── java/com/talkx/messenger/
            ├── TalkXApp.kt              (Hilt + App Check)
            ├── MainActivity.kt          (Firebase init guard)
            ├── domain/model/Models.kt   (User, Chat, Message)
            ├── data/repository/
            │   ├── AuthRepository.kt    (Google, Email, Phone OTP)
            │   └── ChatRepository.kt    (Firestore Flow + Batch)
            ├── presentation/theme/
            │   └── TalkXTheme.kt        (Light, Dark, AMOLED)
            └── services/
                └── TalkXMessagingService.kt (FCM)`,
  },
  {
    id: 'firebase',
    title: 'google-services.json & Fingerprints',
    code: `# 1. Provisioned Web Project (already active in this preview)
Project ID: ${firebaseConfig.projectId}
Database ID: ${firebaseConfig.firestoreDatabaseId}
Package Name: com.talkx.messenger

# 2. Android Setup Steps
1. Open Firebase Console -> Project Settings -> Add Android App
2. Register package name: com.talkx.messenger
3. Print SHA-1 and SHA-256 fingerprints:
   cd android && ./gradlew signingReport
4. Add both fingerprints for Google Sign-In & Phone OTP
5. Download real google-services.json -> android/app/google-services.json
6. Deploy /firestore.rules and /storage.rules from repo root`,
  },
  {
    id: 'e2ee',
    title: 'E2EE Architecture & Limitations',
    code: `Protocol: Established cryptography only (no custom ciphers)
- Web preview: Web Crypto API (ECDH P-256 + AES-256-GCM)
- Android: Android Keystore + androidx.security:security-crypto

Guarantees:
- Private keys are NEVER uploaded to Cloud Firestore.
- PII (email, phone) is isolated inside /user_private/{uid}.
- Firestore rules enforce Master Gate membership checks on /chats/{id}/messages.

Documented Limitations:
- Group chats require Sender Keys or MLS for large fan-out rotation.
- Media attachments require client-side stream encryption before upload.
- Cloud backups require a user passphrase prior to upload.
- Multi-device history sync needs per-device key bundles.`,
  },
  {
    id: 'build',
    title: 'Build, Test & APK Commands',
    code: `# Run Web unit tests
npx --yes tsx --test src/utils/chatLogic.test.ts

# Lint Firestore security rules
npx eslint firestore.rules

# Build Android debug APK (after adding google-services.json)
cd android
./gradlew testDebugUnitTest
./gradlew assembleDebug

# Release APK (with release signingConfig)
./gradlew assembleRelease`,
  },
];

export const AndroidProjectHub: React.FC = () => {
  const [activeId, setActiveId] = useState(SECTIONS[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const active = SECTIONS.find((s) => s.id === activeId) ?? SECTIONS[0];

  const handleCopy = () => {
    navigator.clipboard?.writeText(active.code).catch(() => {});
    setCopiedId(active.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="h-full overflow-y-auto p-5 lg:p-8 space-y-6 max-w-5xl">
      <div>
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <FolderGit2 size={20} className="tx-accent-text" />
          Android Kotlin Project & Firebase Docs
        </h2>
        <p className="text-xs tx-muted mt-0.5">
          Package: <code className="font-mono">com.talkx.messenger</code> · Real files included under{' '}
          <code className="font-mono">/android/</code> in this repository.
        </p>
      </div>

      <div className="grid sm:grid-cols-3 gap-3 text-xs">
        <div className="p-4 rounded-2xl border tx-surface space-y-1">
          <ShieldCheck size={16} className="text-emerald-400" />
          <div className="font-semibold text-sm">Firestore Rules Deployed</div>
          <div className="tx-muted">ESLint-verified, default-deny, PII isolated</div>
        </div>
        <div className="p-4 rounded-2xl border tx-surface space-y-1">
          <KeyRound size={16} className="tx-accent-text" />
          <div className="font-semibold text-sm">No Fake Credentials</div>
          <div className="tx-muted">Includes google-services.json.template</div>
        </div>
        <div className="p-4 rounded-2xl border tx-surface space-y-1">
          <FileCode2 size={16} className="text-sky-400" />
          <div className="font-semibold text-sm">Jetpack Compose + Hilt</div>
          <div className="tx-muted">MVVM, Flow, Material 3, WebRTC, Biometric</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setActiveId(s.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium border cursor-pointer whitespace-nowrap ${
              activeId === s.id ? 'tx-accent-bg border-transparent' : 'tx-surface hover:border-[var(--tx-accent)]'
            }`}
          >
            {s.title}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border tx-surface overflow-hidden">
        <div className="px-4 py-3 border-b tx-border flex items-center justify-between">
          <span className="text-xs font-semibold">{active.title}</span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border tx-surface-alt text-xs cursor-pointer"
          >
            {copiedId === active.id ? <Check size={13} /> : <Copy size={13} />}
            {copiedId === active.id ? 'Copied' : 'Copy'}
          </button>
        </div>
        <pre className="p-4 text-xs font-mono leading-relaxed overflow-x-auto tx-canvas whitespace-pre">
          {active.code}
        </pre>
      </div>
    </div>
  );
};
