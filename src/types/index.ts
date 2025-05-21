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

export interface Employee {
  id: string;
  name: string;
  teamName: string;
  teamId?: number;
  password?: string;
  email?: string;
  position?: string;
}

export interface EmployeeSkillsResponse {
  skills: Array<{
    id: number;
    name: string;
    groupId: number;
    groupName: string;
  }>;
}

export interface ScoreDescription {
  score: number;
  description: string;
  color: string;
}

export interface Skill {
  id: number;
  name: string;
  groupId: number;
  groupName: string;
  score?: number;
  description?: string;
}

export interface GroupedSkills {
  [key: string]: Skill[];
}

export interface SkillRatingPayload {
  employeeId: number;
  skills: Array<{
    skillId: number;
    selfScore: number;
  }>;
} 