import type { PageSize } from './cv';

export interface CountryGuide {
  code: string;
  slug: string;
  name: string;
  flag: string;
  region: string;
  termUsed: 'CV' | 'Resume' | 'CV / Resume' | 'Lebenslauf / CV';
  defaultPageSize: PageSize;
  photoGuidance: 'avoid' | 'optional' | 'customary-optional';
  photoNote: string;
  recommendedLength: string;
  languageNote: string;
  summaryStyle: string;
  personalDetailsNote: string;
  tips: string[];
  avoidList: string[];
  commonSections: string[];
  seoTitle: string;
  seoDescription: string;
  overview: string;
  exampleSummary: string;
  formattingChecklist: string[];
  featured: boolean;
}
