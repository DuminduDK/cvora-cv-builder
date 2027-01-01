import React from 'react';
import type { CoverLetterData } from '../../types/coverLetter';
import { getCoverLetterTemplateById } from '../../data/cover-letter-templates/templates';
import { Mail, Phone, MapPin, Globe } from 'lucide-react';

interface CoverLetterRendererProps {
  letter: CoverLetterData;
  templateIdOverride?: string;
}

function getFontStack(fontFamily: CoverLetterData['fontFamily']): string {
  switch (fontFamily) {
    case 'Lora':
      return "'Lora', Georgia, serif";
    case 'Merriweather':
      return "'Merriweather', Georgia, serif";
    case 'Plus Jakarta Sans':
      return "'Plus Jakarta Sans', 'Inter', sans-serif";
    case 'DM Sans':
      return "'DM Sans', 'Inter', sans-serif";
    case 'Lato':
      return "'Lato', 'Inter', sans-serif";
    case 'Source Sans 3':
      return "'Source Sans 3', 'Inter', sans-serif";
    default:
      return "'Inter', -apple-system, sans-serif";
  }
}

export const CoverLetterRenderer: React.FC<CoverLetterRendererProps> = ({
  letter,
  templateIdOverride,
}) => {
  const meta = getCoverLetterTemplateById(templateIdOverride || letter.templateId);
  const primary = letter.primaryColor || meta.defaultColor || '#2563EB';
  const fontFamily = getFontStack(letter.fontFamily || meta.defaultFont);
  const paperClass = letter.pageSize === 'LETTER' ? 'cv-paper cv-paper-letter' : 'cv-paper cv-paper-a4';

  const contactBits = [
    { icon: <Mail className="w-3.5 h-3.5" />, text: letter.email },
    { icon: <Phone className="w-3.5 h-3.5" />, text: letter.phone },
    { icon: <MapPin className="w-3.5 h-3.5" />, text: letter.location },
    { icon: <Globe className="w-3.5 h-3.5" />, text: letter.linkedin },
  ].filter((b) => Boolean(b.text));

  const renderLetterBody = () => (
    <div className="space-y-4 text-[#172033]" style={{ fontSize: '11.5px', lineHeight: 1.68 }}>
      <p className="text-[#64748B] font-medium">{letter.date}</p>

      <div className="space-y-0.5">
        {letter.hiringManagerName && <p className="font-semibold text-[#14243A]">{letter.hiringManagerName}</p>}
        {letter.companyName && <p>{letter.companyName}</p>}
        {letter.companyLocation && <p className="text-[#64748B]">{letter.companyLocation}</p>}
      </div>

      {letter.jobTitle && (
        <p className="font-bold pt-1" style={{ color: primary }}>
          Re: Application for {letter.jobTitle}
        </p>
      )}

      <p className="font-medium pt-1">{letter.salutation || 'Dear Hiring Manager,'}</p>

      <div className="space-y-3.5">
        {letter.bodyParagraphs.filter((p) => p.trim()).map((p, idx) => (
          <p key={idx} className="whitespace-pre-line">{p}</p>
        ))}
      </div>

      <div className="pt-5 space-y-6">
        <p>{letter.closing || 'Sincerely,'}</p>
        <div>
          <p className="font-bold text-[#14243A] text-sm">{letter.applicantName || 'Your Name'}</p>
          {letter.applicantTitle && <p className="text-xs text-[#64748B]">{letter.applicantTitle}</p>}
        </div>
      </div>
    </div>
  );

  // Corporate Band
  if (meta.layoutStyle === 'corporate-band') {
    return (
      <div className={`${paperClass} flex flex-col`} style={{ fontFamily }}>
        <header className="px-10 py-8 text-white" style={{ backgroundColor: primary }}>
          <h1 className="text-3xl font-bold tracking-tight">{letter.applicantName || 'Your Name'}</h1>
          {letter.applicantTitle && <p className="text-blue-200 text-sm mt-1">{letter.applicantTitle}</p>}
          <div className="flex flex-wrap gap-x-5 gap-y-1.5 mt-4 text-xs text-slate-200">
            {contactBits.map((b, i) => <span key={i} className="inline-flex items-center gap-1.5">{b.icon}{b.text}</span>)}
          </div>
        </header>
        <div className="h-1 w-full bg-[#60A5FA]" />
        <main className="px-10 py-9">{renderLetterBody()}</main>
      </div>
    );
  }

  // Sidebar (Graduate)
  if (meta.layoutStyle === 'sidebar') {
    return (
      <div className={`${paperClass} flex flex-row`} style={{ fontFamily }}>
        <aside
          className="w-[30%] shrink-0 p-7 space-y-6"
          style={{ backgroundColor: `${primary}0D`, borderRight: `1px solid ${primary}22` }}
        >
          <div>
            <h1 className="text-2xl font-extrabold text-[#14243A] leading-tight">{letter.applicantName || 'Your Name'}</h1>
            {letter.applicantTitle && (
              <p className="text-xs font-semibold mt-1.5" style={{ color: primary }}>{letter.applicantTitle}</p>
            )}
          </div>
          <div className="space-y-2.5 text-[11px] text-[#172033]">
            <h2 className="uppercase tracking-[0.12em] font-bold text-[10px]" style={{ color: primary }}>Contact</h2>
            {contactBits.map((b, i) => (
              <div key={i} className="flex items-start gap-2 break-all">
                <span className="mt-0.5 shrink-0" style={{ color: primary }}>{b.icon}</span>
                <span>{b.text}</span>
              </div>
            ))}
          </div>
        </aside>
        <main className="flex-1 p-9">{renderLetterBody()}</main>
      </div>
    );
  }

  // Creative Split
  if (meta.layoutStyle === 'creative-split') {
    return (
      <div className={`${paperClass} flex flex-row`} style={{ fontFamily }}>
        <div className="w-3 shrink-0" style={{ backgroundColor: primary }} />
        <div className="flex-1 p-10">
          <header className="pb-6 mb-7 border-b border-slate-200 flex flex-wrap justify-between gap-4 items-end">
            <div>
              <h1 className="text-3xl font-extrabold text-[#14243A]">{letter.applicantName || 'Your Name'}</h1>
              {letter.applicantTitle && <p className="text-sm font-semibold mt-1" style={{ color: primary }}>{letter.applicantTitle}</p>}
            </div>
            <div className="text-right text-[11px] text-[#64748B] space-y-0.5">
              {contactBits.map((b, i) => <div key={i}>{b.text}</div>)}
            </div>
          </header>
          {renderLetterBody()}
        </div>
      </div>
    );
  }

  // Executive Serif (Centered Double Rule)
  if (meta.layoutStyle === 'executive-serif') {
    return (
      <div className={`${paperClass} p-11`} style={{ fontFamily }}>
        <header className="text-center pb-5 mb-8 border-b-2" style={{ borderColor: primary }}>
          <h1 className="text-3xl font-bold tracking-wide text-[#14243A]">{letter.applicantName || 'Your Name'}</h1>
          {letter.applicantTitle && <p className="text-sm mt-1 uppercase tracking-[0.14em]" style={{ color: primary }}>{letter.applicantTitle}</p>}
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 mt-3 text-[11px] text-[#64748B]">
            {contactBits.map((b, i) => <span key={i}>{b.text}</span>)}
          </div>
        </header>
        {renderLetterBody()}
      </div>
    );
  }

  // Modern Accent / Classic / Minimal / International
  return (
    <div className={`${paperClass} p-11`} style={{ fontFamily }}>
      <header
        className={`pb-5 mb-8 ${
          meta.layoutStyle === 'modern-accent'
            ? 'border-l-4 pl-5'
            : meta.layoutStyle === 'classic'
            ? 'border-b-2'
            : 'border-b border-slate-200'
        }`}
        style={meta.layoutStyle === 'modern-accent' || meta.layoutStyle === 'classic' ? { borderColor: primary } : undefined}
      >
        <h1 className="text-3xl font-bold tracking-tight text-[#14243A]">{letter.applicantName || 'Your Name'}</h1>
        {letter.applicantTitle && (
          <p className="text-sm font-semibold mt-1" style={{ color: meta.layoutStyle === 'minimal' ? '#64748B' : primary }}>
            {letter.applicantTitle}
          </p>
        )}
        <div className="flex flex-wrap gap-x-5 gap-y-1.5 mt-3 text-[11px] text-[#64748B]">
          {contactBits.map((b, i) => (
            <span key={i} className="inline-flex items-center gap-1.5">{b.icon}{b.text}</span>
          ))}
        </div>
      </header>
      {renderLetterBody()}
    </div>
  );
};
