import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import type { CVData, CVDraftSummary } from '../types/cv';
import type { CoverLetterData } from '../types/coverLetter';
import { createDefaultCoverLetter, createEmptyCV, createSampleCV } from '../data/sampleCV';
import { getCountryByCode } from '../data/countries/countries';
import { getCVTemplateById } from '../data/cv-templates/templates';
import {
  clearAllLocalData,
  deleteCVDraft,
  getActiveCVId,
  listDraftSummaries,
  loadAllCVDrafts,
  loadCoverLetter,
  saveCoverLetter,
  saveCVDraft,
  setActiveCVId,
} from '../services/storage/storageService';

export interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'info' | 'warning';
}

interface CVContextValue {
  cv: CVData;
  updateCV: (updater: CVData | ((prev: CVData) => CVData), recordHistory?: boolean) => void;
  setTemplate: (templateId: string, applyDefaults?: boolean) => void;
  setCountry: (countryCode: string) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  lastSavedAt: string | null;
  saveStatus: 'saved' | 'saving';
  drafts: CVDraftSummary[];
  loadDraft: (id: string) => void;
  createNewDraft: (countryCode?: string, templateId?: string, startFromSample?: boolean) => void;
  duplicateCurrentDraft: () => void;
  deleteDraft: (id: string) => void;
  resetCurrentCV: () => void;
  clearEverything: () => void;
  coverLetter: CoverLetterData;
  updateCoverLetter: (updater: CoverLetterData | ((prev: CoverLetterData) => CoverLetterData)) => void;
  populateCoverLetterFromCV: () => void;
  toasts: ToastMessage[];
  showToast: (text: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
}

const CVContext = createContext<CVContextValue | null>(null);

const MAX_HISTORY = 40;

export const CVProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cv, setCv] = useState<CVData>(() => {
    const existing = loadAllCVDrafts();
    const activeId = getActiveCVId();
    if (existing.length > 0) {
      return existing.find((d) => d.id === activeId) || existing[0];
    }
    return createSampleCV();
  });

  const [past, setPast] = useState<CVData[]>([]);
  const [future, setFuture] = useState<CVData[]>([]);
  const [drafts, setDrafts] = useState<CVDraftSummary[]>(() => listDraftSummaries());
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(() => new Date().toISOString());
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');

  const [coverLetter, setCoverLetter] = useState<CoverLetterData>(() => {
    return loadCoverLetter() || createDefaultCoverLetter();
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const saveTimerRef = useRef<number | null>(null);

  const showToast = useCallback((text: string, type: ToastMessage['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, text, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Debounced auto-save for CV
  useEffect(() => {
    setSaveStatus('saving');
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      const ok = saveCVDraft(cv);
      if (ok) {
        setLastSavedAt(new Date().toISOString());
        setDrafts(listDraftSummaries());
      }
      setSaveStatus('saved');
    }, 350);

    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [cv]);

  // Auto-save for Cover Letter
  useEffect(() => {
    const timer = window.setTimeout(() => {
      saveCoverLetter(coverLetter);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [coverLetter]);

  const updateCV = useCallback(
    (updater: CVData | ((prev: CVData) => CVData), recordHistory = true) => {
      setCv((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        if (recordHistory) {
          setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), prev]);
          setFuture([]);
        }
        return { ...next, updatedAt: new Date().toISOString() };
      });
    },
    []
  );

  const undo = useCallback(() => {
    setPast((prevPast) => {
      if (prevPast.length === 0) return prevPast;
      const previous = prevPast[prevPast.length - 1];
      setFuture((f) => [cv, ...f.slice(0, MAX_HISTORY - 1)]);
      setCv(previous);
      return prevPast.slice(0, -1);
    });
  }, [cv]);

  const redo = useCallback(() => {
    setFuture((prevFuture) => {
      if (prevFuture.length === 0) return prevFuture;
      const next = prevFuture[0];
      setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), cv]);
      setCv(next);
      return prevFuture.slice(1);
    });
  }, [cv]);

  const setTemplate = useCallback(
    (templateId: string, applyDefaults = false) => {
      const meta = getCVTemplateById(templateId);
      updateCV((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          templateId: meta.id,
          ...(applyDefaults
            ? {
                primaryColor: meta.defaultColor,
                fontFamily: meta.defaultFont,
              }
            : {}),
        },
      }));
      showToast(`Switched to ${meta.name} template`, 'info');
    },
    [updateCV, showToast]
  );

  const setCountry = useCallback(
    (countryCode: string) => {
      const guide = getCountryByCode(countryCode);
      updateCV((prev) => ({
        ...prev,
        countryCode: guide.code,
        settings: {
          ...prev.settings,
          pageSize: guide.defaultPageSize,
          showPhoto: guide.photoGuidance === 'avoid' ? false : prev.settings.showPhoto,
        },
      }));
      showToast(`Applied ${guide.name} CV guidance (${guide.defaultPageSize})`, 'info');
    },
    [updateCV, showToast]
  );

  const loadDraft = useCallback(
    (id: string) => {
      const found = loadAllCVDrafts().find((d) => d.id === id);
      if (found) {
        setPast([]);
        setFuture([]);
        setCv(found);
        setActiveCVId(found.id);
        showToast(`Loaded "${found.title}"`, 'info');
      }
    },
    [showToast]
  );

  const createNewDraft = useCallback(
    (countryCode = 'global', templateId = 'modern-professional', startFromSample = false) => {
      const fresh = startFromSample
        ? { ...createSampleCV(), id: `cv-${Date.now()}`, title: 'New Sample CV' }
        : createEmptyCV(countryCode, templateId);
      saveCVDraft(fresh);
      setPast([]);
      setFuture([]);
      setCv(fresh);
      setDrafts(listDraftSummaries());
      showToast(startFromSample ? 'Created sample draft' : 'Created new blank CV', 'success');
    },
    [showToast]
  );

  const duplicateCurrentDraft = useCallback(() => {
    const copy: CVData = {
      ...JSON.parse(JSON.stringify(cv)),
      id: `cv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: `${cv.title || 'Untitled CV'} (Copy)`,
      updatedAt: new Date().toISOString(),
    };
    saveCVDraft(copy);
    setPast([]);
    setFuture([]);
    setCv(copy);
    setDrafts(listDraftSummaries());
    showToast('Duplicated CV for a new version', 'success');
  }, [cv, showToast]);

  const deleteDraft = useCallback(
    (id: string) => {
      const remaining = deleteCVDraft(id);
      setDrafts(listDraftSummaries());
      if (cv.id === id) {
        const next = remaining[0] || createEmptyCV(cv.countryCode, cv.settings.templateId);
        setPast([]);
        setFuture([]);
        setCv(next);
      }
      showToast('Draft deleted from browser storage', 'info');
    },
    [cv.id, cv.countryCode, cv.settings.templateId, showToast]
  );

  const resetCurrentCV = useCallback(() => {
    const blank = createEmptyCV(cv.countryCode, cv.settings.templateId);
    blank.id = cv.id;
    blank.title = cv.title;
    updateCV(blank);
    showToast('Cleared CV fields', 'warning');
  }, [cv.countryCode, cv.settings.templateId, cv.id, cv.title, updateCV, showToast]);

  const clearEverything = useCallback(() => {
    clearAllLocalData();
    const blank = createEmptyCV('global', 'modern-professional');
    setPast([]);
    setFuture([]);
    setCv(blank);
    setCoverLetter(createDefaultCoverLetter());
    setDrafts([]);
    setLastSavedAt(null);
    showToast('All local CV drafts cleared from this browser', 'warning');
  }, [showToast]);

  const updateCoverLetter = useCallback(
    (updater: CoverLetterData | ((prev: CoverLetterData) => CoverLetterData)) => {
      setCoverLetter((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        return { ...next, updatedAt: new Date().toISOString() };
      });
    },
    []
  );

  const populateCoverLetterFromCV = useCallback(() => {
    const skillsList = [...cv.skills.technical, ...cv.skills.tools, ...cv.skills.soft]
      .slice(0, 7)
      .join(', ');
    const latestAchievements = cv.experience
      .flatMap((e) => e.achievements)
      .filter(Boolean)
      .slice(0, 2)
      .join(' ');
    const expSummary = cv.summary ||
      (cv.experience[0]
        ? `Experienced ${cv.experience[0].jobTitle} at ${cv.experience[0].company}.`
        : '');

    updateCoverLetter((prev) => ({
      ...prev,
      applicantName: cv.personal.fullName || prev.applicantName,
      applicantTitle: cv.personal.jobTitle || prev.applicantTitle,
      email: cv.personal.email || prev.email,
      phone: cv.personal.phone ? `${cv.personal.phoneCountryCode} ${cv.personal.phone}`.trim() : prev.phone,
      location: [cv.personal.city, cv.personal.country].filter(Boolean).join(', ') || prev.location,
      linkedin: cv.personal.linkedin || prev.linkedin,
      experienceSummary: expSummary || prev.experienceSummary,
      keySkills: skillsList || prev.keySkills,
      achievements: latestAchievements || prev.achievements,
      primaryColor: cv.settings.primaryColor,
      fontFamily: cv.settings.fontFamily,
      pageSize: cv.settings.pageSize,
    }));
    showToast('Imported your details & styling from your active CV', 'success');
  }, [cv, updateCoverLetter, showToast]);

  return (
    <CVContext.Provider
      value={{
        cv,
        updateCV,
        setTemplate,
        setCountry,
        undo,
        redo,
        canUndo: past.length > 0,
        canRedo: future.length > 0,
        lastSavedAt,
        saveStatus,
        drafts,
        loadDraft,
        createNewDraft,
        duplicateCurrentDraft,
        deleteDraft,
        resetCurrentCV,
        clearEverything,
        coverLetter,
        updateCoverLetter,
        populateCoverLetterFromCV,
        toasts,
        showToast,
        dismissToast,
      }}
    >
      {children}
      {/* Toast container */}
      {toasts.length > 0 && (
        <div className="no-print fixed bottom-5 right-5 z-[100] flex flex-col gap-2 max-w-sm">
          {toasts.map((t) => (
            <div
              key={t.id}
              onClick={() => dismissToast(t.id)}
              className={`animate-toast cursor-pointer rounded-xl px-4 py-3 text-sm font-medium shadow-lg border flex items-center gap-2.5 ${
                t.type === 'success'
                  ? 'bg-[#14243A] text-white border-[#1E3350]'
                  : t.type === 'warning'
                  ? 'bg-amber-50 text-amber-900 border-amber-200'
                  : 'bg-white text-[#172033] border-[#E2E8F0]'
              }`}
              role="status"
            >
              <span
                className={`h-2 w-2 rounded-full shrink-0 ${
                  t.type === 'success'
                    ? 'bg-[#16A34A]'
                    : t.type === 'warning'
                    ? 'bg-amber-500'
                    : 'bg-[#2563EB]'
                }`}
              />
              <span>{t.text}</span>
            </div>
          ))}
        </div>
      )}
    </CVContext.Provider>
  );
};

export function useCV(): CVContextValue {
  const ctx = useContext(CVContext);
  if (!ctx) throw new Error('useCV must be used within CVProvider');
  return ctx;
}
