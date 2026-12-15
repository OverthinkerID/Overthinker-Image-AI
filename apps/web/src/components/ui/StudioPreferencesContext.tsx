'use client';

import * as React from 'react';

export type ThemePreference = 'dark' | 'light' | 'system';
export type DensityMode = 'comfortable' | 'compact';
export type SaveStatus = 'saved' | 'saving' | 'offline';
export type ViewLayoutMode = 'grid' | 'list';

interface StudioPreferencesState {
  themePreference: ThemePreference;
  resolvedTheme: 'dark' | 'light';
  highContrast: boolean;
  density: DensityMode;
  zenMode: boolean;
  saveStatus: SaveStatus;
  viewLayout: ViewLayoutMode;
  recentColors: string[];
  shortcutsOpen: boolean;
}

interface StudioPreferencesApi extends StudioPreferencesState {
  setThemePreference: (theme: ThemePreference) => void;
  toggleTheme: () => void;
  setHighContrast: (enabled: boolean) => void;
  setDensity: (density: DensityMode) => void;
  setZenMode: (enabled: boolean) => void;
  toggleZenMode: () => void;
  setSaveStatus: (status: SaveStatus) => void;
  setViewLayout: (layout: ViewLayoutMode) => void;
  addRecentColor: (hex: string) => void;
  setShortcutsOpen: (open: boolean) => void;
}

const StudioPreferencesContext = React.createContext<StudioPreferencesApi | null>(null);

const STORAGE_KEYS = {
  theme: 'oia_theme_pref',
  legacyTheme: 'oia_theme',
  highContrast: 'oia_high_contrast',
  density: 'oia_ui_density',
  viewLayout: 'oia_view_layout',
  recentColors: 'oia_recent_colors',
};

const DEFAULT_RECENT_COLORS = [
  '#394F29',
  '#A7D487',
  '#C5DD9E',
  '#10120F',
  '#F4F7F1',
  '#D9824B',
];

