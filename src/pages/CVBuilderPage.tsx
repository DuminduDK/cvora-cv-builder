import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Undo2,
  Redo2,
  Download,
  Printer,
  Trash2,
  ZoomIn,
  ZoomOut,
  Globe,
  User,
  AlignLeft,
  Briefcase,
  GraduationCap,
  Wrench,
  Layers,
  Palette,
  Plus,
  ChevronUp,
  ChevronDown,
  Eye,
  EyeOff,
  Sparkles,
  CheckCircle2,
  FolderOpen,
  Upload,
  ShieldCheck,
  Search,
  Info,
  X,
  FilePenLine,
} from 'lucide-react';
import { SEOHead } from '../components/common/SEOHead';
import { CVoraLogo } from '../components/common/CVoraLogo';
import { CountryFlag } from '../components/common/CountryFlag';
import { useCV } from '../context/CVContext';
import { COUNTRIES, getCountryByCode } from '../data/countries/countries';
import { CV_TEMPLATES, getCVTemplateById } from '../data/cv-templates/templates';
import { SECTION_LABELS } from '../data/sampleCV';
import type { CVData, SectionId } from '../types/cv';
import { CVTemplateRenderer } from '../templates/cv/CVTemplateRenderer';
import { downloadCVSelectablePdf, triggerPrintPdf } from '../services/pdf/pdfService';
import { generateSummaryFromCV, improveBulletPoint, improveSummary } from '../services/ai/aiService';
import { DraftsAndImportModal } from '../components/cv-builder/DraftsAndImportModal';
import { ATSMatchPanel } from '../components/cv-builder/ATSMatchPanel';

type StepId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

const STEPS: { id: StepId; label: string; short: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 1, label: 'Country', short: 'Country', icon: Globe },
  { id: 2, label: 'Personal Info', short: 'Personal', icon: User },
  { id: 3, label: 'Summary', short: 'Summary', icon: AlignLeft },
  { id: 4, label: 'Experience', short: 'Work', icon: Briefcase },
  { id: 5, label: 'Education', short: 'Education', icon: GraduationCap },
  { id: 6, label: 'Skills', short: 'Skills', icon: Wrench },
  { id: 7, label: 'Extra & Order', short: 'Sections', icon: Layers },
  { id: 8, label: 'Templates & Style', short: 'Design', icon: Palette },
];

const COLOR_PRESETS = ['#14243A', '#2563EB', '#0369A1', '#0F766E', '#4F46E5', '#334155', '#172033', '#991B1B'];
const FONT_OPTIONS: CVData['settings']['fontFamily'][] = [
  'Plus Jakarta Sans',
  'Inter',
  'DM Sans',
  'Lato',
  'Source Sans 3',
  'Lora',
  'Merriweather',
];

