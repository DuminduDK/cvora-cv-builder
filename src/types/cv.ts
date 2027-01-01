export type PageSize = 'A4' | 'LETTER';

export type SectionId =
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'certifications'
  | 'internships'
  | 'volunteer'
  | 'awards'
  | 'publications'
  | 'memberships'
  | 'languages'
  | 'interests'
  | 'references';

export interface PersonalInfo {
  fullName: string;
  jobTitle: string;
  email: string;
  phoneCountryCode: string;
  phone: string;
  city: string;
  country: string;
  linkedin: string;
  portfolio: string;
  github: string;
  otherLink: string;
  photoDataUrl?: string;
}

export interface ExperienceItem {
  id: string;
  jobTitle: string;
  company: string;
  location: string;
  employmentType: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  responsibilities: string[];
  achievements: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  location: string;
  startDate: string;
  graduationDate: string;
  grade: string;
  coursework: string;
  additionalInfo: string;
}

export interface SkillsData {
  technical: string[];
  soft: string[];
  languages: string[];
  tools: string[];
  other: string[];
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  date: string;
  credentialUrl?: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  role: string;
  date: string;
  link?: string;
  description: string;
  highlights: string[];
}

export interface VolunteerItem {
  id: string;
  role: string;
  organization: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface AwardItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  description: string;
}

export interface PublicationItem {
  id: string;
  title: string;
  publisher: string;
  date: string;
  url?: string;
  description: string;
}

export interface MembershipItem {
  id: string;
  organization: string;
  role: string;
  period: string;
}

export interface LanguageItem {
  id: string;
  language: string;
  proficiency: 'Native' | 'Fluent' | 'Professional' | 'Intermediate' | 'Basic';
}

export interface ReferenceItem {
  id: string;
  name: string;
  position: string;
  company: string;
  email: string;
  phone: string;
  availableOnRequest?: boolean;
}

export interface CVSettings {
  templateId: string;
  primaryColor: string;
  fontFamily: 'Inter' | 'Plus Jakarta Sans' | 'DM Sans' | 'Lato' | 'Source Sans 3' | 'Lora' | 'Merriweather';
  fontSize: 'compact' | 'standard' | 'comfortable';
  lineSpacing: 'tight' | 'normal' | 'relaxed';
  margin: 'narrow' | 'normal' | 'wide';
  pageSize: PageSize;
  showPhoto: boolean;
  sectionOrder: SectionId[];
  hiddenSections: SectionId[];
}

export interface CVData {
  id: string;
  title: string;
  countryCode: string;
  targetJobDescription?: string;
  personal: PersonalInfo;
  summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: SkillsData;
  certifications: CertificationItem[];
  projects: ProjectItem[];
  internships: ExperienceItem[];
  volunteer: VolunteerItem[];
  awards: AwardItem[];
  publications: PublicationItem[];
  memberships: MembershipItem[];
  languages: LanguageItem[];
  interests: string[];
  references: ReferenceItem[];
  settings: CVSettings;
  updatedAt: string;
}

export interface CVDraftSummary {
  id: string;
  title: string;
  countryCode: string;
  templateId: string;
  updatedAt: string;
  fullName: string;
}

export type SupportedLocale = 'en' | 'si' | 'ta' | 'fr' | 'de' | 'es';
