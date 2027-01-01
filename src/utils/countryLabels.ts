import type { SectionId } from '../types/cv';
import { SECTION_LABELS } from '../data/sampleCV';

/**
 * Returns standard international section headings adapted to the target country's conventions.
 * Does not hardcode legal rules—reflects common hiring-market terminology.
 */
export function getCountrySectionLabels(countryCode: string): Record<SectionId, string> {
  const base: Record<SectionId, string> = { ...SECTION_LABELS };

  switch (countryCode) {
    case 'uk':
    case 'ie':
    case 'nz':
      base.summary = 'Personal Profile';
      base.experience = 'Work Experience';
      base.skills = 'Key Skills';
      if (countryCode === 'nz') {
        base.references = 'Referees';
      }
      break;

    case 'australia':
      base.summary = 'Career Summary';
      base.experience = 'Employment History';
      base.education = 'Education & Qualifications';
      base.skills = 'Key Skills';
      base.references = 'Referees';
      break;

    case 'canada':
      base.summary = 'Professional Summary';
      base.skills = 'Core Competencies';
      break;

    case 'de':
    case 'fr':
    case 'nl':
    case 'ch':
    case 'se':
    case 'no':
    case 'dk':
      base.summary = 'Profile';
      break;

    case 'ae':
      base.summary = 'Professional Summary';
      base.skills = 'Core Skills';
      break;

    default:
      break;
  }

  return base;
}

export function getCountryPhotoDefault(countryCode: string): 'avoid' | 'optional' | 'customary-optional' {
  if (['uk', 'usa', 'canada', 'australia', 'nz', 'ie', 'sg', 'in'].includes(countryCode)) {
    return 'avoid';
  }
  if (['de', 'fr', 'ch', 'jp'].includes(countryCode)) {
    return 'customary-optional';
  }
  return 'optional';
}
