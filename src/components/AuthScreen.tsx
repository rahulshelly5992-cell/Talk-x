import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Lock,
  Mail,
  Palette,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { TalkXLogo } from './TalkXLogo';
import { ASSETS } from '../data/seedData';

interface AuthScreenProps {
  onGoogleSignIn: () => Promise<void>;
  onEnterPreview: () => void;
  authError: string | null;
  authBusy: boolean;
  firebaseStatus: 'checking' | 'online' | 'offline';
}

type AuthTab = 'google' | 'phone' | 'email';

export const AuthScreen: React.FC<AuthScreenProps> = ({
  onGoogleSignIn,
  onEnterPreview,
  authError,
  authBusy,
  firebaseStatus,
}) => {
  const [tab, setTab] = useState<AuthTab>('google');
  const [phoneInput, setPhoneInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [formNotice, setFormNotice] = useState<string | null>(null);

  const handleUnavailableProvider = (e: React.FormEvent, providerLabel: string) => {
    e.preventDefault();
    setFormNotice(
      `${providerLabel} sign-in requires enabling the provider in Firebase Console (Authentication → Sign-in method) and linking your SHA-1/SHA-256 certificate for Android. TalkX never simulates authentication — use Google Sign-In above or open the Local Preview Workspace.`
    );
  };

  return (
    <div className="min-h-screen w-full tx-canvas relative overflow-hidden flex flex-col lg:flex-row">
      {/* Subtle architectural gradient backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-45"
        style={{
          backgroundImage: `url(${ASSETS.wallpaperSilk})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 20% 20%, rgba(124,92,255,0.22), transparent 45%), radial-gradient(circle at 80% 80%, rgba(37,99,235,0.18), transparent 45%), linear-gradient(180deg, rgba(11,13,23,0.72), rgba(11,13,23,0.92))',
        }}
      />

      {/* Left Brand Showcase Column */}
      <div className="relative z-10 flex-1 flex flex-col justify-between p-8 lg:p-14 xl:p-20">
        <div className="flex items-center justify-between gap-6">
          <TalkXLogo size={38} showWordmark />
          <span className="text-xs text-slate-300/80 whitespace-nowrap">
            com.talkx.messenger · {firebaseStatus === 'online' ? 'Firebase ready' : firebaseStatus === 'offline' ? 'Offline' : 'Connecting'}
          </span>
        </div>

        <div className="max-w-xl my-10 lg:my-0 space-y-6">
          <h1
            className="text-4xl lg:text-5xl font-bold tracking-tight text-white leading-[1.1]"
            style={{ fontFamily: '"Outfit", sans-serif', textWrap: 'balance' }}
          >
            Your Chats. Your Style. Your Rules.
          </h1>
          <p className="text-base lg:text-lg text-slate-300 leading-relaxed max-w-lg">
            Private real-time messaging powered by Firebase Auth and Cloud Firestore, paired with a
            dedicated Privacy Dashboard, 108 custom themes, status updates, group controls, and an
            Android Jetpack Compose project blueprint.
          </p>

          <div className="grid sm:grid-cols-3 gap-6 pt-4 border-t border-white/10">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-indigo-300 text-sm font-semibold">
                <Lock size={15} />
                Encrypted
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Web Crypto ECDH & AES-256-GCM plus owner-only PII isolation.
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-blue-300 text-sm font-semibold">
                <Palette size={15} />
                108 Themes
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Light, Dark, AMOLED Black, custom fonts, bubbles, and ticks.
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-violet-300 text-sm font-semibold">
                <ShieldCheck size={15} />
                Privacy Rules
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Last seen, blue ticks, typing stealth, PIN lock, and anti-delete.
              </p>
            </div>
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-4 text-xs text-slate-400">
          <span>Firebase Auth</span>
          <span aria-hidden="true">·</span>
          <span>Cloud Firestore</span>
          <span aria-hidden="true">·</span>
          <span>WebRTC Calling</span>
          <span aria-hidden="true">·</span>
          <span>Kotlin + Compose Blueprint</span>
        </div>
      </div>

      {/* Right Authentication Card Column */}
      <div className="relative z-10 w-full lg:w-[480px] xl:w-[520px] flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#121626]/90 backdrop-blur-xl p-7 shadow-2xl space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold text-white">Sign in to TalkX</h2>
            <p className="text-sm text-slate-400">
              Choose an authentication method to connect your account.
            </p>
          </div>

          {/* Auth Method Tabs */}
          <div
            role="tablist"
            aria-label="Authentication methods"
            className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-white/5 border border-white/10"
          >
            {(
              [
                ['google', 'Google'],
                ['phone', 'Phone OTP'],
                ['email', 'Email'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                role="tab"
                type="button"
                aria-selected={tab === key}
                onClick={() => {
                  setTab(key);
                  setFormNotice(null);
                }}
                className={`py-2 px-3 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  tab === key
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {authError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-200 text-xs leading-relaxed"
            >
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          {formNotice && (
            <div
              role="status"
              className="flex items-start gap-2.5 p-3 rounded-xl bg-indigo-500/15 border border-indigo-400/30 text-indigo-100 text-xs leading-relaxed"
            >
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>{formNotice}</span>
            </div>
          )}

          {tab === 'google' && (
            <div className="space-y-4">
              <button
                type="button"
                disabled={authBusy}
                onClick={onGoogleSignIn}
                className="w-full min-h-[46px] px-4 py-3 rounded-xl bg-white text-slate-900 font-semibold text-sm flex items-center justify-center gap-3 hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-60"
              >
                <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                  <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.6 32.6 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.9z" />
                  <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
                  <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
                  <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
                </svg>
                {authBusy ? 'Connecting to Google...' : 'Continue with Google'}
              </button>
              <p className="text-xs text-slate-400 leading-relaxed">
                Uses real Firebase Authentication popup sign-in synced to your provisioned Cloud
                Firestore database.
              </p>
            </div>
          )}

          {tab === 'phone' && (
            <form
              onSubmit={(e) => handleUnavailableProvider(e, 'Phone OTP')}
              className="space-y-3"
            >
              <div>
                <label htmlFor="tx-phone" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Phone Number (with country code)
                </label>
                <div className="relative">
                  <Smartphone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="tx-phone"
                    type="tel"
                    required
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full min-h-[44px] rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors cursor-pointer"
              >
                Check Phone OTP Setup
              </button>
            </form>
          )}

          {tab === 'email' && (
            <form
              onSubmit={(e) => handleUnavailableProvider(e, 'Email & Password')}
              className="space-y-3"
            >
              <div>
                <label htmlFor="tx-email" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="tx-email"
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="tx-pass" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Password
                </label>
                <input
                  id="tx-pass"
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Enter password"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <button
                type="submit"
                className="w-full min-h-[44px] rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors cursor-pointer"
              >
                Check Email Auth Setup
              </button>
            </form>
          )}

          <div className="pt-4 border-t border-white/10 space-y-3">
            <button
              type="button"
              onClick={onEnterPreview}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-indigo-400/35 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-100 text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              Open Local Preview Workspace
              <ArrowRight size={16} />
            </button>
            <p className="text-[11px] text-slate-400 text-center leading-relaxed">
              Preview mode runs locally in your browser with no fake account login so you can inspect every screen, theme, and tool immediately.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
