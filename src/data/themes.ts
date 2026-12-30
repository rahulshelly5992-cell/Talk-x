import { ThemeCategory, ThemeMode, ThemePreset } from '../types/talkx';

interface SeedSpec {
  id: string;
  name: string;
  accent: string;
  accent2: string;
  mode?: ThemeMode;
  category: ThemeCategory;
  bg?: string;
  surface?: string;
  surfaceAlt?: string;
  border?: string;
  text?: string;
  textMuted?: string;
  bubbleIn?: string;
  useWallpaper?: boolean;
}

function buildTheme(s: SeedSpec): ThemePreset {
  const mode: ThemeMode = s.mode ?? 'dark';
  const isLight = mode === 'light';
  const isAmoled = mode === 'amoled';

  const bg = s.bg ?? (isLight ? '#f5f7fb' : isAmoled ? '#000000' : '#0b0d17');
  const surface = s.surface ?? (isLight ? '#ffffff' : isAmoled ? '#090a0f' : '#121626');
  const surfaceAlt = s.surfaceAlt ?? (isLight ? '#edf0f7' : isAmoled ? '#12141c' : '#181d33');
  const border = s.border ?? (isLight ? '#dde3ef' : isAmoled ? '#1e2230' : '#242b45');
  const text = s.text ?? (isLight ? '#0f172a' : '#f3f5fc');
  const textMuted = s.textMuted ?? (isLight ? '#55627a' : '#96a0bf');
  const bubbleIn = s.bubbleIn ?? (isLight ? '#ebeff7' : isAmoled ? '#151722' : '#1a2038');

  return {
    id: s.id,
    name: s.name,
    category: s.category,
    mode,
    bg,
    surface,
    surfaceAlt,
    border,
    text,
    textMuted,
    accent: s.accent,
    accentHover: s.accent2,
    accentGradient: `linear-gradient(135deg, ${s.accent} 0%, ${s.accent2} 100%)`,
    bubbleOut: `linear-gradient(135deg, ${s.accent} 0%, ${s.accent2} 100%)`,
    bubbleOutText: '#ffffff',
    bubbleIn,
    bubbleInText: text,
    useWallpaper: s.useWallpaper,
  };
}

const CORE_SPECS: SeedSpec[] = [
  { id: 'talkx-indigo', name: 'TalkX Indigo', category: 'Core', mode: 'dark', accent: '#7c5cff', accent2: '#3b82f6', useWallpaper: true },
  { id: 'daylight-porcelain', name: 'Daylight Porcelain', category: 'Core', mode: 'light', accent: '#5b45e0', accent2: '#2563eb' },
  { id: 'amoled-void', name: 'AMOLED Void', category: 'Core', mode: 'amoled', accent: '#7c5cff', accent2: '#4f46e5', useWallpaper: true },
  { id: 'royal-violet', name: 'Royal Violet', category: 'Core', mode: 'dark', accent: '#9333ea', accent2: '#4f46e5', bg: '#0c0816', surface: '#140e24', surfaceAlt: '#1d1533', border: '#2c214a' },
  { id: 'ocean-sapphire', name: 'Ocean Sapphire', category: 'Core', mode: 'dark', accent: '#2563eb', accent2: '#0284c7', bg: '#070e18', surface: '#0e1726', surfaceAlt: '#152236', border: '#1f314d' },
  { id: 'emerald-pulse', name: 'Emerald Pulse', category: 'Core', mode: 'dark', accent: '#059669', accent2: '#0d9488', bg: '#07120f', surface: '#0d1d19', surfaceAlt: '#142923', border: '#1e3c34' },
  { id: 'rose-velvet', name: 'Rose Velvet', category: 'Core', mode: 'dark', accent: '#db2777', accent2: '#9333ea', bg: '#130910', surface: '#1d0f18', surfaceAlt: '#291522', border: '#3e2134' },
  { id: 'paper-warm', name: 'Paper Light', category: 'Core', mode: 'light', accent: '#4f46e5', accent2: '#0ea5e9', bg: '#f8fafc', surface: '#ffffff', surfaceAlt: '#f1f5f9', border: '#e2e8f0' },
  { id: 'graphite-pro', name: 'Graphite Pro', category: 'Core', mode: 'dark', accent: '#64748b', accent2: '#3b82f6', bg: '#0e1015', surface: '#151820', surfaceAlt: '#1e222d', border: '#2c3242' },
  { id: 'cobalt-frost', name: 'Cobalt Light', category: 'Core', mode: 'light', accent: '#1d4ed8', accent2: '#6366f1', bg: '#f1f5fb', surface: '#ffffff', surfaceAlt: '#e5ecf6', border: '#d2dcef' },
  { id: 'emerald-day', name: 'Emerald Light', category: 'Core', mode: 'light', accent: '#047857', accent2: '#0d9488', bg: '#f2f7f5', surface: '#ffffff', surfaceAlt: '#e6f0ec', border: '#cfe0d9' },
  { id: 'pink-blush', name: 'Pink Light', category: 'Core', mode: 'light', accent: '#be185d', accent2: '#7e22ce', bg: '#faf4f7', surface: '#ffffff', surfaceAlt: '#f3e7ed', border: '#e5d1dc' },
];

