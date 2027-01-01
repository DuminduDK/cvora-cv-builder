import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, CheckCircle2, FileText, ArrowRight } from 'lucide-react';
import { SEOHead } from '../components/common/SEOHead';
import { CV_TEMPLATES } from '../data/cv-templates/templates';
import { TemplatePreviewCard } from '../components/templates/TemplatePreviewCard';
import { useCV } from '../context/CVContext';

export const ATSFriendlyPage: React.FC = () => {
  const navigate = useNavigate();
  const { setTemplate } = useCV();
  const atsTemplates = CV_TEMPLATES.filter((t) => t.atsLevel === 'optimal').slice(0, 4);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <SEOHead
        title="ATS-Friendly CV Guide & Single-Column Templates | CVora"
        description="Learn how Applicant Tracking Systems read CVs and build a clean, text-selectable, ATS-friendly CV with free templates. No account required."
        canonicalPath="/ats-friendly-cv"
      />

      <div className="bg-white border border-[#E2E8F0] rounded-3xl p-8 sm:p-10 shadow-sm mb-10">
        <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold px-3 py-1 rounded-full mb-4">
          <ShieldCheck className="w-3.5 h-3.5" />
          ATS Compatibility Guide
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#14243A] tracking-tight">
          How to Build an ATS-Friendly CV
        </h1>
        <p className="text-[#64748B] mt-3 text-base sm:text-lg max-w-3xl leading-relaxed">
          Applicant Tracking Systems (ATS) help employers organize and search incoming applications. A clean, readable structure helps both software parsers and human recruiters understand your qualifications quickly.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
          {[
            'Use standard section headings such as Professional Summary, Work Experience, Education, and Skills.',
            'Choose single-column layouts with linear reading order for maximum parser reliability.',
            'Export as a text-selectable PDF instead of a flattened image or scanned document.',
            'Match relevant keywords naturally from the job description—never stuff irrelevant terms.',
            'Use consistent reverse-chronological date formats (e.g., Mar 2023 – Present).',
            'Avoid hiding important contact details inside decorative headers, footers, or icons only.',
          ].map((point) => (
            <div key={point} className="flex items-start gap-3 bg-[#F8FAFC] rounded-xl p-4 border border-slate-100">
              <CheckCircle2 className="w-4.5 h-4.5 text-[#16A34A] shrink-0 mt-0.5" />
              <span className="text-sm text-[#172033]">{point}</span>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/create-cv"
            className="inline-flex items-center gap-2 bg-[#2563EB] hover:bg-blue-700 text-white font-semibold text-sm px-6 py-3 rounded-xl"
          >
            <FileText className="w-4 h-4" />
            Build an ATS-Friendly CV
          </Link>
          <Link
            to="/cv-templates/ats-friendly"
            className="inline-flex items-center gap-2 bg-white border border-[#E2E8F0] hover:bg-slate-50 text-[#14243A] font-semibold text-sm px-6 py-3 rounded-xl"
          >
            View All ATS Templates
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <h2 className="text-2xl font-bold text-[#14243A] mb-6">Recommended Single-Column ATS Templates</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {atsTemplates.map((tpl) => (
          <TemplatePreviewCard
            key={tpl.id}
            template={tpl}
            onSelect={(t) => {
              setTemplate(t.id, true);
              navigate('/create-cv');
            }}
          />
        ))}
      </div>
    </div>
  );
};
