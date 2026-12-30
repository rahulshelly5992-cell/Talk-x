// Constants mirrored verbatim from firebase-blueprint.json
export const FIELD_LIMITS = {
  idPattern: /^[a-zA-Z0-9_\-]+$/,
  idMax: 128,
  displayNameMax: 80,
  aboutMax: 200,
  emailMax: 254,
  phoneMax: 30,
  chatNameMax: 100,
  chatDescMax: 300,
  announcementMax: 300,
  messageTextMax: 4000,
  statusContentMax: 1000,
  statusCaptionMax: 300,
  autoReplyMax: 300,
  maxMembers: 50,
  maxAdmins: 10,
} as const;

export function isValidFirestoreId(value: string): boolean {
  return value.length > 0 && value.length <= FIELD_LIMITS.idMax && FIELD_LIMITS.idPattern.test(value);
}

export function sanitizeMessageText(raw: string): string {
  return raw.trim().slice(0, FIELD_LIMITS.messageTextMax);
}

export function sanitizeDisplayName(raw: string): string {
  return raw.trim().slice(0, FIELD_LIMITS.displayNameMax);
}

export function isSafeMediaUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isValidPin(pin: string): boolean {
  return /^\d{4}$/.test(pin);
}
