import React, { useMemo, useState } from 'react';
import { Check, CheckCheck, Palette, Search } from 'lucide-react';
import { THEME_PRESETS } from '../data/themes';
import {
  BubbleStyle,
  FontSizeOption,
  TalkXSettings,
  ThemeCategory,
  ThemeMode,
  TickStyle,
} from '../types/talkx';

interface ThemeStoreViewProps {
  settings: TalkXSettings;
  onUpdateSettings: (patch: Partial<TalkXSettings>) => void;
}

const CATEGORIES: Array<'All' | ThemeCategory> = [
  'All',
  'Core',
  'Gradient',
  'Vivid',
  'Monochrome',
  'Pastel',
  'Midnight',
];

export const ThemeStoreView: React.FC<ThemeStoreViewProps> = ({
  settings,
  onUpdateSettings,
}) => {
  const [category, setCategory] = useState<'All' | ThemeCategory>('All');
  const [modeFilter, setModeFilter] = useState<'all' | ThemeMode>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return THEME_PRESETS.filter((t) => {
      if (category !== 'All' && t.category !== category) return false;
      if (modeFilter !== 'all' && t.mode !== modeFilter) return false;
      if (q && !t.name.toLowerCase().includes(q) && !t.category.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [category, modeFilter, query]);

  const activeTheme = THEME_PRESETS.find((t) => t.id === settings.themeId) ?? THEME_PRESETS[0];

  return (
    <div className="h-full overflow-y-auto p-5 lg:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Palette size={20} className="tx-accent-text" />
            Theme Store
          </h2>
          <p className="text-xs tx-muted">
            {THEME_PRESETS.length} presets · Active: {activeTheme.name} ({activeTheme.mode})
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 tx-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search themes..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border tx-surface-alt text-xs focus:outline-none focus:ring-2 focus:ring-[var(--tx-accent)]"
          />
        </div>
      </div>

      {/* Live Preview + Style Controls */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border tx-surface p-5 space-y-3">
          <div className="text-xs font-semibold tx-muted">Live Chat Preview</div>
          <div className="space-y-2.5 p-4 rounded-xl border tx-canvas">
            <div className="max-w-[78%] px-3.5 py-2 rounded-2xl tx-bubble-in text-xs">
              Loving the new AMOLED palette on TalkX!
            </div>
            <div className="max-w-[78%] ml-auto px-3.5 py-2 rounded-2xl tx-bubble-out text-xs flex items-end justify-between gap-2">
              <span>Saved locally and synced across restarts.</span>
              <CheckCheck size={13} className="shrink-0 opacity-85" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border tx-surface p-5 grid sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label htmlFor="tx-font" className="block font-medium tx-muted mb-1.5">Font Family</label>
            <select
              id="tx-font"
              value={settings.fontFamily}
              onChange={(e) => onUpdateSettings({ fontFamily: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border tx-surface-alt"
            >
              <option>Plus Jakarta Sans</option>
              <option>Outfit</option>
              <option>Manrope</option>
              <option>DM Sans</option>
              <option>JetBrains Mono</option>
            </select>
          </div>
          <div>
            <label htmlFor="tx-fontsize" className="block font-medium tx-muted mb-1.5">Font Size</label>
            <select
              id="tx-fontsize"
              value={settings.fontSize}
              onChange={(e) => onUpdateSettings({ fontSize: e.target.value as FontSizeOption })}
              className="w-full px-3 py-2 rounded-xl border tx-surface-alt"
            >
              <option value="sm">Compact</option>
              <option value="md">Standard</option>
              <option value="lg">Comfortable</option>
              <option value="xl">Large</option>
            </select>
          </div>
          <div>
            <label htmlFor="tx-bubbles" className="block font-medium tx-muted mb-1.5">Bubble Style</label>
            <select
              id="tx-bubbles"
              value={settings.bubbleStyle}
              onChange={(e) => onUpdateSettings({ bubbleStyle: e.target.value as BubbleStyle })}
              className="w-full px-3 py-2 rounded-xl border tx-surface-alt"
            >
              <option value="rounded">Rounded TalkX</option>
              <option value="ios">Soft Pill</option>
              <option value="sharp">Sharp Geometric</option>
              <option value="minimal">Minimal Flat</option>
            </select>
          </div>
          <div>
            <label htmlFor="tx-ticks" className="block font-medium tx-muted mb-1.5">Tick Style</label>
            <select
              id="tx-ticks"
              value={settings.tickStyle}
              onChange={(e) => onUpdateSettings({ tickStyle: e.target.value as TickStyle })}
              className="w-full px-3 py-2 rounded-xl border tx-surface-alt"
            >
              <option value="classic">Classic Checks</option>
              <option value="double-dot">Minimal Dots</option>
              <option value="check-circle">Clean Badge</option>
              <option value="minimal">Text Status</option>
            </select>
          </div>
          <div>
            <label htmlFor="tx-icon" className="block font-medium tx-muted mb-1.5">App Icon Style</label>
            <select
              id="tx-icon"
              value={settings.appIconStyle}
              onChange={(e) =>
                onUpdateSettings({ appIconStyle: e.target.value as TalkXSettings['appIconStyle'] })
              }
              className="w-full px-3 py-2 rounded-xl border tx-surface-alt"
            >
              <option value="indigo">TalkX Indigo</option>
              <option value="amoled">AMOLED Stealth</option>
              <option value="aurora">Aurora Violet</option>
              <option value="cobalt">Cobalt Core</option>
            </select>
          </div>
          <div>
            <label htmlFor="tx-nav" className="block font-medium tx-muted mb-1.5">Navigation Style</label>
            <select
              id="tx-nav"
              value={settings.navStyle}
              onChange={(e) =>
                onUpdateSettings({ navStyle: e.target.value as TalkXSettings['navStyle'] })
              }
              className="w-full px-3 py-2 rounded-xl border tx-surface-alt"
            >
              <option value="standard">Standard Icons + Labels</option>
              <option value="compact">Compact Rail</option>
              <option value="labels-only">Text Labels</option>
            </select>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer border transition-colors ${
                category === cat ? 'tx-accent-bg border-transparent' : 'tx-surface hover:border-[var(--tx-accent)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl border tx-surface text-xs">
          {(
            [
              ['all', 'All'],
              ['dark', 'Dark'],
              ['amoled', 'AMOLED'],
              ['light', 'Light'],
            ] as const
          ).map(([m, label]) => (
            <button
              key={m}
              type="button"
              onClick={() => setModeFilter(m)}
              className={`px-2.5 py-1 rounded-lg cursor-pointer whitespace-nowrap ${
                modeFilter === m ? 'tx-accent-bg' : 'tx-muted hover:text-[var(--tx-text)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Theme Preset Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
        {filtered.map((preset) => {
          const isActive = preset.id === settings.themeId;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onUpdateSettings({ themeId: preset.id })}
              className={`text-left rounded-2xl border p-3 transition-all cursor-pointer ${
                isActive
                  ? 'border-[var(--tx-accent)] ring-2 ring-[var(--tx-accent)]/35'
                  : 'border-[var(--tx-border)] hover:border-[var(--tx-accent)]/60'
              }`}
              style={{ backgroundColor: preset.surface, color: preset.text }}
            >
              <div
                className="h-14 rounded-xl mb-2.5 p-2 flex flex-col justify-between relative overflow-hidden"
                style={{ backgroundColor: preset.bg, border: `1px solid ${preset.border}` }}
              >
                <div
                  className="w-10 h-2.5 rounded-full"
                  style={{ backgroundColor: preset.bubbleIn }}
                />
                <div
                  className="w-14 h-3 rounded-full ml-auto"
                  style={{ background: preset.accentGradient }}
                />
                {isActive && (
                  <span
                    className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full flex items-center justify-center text-white"
                    style={{ background: preset.accent }}
                  >
                    <Check size={10} />
                  </span>
                )}
              </div>
              <div className="text-xs font-semibold truncate">{preset.name}</div>
              <div className="text-[11px] opacity-70 truncate">
                {preset.category} · {preset.mode}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
