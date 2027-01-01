export type CVTemplateCategory =
  | 'Classic Professional'
  | 'Modern Professional'
  | 'Minimalist'
  | 'Corporate Executive'
  | 'Graduate CV'
  | 'Student CV'
  | 'Technology'
  | 'Creative Professional'
  | 'Academic CV'
  | 'Management CV'
  | 'Finance & Accounting'
  | 'Healthcare'
  | 'Marketing'
  | 'Engineering'
  | 'International CV';

export type ATSCompatibilityLevel = 'optimal' | 'good' | 'caution';

export interface CVTemplateMeta {
  id: string;
  name: string;
  category: CVTemplateCategory;
  description: string;
  layoutType: 'single-column' | 'two-column-left' | 'two-column-right' | 'top-banner' | 'split-header' | 'executive-grid';
  atsLevel: ATSCompatibilityLevel;
  atsNote: string;
  isAtsFriendlyCategory: boolean;
  defaultColor: string;
  defaultFont: 'Inter' | 'Plus Jakarta Sans' | 'DM Sans' | 'Lato' | 'Source Sans 3' | 'Lora' | 'Merriweather';
  bestFor: string[];
  tags: string[];
}

export type CoverLetterTemplateCategory =
  | 'Classic Formal'
  | 'Modern Professional'
  | 'Minimalist'
  | 'Corporate'
  | 'Graduate'
  | 'Creative'
  | 'Executive'
  | 'International';

export interface CoverLetterTemplateMeta {
  id: string;
  name: string;
  category: CoverLetterTemplateCategory;
  description: string;
  defaultColor: string;
  defaultFont: 'Inter' | 'Plus Jakarta Sans' | 'DM Sans' | 'Lato' | 'Source Sans 3' | 'Lora' | 'Merriweather';
  matchedCvTemplateId: string;
  layoutStyle: 'classic' | 'modern-accent' | 'minimal' | 'corporate-band' | 'sidebar' | 'creative-split' | 'executive-serif' | 'international-clean';
}