export function StudioPreferencesProvider({ children }: { children: React.ReactNode }) {
  const [themePreference, setThemePreferenceState] = React.useState<ThemePreference>('dark');
  const [resolvedTheme, setResolvedTheme] = React.useState<'dark' | 'light'>('dark');
  const [highContrast, setHighContrastState] = React.useState(false);
  const [density, setDensityState] = React.useState<DensityMode>('comfortable');
  const [zenMode, setZenMode] = React.useState(false);
  const [saveStatus, setSaveStatus] = React.useState<SaveStatus>('saved');
  const [viewLayout, setViewLayoutState] = React.useState<ViewLayoutMode>('grid');
  const [recentColors, setRecentColors] = React.useState<string[]>(DEFAULT_RECENT_COLORS);
  const [shortcutsOpen, setShortcutsOpen] = React.useState(false);

  // Initialize persisted preferences on mount
  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const savedPref = window.localStorage.getItem(STORAGE_KEYS.theme) as ThemePreference | null;
    const legacy = window.localStorage.getItem(STORAGE_KEYS.legacyTheme) as 'dark' | 'light' | null;
    if (savedPref === 'dark' || savedPref === 'light' || savedPref === 'system') {
      setThemePreferenceState(savedPref);
    } else if (legacy === 'dark' || legacy === 'light') {
      setThemePreferenceState(legacy);
    }

    if (window.localStorage.getItem(STORAGE_KEYS.highContrast) === 'true') {
      setHighContrastState(true);
    }
    const savedDensity = window.localStorage.getItem(STORAGE_KEYS.density);
    if (savedDensity === 'compact' || savedDensity === 'comfortable') {
      setDensityState(savedDensity);
    }
    const savedLayout = window.localStorage.getItem(STORAGE_KEYS.viewLayout);
    if (savedLayout === 'grid' || savedLayout === 'list') {
      setViewLayoutState(savedLayout);
    }
    try {
      const rawColors = window.localStorage.getItem(STORAGE_KEYS.recentColors);
      if (rawColors) {
        const parsed = JSON.parse(rawColors);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setRecentColors(parsed.slice(0, 12));
        }
      }
    } catch {
      // ignore malformed localStorage
    }
    if (!navigator.onLine) setSaveStatus('offline');
  }, []);

  // Apply theme + OS sync when themePreference === 'system'
  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const media = window.matchMedia('(prefers-color-scheme: light)');
    const apply = () => {
      const effective: 'dark' | 'light' =
        themePreference === 'system' ? (media.matches ? 'light' : 'dark') : themePreference;
      setResolvedTheme(effective);
      document.documentElement.classList.toggle('dark', effective === 'dark');
      document.documentElement.classList.toggle('light', effective === 'light');
    };
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [themePreference]);

  // Apply high-contrast and density classes on <html>
  React.useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.classList.toggle('high-contrast', highContrast);
    document.documentElement.classList.toggle('density-compact', density === 'compact');
    document.documentElement.classList.toggle('density-comfortable', density === 'comfortable');
  }, [highContrast, density]);

  // Track online/offline status (#12)
  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const onOffline = () => setSaveStatus('offline');
    const onOnline = () => setSaveStatus((prev) => (prev === 'offline' ? 'saved' : prev));
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  // Global keyboard shortcuts: ? for shortcut overlay, Cmd/Ctrl+\ for Zen Mode, Esc exits Zen Mode
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key === '\\') {
        e.preventDefault();
        setZenMode((v) => !v);
        return;
      }
      if (!isInput && e.key === '?' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setShortcutsOpen((v) => !v);
        return;
      }
      if (e.key === 'Escape') {
        setShortcutsOpen(false);
        setZenMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const setThemePreference = React.useCallback((theme: ThemePreference) => {
    setThemePreferenceState(theme);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEYS.theme, theme);
      if (theme !== 'system') {
        window.localStorage.setItem(STORAGE_KEYS.legacyTheme, theme);
      }
    }
  }, []);

  const toggleTheme = React.useCallback(() => {
    const next: ThemePreference = resolvedTheme === 'dark' ? 'light' : 'dark';
    setThemePreference(next);
  }, [resolvedTheme, setThemePreference]);

  const setHighContrast = React.useCallback((enabled: boolean) => {
    setHighContrastState(enabled);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEYS.highContrast, String(enabled));
    }
  }, []);

  const setDensity = React.useCallback((next: DensityMode) => {
    setDensityState(next);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEYS.density, next);
    }
  }, []);

  const toggleZenMode = React.useCallback(() => setZenMode((v) => !v), []);

  const setViewLayout = React.useCallback((layout: ViewLayoutMode) => {
    setViewLayoutState(layout);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEYS.viewLayout, layout);
    }
  }, []);

  const addRecentColor = React.useCallback((hex: string) => {
    const normalized = hex.trim().toUpperCase();
    if (!/^#[0-9A-F]{6}$/.test(normalized)) return;
    setRecentColors((prev) => {
      const next = [normalized, ...prev.filter((c) => c !== normalized)].slice(0, 12);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(STORAGE_KEYS.recentColors, JSON.stringify(next));
      }
      return next;
    });
  }, []);

  const value = React.useMemo<StudioPreferencesApi>(
    () => ({
      themePreference,
      resolvedTheme,
      highContrast,
      density,
      zenMode,
      saveStatus,
      viewLayout,
      recentColors,
      shortcutsOpen,
      setThemePreference,
      toggleTheme,
      setHighContrast,
      setDensity,
      setZenMode,
      toggleZenMode,
      setSaveStatus,
      setViewLayout,
      addRecentColor,
      setShortcutsOpen,
    }),
    [
      themePreference,
      resolvedTheme,
      highContrast,
      density,
      zenMode,
      saveStatus,
      viewLayout,
      recentColors,
      shortcutsOpen,
      setThemePreference,
      toggleTheme,
      setHighContrast,
      setDensity,
      toggleZenMode,
      setViewLayout,
      addRecentColor,
    ]
  );

  return (
    <StudioPreferencesContext.Provider value={value}>
      {children}
    </StudioPreferencesContext.Provider>
  );
}

export function useStudioPreferences(): StudioPreferencesApi {
  const ctx = React.useContext(StudioPreferencesContext);
  if (!ctx) {
    throw new Error('useStudioPreferences must be used within StudioPreferencesProvider');
  }
  return ctx;
}
