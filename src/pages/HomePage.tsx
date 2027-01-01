import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  Globe,
  ShieldCheck,
  Download,
  UserCheck,
  Lock,
  Sparkles,
  ChevronDown,
  ArrowRight,
  CheckCircle2,
  LayoutTemplate,
  FilePenLine,
} from 'lucide-react';
import { SEOHead } from '../components/common/SEOHead';
import { CV_TEMPLATES } from '../data/cv-templates/templates';
import { COUNTRIES } from '../data/countries/countries';
import { FAQ_ITEMS } from '../data/faq';
import { createSampleCV } from '../data/sampleCV';
import { CVTemplateRenderer } from '../templates/cv/CVTemplateRenderer';
import { TemplatePreviewCard } from '../components/templates/TemplatePreviewCard';
import { CountryFlag } from '../components/common/CountryFlag';
import { useCV } from '../context/CVContext';

const HERO_TEMPLATES = [
  { id: 'modern-professional', label: 'Modern', color: '#2563EB' },
  { id: 'classic-professional', label: 'Classic', color: '#14243A' },
  { id: 'minimalist-clean', label: 'Minimalist', color: '#172033' },
  { id: 'corporate-executive', label: 'Executive', color: '#14243A' },
];

const SHOWCASE_IDS = [
  'modern-professional',
  'classic-professional',
  'minimalist-clean',
  'corporate-executive',
  'graduate-launch',
  'creative-studio',
  'academic-scholar',
  'tech-engineer',
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { setTemplate } = useCV();
  const [heroTemplateId, setHeroTemplateId] = useState('modern-professional');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const heroCV = useMemo(() => {
    const sample = createSampleCV();
    const chosen = HERO_TEMPLATES.find((t) => t.id === heroTemplateId) || HERO_TEMPLATES[0];
    return {
      ...sample,
      settings: {
        ...sample.settings,
        templateId: chosen.id,
        primaryColor: chosen.color,
      },
    };
  }, [heroTemplateId]);

  const showcaseTemplates = SHOWCASE_IDS.map((id) =>
    CV_TEMPLATES.find((t) => t.id === id)
  ).filter((t): t is NonNullable<typeof t> => Boolean(t));

  const featuredCountries = COUNTRIES.filter((c) => c.featured && c.code !== 'global');

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'CVora',
      url: 'https://freecvsite.cv',
      logo: 'https://freecvsite.cv/favicon.svg',
      slogan: 'Your Career. Your Next Chapter.',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'CVora',
      url: 'https://freecvsite.cv',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'CVora — International CV & Cover Letter Builder',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web Browser',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
    },
  ];

  const handleUseTemplate = (templateId: string) => {
    setTemplate(templateId, true);
    navigate('/create-cv');
  };

  return (
    <div className="bg-[#F8FAFC]">
      <SEOHead
        title="CVora — Free International CV & Cover Letter Builder"
        description="Build a professional, ATS-friendly CV and matching cover letter in minutes. Country-specific guidance for UK, US, Canada, Australia, Germany & worldwide. No account required."
        canonicalPath="/"
        structuredData={structuredData}
      />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200/80 text-[#2563EB] text-xs font-semibold px-3 py-1.5 rounded-full">
                <Globe className="w-3.5 h-3.5" />
                International CV &amp; Cover Letter Platform
              </div>

              <h1 className="text-4xl sm:text-5xl font-extrabold text-[#14243A] tracking-tight leading-[1.1]">
                Build a Professional CV That Gets You Noticed.
              </h1>

              <p className="text-lg text-[#64748B] leading-relaxed max-w-xl">
                Create a professional, ATS-friendly CV and matching cover letter in minutes. Choose from beautiful templates designed for job markets around the world.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to="/create-cv"
                  className="inline-flex items-center justify-center gap-2 bg-[#2563EB] hover:bg-blue-700 text-white font-semibold text-sm sm:text-base px-6 py-3.5 rounded-xl shadow-sm transition-all"
                >
                  <FileText className="w-4 h-4" />
                  Create My CV
                </Link>
                <Link
                  to="/cv-templates"
                  className="inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-[#14243A] border border-[#E2E8F0] font-semibold text-sm sm:text-base px-6 py-3.5 rounded-xl transition-all"
                >
                  Explore Templates
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs font-medium text-[#64748B]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                  No account required
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                  15 CV &amp; 8 Cover Letter templates
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                  Local browser privacy
                </span>
              </div>
            </div>

            {/* Hero Visual: Live CV Preview + Template Switcher */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl bg-slate-100/90 border border-[#E2E8F0] p-4 sm:p-5 shadow-xl shadow-[#14243A]/5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                  <div className="flex items-center gap-1.5">
                    {HERO_TEMPLATES.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setHeroTemplateId(t.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                          heroTemplateId === t.id
                            ? 'bg-[#14243A] text-white shadow-sm'
                            : 'bg-white text-[#64748B] hover:text-[#14243A] border border-[#E2E8F0]'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                  <span className="text-[11px] font-medium text-[#16A34A] bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                    Live Preview
                  </span>
                </div>

                <div className="h-[410px] sm:h-[440px] rounded-xl overflow-hidden bg-slate-200/70 flex justify-center pt-4 border border-slate-200">
                  <div
                    className="origin-top pointer-events-none select-none shadow-2xl"
                    style={{ width: '210mm', transform: 'scale(0.45)' }}
                  >
                    <CVTemplateRenderer cv={heroCV} templateIdOverride={heroTemplateId} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST SECTION */}
      <section className="border-b border-[#E2E8F0] bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { icon: LayoutTemplate, title: 'Professional CV Templates' },
              { icon: Globe, title: 'International CV Formats' },
              { icon: ShieldCheck, title: 'ATS-Friendly Designs' },
              { icon: Download, title: 'Instant PDF Downloads' },
              { icon: UserCheck, title: 'No Account Required' },
              { icon: Lock, title: 'Privacy-Focused Editing' },
            ].map(({ icon: Icon, title }) => (
              <div
                key={title}
                className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-col items-center text-center gap-2.5 shadow-sm"
              >
                <div className="w-9 h-9 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center">
                  <Icon className="w-4.5 h-4.5" />
                </div>
                <span className="text-xs font-semibold text-[#14243A] leading-snug">{title}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-bold text-[#14243A] tracking-tight">How CVora Works</h2>
          <p className="text-[#64748B] mt-3">
            Go from blank page to polished, country-appropriate PDF in four straightforward steps.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              step: '01',
              title: 'Select Your Country',
              desc: 'Choose your intended job market so CVora applies relevant formatting and paper-size conventions.',
            },
            {
              step: '02',
              title: 'Enter Your Information',
              desc: 'Add experience, education, skills, and optional sections with helpful guidance and local auto-save.',
            },
            {
              step: '03',
              title: 'Choose Your Template',
              desc: 'Switch freely between 15 distinct CV designs without ever losing your content.',
            },
            {
              step: '04',
              title: 'Download Your CV',
              desc: 'Export a crisp, text-selectable PDF or print directly in A4 or US Letter format.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <span className="inline-block text-xs font-bold text-[#2563EB] bg-blue-50 px-2.5 py-1 rounded-lg mb-4">
                Step {item.step}
              </span>
              <h3 className="text-lg font-bold text-[#14243A] mb-2">{item.title}</h3>
              <p className="text-sm text-[#64748B] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* TEMPLATE SHOWCASE */}
      <section className="bg-white border-y border-[#E2E8F0] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-3xl font-bold text-[#14243A] tracking-tight">
                Professionally Designed CV Templates
              </h2>
              <p className="text-[#64748B] mt-2 max-w-xl">
                Distinct layouts spanning Professional, Modern, Minimalist, Executive, Graduate, Creative, Academic, and Technical categories.
              </p>
            </div>
            <Link
              to="/cv-templates"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#2563EB] hover:text-blue-700 shrink-0"
            >
              View All 15 Templates
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {showcaseTemplates.map((tpl) => (
              <TemplatePreviewCard
                key={tpl.id}
                template={tpl}
                onSelect={(t) => handleUseTemplate(t.id)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* COUNTRY SHOWCASE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-3xl font-bold text-[#14243A] tracking-tight">
              Tailored for Job Markets Worldwide
            </h2>
            <p className="text-[#64748B] mt-2 max-w-2xl">
              Explore practical CV and resume guidance based on real hiring conventions across major international destinations.
            </p>
          </div>
          <Link
            to="/countries"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#2563EB] hover:text-blue-700 shrink-0"
          >
            Browse All Countries
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {featuredCountries.map((country) => (
            <Link
              key={country.code}
              to={`/countries/${country.slug}`}
              className="group bg-white rounded-2xl border border-[#E2E8F0] hover:border-[#2563EB] p-5 transition-all hover:shadow-md flex items-center gap-3.5"
            >
              <CountryFlag code={country.code} size="lg" />
              <div className="min-w-0">
                <h3 className="font-bold text-sm text-[#14243A] group-hover:text-[#2563EB] transition-colors truncate">
                  {country.name}
                </h3>
                <p className="text-xs text-[#64748B] truncate">
                  {country.termUsed} • {country.defaultPageSize}
                </p>
              </div>
            </Link>
          ))}
          <Link
            to="/countries"
            className="group bg-blue-50/70 rounded-2xl border border-blue-200 hover:border-[#2563EB] p-5 transition-all hover:shadow-md flex items-center gap-3.5"
          >
            <CountryFlag code="global" size="lg" />
            <div className="min-w-0">
              <h3 className="font-bold text-sm text-[#2563EB] truncate">Other Countries</h3>
              <p className="text-xs text-[#64748B] truncate">Global &amp; International</p>
            </div>
          </Link>
        </div>
      </section>

      {/* COVER LETTER SECTION */}
      <section className="bg-[#14243A] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 bg-[#1E3350] text-[#60A5FA] text-xs font-semibold px-3 py-1.5 rounded-full">
                <Sparkles className="w-3.5 h-3.5" />
                Matching Cover Letter Suite
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                Make Your Application Complete.
              </h2>
              <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl">
                Create professional cover letters that visually match your CV design. Import your details in one click, adjust the tone, refine clarity, and export a cohesive PDF ready for hiring managers.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/cover-letter-builder"
                  className="inline-flex items-center gap-2 bg-[#2563EB] hover:bg-blue-600 text-white font-semibold px-6 py-3.5 rounded-xl transition-colors"
                >
                  <FilePenLine className="w-4 h-4" />
                  Create Cover Letter
                </Link>
                <Link
                  to="/cover-letter-templates"
                  className="inline-flex items-center gap-2 bg-[#1E3350] hover:bg-slate-700 text-white font-semibold px-6 py-3.5 rounded-xl transition-colors"
                >
                  Browse 8 Templates
                </Link>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="bg-white text-[#172033] rounded-2xl p-6 shadow-2xl space-y-3 border border-slate-200">
                <div className="border-l-4 border-[#2563EB] pl-4">
                  <div className="font-bold text-lg text-[#14243A]">Daniel Morgan</div>
                  <div className="text-xs text-[#2563EB] font-semibold">Senior Product Manager</div>
                </div>
                <div className="text-[11px] text-[#64748B] pt-2">Dear Hiring Team,</div>
                <div className="space-y-2">
                  <div className="h-2.5 bg-slate-200 rounded-full w-full" />
                  <div className="h-2.5 bg-slate-200 rounded-full w-11/12" />
                  <div className="h-2.5 bg-slate-200 rounded-full w-4/5" />
                </div>
                <div className="space-y-2 pt-2">
                  <div className="h-2.5 bg-slate-200 rounded-full w-full" />
                  <div className="h-2.5 bg-slate-200 rounded-full w-10/12" />
                </div>
                <div className="pt-3 text-xs font-semibold text-[#14243A]">Sincerely, Daniel Morgan</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-[#14243A] tracking-tight">Frequently Asked Questions</h2>
          <p className="text-[#64748B] mt-2">
            Straightforward answers about ATS compatibility, country conventions, privacy, and PDF downloads.
          </p>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.slice(0, 8).map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.question}
                className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                  aria-expanded={isOpen}
                >
                  <span className="font-semibold text-[#14243A] text-sm sm:text-base">{item.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-[#64748B] leading-relaxed border-t border-slate-100 pt-3">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="text-center mt-8">
          <Link to="/faq" className="text-sm font-semibold text-[#2563EB] hover:underline">
            View all FAQ answers →
          </Link>
        </div>
      </section>
    </div>
  );
};
