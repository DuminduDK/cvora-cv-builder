import type { PageSize } from './cv';

export type CoverLetterTone = 'professional' | 'confident' | 'enthusiastic' | 'formal' | 'concise';

export interface CoverLetterData {
  id: string;
  title: string;
  applicantName: string;
  applicantTitle: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  companyName: string;
  hiringManagerName: string;
  jobTitle: string;
  companyLocation: string;
  date: string;
  jobDescription: string;
  experienceSummary: string;
  keySkills: string;
  achievements: string;
  reasonForApplying: string;
  salutation: string;
  bodyParagraphs: string[];
  closing: string;
  tone: CoverLetterTone;
  templateId: string;
  primaryColor: string;
  fontFamily: 'Inter' | 'Plus Jakarta Sans' | 'DM Sans' | 'Lato' | 'Source Sans 3' | 'Lora' | 'Merriweather';
  pageSize: PageSize;
  updatedAt: string;
}
