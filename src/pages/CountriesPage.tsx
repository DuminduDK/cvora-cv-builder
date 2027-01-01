import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowRight, Globe } from 'lucide-react';
import { SEOHead } from '../components/common/SEOHead';
import { COUNTRIES } from '../data/countries/countries';
import { CountryFlag } from '../components/common/CountryFlag';

export const CountriesPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('All');

  const regions = ['All', 'Worldwide', 'Europe', 'North America', 'Oceania', 'Asia', 'Middle East'];

  const filtered = useMemo(() => {
    return COUNTRIES.filter((c) => {
      const matchesRegion = region === 'All' || c.region === region;
      const q = query.trim().toLowerCase();
      const matchesQuery = !q || c.name.toLowerCase().includes(q) || c.region.toLowerCase().includes(q) || c.termUsed.toLowerCase().includes(q);
      return matchesRegion && matchesQuery;
    });
  }, [query, region]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <SEOHead
        title="International Country CV & Resume Guides | CVora"
        description="Explore country-specific CV and resume conventions for UK, US, Canada, Australia, New Zealand, Germany, France, Ireland, Netherlands, Switzerland, Singapore, UAE & more."
        canonicalPath="/countries"
      />

      <div className="max-w-3xl mb-8">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-[#2563EB] text-xs font-semibold px-3 py-1 rounded-full mb-3">
          <Globe className="w-3.5 h-3.5" />
          Global Employment Conventions
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#14243A] tracking-tight">Country CV &amp; Resume Guides</h1>
        <p className="text-[#64748B] mt-3 text-base sm:text-lg">
          Understand common formatting, length, paper size, and photograph conventions before applying internationally. Remember that conventions are guidance—not legal mandates for every employer.
        </p>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div className="flex flex-wrap gap-1.5">
          {regions.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRegion(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                region === r
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-slate-100 text-[#64748B] hover:text-[#14243A]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64 shrink-0">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search country..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((country) => (
          <Link
            key={country.code}
            to={`/countries/${country.slug}`}
            className="group bg-white rounded-2xl border border-[#E2E8F0] hover:border-[#2563EB] p-6 transition-all hover:shadow-md flex flex-col"
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex items-center gap-3">
                <CountryFlag code={country.code} size="lg" />
                <div>
                  <h2 className="font-bold text-[#14243A] group-hover:text-[#2563EB] transition-colors">{country.name}</h2>
                  <p className="text-xs text-[#64748B]">{country.region}</p>
                </div>
              </div>
              <span className="text-[11px] font-semibold bg-slate-100 text-[#14243A] px-2 py-0.5 rounded-md">
                {country.defaultPageSize}
              </span>
            </div>
            <p className="text-sm text-[#64748B] line-clamp-2 mb-4 flex-1">{country.overview}</p>
            <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
              <span className="font-medium text-[#14243A]">
                {country.termUsed} • {country.recommendedLength.split(' ')[0]} {country.recommendedLength.split(' ')[1]}
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-[#2563EB]">
                Guide <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};
