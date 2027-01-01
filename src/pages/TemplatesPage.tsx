import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShieldCheck, ArrowRight } from 'lucide-react';
import { SEOHead } from '../components/common/SEOHead';
import { CV_TEMPLATES } from '../data/cv-templates/templates';
import { TemplatePreviewCard } from '../components/templates/TemplatePreviewCard';
import { useCV } from '../context/CVContext';

interface TemplatesPageProps {
  presetFilter?: 'all' | 'modern' | 'professional' | 'ats-friendly';
}

export const TemplatesPage: React.FC<TemplatesPageProps> = ({ presetFilter = 'all' }) => {
  const navigate = useNavigate();
  const { cv, setTemplate } = useCV();
  const [filter, setFilter] = useState<'all' | 'ats-friendly' | 'modern' | 'professional' | 'executive' | 'creative' | 'academic' | 'graduate' | 'technical'>(
    presetFilter === 'ats-friendly' ? 'ats-friendly' : presetFilter === 'modern' ? 'modern' : presetFilter === 'professional' ? 'professional' : 'all'
  );
  const [query, setQuery] = useState('');

  const pageMeta = useMemo(() => {
    if (presetFilter === 'ats-friendly') {
      return {
        title: 'ATS-Friendly CV Templates — Single Column & Readable | CVora',
        desc: 'Browse free single-column ATS-friendly CV templates engineered for clean parsing and crisp PDF export. No account required.',
        heading: 'ATS-Friendly CV Templates',
        sub: 'Clean, single-column layouts with standard headings and linear reading order for reliable applicant tracking system compatibility.',
        path: '/cv-templates/ats-friendly',
      };
    }
    if (presetFilter === 'modern') {
      return {
        title: 'Modern CV Templates — Clean & Contemporary Designs | CVora',
        desc: 'Create a modern CV using contemporary sidebar and accent layouts tailored for tech, product, SaaS, and business roles.',
        heading: 'Modern CV Templates',
        sub: 'Contemporary typography and balanced visual hierarchy that help your application stand out cleanly.',
        path: '/cv-templates/modern',
      };
    }
    if (presetFilter === 'professional') {
      return {
        title: 'Professional CV Templates — Corporate & Executive | CVora',
        desc: 'Choose timeless, recruiter-trusted professional CV templates for corporate, finance, legal, healthcare, and leadership roles.',
        heading: 'Professional CV Templates',
        sub: 'Refined layouts tailored for corporate, executive, consulting, and traditional hiring environments.',
        path: '/cv-templates/professional',
      };
    }
    return {
      title: '15 Free Professional CV Templates — International & ATS-Friendly | CVora',
      desc: 'Explore 15 genuinely distinct CV templates covering Professional, Modern, Minimalist, Executive, Graduate, Creative, Academic, and Technical categories.',
      heading: 'CV Template Library',
      sub: '15 genuinely distinct designs—each with its own layout, typography pairing, and section styling. Switch templates anytime without losing your information.',
      path: '/cv-templates',
    };
  }, [presetFilter]);

  const filtered = useMemo(() => {
    return CV_TEMPLATES.filter((t) => {
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.bestFor.some((b) => b.toLowerCase().includes(q));

      if (!matchesQuery) return false;
      if (filter === 'all') return true;
      if (filter === 'ats-friendly') return t.isAtsFriendlyCategory;
      if (filter === 'modern') return ['Modern Professional', 'Minimalist', 'Marketing', 'Creative Professional'].includes(t.category);
      if (filter === 'professional') return ['Classic Professional', 'Finance & Accounting', 'Healthcare', 'International CV'].includes(t.category);
      if (filter === 'executive') return ['Corporate Executive', 'Management CV'].includes(t.category);
      if (filter === 'creative') return ['Creative Professional', 'Marketing'].includes(t.category);
      if (filter === 'academic') return ['Academic CV'].includes(t.category);
      if (filter === 'graduate') return ['Graduate CV', 'Student CV'].includes(t.category);
      if (filter === 'technical') return ['Technology', 'Engineering'].includes(t.category);
      return true;
    });
  }, [filter, query]);

  const handleSelect = (templateId: string) => {
    setTemplate(templateId, true);
    navigate('/create-cv');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <SEOHead
        title={pageMeta.title}
        description={pageMeta.desc}
        canonicalPath={pageMeta.path}
      />

      {/* Breadcrumb */}
      <nav className="text-xs text-[#64748B] mb-5 flex items-center gap-2" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-[#2563EB]">Home</Link>
        <span>/</span>
        <Link to="/cv-templates" className="hover:text-[#2563EB]">CV Templates</Link>
        {presetFilter !== 'all' && (
          <>
            <span>/</span>
            <span className="text-[#14243A] font-medium capitalize">{presetFilter.replace('-', ' ')}</span>
          </>
        )}
      </nav>

      <div className="max-w-3xl mb-8">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#14243A] tracking-tight">{pageMeta.heading}</h1>
        <p className="text-[#64748B] mt-3 text-base sm:text-lg">{pageMeta.sub}</p>
      </div>

      {/* Filters & Search */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'All (15)' },
            { id: 'ats-friendly', label: 'ATS-Friendly' },
            { id: 'professional', label: 'Professional' },
            { id: 'modern', label: 'Modern' },
            { id: 'executive', label: 'Executive' },
            { id: 'graduate', label: 'Graduate & Student' },
            { id: 'technical', label: 'Tech & Engineering' },
            { id: 'creative', label: 'Creative' },
            { id: 'academic', label: 'Academic' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as typeof filter)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                filter === tab.id
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-slate-100 text-[#64748B] hover:text-[#14243A] hover:bg-slate-200/70'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-64 shrink-0">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search templates or roles..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
          />
        </div>
      </div>

      {/* ATS note banner */}
      <div className="mb-8 bg-blue-50/70 border border-blue-200 rounded-2xl p-4 flex items-start gap-3 text-sm text-[#14243A]">
        <ShieldCheck className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-[#172033]">
          <strong>ATS Transparency:</strong> Templates labeled <em>ATS Friendly</em> use linear single-column structures that parse reliably across applicant tracking systems. Sidebar and visual layouts remain text-selectable in PDF exports, though some legacy ATS parsers prefer single-column documents.
        </p>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-12 text-center">
          <p className="text-[#64748B] text-sm">No templates match your search. Try clearing the filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((tpl) => (
            <TemplatePreviewCard
              key={tpl.id}
              template={tpl}
              selected={cv.settings.templateId === tpl.id}
              onSelect={(t) => handleSelect(t.id)}
            />
          ))}
        </div>
      )}

      {/* CTA */}
      <div className="mt-14 bg-[#14243A] text-white rounded-2xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <h2 className="text-xl font-bold">Need a matching cover letter too?</h2>
          <p className="text-slate-300 text-sm mt-1">
            Pair any CV template with one of 8 cohesive cover letter designs.
          </p>
        </div>
        <Link
          to="/cover-letter-templates"
          className="inline-flex items-center gap-2 bg-[#2563EB] hover:bg-blue-600 text-white font-semibold text-sm px-5 py-3 rounded-xl shrink-0"
        >
          View Cover Letter Templates
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