export const CVBuilderPage: React.FC = () => {
  const {
    cv,
    updateCV,
    setTemplate,
    setCountry,
    undo,
    redo,
    canUndo,
    canRedo,
    lastSavedAt,
    saveStatus,
    resetCurrentCV,
    showToast,
  } = useCV();

  const [step, setStep] = useState<StepId>(1);
  const [mobileView, setMobileView] = useState<'editor' | 'preview'>('editor');
  const [zoom, setZoom] = useState(0.68);
  const [countrySearch, setCountrySearch] = useState('');
  const [modalTab, setModalTab] = useState<'drafts' | 'import' | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [skillInputs, setSkillInputs] = useState<Record<keyof CVData['skills'], string>>({
    technical: '',
    tools: '',
    soft: '',
    languages: '',
    other: '',
  });
  const [interestInput, setInterestInput] = useState('');
  const [showChecklistInDesign, setShowChecklistInDesign] = useState(false);

  const activeCountry = getCountryByCode(cv.countryCode);
  const activeTemplate = getCVTemplateById(cv.settings.templateId);

  const filteredCountries = COUNTRIES.filter((c) => {
    const q = countrySearch.trim().toLowerCase();
    return !q || c.name.toLowerCase().includes(q) || c.region.toLowerCase().includes(q);
  });

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast('Please choose an image smaller than 2 MB', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      updateCV((prev) => ({
        ...prev,
        personal: { ...prev.personal, photoDataUrl: String(reader.result || '') },
        settings: { ...prev.settings, showPhoto: true },
      }));
      showToast('Profile photo added locally', 'success');
    };
    reader.readAsDataURL(file);
  };

  const handleSummaryAI = async (mode: 'generate' | 'improve' | 'shorten' | 'professional' | 'adapt') => {
    setAiBusy(true);
    try {
      const next =
        mode === 'generate'
          ? await generateSummaryFromCV(cv)
          : await improveSummary(cv.summary, mode, cv.targetJobDescription);
      if (next) {
        updateCV((prev) => ({ ...prev, summary: next }));
        showToast('Summary updated with writing assistant', 'success');
      } else {
        showToast('Write a draft sentence first, or click Generate', 'info');
      }
    } finally {
      setAiBusy(false);
    }
  };

  const addSkill = (cat: keyof CVData['skills']) => {
    const value = skillInputs[cat].trim();
    if (!value) return;
    const parts = value.split(',').map((s) => s.trim()).filter(Boolean);
    updateCV((prev) => ({
      ...prev,
      skills: {
        ...prev.skills,
        [cat]: Array.from(new Set([...prev.skills[cat], ...parts])),
      },
    }));
    setSkillInputs((prev) => ({ ...prev, [cat]: '' }));
  };

  const removeSkill = (cat: keyof CVData['skills'], idx: number) => {
    updateCV((prev) => ({
      ...prev,
      skills: {
        ...prev.skills,
        [cat]: prev.skills[cat].filter((_, i) => i !== idx),
      },
    }));
  };

  const moveSection = (sectionId: SectionId, dir: -1 | 1) => {
    updateCV((prev) => {
      const order = [...prev.settings.sectionOrder];
      const idx = order.indexOf(sectionId);
      const nextIdx = idx + dir;
      if (idx < 0 || nextIdx < 0 || nextIdx >= order.length) return prev;
      [order[idx], order[nextIdx]] = [order[nextIdx], order[idx]];
      return { ...prev, settings: { ...prev.settings, sectionOrder: order } };
    });
  };

  const toggleSectionVisibility = (sectionId: SectionId) => {
    updateCV((prev) => {
      const hidden = prev.settings.hiddenSections.includes(sectionId)
        ? prev.settings.hiddenSections.filter((s) => s !== sectionId)
        : [...prev.settings.hiddenSections, sectionId];
      return { ...prev, settings: { ...prev.settings, hiddenSections: hidden } };
    });
  };

  const handleDownloadPdf = () => {
    downloadCVSelectablePdf(cv);
    showToast(`Downloaded text-selectable PDF (${cv.settings.pageSize})`, 'success');
  };

  const handlePrintPdf = () => {
    const safeTitle = `${cv.personal.fullName || 'CVora'}-${activeCountry.termUsed.replace(/[^a-zA-Z]/g, '')}`;
    triggerPrintPdf(safeTitle);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <SEOHead
        title="CV Builder — Create Your International CV | CVora"
        description="Interactive international CV and resume builder with live preview, 15 templates, country guidance, local auto-save, and instant PDF export."
        canonicalPath="/create-cv"
        noIndex
      />

      {/* TOP BUILDER TOOLBAR */}
      <header className="no-print sticky top-0 z-40 bg-white border-b border-[#E2E8F0] px-3 sm:px-5 h-15 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link to="/" className="shrink-0" title="Back to CVora Home">
            <CVoraLogo size="sm" hideTextOnMobile />
          </Link>

          <div className="hidden md:flex items-center gap-2 pl-3 border-l border-[#E2E8F0] min-w-0">
            <input
              value={cv.title}
              onChange={(e) => updateCV((prev) => ({ ...prev, title: e.target.value }), false)}
              className="text-xs font-semibold text-[#14243A] bg-transparent hover:bg-slate-100 focus:bg-white border border-transparent focus:border-[#2563EB] rounded-lg px-2 py-1 w-40 lg:w-48 truncate focus:outline-none"
              aria-label="CV Draft Title"
            />
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-[#14243A] px-2.5 py-1 rounded-full whitespace-nowrap"
            >
              <CountryFlag code={activeCountry.code} size="xs" />
              <span>{activeCountry.name.split(' ')[0]}</span>
            </button>
            <button
              type="button"
              onClick={() => setStep(8)}
              className="hidden xl:inline-flex items-center gap-1 text-[11px] font-semibold bg-blue-50 hover:bg-blue-100 text-[#2563EB] px-2.5 py-1 rounded-full whitespace-nowrap"
            >
              <Palette className="w-3 h-3" />
              {activeTemplate.name}
            </button>
          </div>
        </div>

        {/* Center/Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <span className="hidden 2xl:inline-flex items-center gap-1.5 text-[11px] text-[#64748B] mr-1">
            <span className={`w-1.5 h-1.5 rounded-full ${saveStatus === 'saved' ? 'bg-[#16A34A]' : 'bg-amber-400'}`} />
            {saveStatus === 'saved' && lastSavedAt
              ? `Saved ${new Date(lastSavedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
              : 'Saving...'}
          </span>

          <button
            type="button"
            onClick={() => setModalTab('drafts')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#14243A] hover:bg-slate-100 px-2.5 py-1.5 rounded-lg border border-[#E2E8F0]"
            title="Manage local drafts"
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Drafts</span>
          </button>

          <button
            type="button"
            onClick={() => setModalTab('import')}
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-[#14243A] hover:bg-slate-100 px-2.5 py-1.5 rounded-lg border border-[#E2E8F0]"
            title="Import existing CV"
          >
            <Upload className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Import</span>
          </button>

          <div className="hidden sm:flex items-center border border-[#E2E8F0] rounded-lg overflow-hidden">
            <button
              type="button"
              disabled={!canUndo}
              onClick={undo}
              className="p-1.5 hover:bg-slate-100 disabled:opacity-35 text-[#14243A]"
              title="Undo"
              aria-label="Undo"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={!canRedo}
              onClick={redo}
              className="p-1.5 hover:bg-slate-100 disabled:opacity-35 text-[#14243A] border-l border-[#E2E8F0]"
              title="Redo"
              aria-label="Redo"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="hidden lg:flex items-center border border-[#E2E8F0] rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.32, +(z - 0.08).toFixed(2)))}
              className="p-1.5 hover:bg-slate-100 text-[#14243A]"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(0.68)}
              className="text-[11px] font-semibold px-2 text-[#64748B] hover:text-[#14243A] select-none"
              title="Reset zoom"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.2, +(z + 0.08).toFixed(2)))}
              className="p-1.5 hover:bg-slate-100 text-[#14243A]"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handlePrintPdf}
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#14243A] bg-white hover:bg-slate-50 border border-[#E2E8F0] px-3 py-1.5 rounded-lg"
            title="Print or Save Exact Template as PDF"
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Print</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 text-xs font-semibold bg-[#2563EB] hover:bg-blue-700 text-white px-3.5 py-2 rounded-lg shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PDF</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
            title="Clear CV"
            aria-label="Clear CV"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* MOBILE VIEW SWITCHER */}
      <div className="no-print lg:hidden bg-white border-b border-[#E2E8F0] px-4 py-2 flex gap-2">
        <button
          type="button"
          onClick={() => setMobileView('editor')}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors ${
            mobileView === 'editor' ? 'bg-[#14243A] text-white' : 'bg-slate-100 text-[#64748B]'
          }`}
        >
          Editor
        </button>
        <button
          type="button"
          onClick={() => setMobileView('preview')}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors ${
            mobileView === 'preview' ? 'bg-[#2563EB] text-white' : 'bg-slate-100 text-[#64748B]'
          }`}
        >
          Live Preview
        </button>
      </div>

      {/* MAIN SPLIT WORKSPACE */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* LEFT PANEL: EDITOR */}
        <section
          className={`no-print lg:w-[49%] xl:w-[46%] lg:border-r border-[#E2E8F0] bg-white flex flex-col lg:h-[calc(100vh-60px)] ${
            mobileView === 'preview' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* Step Progress Strip */}
          <div className="px-3 py-2.5 border-b border-[#E2E8F0] bg-[#F8FAFC] overflow-x-auto custom-scrollbar">
            <div className="flex items-center gap-1 min-w-max">
              {STEPS.map((s) => {
                const Icon = s.icon;
                const active = step === s.id;
                const done = step > s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStep(s.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      active
                        ? 'bg-[#2563EB] text-white shadow-sm'
                        : done
                        ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                        : 'text-[#64748B] hover:bg-slate-200/70'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{s.short}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step Content */}
          <div className="flex-1 overflow-y-auto custom-scrollbar p-5 sm:p-6 space-y-5">
            {/* STEP 1: COUNTRY */}
            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <h1 className="text-xl font-bold text-[#14243A]">Select Your Target Country</h1>
                  <p className="text-xs text-[#64748B] mt-1">
                    CVora adapts paper size, photo guidance, and formatting tips based on local hiring conventions. These are helpful guidelines—not legal mandates.
                  </p>
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={countrySearch}
                    onChange={(e) => setCountrySearch(e.target.value)}
                    placeholder="Search country (e.g., UK, Canada, Germany, Sri Lanka)..."
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {filteredCountries.map((c) => {
                    const selected = c.code === cv.countryCode;
                    return (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => setCountry(c.code)}
                        className={`text-left p-3 rounded-xl border transition-all flex items-center gap-3 ${
                          selected
                            ? 'border-[#2563EB] bg-blue-50/70 ring-1 ring-[#2563EB]'
                            : 'border-[#E2E8F0] hover:border-[#60A5FA] bg-white'
                        }`}
                      >
                        <CountryFlag code={c.code} size="lg" />
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold text-[#14243A] truncate">{c.name}</div>
                          <div className="text-[11px] text-[#64748B]">
                            {c.termUsed} • {c.defaultPageSize}
                          </div>
                        </div>
                        {selected && <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {/* Active Country Guidance Card */}
                <div className="bg-blue-50/60 border border-blue-200 rounded-2xl p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#14243A]">
                    <Info className="w-4 h-4 text-[#2563EB]" />
                    {activeCountry.name} Guidance ({activeCountry.termUsed})
                  </div>
                  <p className="text-xs text-[#172033]">{activeCountry.photoNote}</p>
                  <p className="text-xs text-[#64748B]">
                    <strong>Length:</strong> {activeCountry.recommendedLength} &nbsp;•&nbsp; <strong>Paper:</strong> {activeCountry.defaultPageSize}
                  </p>
                </div>
              </div>
            )}

            {/* STEP 2: PERSONAL INFO */}
            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-[#14243A]">Personal Information</h2>
                  <p className="text-xs text-[#64748B] mt-1">{activeCountry.personalDetailsNote}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#14243A] mb-1">Full Name</label>
                    <input
                      value={cv.personal.fullName}
                      onChange={(e) => updateCV((p) => ({ ...p, personal: { ...p.personal, fullName: e.target.value } }))}
                      placeholder="e.g., Daniel Morgan"
                      className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#14243A] mb-1">Professional Job Title</label>
                    <input
                      value={cv.personal.jobTitle}
                      onChange={(e) => updateCV((p) => ({ ...p, personal: { ...p.personal, jobTitle: e.target.value } }))}
                      placeholder="e.g., Senior Product Manager"
                      className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14243A] mb-1">Email</label>
                    <input
                      type="email"
                      value={cv.personal.email}
                      onChange={(e) => updateCV((p) => ({ ...p, personal: { ...p.personal, email: e.target.value } }))}
                      placeholder="you@example.com"
                      className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#14243A] mb-1">Code</label>
                      <input
                        value={cv.personal.phoneCountryCode}
                        onChange={(e) => updateCV((p) => ({ ...p, personal: { ...p.personal, phoneCountryCode: e.target.value } }))}
                        placeholder="+44"
                        className="w-full px-2.5 py-2 text-sm border border-[#E2E8F0] rounded-xl"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-xs font-semibold text-[#14243A] mb-1">Phone Number</label>
                      <input
                        value={cv.personal.phone}
                        onChange={(e) => updateCV((p) => ({ ...p, personal: { ...p.personal, phone: e.target.value } }))}
                        placeholder="7700 900123"
                        className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14243A] mb-1">City</label>
                    <input
                      value={cv.personal.city}
                      onChange={(e) => updateCV((p) => ({ ...p, personal: { ...p.personal, city: e.target.value } }))}
                      placeholder="London"
                      className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14243A] mb-1">Country</label>
                    <input
                      value={cv.personal.country}
                      onChange={(e) => updateCV((p) => ({ ...p, personal: { ...p.personal, country: e.target.value } }))}
                      placeholder="United Kingdom"
                      className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14243A] mb-1">LinkedIn Profile</label>
                    <input
                      value={cv.personal.linkedin}
                      onChange={(e) => updateCV((p) => ({ ...p, personal: { ...p.personal, linkedin: e.target.value } }))}
                      placeholder="linkedin.com/in/username"
                      className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14243A] mb-1">Portfolio Website</label>
                    <input
                      value={cv.personal.portfolio}
                      onChange={(e) => updateCV((p) => ({ ...p, personal: { ...p.personal, portfolio: e.target.value } }))}
                      placeholder="yourportfolio.com"
                      className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14243A] mb-1">GitHub Profile</label>
                    <input
                      value={cv.personal.github}
                      onChange={(e) => updateCV((p) => ({ ...p, personal: { ...p.personal, github: e.target.value } }))}
                      placeholder="github.com/username"
                      className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14243A] mb-1">Other Professional Link</label>
                    <input
                      value={cv.personal.otherLink}
                      onChange={(e) => updateCV((p) => ({ ...p, personal: { ...p.personal, otherLink: e.target.value } }))}
                      placeholder="scholar / behance / site"
                      className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
                    />
                  </div>
                </div>

                {/* Optional Photo Card */}
                <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-[#14243A]">Profile Photo (Optional)</div>
                      <p className="text-[11px] text-[#64748B]">{activeCountry.photoNote}</p>
                    </div>
                    <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#14243A] shrink-0 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={cv.settings.showPhoto}
                        onChange={(e) =>
                          updateCV((p) => ({ ...p, settings: { ...p.settings, showPhoto: e.target.checked } }))
                        }
                        className="rounded border-slate-300 text-[#2563EB]"
                      />
                      Show on CV
                    </label>
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="cursor-pointer bg-white border border-[#E2E8F0] hover:bg-slate-50 text-xs font-semibold text-[#14243A] px-3 py-1.5 rounded-lg">
                      Upload Image
                      <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                    </label>
                    {cv.personal.photoDataUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          updateCV((p) => ({
                            ...p,
                            personal: { ...p.personal, photoDataUrl: '' },
                            settings: { ...p.settings, showPhoto: false },
                          }))
                        }
                        className="text-xs text-red-600 hover:underline"
                      >
                        Remove photo
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: SUMMARY */}
            {step === 3 && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-[#14243A]">Professional Summary</h2>
                  <p className="text-xs text-[#64748B] mt-1">{activeCountry.summaryStyle}</p>
                </div>

                <textarea
                  rows={6}
                  value={cv.summary}
                  onChange={(e) => updateCV((p) => ({ ...p, summary: e.target.value }))}
                  placeholder="Write a concise 2–4 line overview of your background, core strengths, and target role..."
                  className="w-full px-3.5 py-3 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                />

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={aiBusy}
                    onClick={() => handleSummaryAI('generate')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold bg-[#2563EB] hover:bg-blue-700 text-white px-3 py-2 rounded-lg"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Generate from My Info
                  </button>
                  <button
                    type="button"
                    disabled={aiBusy}
                    onClick={() => handleSummaryAI('professional')}
                    className="text-xs font-semibold bg-blue-50 hover:bg-blue-100 text-[#2563EB] px-3 py-2 rounded-lg"
                  >
                    More Professional
                  </button>
                  <button
                    type="button"
                    disabled={aiBusy}
                    onClick={() => handleSummaryAI('shorten')}
                    className="text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-[#14243A] px-3 py-2 rounded-lg"
                  >
                    Shorten
                  </button>
                  <button
                    type="button"
                    disabled={aiBusy}
                    onClick={() => handleSummaryAI('improve')}
                    className="text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-[#14243A] px-3 py-2 rounded-lg"
                  >
                    Polish Grammar
                  </button>
                  <button
                    type="button"
                    disabled={aiBusy || !cv.targetJobDescription?.trim()}
                    onClick={() => handleSummaryAI('adapt')}
                    className="text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 px-3 py-2 rounded-lg disabled:opacity-40"
                    title="Paste a job description below to adapt your summary"
                  >
                    Adapt to Job
                  </button>
                </div>

                <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 space-y-2">
                  <label className="block text-xs font-bold text-[#14243A]">
                    Optional: Target Job Description (for adapting summary &amp; keyword check)
                  </label>
                  <textarea
                    rows={3}
                    value={cv.targetJobDescription || ''}
                    onChange={(e) => updateCV((p) => ({ ...p, targetJobDescription: e.target.value }))}
                    placeholder="Paste a job description here..."
                    className="w-full px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
                  />
                </div>
              </div>
            )}

            {/* STEP 4: WORK EXPERIENCE */}
            {step === 4 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-[#14243A]">Work Experience</h2>
                    <p className="text-xs text-[#64748B] mt-0.5">List your most recent roles first with action-oriented bullets.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateCV((p) => ({
                        ...p,
                        experience: [
                          ...p.experience,
                          {
                            id: `exp-${Date.now()}`,
                            jobTitle: '',
                            company: '',
                            location: '',
                            employmentType: 'Full-time',
                            startDate: '',
                            endDate: '',
                            isCurrent: false,
                            responsibilities: [''],
                            achievements: [],
                          },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold bg-[#2563EB] text-white px-3 py-2 rounded-xl hover:bg-blue-700"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Role
                  </button>
                </div>

                {cv.experience.length === 0 ? (
                  <div className="text-center py-8 bg-[#F8FAFC] border border-dashed border-[#CBD5E1] rounded-2xl text-sm text-[#64748B]">
                    No work experience added yet. Click <strong>Add Role</strong> to start.
                  </div>
                ) : (
                  cv.experience.map((exp, idx) => (
                    <div key={exp.id} className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#14243A]">
                          #{idx + 1} {exp.jobTitle || 'New Position'}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() =>
                              updateCV((p) => {
                                const list = [...p.experience];
                                [list[idx - 1], list[idx]] = [list[idx], list[idx - 1]];
                                return { ...p, experience: list };
                              })
                            }
                            className="p-1 text-slate-500 hover:bg-slate-200 rounded disabled:opacity-30"
                          >
                            <ChevronUp className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === cv.experience.length - 1}
                            onClick={() =>
                              updateCV((p) => {
                                const list = [...p.experience];
                                [list[idx + 1], list[idx]] = [list[idx], list[idx + 1]];
                                return { ...p, experience: list };
                              })
                            }
                            className="p-1 text-slate-500 hover:bg-slate-200 rounded disabled:opacity-30"
                          >
                            <ChevronDown className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateCV((p) => ({
                                ...p,
                                experience: p.experience.filter((x) => x.id !== exp.id),
                              }))
                            }
                            className="p-1 text-slate-400 hover:text-red-600 rounded"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          placeholder="Job Title"
                          value={exp.jobTitle}
                          onChange={(e) =>
                            updateCV((p) => ({
                              ...p,
                              experience: p.experience.map((x) => (x.id === exp.id ? { ...x, jobTitle: e.target.value } : x)),
                            }))
                          }
                          className="px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
                        />
                        <input
                          placeholder="Company Name"
                          value={exp.company}
                          onChange={(e) =>
                            updateCV((p) => ({
                              ...p,
                              experience: p.experience.map((x) => (x.id === exp.id ? { ...x, company: e.target.value } : x)),
                            }))
                          }
                          className="px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
                        />
                        <input
                          placeholder="Location"
                          value={exp.location}
                          onChange={(e) =>
                            updateCV((p) => ({
                              ...p,
                              experience: p.experience.map((x) => (x.id === exp.id ? { ...x, location: e.target.value } : x)),
                            }))
                          }
                          className="px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
                        />
                        <input
                          placeholder="Employment Type (e.g., Full-time)"
                          value={exp.employmentType}
                          onChange={(e) =>
                            updateCV((p) => ({
                              ...p,
                              experience: p.experience.map((x) => (x.id === exp.id ? { ...x, employmentType: e.target.value } : x)),
                            }))
                          }
                          className="px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
                        />
                        <input
                          placeholder="Start Date (e.g., Mar 2022)"
                          value={exp.startDate}
                          onChange={(e) =>
                            updateCV((p) => ({
                              ...p,
                              experience: p.experience.map((x) => (x.id === exp.id ? { ...x, startDate: e.target.value } : x)),
                            }))
                          }
                          className="px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
                        />
                        <div className="flex items-center gap-2">
                          <input
                            placeholder="End Date"
                            disabled={exp.isCurrent}
                            value={exp.isCurrent ? 'Present' : exp.endDate}
                            onChange={(e) =>
                              updateCV((p) => ({
                                ...p,
                                experience: p.experience.map((x) => (x.id === exp.id ? { ...x, endDate: e.target.value } : x)),
                              }))
                            }
                            className="w-full px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg disabled:bg-slate-100"
                          />
                        </div>
                      </div>

                      <label className="inline-flex items-center gap-2 text-xs text-[#172033]">
                        <input
                          type="checkbox"
                          checked={exp.isCurrent}
                          onChange={(e) =>
                            updateCV((p) => ({
                              ...p,
                              experience: p.experience.map((x) => (x.id === exp.id ? { ...x, isCurrent: e.target.checked } : x)),
                            }))
                          }
                        />
                        Currently working here
                      </label>

                      {/* Responsibilities */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">Responsibilities</span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCV((p) => ({
                                ...p,
                                experience: p.experience.map((x) =>
                                  x.id === exp.id ? { ...x, responsibilities: [...x.responsibilities, ''] } : x
                                ),
                              }))
                            }
                            className="text-[11px] font-semibold text-[#2563EB] hover:underline"
                          >
                            + Add Bullet
                          </button>
                        </div>
                        {exp.responsibilities.map((b, bi) => (
                          <div key={bi} className="flex items-center gap-1.5">
                            <input
                              value={b}
                              onChange={(e) =>
                                updateCV((p) => ({
                                  ...p,
                                  experience: p.experience.map((x) =>
                                    x.id === exp.id
                                      ? { ...x, responsibilities: x.responsibilities.map((val, i) => (i === bi ? e.target.value : val)) }
                                      : x
                                  ),
                                }))
                              }
                              placeholder="Describe a responsibility..."
                              className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-[#E2E8F0] rounded-lg"
                            />
                            <button
                              type="button"
                              title="Strengthen bullet phrasing"
                              onClick={() =>
                                updateCV((p) => ({
                                  ...p,
                                  experience: p.experience.map((x) =>
                                    x.id === exp.id
                                      ? {
                                          ...x,
                                          responsibilities: x.responsibilities.map((val, i) =>
                                            i === bi ? improveBulletPoint(val) : val
                                          ),
                                        }
                                      : x
                                  ),
                                }))
                              }
                              className="p-1.5 bg-blue-50 text-[#2563EB] rounded-lg hover:bg-blue-100"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateCV((p) => ({
                                  ...p,
                                  experience: p.experience.map((x) =>
                                    x.id === exp.id
                                      ? { ...x, responsibilities: x.responsibilities.filter((_, i) => i !== bi) }
                                      : x
                                  ),
                                }))
                              }
                              className="p-1 text-slate-400 hover:text-red-500"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>

                      {/* Achievements */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">Key Achievements</span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCV((p) => ({
                                ...p,
                                experience: p.experience.map((x) =>
                                  x.id === exp.id ? { ...x, achievements: [...x.achievements, ''] } : x
                                ),
                              }))
                            }
                            className="text-[11px] font-semibold text-[#2563EB] hover:underline"
                          >
                            + Add Achievement
                          </button>
                        </div>
                        {exp.achievements.map((a, ai) => (
                          <div key={ai} className="flex items-center gap-1.5">
                            <input
                              value={a}
                              onChange={(e) =>
                                updateCV((p) => ({
                                  ...p,
                                  experience: p.experience.map((x) =>
                                    x.id === exp.id
                                      ? { ...x, achievements: x.achievements.map((val, i) => (i === ai ? e.target.value : val)) }
                                      : x
                                  ),
                                }))
                              }
                              placeholder="e.g., Reduced turnaround time by 25%..."
                              className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-[#E2E8F0] rounded-lg"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateCV((p) => ({
                                  ...p,
                                  experience: p.experience.map((x) =>
                                    x.id === exp.id
                                      ? {
                                          ...x,
                                          achievements: x.achievements.map((val, i) =>
                                            i === ai ? improveBulletPoint(val) : val
                                          ),
                                        }
                                      : x
                                  ),
                                }))
                              }
                              className="p-1.5 bg-blue-50 text-[#2563EB] rounded-lg hover:bg-blue-100"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateCV((p) => ({
                                  ...p,
                                  experience: p.experience.map((x) =>
                                    x.id === exp.id
                                      ? { ...x, achievements: x.achievements.filter((_, i) => i !== ai) }
                                      : x
                                  ),
                                }))
                              }
                              className="p-1 text-slate-400 hover:text-red-500"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* STEP 5: EDUCATION */}
            {step === 5 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-[#14243A]">Education</h2>
                    <p className="text-xs text-[#64748B] mt-0.5">Add degrees, diplomas, or relevant qualifications.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateCV((p) => ({
                        ...p,
                        education: [
                          ...p.education,
                          {
                            id: `edu-${Date.now()}`,
                            degree: '',
                            institution: '',
                            location: '',
                            startDate: '',
                            graduationDate: '',
                            grade: '',
                            coursework: '',
                            additionalInfo: '',
                          },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold bg-[#2563EB] text-white px-3 py-2 rounded-xl"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Education
                  </button>
                </div>

                {cv.education.map((ed, idx) => (
                  <div key={ed.id} className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-4 space-y-2.5">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-[#14243A]">#{idx + 1} {ed.degree || 'Qualification'}</span>
                      <button
                        type="button"
                        onClick={() => updateCV((p) => ({ ...p, education: p.education.filter((x) => x.id !== ed.id) }))}
                        className="p-1 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        placeholder="Degree / Qualification"
                        value={ed.degree}
                        onChange={(e) =>
                          updateCV((p) => ({
                            ...p,
                            education: p.education.map((x) => (x.id === ed.id ? { ...x, degree: e.target.value } : x)),
                          }))
                        }
                        className="px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
                      />
                      <input
                        placeholder="Institution / University"
                        value={ed.institution}
                        onChange={(e) =>
                          updateCV((p) => ({
                            ...p,
                            education: p.education.map((x) => (x.id === ed.id ? { ...x, institution: e.target.value } : x)),
                          }))
                        }
                        className="px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
                      />
                      <input
                        placeholder="Location"
                        value={ed.location}
                        onChange={(e) =>
                          updateCV((p) => ({
                            ...p,
                            education: p.education.map((x) => (x.id === ed.id ? { ...x, location: e.target.value } : x)),
                          }))
                        }
                        className="px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
                      />
                      <input
                        placeholder="Grade / GPA (optional)"
                        value={ed.grade}
                        onChange={(e) =>
                          updateCV((p) => ({
                            ...p,
                            education: p.education.map((x) => (x.id === ed.id ? { ...x, grade: e.target.value } : x)),
                          }))
                        }
                        className="px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
                      />
                      <input
                        placeholder="Start Year / Date"
                        value={ed.startDate}
                        onChange={(e) =>
                          updateCV((p) => ({
                            ...p,
                            education: p.education.map((x) => (x.id === ed.id ? { ...x, startDate: e.target.value } : x)),
                          }))
                        }
                        className="px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
                      />
                      <input
                        placeholder="Graduation Date"
                        value={ed.graduationDate}
                        onChange={(e) =>
                          updateCV((p) => ({
                            ...p,
                            education: p.education.map((x) => (x.id === ed.id ? { ...x, graduationDate: e.target.value } : x)),
                          }))
                        }
                        className="px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
                      />
                    </div>
                    <input
                      placeholder="Relevant coursework (optional)"
                      value={ed.coursework}
                      onChange={(e) =>
                        updateCV((p) => ({
                          ...p,
                          education: p.education.map((x) => (x.id === ed.id ? { ...x, coursework: e.target.value } : x)),
                        }))
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
                    />
                    <input
                      placeholder="Additional info / honors (optional)"
                      value={ed.additionalInfo}
                      onChange={(e) =>
                        updateCV((p) => ({
                          ...p,
                          education: p.education.map((x) => (x.id === ed.id ? { ...x, additionalInfo: e.target.value } : x)),
                        }))
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* STEP 6: SKILLS */}
            {step === 6 && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-[#14243A]">Skills</h2>
                  <p className="text-xs text-[#64748B] mt-1">Type a skill (or comma-separated list) and press Enter or click Add.</p>
                </div>

                {(
                  [
                    { key: 'technical', label: 'Technical Skills', placeholder: 'e.g., SQL, React, Financial Analysis' },
                    { key: 'tools', label: 'Tools & Technologies', placeholder: 'e.g., Jira, Figma, Excel, AWS' },
                    { key: 'soft', label: 'Soft Skills', placeholder: 'e.g., Leadership, Communication' },
                    { key: 'languages', label: 'Languages', placeholder: 'e.g., English (Fluent), German (B2)' },
                    { key: 'other', label: 'Other Professional Skills', placeholder: 'e.g., Budgeting, Public Speaking' },
                  ] as const
                ).map(({ key, label, placeholder }) => (
                  <div key={key} className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-4 space-y-2.5">
                    <label className="block text-xs font-bold text-[#14243A]">{label}</label>
                    <div className="flex gap-2">
                      <input
                        value={skillInputs[key]}
                        onChange={(e) => setSkillInputs((p) => ({ ...p, [key]: e.target.value }))}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addSkill(key);
                          }
                        }}
                        placeholder={placeholder}
                        className="flex-1 px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => addSkill(key)}
                        className="bg-[#2563EB] text-white text-xs font-semibold px-3.5 py-2 rounded-lg"
                      >
                        Add
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {cv.skills[key].map((skill, idx) => (
                        <span
                          key={`${skill}-${idx}`}
                          className="inline-flex items-center gap-1.5 bg-white border border-[#E2E8F0] text-[#14243A] text-xs font-medium px-2.5 py-1 rounded-lg"
                        >
                          {skill}
                          <button type="button" onClick={() => removeSkill(key, idx)} className="text-slate-400 hover:text-red-600">
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* STEP 7: ADDITIONAL SECTIONS & REORDERING */}
            {step === 7 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-[#14243A]">Additional Sections &amp; Order</h2>
                  <p className="text-xs text-[#64748B] mt-1">Show, hide, or reorder sections to customize your CV hierarchy.</p>
                </div>

                {/* Section Order Manager */}
                <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-4 space-y-2">
                  <div className="text-xs font-bold text-[#14243A] mb-1">Section Order &amp; Visibility</div>
                  {cv.settings.sectionOrder.map((secId, idx) => {
                    const isHidden = cv.settings.hiddenSections.includes(secId);
                    return (
                      <div
                        key={secId}
                        className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs ${
                          isHidden ? 'bg-slate-50 border-slate-200 text-slate-400' : 'bg-white border-[#E2E8F0] text-[#14243A]'
                        }`}
                      >
                        <span className="font-semibold">{SECTION_LABELS[secId]}</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => toggleSectionVisibility(secId)}
                            className="p-1 rounded hover:bg-slate-100"
                            title={isHidden ? 'Show section' : 'Hide section'}
                          >
                            {isHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5 text-[#2563EB]" />}
                          </button>
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveSection(secId, -1)}
                            className="p-1 rounded hover:bg-slate-100 disabled:opacity-30"
                          >
                            <ChevronUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === cv.settings.sectionOrder.length - 1}
                            onClick={() => moveSection(secId, 1)}
                            className="p-1 rounded hover:bg-slate-100 disabled:opacity-30"
                          >
                            <ChevronDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Certifications Quick Editor */}
                <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#14243A]">Certifications</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateCV((p) => ({
                          ...p,
                          certifications: [...p.certifications, { id: `c-${Date.now()}`, name: '', issuer: '', date: '' }],
                        }))
                      }
                      className="text-xs font-semibold text-[#2563EB] hover:underline"
                    >
                      + Add
                    </button>
                  </div>
                  {cv.certifications.map((c) => (
                    <div key={c.id} className="grid grid-cols-12 gap-2">
                      <input
                        placeholder="Certification"
                        value={c.name}
                        onChange={(e) =>
                          updateCV((p) => ({ ...p, certifications: p.certifications.map((x) => (x.id === c.id ? { ...x, name: e.target.value } : x)) }))
                        }
                        className="col-span-5 px-2.5 py-1.5 text-xs border border-[#E2E8F0] rounded-lg"
                      />
                      <input
                        placeholder="Issuer"
                        value={c.issuer}
                        onChange={(e) =>
                          updateCV((p) => ({ ...p, certifications: p.certifications.map((x) => (x.id === c.id ? { ...x, issuer: e.target.value } : x)) }))
                        }
                        className="col-span-4 px-2.5 py-1.5 text-xs border border-[#E2E8F0] rounded-lg"
                      />
                      <input
                        placeholder="Year"
                        value={c.date}
                        onChange={(e) =>
                          updateCV((p) => ({ ...p, certifications: p.certifications.map((x) => (x.id === c.id ? { ...x, date: e.target.value } : x)) }))
                        }
                        className="col-span-2 px-2 py-1.5 text-xs border border-[#E2E8F0] rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => updateCV((p) => ({ ...p, certifications: p.certifications.filter((x) => x.id !== c.id) }))}
                        className="col-span-1 flex items-center justify-center text-slate-400 hover:text-red-500"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Projects Quick Editor */}
                <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#14243A]">Projects</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateCV((p) => ({
                          ...p,
                          projects: [...p.projects, { id: `pr-${Date.now()}`, name: '', role: '', date: '', description: '', highlights: [] }],
                        }))
                      }
                      className="text-xs font-semibold text-[#2563EB] hover:underline"
                    >
                      + Add
                    </button>
                  </div>
                  {cv.projects.map((pr) => (
                    <div key={pr.id} className="space-y-2 p-3 bg-[#F8FAFC] rounded-xl">
                      <div className="flex gap-2">
                        <input
                          placeholder="Project Name"
                          value={pr.name}
                          onChange={(e) =>
                            updateCV((p) => ({ ...p, projects: p.projects.map((x) => (x.id === pr.id ? { ...x, name: e.target.value } : x)) }))
                          }
                          className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-[#E2E8F0] rounded-lg"
                        />
                        <input
                          placeholder="Year"
                          value={pr.date}
                          onChange={(e) =>
                            updateCV((p) => ({ ...p, projects: p.projects.map((x) => (x.id === pr.id ? { ...x, date: e.target.value } : x)) }))
                          }
                          className="w-20 px-2.5 py-1.5 text-xs bg-white border border-[#E2E8F0] rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => updateCV((p) => ({ ...p, projects: p.projects.filter((x) => x.id !== pr.id) }))}
                          className="text-slate-400 hover:text-red-500"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <input
                        placeholder="Short description..."
                        value={pr.description}
                        onChange={(e) =>
                          updateCV((p) => ({ ...p, projects: p.projects.map((x) => (x.id === pr.id ? { ...x, description: e.target.value } : x)) }))
                        }
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E2E8F0] rounded-lg"
                      />
                    </div>
                  ))}
                </div>

                {/* Interests & Languages Quick Add */}
                <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-2.5">
                  <span className="text-xs font-bold text-[#14243A] block">Interests</span>
                  <div className="flex gap-2">
                    <input
                      value={interestInput}
                      onChange={(e) => setInterestInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && interestInput.trim()) {
                          e.preventDefault();
                          updateCV((p) => ({
                            ...p,
                            interests: [...p.interests, interestInput.trim()],
                            settings: {
                              ...p.settings,
                              hiddenSections: p.settings.hiddenSections.filter((s) => s !== 'interests'),
                            },
                          }));
                          setInterestInput('');
                        }
                      }}
                      placeholder="Add interest & press Enter"
                      className="flex-1 px-2.5 py-1.5 text-xs border border-[#E2E8F0] rounded-lg"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {cv.interests.map((it, i) => (
                      <span key={i} className="inline-flex items-center gap-1 bg-slate-100 text-xs px-2 py-0.5 rounded-md">
                        {it}
                        <button type="button" onClick={() => updateCV((p) => ({ ...p, interests: p.interests.filter((_, idx) => idx !== i) }))}>
                          <X className="w-3 h-3 text-slate-400" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 8: TEMPLATES, DESIGN & ATS CHECKLIST */}
            {step === 8 && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-[#14243A]">Templates &amp; Styling</h2>
                    <p className="text-xs text-[#64748B] mt-0.5">Switch freely—your content is never lost.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowChecklistInDesign((v) => !v)}
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border ${
                      showChecklistInDesign ? 'bg-[#14243A] text-white border-[#14243A]' : 'bg-blue-50 text-[#2563EB] border-blue-200'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {showChecklistInDesign ? 'Show Templates' : 'ATS & Job Match'}
                  </button>
                </div>

                {showChecklistInDesign ? (
                  <ATSMatchPanel />
                ) : (
                  <>
                    {/* Customization Controls */}
                    <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-4 space-y-3.5">
                      <div>
                        <label className="block text-[11px] font-bold text-[#14243A] uppercase tracking-wider mb-1.5">Primary Color</label>
                        <div className="flex flex-wrap items-center gap-2">
                          {COLOR_PRESETS.map((hex) => (
                            <button
                              key={hex}
                              type="button"
                              onClick={() => updateCV((p) => ({ ...p, settings: { ...p.settings, primaryColor: hex } }))}
                              className={`w-6 h-6 rounded-full border-2 transition-transform ${
                                cv.settings.primaryColor === hex ? 'border-[#2563EB] scale-110 ring-2 ring-blue-200' : 'border-white shadow-sm'
                              }`}
                              style={{ backgroundColor: hex }}
                              aria-label={`Color ${hex}`}
                            />
                          ))}
                          <input
                            type="color"
                            value={cv.settings.primaryColor}
                            onChange={(e) => updateCV((p) => ({ ...p, settings: { ...p.settings, primaryColor: e.target.value } }))}
                            className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent"
                            title="Custom color"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        <div>
                          <label className="block text-[10px] font-bold text-[#64748B] uppercase mb-1">Font</label>
                          <select
                            value={cv.settings.fontFamily}
                            onChange={(e) =>
                              updateCV((p) => ({
                                ...p,
                                settings: { ...p.settings, fontFamily: e.target.value as CVData['settings']['fontFamily'] },
                              }))
                            }
                            className="w-full px-2 py-1.5 text-xs bg-white border border-[#E2E8F0] rounded-lg"
                          >
                            {FONT_OPTIONS.map((f) => <option key={f} value={f}>{f}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-[#64748B] uppercase mb-1">Size</label>
                          <select
                            value={cv.settings.fontSize}
                            onChange={(e) =>
                              updateCV((p) => ({
                                ...p,
                                settings: { ...p.settings, fontSize: e.target.value as CVData['settings']['fontSize'] },
                              }))
                            }
                            className="w-full px-2 py-1.5 text-xs bg-white border border-[#E2E8F0] rounded-lg"
                          >
                            <option value="compact">Compact</option>
                            <option value="standard">Standard</option>
                            <option value="comfortable">Comfortable</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-[#64748B] uppercase mb-1">Spacing</label>
                          <select
                            value={cv.settings.lineSpacing}
                            onChange={(e) =>
                              updateCV((p) => ({
                                ...p,
                                settings: { ...p.settings, lineSpacing: e.target.value as CVData['settings']['lineSpacing'] },
                              }))
                            }
                            className="w-full px-2 py-1.5 text-xs bg-white border border-[#E2E8F0] rounded-lg"
                          >
                            <option value="tight">Tight</option>
                            <option value="normal">Normal</option>
                            <option value="relaxed">Relaxed</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-[#64748B] uppercase mb-1">Page Size</label>
                          <select
                            value={cv.settings.pageSize}
                            onChange={(e) =>
                              updateCV((p) => ({
                                ...p,
                                settings: { ...p.settings, pageSize: e.target.value as CVData['settings']['pageSize'] },
                              }))
                            }
                            className="w-full px-2 py-1.5 text-xs bg-white border border-[#E2E8F0] rounded-lg"
                          >
                            <option value="A4">A4 (International)</option>
                            <option value="LETTER">US Letter</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Template Selector Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {CV_TEMPLATES.map((tpl) => {
                        const selected = tpl.id === cv.settings.templateId;
                        return (
                          <button
                            key={tpl.id}
                            type="button"
                            onClick={() => setTemplate(tpl.id, true)}
                            className={`text-left p-3 rounded-xl border transition-all ${
                              selected
                                ? 'border-[#2563EB] bg-blue-50/70 ring-1 ring-[#2563EB]'
                                : 'border-[#E2E8F0] hover:border-[#60A5FA] bg-white'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[#14243A]">{tpl.name}</span>
                              <span
                                className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                                  tpl.atsLevel === 'optimal'
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : tpl.atsLevel === 'good'
                                    ? 'bg-blue-50 text-blue-700'
                                    : 'bg-amber-50 text-amber-800'
                                }`}
                              >
                                {tpl.atsLevel === 'optimal' ? 'ATS' : tpl.atsLevel === 'good' ? '2-Col' : 'Visual'}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#64748B] mt-1 line-clamp-2">{tpl.description}</p>
                          </button>
                        );
                      })}
                    </div>

                    <Link
                      to="/cover-letter-builder"
                      className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-[#14243A] hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
                    >
                      <FilePenLine className="w-3.5 h-3.5" />
                      Create Matching Cover Letter →
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Bottom Step Navigation */}
          <div className="px-5 py-3 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1) as StepId)}
              className="text-xs font-semibold text-[#64748B] hover:text-[#14243A] disabled:opacity-35 px-3 py-2 rounded-lg"
            >
              ← Previous
            </button>
            <span className="text-[11px] font-medium text-[#64748B]">Step {step} of 8</span>
            {step < 8 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(8, s + 1) as StepId)}
                className="text-xs font-semibold bg-[#2563EB] hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
              >
                Next Step →
              </button>
            ) : (
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="inline-flex items-center gap-1.5 text-xs font-semibold bg-[#16A34A] hover:bg-emerald-700 text-white px-4 py-2 rounded-lg"
              >
                <Download className="w-3.5 h-3.5" />
                Export PDF
              </button>
            )}
          </div>
        </section>

        {/* RIGHT PANEL: LIVE CV PREVIEW */}
        <section
          className={`flex-1 bg-slate-200/75 overflow-auto custom-scrollbar lg:h-[calc(100vh-60px)] print-only-container ${
            mobileView === 'editor' ? 'hidden lg:block' : 'block'
          }`}
        >
          {/* Mobile / Tablet Preview Zoom Controls */}
          <div className="no-print lg:hidden sticky top-0 z-20 flex items-center justify-center py-2 px-4 bg-slate-200/90 backdrop-blur-sm border-b border-slate-300/60">
            <div className="inline-flex items-center bg-white border border-[#E2E8F0] rounded-lg shadow-sm overflow-hidden">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.32, +(z - 0.08).toFixed(2)))}
                className="p-2 hover:bg-slate-100 active:bg-slate-200 text-[#14243A]"
                aria-label="Zoom out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom(0.44)}
                className="text-xs font-semibold px-3 py-1.5 text-[#14243A] border-x border-[#E2E8F0] min-w-[56px] text-center"
                title="Fit to mobile width"
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.2, +(z + 0.08).toFixed(2)))}
                className="p-2 hover:bg-slate-100 active:bg-slate-200 text-[#14243A]"
                aria-label="Zoom in"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="min-h-full py-6 px-4 flex flex-col items-center">
            <div
              className="origin-top transition-transform duration-150 print:transform-none"
              style={{ transform: `scale(${zoom})` }}
            >
              <CVTemplateRenderer cv={cv} />
            </div>
          </div>
        </section>
      </div>

      {/* Clear Confirmation Dialog */}
      {confirmClear && (
        <div className="no-print fixed inset-0 z-[95] bg-[#14243A]/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xl p-6 max-w-sm w-full space-y-4">
            <h3 className="text-lg font-bold text-[#14243A]">Clear current CV?</h3>
            <p className="text-sm text-[#64748B]">
              This clears all fields in the active draft. Your other saved drafts will remain intact.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-4 py-2 text-xs font-semibold text-[#64748B] hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => { resetCurrentCV(); setConfirmClear(false); }}
                className="px-4 py-2 text-xs font-semibold bg-red-600 hover:bg-red-700 text-white rounded-lg"
              >
                Clear CV
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Drafts & Import Modal */}
      {modalTab && <DraftsAndImportModal initialTab={modalTab} onClose={() => setModalTab(null)} />}
    </div>
  );
};
