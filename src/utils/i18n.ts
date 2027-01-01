import type { SupportedLocale } from '../types/cv';

export interface LocaleMeta {
  code: SupportedLocale;
  name: string;
  nativeName: string;
  ready: boolean;
}

export const SUPPORTED_LOCALES: LocaleMeta[] = [
  { code: 'en', name: 'English', nativeName: 'English', ready: true },
  { code: 'si', name: 'Sinhala', nativeName: 'සිංහල', ready: false },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', ready: false },
  { code: 'fr', name: 'French', nativeName: 'Français', ready: false },
  { code: 'de', name: 'German', nativeName: 'Deutsch', ready: false },
  { code: 'es', name: 'Spanish', nativeName: 'Español', ready: false },
];

export const UI_STRINGS: Record<'en', Record<string, string>> = {
  en: {
    brandName: 'CVora',
    tagline: 'Your Career. Your Next Chapter.',
    createMyCV: 'Create My CV',
    exploreTemplates: 'Explore Templates',
    downloadPDF: 'Download PDF',
    printPDF: 'Print / Save PDF',
    autoSavedLocally: 'Saved locally in your browser',
  },
};

export function t(key: string): string {
  return UI_STRINGS.en[key] ?? key;
}
