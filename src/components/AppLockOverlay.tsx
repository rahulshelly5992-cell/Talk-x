import React, { useState } from 'react';
import { Delete, Fingerprint, Lock } from 'lucide-react';
import { TalkXLogo } from './TalkXLogo';

interface AppLockOverlayProps {
  expectedPin: string;
  biometricPreferred: boolean;
  onUnlock: () => void;
  title?: string;
}

export const AppLockOverlay: React.FC<AppLockOverlayProps> = ({
  expectedPin,
  biometricPreferred,
  onUnlock,
  title = 'TalkX Locked',
}) => {
  const [entry, setEntry] = useState('');
  const [error, setError] = useState('');

  const handleDigit = (digit: string) => {
    if (entry.length >= 4) return;
    const next = entry + digit;
    setEntry(next);
    setError('');
    if (next.length === 4) {
      if (next === expectedPin) {
        onUnlock();
      } else {
        setError('Incorrect PIN. Try again.');
        setTimeout(() => setEntry(''), 300);
      }
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 tx-canvas flex items-center justify-center p-6"
    >
      <div className="w-full max-w-xs rounded-3xl border tx-surface p-7 flex flex-col items-center gap-6 shadow-2xl">
        <TalkXLogo size={44} />
        <div className="text-center space-y-1">
          <h2 className="text-lg font-semibold flex items-center justify-center gap-2">
            <Lock size={16} className="tx-accent-text" />
            {title}
          </h2>
          <p className="text-xs tx-muted">Enter your 4-digit PIN to continue</p>
        </div>

        <div className="flex items-center gap-3" aria-label={`PIN digits entered: ${entry.length} of 4`}>
          {[0, 1, 2, 3].map((idx) => (
            <span
              key={idx}
              className={`w-3.5 h-3.5 rounded-full transition-colors ${
                idx < entry.length ? 'tx-accent-bg' : 'border border-[var(--tx-border)]'
              }`}
            />
          ))}
        </div>

        {error && <p className="text-xs text-rose-400">{error}</p>}

        <div className="grid grid-cols-3 gap-3 w-full">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => handleDigit(d)}
              className="h-12 rounded-2xl border tx-surface-alt hover:opacity-90 font-semibold text-base tabular-nums cursor-pointer"
            >
              {d}
            </button>
          ))}
          <button
            type="button"
            aria-label="Biometric unlock unavailable in web browser"
            onClick={() =>
              setError(
                biometricPreferred
                  ? 'Device fingerprint uses Android BiometricPrompt on APK. Use your PIN here.'
                  : 'Use your 4-digit PIN to unlock.'
              )
            }
            className="h-12 rounded-2xl border tx-surface-alt flex items-center justify-center tx-muted cursor-pointer"
          >
            <Fingerprint size={18} />
          </button>
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="h-12 rounded-2xl border tx-surface-alt hover:opacity-90 font-semibold text-base tabular-nums cursor-pointer"
          >
            0
          </button>
          <button
            type="button"
            aria-label="Delete digit"
            onClick={() => {
              setEntry((prev) => prev.slice(0, -1));
              setError('');
            }}
            className="h-12 rounded-2xl border tx-surface-alt flex items-center justify-center tx-muted cursor-pointer"
          >
            <Delete size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};
