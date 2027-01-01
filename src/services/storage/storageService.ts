import type { CVData, CVDraftSummary } from '../../types/cv';
import type { CoverLetterData } from '../../types/coverLetter';

const CV_DRAFTS_KEY = 'cvora_cv_drafts_v1';
const ACTIVE_CV_ID_KEY = 'cvora_active_cv_id_v1';
const COVER_LETTER_KEY = 'cvora_cover_letter_v1';

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadAllCVDrafts(): CVData[] {
  try {
    const raw = localStorage.getItem(CV_DRAFTS_KEY);
    const parsed = safeParse<CVData[]>(raw, []);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function listDraftSummaries(): CVDraftSummary[] {
  return loadAllCVDrafts()
    .map((d) => ({
      id: d.id,
      title: d.title || 'Untitled CV',
      countryCode: d.countryCode || 'global',
      templateId: d.settings?.templateId || 'modern-professional',
      updatedAt: d.updatedAt || new Date().toISOString(),
      fullName: d.personal?.fullName || '',
    }))
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

export function saveCVDraft(cv: CVData): boolean {
  try {
    const drafts = loadAllCVDrafts();
    const updated: CVData = {
      ...cv,
      updatedAt: new Date().toISOString(),
    };
    const idx = drafts.findIndex((d) => d.id === updated.id);
    if (idx >= 0) {
      drafts[idx] = updated;
    } else {
      drafts.unshift(updated);
    }
    localStorage.setItem(CV_DRAFTS_KEY, JSON.stringify(drafts));
    localStorage.setItem(ACTIVE_CV_ID_KEY, updated.id);
    return true;
  } catch {
    return false;
  }
}

export function getActiveCVId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_CV_ID_KEY);
  } catch {
    return null;
  }
}

export function setActiveCVId(id: string): void {
  try {
    localStorage.setItem(ACTIVE_CV_ID_KEY, id);
  } catch {
    // ignore storage quota errors
  }
}

export function deleteCVDraft(id: string): CVData[] {
  const remaining = loadAllCVDrafts().filter((d) => d.id !== id);
  try {
    localStorage.setItem(CV_DRAFTS_KEY, JSON.stringify(remaining));
    if (getActiveCVId() === id) {
      if (remaining[0]) {
        setActiveCVId(remaining[0].id);
      } else {
        localStorage.removeItem(ACTIVE_CV_ID_KEY);
      }
    }
  } catch {
    // ignore
  }
  return remaining;
}

export function clearAllLocalData(): void {
  try {
    localStorage.removeItem(CV_DRAFTS_KEY);
    localStorage.removeItem(ACTIVE_CV_ID_KEY);
    localStorage.removeItem(COVER_LETTER_KEY);
  } catch {
    // ignore
  }
}

export function loadCoverLetter(): CoverLetterData | null {
  try {
    return safeParse<CoverLetterData | null>(localStorage.getItem(COVER_LETTER_KEY), null);
  } catch {
    return null;
  }
}

export function saveCoverLetter(letter: CoverLetterData): boolean {
  try {
    const updated: CoverLetterData = {
      ...letter,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(COVER_LETTER_KEY, JSON.stringify(updated));
    return true;
  } catch {
    return false;
  }
}

export function exportCVBackupJson(cv: CVData): void {
  const blob = new Blob([JSON.stringify(cv, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = (cv.personal.fullName || cv.title || 'cvora-cv').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  a.href = url;
  a.download = `${safeName}-backup.json`;
  a.click();
  URL.revokeObjectURL(url);
}