const GRADIENT_PAIRS: Array<[string, string, string, ThemeMode]> = [
  ['aurora-iris', '#6366f1', '#8b5cf6', 'dark'],
  ['cobalt-dusk', '#2563eb', '#6366f1', 'dark'],
  ['ultraviolet', '#7e22ce', '#2563eb', 'dark'],
  ['blue-horizon', '#0284c7', '#4f46e5', 'dark'],
  ['plum-storm', '#9333ea', '#c026d3', 'dark'],
  ['deep-current', '#0369a1', '#0f766e', 'dark'],
  ['berry-indigo', '#a21caf', '#4338ca', 'dark'],
  ['sunset-ember', '#ea580c', '#db2777', 'dark'],
  ['amber-dusk', '#d97706', '#9333ea', 'dark'],
  ['marine-prism', '#0891b2', '#2563eb', 'dark'],
  ['magenta-wave', '#c026d3', '#4f46e5', 'amoled'],
  ['iris-silk', '#6d28d9', '#0ea5e9', 'amoled'],
  ['pacific-mist', '#0d9488', '#2563eb', 'dark'],
  ['crimson-indigo', '#e11d48', '#4f46e5', 'dark'],
  ['copper-violet', '#c2410c', '#7c3aed', 'dark'],
  ['glacier-bloom', '#0284c7', '#6d28d9', 'light'],
  ['violet-day', '#7c3aed', '#2563eb', 'light'],
  ['coral-berry', '#f43f5e', '#9333ea', 'light'],
  ['lagoon-drift', '#0891b2', '#4f46e5', 'light'],
  ['twilight-tide', '#1d4ed8', '#7e22ce', 'amoled'],
];

const VIVID_PAIRS: Array<[string, string, string, ThemeMode]> = [
  ['electric-cobalt', '#3b82f6', '#1d4ed8', 'dark'],
  ['vivid-violet', '#8b5cf6', '#6d28d9', 'dark'],
  ['signal-teal', '#14b8a6', '#0f766e', 'dark'],
  ['forest-jade', '#10b981', '#047857', 'dark'],
  ['ruby-pulse', '#f43f5e', '#be123c', 'dark'],
  ['fuchsia-core', '#d946ef', '#a21caf', 'dark'],
  ['sky-surge', '#0ea5e9', '#0369a1', 'dark'],
  ['amber-spark', '#f59e0b', '#b45309', 'dark'],
  ['indigo-prime', '#6366f1', '#4338ca', 'amoled'],
  ['cyan-edge', '#06b6d4', '#0e7490', 'amoled'],
  ['rose-neon', '#ec4899', '#9d174d', 'amoled'],
  ['lime-moss', '#65a30d', '#15803d', 'dark'],
  ['orange-flame', '#f97316', '#c2410c', 'dark'],
  ['plum-vivid', '#a855f7', '#6b21a8', 'dark'],
  ['azure-bright', '#0284c7', '#1d4ed8', 'light'],
  ['crimson-pop', '#e11d48', '#9f1239', 'light'],
  ['emerald-vivid', '#059669', '#047857', 'light'],
  ['violet-pop', '#7c3aed', '#5b21b6', 'light'],
  ['magenta-pop', '#c026d3', '#86198f', 'light'],
  ['amber-pop', '#d97706', '#b45309', 'light'],
];

