import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { CVProvider } from './context/CVContext';
import { Navbar } from './components/navigation/Navbar';
import { Footer } from './components/navigation/Footer';
import { HomePage } from './pages/HomePage';
import { TemplatesPage } from './pages/TemplatesPage';
import { CountriesPage } from './pages/CountriesPage';
import { CountryGuidePage } from './pages/CountryGuidePage';
import { CoverLetterTemplatesPage } from './pages/CoverLetterTemplatesPage';
import { ATSFriendlyPage } from './pages/ATSFriendlyPage';
import { CVBuilderPage } from './pages/CVBuilderPage';
import { CoverLetterBuilderPage } from './pages/CoverLetterBuilderPage';
import { FAQPage, ContactPage, PrivacyPolicyPage, TermsPage } from './pages/InfoPages';
import { NotFoundPage } from './pages/NotFoundPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const SiteLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
    <Navbar />
    <main className="flex-1">{children}</main>
    <Footer />
  </div>
);

export function App() {
  return (
    <CVProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Standalone Full-Height App Workspaces */}
          <Route path="/create-cv" element={<CVBuilderPage />} />
          <Route path="/cover-letter-builder" element={<CoverLetterBuilderPage />} />

          {/* Marketing, Templates & SEO Content Routes */}
          <Route path="/" element={<SiteLayout><HomePage /></SiteLayout>} />
          <Route path="/cv-templates" element={<SiteLayout><TemplatesPage presetFilter="all" /></SiteLayout>} />
          <Route path="/cv-templates/modern" element={<SiteLayout><TemplatesPage presetFilter="modern" /></SiteLayout>} />
          <Route path="/cv-templates/professional" element={<SiteLayout><TemplatesPage presetFilter="professional" /></SiteLayout>} />
          <Route path="/cv-templates/ats-friendly" element={<SiteLayout><TemplatesPage presetFilter="ats-friendly" /></SiteLayout>} />
          <Route path="/cover-letter-templates" element={<SiteLayout><CoverLetterTemplatesPage /></SiteLayout>} />
          <Route path="/ats-friendly-cv" element={<SiteLayout><ATSFriendlyPage /></SiteLayout>} />
          <Route path="/countries" element={<SiteLayout><CountriesPage /></SiteLayout>} />
          <Route path="/countries/:slug" element={<SiteLayout><CountryGuidePage /></SiteLayout>} />
          <Route path="/faq" element={<SiteLayout><FAQPage /></SiteLayout>} />
          <Route path="/contact" element={<SiteLayout><ContactPage /></SiteLayout>} />
          <Route path="/privacy-policy" element={<SiteLayout><PrivacyPolicyPage /></SiteLayout>} />
          <Route path="/terms-of-service" element={<SiteLayout><TermsPage /></SiteLayout>} />
          <Route path="*" element={<SiteLayout><NotFoundPage /></SiteLayout>} />
        </Routes>
      </BrowserRouter>
    </CVProvider>
  );
}

export default App;
