import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, AlertTriangle, FileText, ArrowRight, Globe, Info } from 'lucide-react';
import { SEOHead } from '../components/common/SEOHead';
import { COUNTRIES, getCountryBySlug } from '../data/countries/countries';
import { CountryFlag } from '../components/common/CountryFlag';
import { useCV } from '../context/CVContext';

export const CountryGuidePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { setCountry } = useCV();

  const country = getCountryBySlug(slug || 'uk') || COUNTRIES[0];

  const handleStartForCountry = () => {
    setCountry(country.code);
    navigate('/create-cv');
  };

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: `${country.name} ${country.termUsed} Format Guide`,
      description: country.seoDescription,
      author: { '@type': 'Organization', name: 'CVora' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://freecvsite.cv/' },
        { '@type': 'ListItem', position: 2, name: 'Country Guides', item: 'https://freecvsite.cv/countries' },
        { '@type': 'ListItem', position: 3, name: country.name, item: `https://freecvsite.cv/countries/${country.slug}` },
      ],
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <SEOHead
        title={country.seoTitle}
        description={country.seoDescription}
        canonicalPath={`/countries/${country.slug}`}
        structuredData={structuredData}
      />

      <nav className="text-xs text-[#64748B] mb-6 flex items-center gap-2" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-[#2563EB]">Home</Link>
        <span>/</span>
        <Link to="/countries" className="hover:text-[#2563EB]">Country Guides</Link>
        <span>/</span>
        <span className="text-[#14243A] font-medium">{country.name}</span>
      </nav>

      {/* Hero Header */}
      <div className="bg-white border border-[#E2E8F0] rounded-3xl p-7 sm:p-10 shadow-sm mb-8">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-3">
              <CountryFlag code={country.code} size="xl" />
              <span className="text-xs font-semibold bg-blue-50 text-[#2563EB] px-3 py-1 rounded-full">
                {country.region} • {country.termUsed}
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#14243A] tracking-tight">
              {country.name} {country.termUsed} Guide
            </h1>
            <p className="text-[#64748B] mt-3 text-base leading-relaxed">{country.overview}</p>
          </div>
          <button
            type="button"
            onClick={handleStartForCountry}
            className="inline-flex items-center gap-2 bg-[#2563EB] hover:bg-blue-700 text-white font-semibold px-6 py-3.5 rounded-xl shadow-sm transition-colors shrink-0"
          >
            <FileText className="w-4 h-4" />
            Create {country.name} {country.termUsed}
          </button>
        </div>

        {/* Key Specs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-100">
          <div className="bg-[#F8FAFC] rounded-xl p-4">
            <div className="text-[11px] uppercase tracking-wider font-semibold text-[#64748B]">Common Term</div>
            <div className="text-sm font-bold text-[#14243A] mt-1">{country.termUsed}</div>
          </div>
          <div className="bg-[#F8FAFC] rounded-xl p-4">
            <div className="text-[11px] uppercase tracking-wider font-semibold text-[#64748B]">Paper Size</div>
            <div className="text-sm font-bold text-[#14243A] mt-1">{country.defaultPageSize}</div>
          </div>
          <div className="bg-[#F8FAFC] rounded-xl p-4">
            <div className="text-[11px] uppercase tracking-wider font-semibold text-[#64748B]">Typical Length</div>
            <div className="text-sm font-bold text-[#14243A] mt-1">{country.recommendedLength}</div>
          </div>
          <div className="bg-[#F8FAFC] rounded-xl p-4">
            <div className="text-[11px] uppercase tracking-wider font-semibold text-[#64748B]">Profile Photo</div>
            <div className="text-sm font-bold text-[#14243A] mt-1 capitalize">
              {country.photoGuidance === 'avoid' ? 'Generally Avoid' : country.photoGuidance === 'customary-optional' ? 'Customary (Optional)' : 'Optional'}
            </div>
          </div>
        </div>
      </div>

      {/* Important Convention Notice */}
      <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-4 mb-8 flex items-start gap-3 text-sm text-[#172033]">
        <Info className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm">
          These recommendations reflect common hiring-market conventions in {country.name}. No single format is legally mandatory for every employer—always follow instructions specified in the individual job posting.
        </p>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#14243A] mb-4 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#16A34A]" />
            Best Practices for {country.name}
          </h2>
          <ul className="space-y-3 text-sm text-[#172033]">
            {country.tips.map((tip) => (
              <li key={tip} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#14243A] mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            What to Generally Avoid
          </h2>
          <ul className="space-y-3 text-sm text-[#172033]">
            {country.avoidList.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Details & Example Summary */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-sm space-y-6 mb-8">
        <div>
          <h2 className="text-lg font-bold text-[#14243A] mb-2">Photo &amp; Personal Details Guidance</h2>
          <p className="text-sm text-[#64748B] leading-relaxed">{country.photoNote}</p>
          <p className="text-sm text-[#64748B] leading-relaxed mt-2">{country.personalDetailsNote}</p>
        </div>

        <div className="pt-5 border-t border-slate-100">
          <h2 className="text-lg font-bold text-[#14243A] mb-2">Language &amp; Tone</h2>
          <p className="text-sm text-[#64748B] leading-relaxed">{country.languageNote}</p>
        </div>

        <div className="pt-5 border-t border-slate-100">
          <h2 className="text-lg font-bold text-[#14243A] mb-3">Example Professional Summary</h2>
          <blockquote className="bg-[#F8FAFC] border-l-4 border-[#2563EB] rounded-r-xl p-4 text-sm italic text-[#172033] leading-relaxed">
            “{country.exampleSummary}”
          </blockquote>
        </div>

        <div className="pt-5 border-t border-slate-100">
          <h2 className="text-lg font-bold text-[#14243A] mb-3">Recommended Sections</h2>
          <div className="flex flex-wrap gap-2">
            {country.commonSections.map((sec) => (
              <span
                key={sec}
                className="text-xs font-semibold bg-slate-100 text-[#14243A] px-3 py-1.5 rounded-lg"
              >
                {sec}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="bg-[#14243A] text-white rounded-2xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Globe className="w-5 h-5 text-[#60A5FA]" />
            Ready to build your {country.name} {country.termUsed}?
          </h2>
          <p className="text-sm text-slate-300 mt-1">
            CVora automatically applies {country.defaultPageSize} paper size and local guidance when you start.
          </p>
        </div>
        <button
          type="button"
          onClick={handleStartForCountry}
          className="inline-flex items-center gap-2 bg-[#2563EB] hover:bg-blue-600 text-white font-semibold px-6 py-3 rounded-xl shrink-0"
        >
          Start Building
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
