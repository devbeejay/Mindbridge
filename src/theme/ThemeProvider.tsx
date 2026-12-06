import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

import type { KeyValueStore } from '@/services/storage/keyValueStore';

import { themes, type Theme, type ThemeMode } from './tokens';

/** "system" follows Android's High contrast text (or iOS Increase contrast). */
export type ThemePreference = 'system' | ThemeMode;

type ThemeContextValue = {
  theme: Theme;
  preference: ThemePreference;
  setPreference: (p: ThemePreference) => void;
};

const STORAGE_KEY = 'mindbridge.themePreference';

/**
 * Default context: the light theme, so components render correctly in tests,
 * previews and anywhere outside the provider.
 */
const ThemeContext = createContext<ThemeContextValue>({
  theme: themes.light,
  preference: 'system',
  setPreference: () => {},
});

async function systemWantsHighContrast(): Promise<boolean> {
  try {
    if (Platform.OS === 'android') return await AccessibilityInfo.isHighTextContrastEnabled();
    if (Platform.OS === 'ios') return await AccessibilityInfo.isDarkerSystemColorsEnabled();
  } catch {
    // Not available on this OS version: fall back to light.
  }
  return false;
}

type ThemeProviderProps = {
  children: ReactNode;
  /** Starting preference before the saved one loads. */
  initialPreference?: ThemePreference;
  /** Where the preference is saved. Leave out to keep it in memory only (tests, previews). */
  store?: KeyValueStore;
};

export function ThemeProvider({ children, initialPreference = 'system', store }: ThemeProviderProps) {
  const [preference, setPreferenceState] = useState<ThemePreference>(initialPreference);
  const [systemHighContrast, setSystemHighContrast] = useState(false);

  // Load the saved choice once.
  useEffect(() => {
    let cancelled = false;
    store
      ?.get<ThemePreference>(STORAGE_KEY)
      .then((saved) => {
        if (!cancelled && saved) setPreferenceState(saved);
      })
      .catch(() => {
        // A broken store must never stop the app from rendering.
      });
    return () => {
      cancelled = true;
    };
  }, [store]);

  // Follow the system setting while the preference is "system".
  useEffect(() => {
    if (preference !== 'system') return;
    let cancelled = false;
    systemWantsHighContrast().then((on) => !cancelled && setSystemHighContrast(on));
    const event = Platform.OS === 'ios' ? 'darkerSystemColorsChanged' : 'highTextContrastChanged';
    const sub = AccessibilityInfo.addEventListener(event, (on: boolean) => setSystemHighContrast(on));
    return () => {
      cancelled = true;
      sub?.remove();
    };
  }, [preference]);

  const setPreference = useCallback(
    (p: ThemePreference) => {
      setPreferenceState(p);
      store?.set(STORAGE_KEY, p).catch(() => {});
    },
    [store],
  );

  const mode: ThemeMode = preference === 'system' ? (systemHighContrast ? 'highContrast' : 'light') : preference;
  const value = useMemo(() => ({ theme: themes[mode], preference, setPreference }), [mode, preference, setPreference]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/** The active theme: colours, spacing, sizes, radii, text styles, motion. */
export function useTheme(): Theme {
  return useContext(ThemeContext).theme;
}

/** Read and change the theme preference (Profile > High contrast). */
export function useThemePreference() {
  const { preference, setPreference, theme } = useContext(ThemeContext);
  return { preference, setPreference, mode: theme.mode };
}

/**
 * Build a themed StyleSheet once per theme.
 *
 *   const useStyles = makeStyles((t) => ({ box: { padding: t.spacing[4] } }));
 *   const styles = useStyles();
 */
export function makeStyles<T>(factory: (theme: Theme) => T): () => T {
  const cache = new WeakMap<Theme, T>();
  return function useStyles() {
    const theme = useTheme();
    let styles = cache.get(theme);
    if (!styles) {
      styles = factory(theme);
      cache.set(theme, styles);
    }
    return styles;
  };
}
