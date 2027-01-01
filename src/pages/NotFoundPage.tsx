import React from 'react';
import { Link } from 'react-router-dom';
import { Home, FileText, LayoutTemplate, Globe, ArrowLeft } from 'lucide-react';
import { SEOHead } from '../components/common/SEOHead';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 text-center">
      <SEOHead
        title="404 — Page Not Found | CVora"
        description="The page you are looking for could not be found. Return to CVora to create an international CV or browse templates."
        canonicalPath="/404"
        noIndex
      />

      <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-blue-50 border border-blue-200 text-[#2563EB] font-extrabold text-3xl mb-6 shadow-sm">
        404
      </div>

      <h1 className="text-3xl sm:text-4xl font-extrabold text-[#14243A] tracking-tight">
        Page Not Found
      </h1>
      <p className="text-[#64748B] mt-3 text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
        Sorry, the page you’re looking for doesn’t exist or may have been moved. You can jump straight back into building your CV or explore our guides below.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-[#2563EB] hover:bg-blue-700 text-white font-semibold text-sm px-6 py-3 rounded-xl shadow-sm transition-colors"
        >
          <Home className="w-4 h-4" />
          Back to Home
        </Link>
        <Link
          to="/create-cv"
          className="inline-flex items-center gap-2 bg-[#14243A] hover:bg-slate-800 text-white font-semibold text-sm px-6 py-3 rounded-xl transition-colors"
        >
          <FileText className="w-4 h-4" />
          Create My CV
        </Link>
      </div>

      <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-4 text-left max-w-xl mx-auto">
        <Link
          to="/cv-templates"
          className="bg-white border border-[#E2E8F0] hover:border-[#2563EB] rounded-2xl p-4 flex items-center gap-3 transition-all hover:shadow-sm"
        >
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
            <LayoutTemplate className="w-4.5 h-4.5" />
          </div>
          <div>
            <div className="font-bold text-sm text-[#14243A]">CV Templates</div>
            <div className="text-xs text-[#64748B]">Browse 15 professional designs</div>
          </div>
        </Link>
        <Link
          to="/countries"
          className="bg-white border border-[#E2E8F0] hover:border-[#2563EB] rounded-2xl p-4 flex items-center gap-3 transition-all hover:shadow-sm"
        >
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
            <Globe className="w-4.5 h-4.5" />
          </div>
          <div>
            <div className="font-bold text-sm text-[#14243A]">Country Guides</div>
            <div className="text-xs text-[#64748B]">UK, US, Canada, Australia &amp; more</div>
          </div>
        </Link>
      </div>

      <button
        type="button"
        onClick={() => window.history.back()}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#14243A] mt-8"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Go back to previous page
      </button>
    </div>
  );
};
