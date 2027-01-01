import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SEOHead } from '../components/common/SEOHead';
import { COVER_LETTER_TEMPLATES } from '../data/cover-letter-templates/templates';
import { createDefaultCoverLetter } from '../data/sampleCV';
import { CoverLetterRenderer } from '../templates/cover-letters/CoverLetterRenderer';
import { useCV } from '../context/CVContext';

export const CoverLetterTemplatesPage: React.FC = () => {
  const navigate = useNavigate();
  const { updateCoverLetter, showToast } = useCV();
  const baseSample = useMemo(() => createDefaultCoverLetter(), []);

  const handleSelect = (tplId: string) => {
    const meta = COVER_LETTER_TEMPLATES.find((t) => t.id === tplId);
    if (!meta) return;
    updateCoverLetter((prev) => ({
      ...prev,
      templateId: meta.id,
      primaryColor: meta.defaultColor,
      fontFamily: meta.defaultFont,
    }));
    showToast(`Selected ${meta.name} cover letter template`, 'info');
    navigate('/cover-letter-builder');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <SEOHead
        title="8 Free Cover Letter Templates — Matching CV Designs | CVora"
        description="Browse 8 clean, professional cover letter templates designed to match your CVora CV layout. Instant PDF export, no registration required."
        canonicalPath="/cover-letter-templates"
      />

      <div className="max-w-3xl mb-10">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#14243A] tracking-tight">Cover Letter Templates</h1>
        <p className="text-[#64748B] mt-3 text-base sm:text-lg">
          8 professionally designed cover letter layouts crafted to visually complement your CV.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {COVER_LETTER_TEMPLATES.map((tpl) => {
          const sample = {
            ...baseSample,
            templateId: tpl.id,
            primaryColor: tpl.defaultColor,
            fontFamily: tpl.defaultFont,
          };
          return (
            <div
              key={tpl.id}
              className="group bg-white rounded-2xl border border-[#E2E8F0] hover:border-[#2563EB] hover:shadow-lg transition-all overflow-hidden flex flex-col"
            >
              <div
                onClick={() => handleSelect(tpl.id)}
                className="relative bg-slate-100 h-[270px] overflow-hidden cursor-pointer flex justify-center pt-3"
              >
                <div
                  className="origin-top pointer-events-none select-none transition-transform duration-300 group-hover:scale-[0.295]"
                  style={{ width: '210mm', transform: 'scale(0.28)' }}
                >
                  <CoverLetterRenderer letter={sample} templateIdOverride={tpl.id} />
                </div>
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <h2 className="font-bold text-[#14243A] text-sm">{tpl.name}</h2>
                <p className="text-xs text-[#64748B] mt-1 mb-4 flex-1">{tpl.description}</p>
                <button
                  type="button"
                  onClick={() => handleSelect(tpl.id)}
                  className="w-full inline-flex items-center justify-center gap-1.5 bg-blue-50 text-[#2563EB] hover:bg-[#2563EB] hover:text-white text-xs font-semibold py-2 px-3 rounded-xl transition-colors"
                >
                  Use Template
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
