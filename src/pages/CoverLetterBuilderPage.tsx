import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Printer, Sparkles, FileText, ZoomIn, ZoomOut, Wand2 } from 'lucide-react';
import { SEOHead } from '../components/common/SEOHead';
import { CVoraLogo } from '../components/common/CVoraLogo';
import { useCV } from '../context/CVContext';
import { COVER_LETTER_TEMPLATES } from '../data/cover-letter-templates/templates';
import { CoverLetterRenderer } from '../templates/cover-letters/CoverLetterRenderer';
import {
  adjustCoverLetterLength,
  generateCoverLetterDraft,
  polishGrammar,
} from '../services/ai/aiService';
import { downloadCoverLetterSelectablePdf, triggerPrintPdf } from '../services/pdf/pdfService';
import type { CoverLetterTone } from '../types/coverLetter';

const COLOR_PRESETS = ['#14243A', '#2563EB', '#0369A1', '#0F766E', '#4F46E5', '#334155', '#172033'];

export const CoverLetterBuilderPage: React.FC = () => {
  const { cv, coverLetter, updateCoverLetter, populateCoverLetterFromCV, showToast } = useCV();
  const [mobileView, setMobileView] = useState<'editor' | 'preview'>('editor');
  const [zoom, setZoom] = useState(0.68);
  const [busy, setBusy] = useState(false);

  const handleGenerate = async (toneOverride?: CoverLetterTone) => {
    setBusy(true);
    try {
      const targetTone = toneOverride || coverLetter.tone;
      const paragraphs = await generateCoverLetterDraft(coverLetter, targetTone);
      updateCoverLetter((prev) => ({
        ...prev,
        tone: targetTone,
        bodyParagraphs: paragraphs,
        salutation: prev.hiringManagerName ? `Dear ${prev.hiringManagerName},` : 'Dear Hiring Manager,',
      }));
      showToast(`Generated ${targetTone} cover letter draft`, 'success');
    } finally {
      setBusy(false);
    }
  };

  const handleMatchCVDesign = () => {
    const matched = COVER_LETTER_TEMPLATES.find((t) => t.matchedCvTemplateId === cv.settings.templateId);
    updateCoverLetter((prev) => ({
      ...prev,
      templateId: matched?.id || prev.templateId,
      primaryColor: cv.settings.primaryColor,
      fontFamily: cv.settings.fontFamily,
      pageSize: cv.settings.pageSize,
    }));
    showToast('Matched cover letter style to your active CV', 'success');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <SEOHead
        title="Free Cover Letter Builder — Matching CV Designs | CVora"
        description="Create a tailored cover letter that matches your CV design. Import from your CV, adjust tone, preview live, and export as a text-selectable PDF."
        canonicalPath="/cover-letter-builder"
      />

      {/* Top Toolbar */}
      <header className="no-print sticky top-0 z-40 bg-white border-b border-[#E2E8F0] px-3 sm:px-5 h-15 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link to="/" className="shrink-0">
            <CVoraLogo size="sm" hideTextOnMobile />
          </Link>
          <span className="hidden md:inline-block text-xs font-bold text-[#14243A] pl-3 border-l border-[#E2E8F0]">
            Cover Letter Builder
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={populateCoverLetterFromCV}
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold bg-blue-50 hover:bg-blue-100 text-[#2563EB] px-3 py-1.5 rounded-lg"
          >
            <FileText className="w-3.5 h-3.5" />
            Import from CV
          </button>

          <div className="hidden lg:flex items-center border border-[#E2E8F0] rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.32, +(z - 0.08).toFixed(2)))}
              className="p-1.5 hover:bg-slate-100"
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
              className="p-1.5 hover:bg-slate-100"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => triggerPrintPdf(`${coverLetter.applicantName || 'CVora'}-Cover-Letter`)}
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold border border-[#E2E8F0] hover:bg-slate-50 text-[#14243A] px-3 py-1.5 rounded-lg"
          >
            <Printer className="w-3.5 h-3.5" />
            Print
          </button>
          <button
            type="button"
            onClick={() => {
              downloadCoverLetterSelectablePdf(coverLetter);
              showToast('Downloaded cover letter PDF', 'success');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold bg-[#2563EB] hover:bg-blue-700 text-white px-3.5 py-2 rounded-lg shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            Download PDF
          </button>
        </div>
      </header>

      {/* Mobile View Switcher */}
      <div className="no-print lg:hidden bg-white border-b border-[#E2E8F0] px-4 py-2 flex gap-2">
        <button
          type="button"
          onClick={() => setMobileView('editor')}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg ${mobileView === 'editor' ? 'bg-[#14243A] text-white' : 'bg-slate-100 text-[#64748B]'}`}
        >
          Editor
        </button>
        <button
          type="button"
          onClick={() => setMobileView('preview')}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg ${mobileView === 'preview' ? 'bg-[#2563EB] text-white' : 'bg-slate-100 text-[#64748B]'}`}
        >
          Live Preview
        </button>
      </div>

      {/* Split Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Editor */}
        <section
          className={`no-print lg:w-[48%] xl:w-[45%] lg:border-r border-[#E2E8F0] bg-white overflow-y-auto custom-scrollbar lg:h-[calc(100vh-60px)] p-5 sm:p-6 space-y-5 ${
            mobileView === 'preview' ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-xl font-bold text-[#14243A]">Cover Letter Details</h1>
            <button
              type="button"
              onClick={handleMatchCVDesign}
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              Match Active CV Style
            </button>
          </div>

          {/* Applicant Details */}
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-4 space-y-2.5">
            <div className="text-xs font-bold text-[#14243A]">Your Details</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                placeholder="Your Full Name"
                value={coverLetter.applicantName}
                onChange={(e) => updateCoverLetter((p) => ({ ...p, applicantName: e.target.value }))}
                className="px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
              />
              <input
                placeholder="Your Job Title"
                value={coverLetter.applicantTitle}
                onChange={(e) => updateCoverLetter((p) => ({ ...p, applicantTitle: e.target.value }))}
                className="px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
              />
              <input
                placeholder="Email"
                value={coverLetter.email}
                onChange={(e) => updateCoverLetter((p) => ({ ...p, email: e.target.value }))}
                className="px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
              />
              <input
                placeholder="Phone"
                value={coverLetter.phone}
                onChange={(e) => updateCoverLetter((p) => ({ ...p, phone: e.target.value }))}
                className="px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
              />
              <input
                placeholder="Location"
                value={coverLetter.location}
                onChange={(e) => updateCoverLetter((p) => ({ ...p, location: e.target.value }))}
                className="px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
              />
              <input
                placeholder="LinkedIn URL"
                value={coverLetter.linkedin}
                onChange={(e) => updateCoverLetter((p) => ({ ...p, linkedin: e.target.value }))}
                className="px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
              />
            </div>
          </div>

          {/* Target Employer */}
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-4 space-y-2.5">
            <div className="text-xs font-bold text-[#14243A]">Employer &amp; Position</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                placeholder="Company Name"
                value={coverLetter.companyName}
                onChange={(e) => updateCoverLetter((p) => ({ ...p, companyName: e.target.value }))}
                className="px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
              />
              <input
                placeholder="Hiring Manager Name"
                value={coverLetter.hiringManagerName}
                onChange={(e) => updateCoverLetter((p) => ({ ...p, hiringManagerName: e.target.value }))}
                className="px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
              />
              <input
                placeholder="Target Job Title"
                value={coverLetter.jobTitle}
                onChange={(e) => updateCoverLetter((p) => ({ ...p, jobTitle: e.target.value }))}
                className="px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
              />
              <input
                placeholder="Company Location"
                value={coverLetter.companyLocation}
                onChange={(e) => updateCoverLetter((p) => ({ ...p, companyLocation: e.target.value }))}
                className="px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
              />
              <input
                placeholder="Date"
                value={coverLetter.date}
                onChange={(e) => updateCoverLetter((p) => ({ ...p, date: e.target.value }))}
                className="sm:col-span-2 px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
              />
            </div>
          </div>

          {/* Writing Prompts & AI Controls */}
          <div className="bg-blue-50/60 border border-blue-200 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#14243A] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#2563EB]" />
                AI Writing Assistant (Never Fabricates)
              </span>
              <select
                value={coverLetter.tone}
                onChange={(e) => updateCoverLetter((p) => ({ ...p, tone: e.target.value as CoverLetterTone }))}
                className="text-xs bg-white border border-blue-200 rounded-lg px-2 py-1"
              >
                <option value="professional">Professional</option>
                <option value="confident">Confident</option>
                <option value="enthusiastic">Enthusiastic</option>
                <option value="formal">Formal</option>
                <option value="concise">Concise</option>
              </select>
            </div>

            <textarea
              rows={2}
              placeholder="Your relevant experience summary..."
              value={coverLetter.experienceSummary}
              onChange={(e) => updateCoverLetter((p) => ({ ...p, experienceSummary: e.target.value }))}
              className="w-full px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
            />
            <input
              placeholder="Key skills (comma separated)"
              value={coverLetter.keySkills}
              onChange={(e) => updateCoverLetter((p) => ({ ...p, keySkills: e.target.value }))}
              className="w-full px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
            />
            <textarea
              rows={2}
              placeholder="Key achievements you want to highlight..."
              value={coverLetter.achievements}
              onChange={(e) => updateCoverLetter((p) => ({ ...p, achievements: e.target.value }))}
              className="w-full px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
            />
            <textarea
              rows={2}
              placeholder="Reason for applying to this company..."
              value={coverLetter.reasonForApplying}
              onChange={(e) => updateCoverLetter((p) => ({ ...p, reasonForApplying: e.target.value }))}
              className="w-full px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
            />

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => handleGenerate()}
                className="inline-flex items-center gap-1.5 text-xs font-semibold bg-[#2563EB] hover:bg-blue-700 text-white px-3.5 py-2 rounded-lg"
              >
                <Wand2 className="w-3.5 h-3.5" />
                Generate Letter
              </button>
              <button
                type="button"
                onClick={() => {
                  updateCoverLetter((p) => ({ ...p, bodyParagraphs: polishGrammar(p.bodyParagraphs) }));
                  showToast('Polished capitalization and spacing', 'info');
                }}
                className="text-xs font-semibold bg-white border border-[#E2E8F0] hover:bg-slate-50 px-3 py-2 rounded-lg"
              >
                Improve Grammar
              </button>
              <button
                type="button"
                onClick={() => updateCoverLetter((p) => ({ ...p, bodyParagraphs: adjustCoverLetterLength(p.bodyParagraphs, 'shorten') }))}
                className="text-xs font-semibold bg-white border border-[#E2E8F0] hover:bg-slate-50 px-3 py-2 rounded-lg"
              >
                Shorten
              </button>
              <button
                type="button"
                onClick={() => updateCoverLetter((p) => ({ ...p, bodyParagraphs: adjustCoverLetterLength(p.bodyParagraphs, 'expand') }))}
                className="text-xs font-semibold bg-white border border-[#E2E8F0] hover:bg-slate-50 px-3 py-2 rounded-lg"
              >
                Expand
              </button>
            </div>
          </div>

          {/* Direct Letter Editor */}
          <div className="space-y-2.5">
            <div className="text-xs font-bold text-[#14243A]">Letter Content (Edit Manually)</div>
            <input
              value={coverLetter.salutation}
              onChange={(e) => updateCoverLetter((p) => ({ ...p, salutation: e.target.value }))}
              placeholder="Dear Hiring Manager,"
              className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg"
            />
            <textarea
              rows={9}
              value={coverLetter.bodyParagraphs.join('\n\n')}
              onChange={(e) =>
                updateCoverLetter((p) => ({
                  ...p,
                  bodyParagraphs: e.target.value.split(/\n\s*\n/),
                }))
              }
              className="w-full px-3 py-2.5 text-xs border border-[#E2E8F0] rounded-xl leading-relaxed"
            />
            <input
              value={coverLetter.closing}
              onChange={(e) => updateCoverLetter((p) => ({ ...p, closing: e.target.value }))}
              placeholder="Sincerely,"
              className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg"
            />
          </div>

          {/* Template & Color Picker */}
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#14243A]">Template (8 Designs)</span>
              <div className="flex items-center gap-1.5">
                {COLOR_PRESETS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => updateCoverLetter((p) => ({ ...p, primaryColor: c }))}
                    className={`w-5 h-5 rounded-full border-2 ${coverLetter.primaryColor === c ? 'border-[#2563EB] scale-110' : 'border-white shadow-sm'}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {COVER_LETTER_TEMPLATES.map((tpl) => {
                const active = tpl.id === coverLetter.templateId;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() =>
                      updateCoverLetter((p) => ({
                        ...p,
                        templateId: tpl.id,
                        primaryColor: tpl.defaultColor,
                        fontFamily: tpl.defaultFont,
                      }))
                    }
                    className={`text-left p-2.5 rounded-xl border text-xs transition-all ${
                      active ? 'border-[#2563EB] bg-blue-50 font-bold text-[#2563EB]' : 'border-[#E2E8F0] bg-white text-[#14243A]'
                    }`}
                  >
                    {tpl.name}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Live Preview */}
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
            <div className="origin-top transition-transform duration-150 print:transform-none" style={{ transform: `scale(${zoom})` }}>
              <CoverLetterRenderer letter={coverLetter} />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
