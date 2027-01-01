import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, FileText } from 'lucide-react';
import { CVoraLogo } from '../common/CVoraLogo';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/create-cv', label: 'Create CV' },
  { to: '/cover-letter-builder', label: 'Cover Letter' },
  { to: '/cv-templates', label: 'CV Templates' },
  { to: '/countries', label: 'Country Guides' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact' },
];

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="shrink-0 focus:outline-none" onClick={() => setMobileOpen(false)}>
          <CVoraLogo size="md" />
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Navigation">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'text-[#2563EB] bg-blue-50/80'
                    : 'text-[#64748B] hover:text-[#14243A] hover:bg-slate-100/70'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <Link
            to="/create-cv"
            className="inline-flex items-center gap-2 bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition-all"
          >
            <FileText className="w-4 h-4" />
            Create My CV
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden inline-flex items-center justify-center p-2 rounded-lg text-[#14243A] hover:bg-slate-100 transition-colors"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-b border-[#E2E8F0] px-4 py-4 space-y-1 shadow-lg">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-[#2563EB] bg-blue-50'
                    : 'text-[#172033] hover:bg-slate-50'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <div className="pt-3 mt-2 border-t border-[#E2E8F0]">
            <Link
              to="/create-cv"
              onClick={() => setMobileOpen(false)}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold px-4 py-3 rounded-xl shadow-sm"
            >
              <FileText className="w-4 h-4" />
              Create My CV
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
