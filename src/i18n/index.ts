import { create } from 'zustand';
import en from './en.json';
import hi from './hi.json';

export type SupportedLanguage = 'en' | 'hi';

interface I18nState {
  lang: SupportedLanguage;
  setLang: (lang: SupportedLanguage) => void;
  toggleLang: () => void;
}

export const useI18nStore = create<I18nState>((set) => ({
  lang: (localStorage.getItem('varta_lang') as SupportedLanguage) || 'en',
  setLang: (lang) => {
    localStorage.setItem('varta_lang', lang);
    document.documentElement.lang = lang;
    set({ lang });
  },
  toggleLang: () => {
    set((state) => {
      const nextLang: SupportedLanguage = state.lang === 'en' ? 'hi' : 'en';
      localStorage.setItem('varta_lang', nextLang);
      document.documentElement.lang = nextLang;
      return { lang: nextLang };
    });
  },
}));

type NestedKeyOf<ObjectType extends object> = {
  [Key in keyof ObjectType & (string | number)]: ObjectType[Key] extends object
    ? `${Key}.${NestedKeyOf<ObjectType[Key]>}`
    : `${Key}`;
}[keyof ObjectType & (string | number)];

export type TranslationKey = NestedKeyOf<typeof en>;

export function getTranslation(lang: SupportedLanguage, path: string): string {
  const dictionary = lang === 'hi' ? hi : en;
  const keys = path.split('.');
  let current: any = dictionary;

  for (const key of keys) {
    if (current && typeof current === 'object' && key in current) {
      current = current[key];
    } else {
      // Fallback to English
      let fallback: any = en;
      for (const fKey of keys) {
        if (fallback && typeof fallback === 'object' && fKey in fallback) {
          fallback = fallback[fKey];
        } else {
          return path;
        }
      }
      return typeof fallback === 'string' ? fallback : path;
    }
  }

  return typeof current === 'string' ? current : path;
}

export function useI18n() {
  const { lang, setLang, toggleLang } = useI18nStore();
  const t = (path: string) => getTranslation(lang, path);

  return { t, lang, setLang, toggleLang };
}
