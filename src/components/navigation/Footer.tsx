import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Globe } from 'lucide-react';
import { CVoraLogo } from '../common/CVoraLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="no-print bg-[#14243A] text-slate-300 border-t border-[#1E3350]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <CVoraLogo theme="dark" size="md" />
            <p className="text-sm text-slate-300/90 leading-relaxed max-w-xs">
              Your Career. Your Next Chapter. Build ATS-friendly international CVs and matching cover letters without creating an account.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-300/80">
              <span className="inline-flex items-center gap-1.5 bg-[#1E3350] px-2.5 py-1 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5 text-[#16A34A]" />
                Local-first privacy
              </span>
              <span className="inline-flex items-center gap-1.5 bg-[#1E3350] px-2.5 py-1 rounded-full">
                <Globe className="w-3.5 h-3.5 text-[#60A5FA]" />
                Global formats
              </span>
            </div>
          </div>

          {/* Tools Column */}
          <div>
            <h3 className="text-white font-semibold text-sm mb-4">CV &amp; Letter Tools</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/create-cv" className="hover:text-white transition-colors">Create CV</Link></li>
              <li><Link to="/cv-templates" className="hover:text-white transition-colors">CV Templates (15 Designs)</Link></li>
              <li><Link to="/cv-templates/ats-friendly" className="hover:text-white transition-colors">ATS-Friendly Templates</Link></li>
              <li><Link to="/cover-letter-builder" className="hover:text-white transition-colors">Cover Letter Builder</Link></li>
              <li><Link to="/cover-letter-templates" className="hover:text-white transition-colors">Cover Letter Templates</Link></li>
              <li><Link to="/ats-friendly-cv" className="hover:text-white transition-colors">ATS CV Guide</Link></li>
            </ul>
          </div>

          {/* Country Guides Column */}
          <div>
            <h3 className="text-white font-semibold text-sm mb-4">Country Guides</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/countries/uk" className="hover:text-white transition-colors">United Kingdom CV Guide</Link></li>
              <li><Link to="/countries/usa" className="hover:text-white transition-colors">United States Resume Guide</Link></li>
              <li><Link to="/countries/canada" className="hover:text-white transition-colors">Canada Resume Guide</Link></li>
              <li><Link to="/countries/australia" className="hover:text-white transition-colors">Australia Resume Guide</Link></li>
              <li><Link to="/countries/germany" className="hover:text-white transition-colors">Germany CV Guide</Link></li>
              <li><Link to="/countries" className="text-[#60A5FA] hover:text-white transition-colors">View All Countries →</Link></li>
            </ul>
          </div>

          {/* Legal & Support */}
          <div>
            <h3 className="text-white font-semibold text-sm mb-4">About &amp; Support</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/faq" className="hover:text-white transition-colors">Frequently Asked Questions</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms-of-service" className="hover:text-white transition-colors">Terms of Service</Link></li>
            </ul>
            <p className="text-xs text-slate-400 mt-5">
              Website: <a href="https://freecvsite.cv" className="text-[#60A5FA] hover:underline">freecvsite.cv</a>
            </p>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#1E3350] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} CVora (freecvsite.cv). All rights reserved.</p>
          <p className="text-slate-300">
            Developed by{' '}
            <a
              href="https://webmindr.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#60A5FA] hover:text-white transition-colors"
            >
              Web Mindr
            </a>
          </p>
          <p>Drafts are stored locally in your browser.</p>
        </div>
      </div>
    </footer>
  );
};
