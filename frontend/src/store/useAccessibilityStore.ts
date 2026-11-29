import { create } from 'zustand';

export type FontScale = 'normal' | 'large' | 'xlarge';

export interface AccessibilityPreferences {
  fontScale: FontScale;
  highContrast: boolean;
  reduceMotion: boolean;
  plainLanguage: boolean;
}

interface AccessibilityState extends AccessibilityPreferences {
  hydrated: boolean;
  hydrateFromStorage: () => void;
  setFontScale: (fontScale: FontScale) => void;
  toggleHighContrast: () => void;
  toggleReduceMotion: () => void;
  togglePlainLanguage: () => void;
  resetPreferences: () => void;
}

const STORAGE_KEY = 'bes_accessibility_prefs';

export const DEFAULT_ACCESSIBILITY_PREFS: AccessibilityPreferences = {
  fontScale: 'normal',
  highContrast: false,
  reduceMotion: false,
  plainLanguage: true,
};

/**
 * Sincroniza los atributos de accesibilidad sobre <html> para aplicar escala tipográfica,
 * alto contraste y reducción de movimiento sin provocar parpadeos en SSR.
 */
export function applyAccessibilityToDocument(prefs: AccessibilityPreferences): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset.fontScale = prefs.fontScale;
  root.dataset.contrast = prefs.highContrast ? 'high' : 'default';
  root.dataset.reduceMotion = prefs.reduceMotion ? 'true' : 'false';
}

function persistPreferences(prefs: AccessibilityPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignorar errores de cuota o modo privado
  }
}

function extractPrefs(state: AccessibilityPreferences): AccessibilityPreferences {
  return {
    fontScale: state.fontScale,
    highContrast: state.highContrast,
    reduceMotion: state.reduceMotion,
    plainLanguage: state.plainLanguage,
  };
}

export const useAccessibilityStore = create<AccessibilityState>((set, get) => ({
  ...DEFAULT_ACCESSIBILITY_PREFS,
  hydrated: false,

  hydrateFromStorage: () => {
    if (typeof window === 'undefined') return;
    let nextPrefs: AccessibilityPreferences = { ...DEFAULT_ACCESSIBILITY_PREFS };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.fontScale === 'normal' || parsed.fontScale === 'large' || parsed.fontScale === 'xlarge') {
          nextPrefs.fontScale = parsed.fontScale;
        }
        if (typeof parsed.highContrast === 'boolean') nextPrefs.highContrast = parsed.highContrast;
        if (typeof parsed.reduceMotion === 'boolean') nextPrefs.reduceMotion = parsed.reduceMotion;
        if (typeof parsed.plainLanguage === 'boolean') nextPrefs.plainLanguage = parsed.plainLanguage;
      } else if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        nextPrefs.reduceMotion = true;
      }
    } catch {
      nextPrefs = { ...DEFAULT_ACCESSIBILITY_PREFS };
    }
    applyAccessibilityToDocument(nextPrefs);
    set({ ...nextPrefs, hydrated: true });
  },

  setFontScale: (fontScale) => {
    const next = { ...extractPrefs(get()), fontScale };
    applyAccessibilityToDocument(next);
    persistPreferences(next);
    set({ fontScale });
  },

  toggleHighContrast: () => {
    const next = { ...extractPrefs(get()), highContrast: !get().highContrast };
    applyAccessibilityToDocument(next);
    persistPreferences(next);
    set({ highContrast: next.highContrast });
  },

  toggleReduceMotion: () => {
    const next = { ...extractPrefs(get()), reduceMotion: !get().reduceMotion };
    applyAccessibilityToDocument(next);
    persistPreferences(next);
    set({ reduceMotion: next.reduceMotion });
  },

  togglePlainLanguage: () => {
    const next = { ...extractPrefs(get()), plainLanguage: !get().plainLanguage };
    persistPreferences(next);
    set({ plainLanguage: next.plainLanguage });
  },

  resetPreferences: () => {
    const next = { ...DEFAULT_ACCESSIBILITY_PREFS };
    applyAccessibilityToDocument(next);
    persistPreferences(next);
    set(next);
  },
}));
