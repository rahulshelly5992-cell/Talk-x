import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Mic,
  MicOff,
  Phone,
  PhoneIncoming,
  PhoneMissed,
  PhoneOff,
  PhoneOutgoing,
  Video,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CallEntry, ChatThread } from '../types/talkx';
import { Avatar } from './Avatar';
import { formatCallDuration } from '../utils/chatLogic';

interface CallsViewProps {
  calls: CallEntry[];
  chats: ChatThread[];
  onStartCall: (contactName: string, type: 'voice' | 'video', avatar?: string, initials?: string) => void;
}

export const CallsView: React.FC<CallsViewProps> = ({ calls, chats, onStartCall }) => {
  const contacts = chats.filter((c) => c.type === 'direct' && !c.archived);

  return (
    <div className="h-full overflow-y-auto p-5 lg:p-8 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">Calls</h2>
          <p className="text-xs tx-muted">
            WebRTC voice and video call log · Local camera/mic readiness check
          </p>
        </div>
      </div>

      {/* Quick Start Row */}
      <section className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider tx-muted">Start a call</h3>
        <div className="flex items-center gap-3 overflow-x-auto pb-2">
          {contacts.map((c) => (
            <div
              key={c.id}
              className="shrink-0 w-44 p-3.5 rounded-2xl border tx-surface flex flex-col items-center gap-2.5 text-center"
            >
              <Avatar src={c.photoURL} name={c.name} initials={c.initials} color={c.avatarColor} size="md" online={c.online} />
              <div className="text-xs font-semibold truncate w-full">{c.name}</div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label={`Voice call ${c.name}`}
                  onClick={() => onStartCall(c.name, 'voice', c.photoURL, c.initials)}
                  className="p-2 rounded-xl border tx-surface-alt hover:border-[var(--tx-accent)] cursor-pointer"
                >
                  <Phone size={14} />
                </button>
                <button
                  type="button"
                  aria-label={`Video call ${c.name}`}
                  onClick={() => onStartCall(c.name, 'video', c.photoURL, c.initials)}
                  className="p-2 rounded-xl border tx-surface-alt hover:border-[var(--tx-accent)] cursor-pointer"
                >
                  <Video size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Call History */}
      <section className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider tx-muted">Recent History</h3>
        <div className="rounded-2xl border tx-surface divide-y divide-[var(--tx-border)]">
          {calls.length === 0 ? (
            <div className="p-8 text-center text-sm tx-muted">No call records yet.</div>
          ) : (
            calls.map((call) => (
              <div key={call.id} className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar
                    src={call.contactAvatar}
                    name={call.contactName}
                    initials={call.initials}
                    color={call.avatarColor}
                    size="md"
                  />
                  <div className="min-w-0">
                    <div
                      className={`text-sm font-semibold truncate ${
                        call.direction === 'missed' ? 'text-rose-400' : ''
                      }`}
                    >
                      {call.contactName}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs tx-muted">
                      {call.direction === 'incoming' && <PhoneIncoming size={12} className="text-emerald-400" />}
                      {call.direction === 'outgoing' && <PhoneOutgoing size={12} className="text-sky-400" />}
                      {call.direction === 'missed' && <PhoneMissed size={12} className="text-rose-400" />}
                      <span className="capitalize">{call.direction}</span>
                      <span aria-hidden="true">·</span>
                      <span>{call.timestamp}</span>
                      {call.durationSec > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{formatCallDuration(call.durationSec)}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label={`${call.type === 'video' ? 'Video' : 'Voice'} call ${call.contactName}`}
                  onClick={() => onStartCall(call.contactName, call.type, call.contactAvatar, call.initials)}
                  className="p-2.5 rounded-xl border tx-surface-alt hover:border-[var(--tx-accent)] tx-accent-text cursor-pointer"
                >
                  {call.type === 'video' ? <Video size={16} /> : <Phone size={16} />}
                </button>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};

interface ActiveCallModalProps {
  call: { name: string; type: 'voice' | 'video'; avatar?: string; initials: string };
  onHangup: (durationSec: number) => void;
}

export const ActiveCallModal: React.FC<ActiveCallModalProps> = ({ call, onHangup }) => {
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(true);
  const [facing, setFacing] = useState<'user' | 'environment'>('user');
  const [mediaNotice, setMediaNotice] = useState<string>(
    'WebRTC local session ready — awaiting remote signaling peer (no fake call connection).'
  );
  const [seconds, setSeconds] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    let active = true;
    const startMedia = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setMediaNotice('Browser media devices unavailable here. Remote calls require HTTPS + signaling server.');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: call.type === 'video' ? { facingMode: facing } : false,
        });
        if (!active) {
          stream.getTracks().forEach((tr) => tr.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current && call.type === 'video') {
          videoRef.current.srcObject = stream;
        }
        setMediaNotice(
          'Local WebRTC track active. Connect a Firestore/TURN signaling server for remote peer audio/video.'
        );
      } catch {
        setMediaNotice(
          'Microphone/camera permission denied or unavailable. No call audio was transmitted.'
        );
      }
    };
    startMedia();
    return () => {
      active = false;
      streamRef.current?.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    };
  }, [call.type, facing]);

  useEffect(() => {
    streamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = !muted;
    });
  }, [muted]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${call.type} call with ${call.name}`}
      className="fixed inset-0 z-50 bg-[#070914] flex flex-col items-center justify-between p-8 text-white"
    >
      <div className="text-center space-y-1">
        <p className="text-xs uppercase tracking-widest text-indigo-300">
          {call.type === 'video' ? 'Outgoing Video Call' : 'Outgoing Voice Call'} · Signaling Wait
        </p>
        <h2 className="text-2xl font-bold">{call.name}</h2>
        <p className="text-xs text-slate-400 tabular-nums">Session timer: {formatCallDuration(seconds)}</p>
      </div>

      <div className="flex flex-col items-center gap-5 max-w-md w-full">
        {call.type === 'video' ? (
          <div className="w-full aspect-video rounded-3xl overflow-hidden bg-slate-900 border border-white/10 relative flex items-center justify-center">
            <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
            <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-black/60 text-[11px] text-white/80">
              Local preview ({facing === 'user' ? 'Front' : 'Rear'})
            </div>
          </div>
        ) : (
          <Avatar src={call.avatar} name={call.name} initials={call.initials} size="xl" />
        )}
        <p className="text-xs text-slate-300 text-center leading-relaxed px-4">{mediaNotice}</p>
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          aria-label={muted ? 'Unmute microphone' : 'Mute microphone'}
          onClick={() => setMuted((m) => !m)}
          className={`w-14 h-14 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
            muted ? 'bg-white text-slate-900' : 'bg-white/15 hover:bg-white/25 text-white'
          }`}
        >
          {muted ? <MicOff size={22} /> : <Mic size={22} />}
        </button>
        <button
          type="button"
          aria-label={speaker ? 'Mute speaker' : 'Enable speaker'}
          onClick={() => setSpeaker((s) => !s)}
          className={`w-14 h-14 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
            speaker ? 'bg-white/15 hover:bg-white/25 text-white' : 'bg-white text-slate-900'
          }`}
        >
          {speaker ? <Volume2 size={22} /> : <VolumeX size={22} />}
        </button>
        {call.type === 'video' && (
          <button
            type="button"
            aria-label="Switch camera"
            onClick={() => setFacing((f) => (f === 'user' ? 'environment' : 'user'))}
            className="w-14 h-14 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
          >
            <Camera size={22} />
          </button>
        )}
        <button
          type="button"
          aria-label="End call"
          onClick={() => onHangup(seconds)}
          className="w-14 h-14 rounded-full bg-rose-600 hover:bg-rose-500 flex items-center justify-center text-white cursor-pointer"
        >
          <PhoneOff size={22} />
        </button>
      </div>
    </div>
  );
};
