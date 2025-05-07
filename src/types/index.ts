// LanguageContext.tsx'ten
export type Language = 'tr' | 'en';

export type TranslationRecord = Record<string, string>;

export interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  translations: Record<Language, TranslationRecord>;
  t: (key: string) => string;
}

// Team types
export interface Team {
  id: number;
  name: string;
}

export interface TeamsResponse {
  teams: Team[];
  exportDate: string;
} 