const MONO_PAIRS: Array<[string, string, string, ThemeMode]> = [
  ['obsidian-slate', '#475569', '#334155', 'amoled'],
  ['carbon-matte', '#52525b', '#3f3f46', 'dark'],
  ['titanium-gray', '#64748b', '#475569', 'dark'],
  ['zinc-studio', '#71717a', '#3f3f46', 'dark'],
  ['pewter-dark', '#6b7280', '#374151', 'amoled'],
  ['silver-chalk', '#475569', '#1e293b', 'light'],
  ['stone-light', '#57534e', '#292524', 'light'],
  ['ink-minimal', '#18181b', '#3f3f46', 'light'],
  ['charcoal-ink', '#334155', '#0f172a', 'light'],
  ['slate-night', '#64748b', '#1e293b', 'dark'],
  ['basalt-black', '#52525b', '#27272a', 'amoled'],
  ['ash-horizon', '#6b7280', '#4b5563', 'dark'],
  ['cloud-paper', '#334155', '#475569', 'light'],
  ['quartz-mono', '#3f3f46', '#52525b', 'light'],
  ['gunmetal-pro', '#4b5563', '#1f2937', 'dark'],
  ['onyx-pure', '#52525b', '#18181b', 'amoled'],
];

const PASTEL_PAIRS: Array<[string, string, string, ThemeMode]> = [
  ['lavender-mist', '#6d5bd0', '#4f46e5', 'light'],
  ['periwinkle-calm', '#5a6fe0', '#3b82f6', 'light'],
  ['sage-quiet', '#3b8773', '#256c5a', 'light'],
  ['dusty-rose', '#b5567b', '#8d4368', 'light'],
  ['powder-blue', '#3f76b8', '#2c5b94', 'light'],
  ['lilac-breeze', '#7c5cbf', '#5c46a8', 'light'],
  ['mint-haze', '#2e8b7d', '#1e6e62', 'light'],
  ['peach-clay', '#c06a4b', '#a24e3d', 'light'],
  ['mauve-dusk', '#8e5788', '#6a4072', 'light'],
  ['fjord-blue', '#3a6f8f', '#275470', 'light'],
  ['soft-iris', '#645ec7', '#4a4fb0', 'light'],
  ['orchid-hush', '#9656ab', '#6f4294', 'light'],
  ['slate-lilac', '#63689c', '#454e7d', 'dark'],
  ['mist-teal', '#3c858b', '#27646b', 'dark'],
  ['muted-plum', '#8c5a8a', '#644270', 'dark'],
  ['calm-indigo', '#5d6cb5', '#424e91', 'dark'],
  ['soft-emerald', '#3a8c72', '#266954', 'dark'],
  ['evening-rose', '#b05d7d', '#824364', 'dark'],
  ['harbor-mist', '#46749c', '#305475', 'dark'],
  ['wisteria-dark', '#7c62b8', '#564491', 'dark'],
];

const MIDNIGHT_PAIRS: Array<[string, string, string, ThemeMode]> = [
  ['deep-indigo-oled', '#6366f1', '#4338ca', 'amoled'],
  ['abyss-blue', '#2563eb', '#1e3a8a', 'amoled'],
  ['velvet-plum', '#9333ea', '#581c87', 'amoled'],
  ['nord-midnight', '#4f46e5', '#0284c7', 'dark'],
  ['eclipse-teal', '#0d9488', '#115e59', 'amoled'],
  ['void-emerald', '#059669', '#065f46', 'amoled'],
  ['nocturne-rose', '#be185d', '#701a75', 'amoled'],
  ['astral-cobalt', '#3b82f6', '#312e81', 'dark'],
  ['cosmos-violet', '#7c3aed', '#312e81', 'amoled'],
  ['storm-sapphire', '#1d4ed8', '#0f766e', 'dark'],
  ['shadow-iris', '#6d28d9', '#1e3a8a', 'amoled'],
  ['night-lagoon', '#0891b2', '#1e3a8a', 'amoled'],
  ['dark-amethyst', '#7e22ce', '#4c1d95', 'dark'],
  ['midnight-jade', '#047857', '#0f766e', 'dark'],
  ['obsidian-plum', '#86198f', '#4338ca', 'amoled'],
  ['deep-harbor', '#0369a1', '#1e40af', 'dark'],
  ['night-garnet', '#9f1239', '#4c1d95', 'amoled'],
  ['dusk-sapphire', '#4338ca', '#075985', 'dark'],
  ['phantom-violet', '#6b21a8', '#1e293b', 'amoled'],
  ['void-cobalt', '#1e40af', '#4338ca', 'amoled'],
];

function titleCase(slug: string): string {
  return slug
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export const THEME_PRESETS: ThemePreset[] = [
  ...CORE_SPECS.map(buildTheme),
  ...GRADIENT_PAIRS.map(([id, accent, accent2, mode]) =>
    buildTheme({ id, name: titleCase(id), category: 'Gradient', accent, accent2, mode, useWallpaper: mode !== 'light' })
  ),
  ...VIVID_PAIRS.map(([id, accent, accent2, mode]) =>
    buildTheme({ id, name: titleCase(id), category: 'Vivid', accent, accent2, mode })
  ),
  ...MONO_PAIRS.map(([id, accent, accent2, mode]) =>
    buildTheme({ id, name: titleCase(id), category: 'Monochrome', accent, accent2, mode })
  ),
  ...PASTEL_PAIRS.map(([id, accent, accent2, mode]) =>
    buildTheme({ id, name: titleCase(id), category: 'Pastel', accent, accent2, mode })
  ),
  ...MIDNIGHT_PAIRS.map(([id, accent, accent2, mode]) =>
    buildTheme({ id, name: titleCase(id), category: 'Midnight', accent, accent2, mode, useWallpaper: true })
  ),
];

export const DEFAULT_THEME_ID = 'talkx-indigo';

export function getThemeById(id: string): ThemePreset {
  return THEME_PRESETS.find((t) => t.id === id) ?? THEME_PRESETS[0];
}

export function applyThemeToDocument(theme: ThemePreset, fontFamily: string, fontSize: string): void {
  const root = document.documentElement;
  if (theme.mode === 'light') {
    root.classList.remove('dark');
  } else {
    root.classList.add('dark');
  }
  root.setAttribute('data-theme-mode', theme.mode);
  root.style.setProperty('--tx-bg', theme.bg);
  root.style.setProperty('--tx-surface', theme.surface);
  root.style.setProperty('--tx-surface-alt', theme.surfaceAlt);
  root.style.setProperty('--tx-border', theme.border);
  root.style.setProperty('--tx-text', theme.text);
  root.style.setProperty('--tx-text-muted', theme.textMuted);
  root.style.setProperty('--tx-accent', theme.accent);
  root.style.setProperty('--tx-accent-hover', theme.accentHover);
  root.style.setProperty('--tx-accent-gradient', theme.accentGradient);
  root.style.setProperty('--tx-bubble-out', theme.bubbleOut);
  root.style.setProperty('--tx-bubble-out-text', theme.bubbleOutText);
  root.style.setProperty('--tx-bubble-in', theme.bubbleIn);
  root.style.setProperty('--tx-bubble-in-text', theme.bubbleInText);
  const fontMap: Record<string, string> = {
    'Plus Jakarta Sans': '"Plus Jakarta Sans", system-ui, sans-serif',
    'Outfit': '"Outfit", system-ui, sans-serif',
    'Manrope': '"Manrope", system-ui, sans-serif',
    'DM Sans': '"DM Sans", system-ui, sans-serif',
    'JetBrains Mono': '"JetBrains Mono", monospace',
  };
  root.style.setProperty('--tx-font-family', fontMap[fontFamily] ?? fontMap['Plus Jakarta Sans']);
  const sizeMap: Record<string, string> = {
    sm: '13.5px',
    md: '15px',
    lg: '16.5px',
    xl: '18px',
  };
  root.style.setProperty('--tx-font-size', sizeMap[fontSize] ?? '15px');
}
