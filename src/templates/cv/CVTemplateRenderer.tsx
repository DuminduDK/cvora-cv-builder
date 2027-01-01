import React from 'react';
import type { CVData, SectionId } from '../../types/cv';
import { getCountrySectionLabels } from '../../utils/countryLabels';
import { Mail, Phone, MapPin, Globe, Code2, Link2 } from 'lucide-react';

interface CVTemplateRendererProps {
  cv: CVData;
  templateIdOverride?: string;
}

function getFontStack(fontFamily: CVData['settings']['fontFamily']): string {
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

function getScaleMetrics(cv: CVData) {
  const fontScale =
    cv.settings.fontSize === 'compact'
      ? { base: '10.2px', heading: '12px', name: '24px', title: '12.5px', sub: '9.4px' }
      : cv.settings.fontSize === 'comfortable'
      ? { base: '12px', heading: '13.5px', name: '29px', title: '14px', sub: '10.5px' }
      : { base: '11px', heading: '12.5px', name: '26px', title: '13px', sub: '10px' };

  const lineHeight =
    cv.settings.lineSpacing === 'tight' ? 1.32 : cv.settings.lineSpacing === 'relaxed' ? 1.6 : 1.46;

  const pad =
    cv.settings.margin === 'narrow' ? '26px' : cv.settings.margin === 'wide' ? '44px' : '34px';

  return { fontScale, lineHeight, pad };
}

function formatContactItems(cv: CVData) {
  const items: { label: string; icon: React.ReactNode }[] = [];
  if (cv.personal.email) items.push({ label: cv.personal.email, icon: <Mail className="w-3 h-3 shrink-0" /> });
  if (cv.personal.phone) {
    items.push({
      label: `${cv.personal.phoneCountryCode} ${cv.personal.phone}`.trim(),
      icon: <Phone className="w-3 h-3 shrink-0" />,
    });
  }
  const loc = [cv.personal.city, cv.personal.country].filter(Boolean).join(', ');
  if (loc) items.push({ label: loc, icon: <MapPin className="w-3 h-3 shrink-0" /> });
  if (cv.personal.linkedin) items.push({ label: cv.personal.linkedin, icon: <Globe className="w-3 h-3 shrink-0" /> });
  if (cv.personal.portfolio) items.push({ label: cv.personal.portfolio, icon: <Link2 className="w-3 h-3 shrink-0" /> });
  if (cv.personal.github) items.push({ label: cv.personal.github, icon: <Code2 className="w-3 h-3 shrink-0" /> });
  if (cv.personal.otherLink) items.push({ label: cv.personal.otherLink, icon: <Link2 className="w-3 h-3 shrink-0" /> });
  return items;
}

export const CVTemplateRenderer: React.FC<CVTemplateRendererProps> = ({
  cv,
  templateIdOverride,
}) => {
  const tpl = templateIdOverride || cv.settings.templateId || 'modern-professional';
  const primary = cv.settings.primaryColor || '#2563EB';
  const fontFamily = getFontStack(cv.settings.fontFamily);
  const { fontScale, lineHeight, pad } = getScaleMetrics(cv);
  const sectionLabels = getCountrySectionLabels(cv.countryCode);
  const contactItems = formatContactItems(cv);

  const visibleSections = cv.settings.sectionOrder.filter(
    (s) => !cv.settings.hiddenSections.includes(s)
  );

  const hasContent = (s: SectionId): boolean => {
    switch (s) {
      case 'summary': return Boolean(cv.summary.trim());
      case 'experience': return cv.experience.length > 0;
      case 'education': return cv.education.length > 0;
      case 'skills':
        return (
          cv.skills.technical.length > 0 ||
          cv.skills.soft.length > 0 ||
          cv.skills.tools.length > 0 ||
          cv.skills.languages.length > 0 ||
          cv.skills.other.length > 0
        );
      case 'projects': return cv.projects.length > 0;
      case 'certifications': return cv.certifications.length > 0;
      case 'internships': return cv.internships.length > 0;
      case 'volunteer': return cv.volunteer.length > 0;
      case 'awards': return cv.awards.length > 0;
      case 'publications': return cv.publications.length > 0;
      case 'memberships': return cv.memberships.length > 0;
      case 'languages': return cv.languages.length > 0;
      case 'interests': return cv.interests.length > 0;
      case 'references': return cv.references.length > 0;
    }
  };

  const paperClass = cv.settings.pageSize === 'LETTER' ? 'cv-paper cv-paper-letter' : 'cv-paper cv-paper-a4';

  const headingStyle: 'rule' | 'left-bar' | 'pill' | 'double' | 'minimal' | 'underline-short' =
    tpl === 'classic-professional' || tpl === 'finance-ledger' || tpl === 'academic-scholar'
      ? 'double'
      : tpl === 'management-leader' || tpl === 'marketing-pulse' || tpl === 'healthcare-care'
      ? 'left-bar'
      : tpl === 'tech-engineer' || tpl === 'graduate-launch'
      ? 'pill'
      : tpl === 'minimalist-clean'
      ? 'minimal'
      : tpl === 'creative-studio' || tpl === 'engineering-blueprint'
      ? 'underline-short'
      : 'rule';

  const renderHeading = (label: string, colorOverride?: string) => {
    const col = colorOverride || primary;
    if (headingStyle === 'double') {
      return (
        <h2
          className="font-bold uppercase tracking-[0.12em] pb-1 mb-2.5 border-b"
          style={{
            fontSize: fontScale.heading,
            color: col,
            borderColor: col,
            borderBottomWidth: '1.5px',
          }}
        >
          {label}
        </h2>
      );
    }
    if (headingStyle === 'left-bar') {
      return (
        <h2
          className="font-bold uppercase tracking-[0.08em] pl-2.5 mb-2.5"
          style={{
            fontSize: fontScale.heading,
            color: '#14243A',
            borderLeft: `3.5px solid ${col}`,
          }}
        >
          {label}
        </h2>
      );
    }
    if (headingStyle === 'pill') {
      return (
        <h2
          className="font-bold uppercase tracking-[0.08em] px-2.5 py-1 rounded mb-2.5 inline-block"
          style={{
            fontSize: `calc(${fontScale.heading} - 1px)`,
            color: col,
            backgroundColor: `${col}14`,
          }}
        >
          {label}
        </h2>
      );
    }
    if (headingStyle === 'minimal') {
      return (
        <h2
          className="font-semibold uppercase tracking-[0.16em] mb-2.5 text-[#64748B]"
          style={{ fontSize: `calc(${fontScale.heading} - 1.5px)` }}
        >
          {label}
        </h2>
      );
    }
    if (headingStyle === 'underline-short') {
      return (
        <div className="mb-2.5">
          <h2
            className="font-bold uppercase tracking-[0.1em]"
            style={{ fontSize: fontScale.heading, color: col }}
          >
            {label}
          </h2>
          <div className="h-[2.5px] w-10 mt-1 rounded-full" style={{ backgroundColor: col }} />
        </div>
      );
    }
    return (
      <h2
        className="font-bold uppercase tracking-[0.1em] pb-1 mb-2.5 border-b border-slate-200"
        style={{ fontSize: fontScale.heading, color: col }}
      >
        {label}
      </h2>
    );
  };

  const renderPhoto = (sizeClass = 'w-20 h-20', roundedClass = 'rounded-xl') => {
    if (!cv.settings.showPhoto || !cv.personal.photoDataUrl) return null;
    return (
      <img
        src={cv.personal.photoDataUrl}
        alt={cv.personal.fullName || 'Profile'}
        className={`${sizeClass} ${roundedClass} object-cover shrink-0 border-2 border-white shadow-sm`}
      />
    );
  };

  const renderSectionBody = (sectionId: SectionId, inDarkSidebar = false) => {
    const textColor = inDarkSidebar ? 'text-slate-100' : 'text-[#172033]';
    const mutedColor = inDarkSidebar ? 'text-slate-300' : 'text-[#64748B]';

    switch (sectionId) {
      case 'summary':
        return (
          <p className={`${textColor} whitespace-pre-line`} style={{ fontSize: fontScale.base, lineHeight }}>
            {cv.summary}
          </p>
        );

      case 'experience':
        return (
          <div className="space-y-3.5">
            {cv.experience.map((exp) => (
              <div key={exp.id} className="cv-avoid-break">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className={`font-bold ${textColor}`} style={{ fontSize: `calc(${fontScale.base} + 0.8px)` }}>
                    {exp.jobTitle || 'Job Title'}
                  </h3>
                  <span className={`${mutedColor} font-medium shrink-0`} style={{ fontSize: fontScale.sub }}>
                    {exp.startDate}
                    {exp.startDate ? ' – ' : ''}
                    {exp.isCurrent ? 'Present' : exp.endDate}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mb-1.5">
                  <span className="font-semibold" style={{ fontSize: fontScale.sub, color: inDarkSidebar ? '#93C5FD' : primary }}>
                    {exp.company || 'Company'}
                  </span>
                  {exp.location && <span className={mutedColor} style={{ fontSize: fontScale.sub }}>• {exp.location}</span>}
                  {exp.employmentType && <span className={mutedColor} style={{ fontSize: fontScale.sub }}>• {exp.employmentType}</span>}
                </div>
                <ul className={`list-disc pl-4 space-y-1 ${textColor}`} style={{ fontSize: fontScale.base, lineHeight }}>
                  {[...exp.responsibilities, ...exp.achievements].filter(Boolean).map((bullet, idx) => (
                    <li key={idx}>{bullet}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        );

      case 'internships':
        return (
          <div className="space-y-3">
            {cv.internships.map((item) => (
              <div key={item.id} className="cv-avoid-break">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className={`font-bold ${textColor}`} style={{ fontSize: fontScale.base }}>
                    {item.jobTitle} {item.company ? `— ${item.company}` : ''}
                  </h3>
                  <span className={mutedColor} style={{ fontSize: fontScale.sub }}>
                    {item.startDate}{item.startDate ? ' – ' : ''}{item.isCurrent ? 'Present' : item.endDate}
                  </span>
                </div>
                <ul className={`list-disc pl-4 mt-1 space-y-0.5 ${textColor}`} style={{ fontSize: fontScale.base, lineHeight }}>
                  {[...item.responsibilities, ...item.achievements].filter(Boolean).map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        );

      case 'education':
        return (
          <div className="space-y-3">
            {cv.education.map((ed) => (
              <div key={ed.id} className="cv-avoid-break">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className={`font-bold ${textColor}`} style={{ fontSize: `calc(${fontScale.base} + 0.5px)` }}>
                    {ed.degree || 'Degree / Qualification'}
                  </h3>
                  <span className={mutedColor} style={{ fontSize: fontScale.sub }}>
                    {[ed.startDate, ed.graduationDate].filter(Boolean).join(' – ')}
                  </span>
                </div>
                <p className="font-medium" style={{ fontSize: fontScale.sub, color: inDarkSidebar ? '#93C5FD' : primary }}>
                  {ed.institution}
                  {ed.location ? ` • ${ed.location}` : ''}
                  {ed.grade ? ` • ${ed.grade}` : ''}
                </p>
                {ed.coursework && (
                  <p className={`${mutedColor} mt-0.5`} style={{ fontSize: fontScale.sub }}>
                    <strong className={textColor}>Coursework:</strong> {ed.coursework}
                  </p>
                )}
                {ed.additionalInfo && (
                  <p className={`${textColor} mt-0.5`} style={{ fontSize: fontScale.sub }}>{ed.additionalInfo}</p>
                )}
              </div>
            ))}
          </div>
        );

      case 'skills': {
        const groups = [
          { label: 'Technical', items: cv.skills.technical },
          { label: 'Tools & Tech', items: cv.skills.tools },
          { label: 'Soft Skills', items: cv.skills.soft },
          { label: 'Languages', items: cv.skills.languages },
          { label: 'Other', items: cv.skills.other },
        ].filter((g) => g.items.length > 0);

        if (tpl === 'tech-engineer' || tpl === 'marketing-pulse' || tpl === 'modern-professional' || tpl === 'creative-studio') {
          return (
            <div className="space-y-2.5">
              {groups.map((g) => (
                <div key={g.label} className="cv-avoid-break">
                  <div className={`font-semibold mb-1 ${mutedColor}`} style={{ fontSize: `calc(${fontScale.sub} - 0.3px)` }}>
                    {g.label}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {g.items.map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded font-medium"
                        style={{
                          fontSize: `calc(${fontScale.sub} - 0.3px)`,
                          backgroundColor: inDarkSidebar ? 'rgba(255,255,255,0.12)' : `${primary}12`,
                          color: inDarkSidebar ? '#F8FAFC' : '#14243A',
                          border: inDarkSidebar ? '1px solid rgba(255,255,255,0.18)' : `1px solid ${primary}28`,
                        }}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          );
        }

        return (
          <div className="space-y-1.5" style={{ fontSize: fontScale.base, lineHeight }}>
            {groups.map((g) => (
              <p key={g.label} className={textColor}>
                <strong className="font-semibold">{g.label}:</strong> {g.items.join(', ')}
              </p>
            ))}
          </div>
        );
      }

      case 'projects':
        return (
          <div className="space-y-3">
            {cv.projects.map((p) => (
              <div key={p.id} className="cv-avoid-break">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className={`font-bold ${textColor}`} style={{ fontSize: fontScale.base }}>
                    {p.name}
                    {p.role && <span className={`font-normal ${mutedColor}`}> — {p.role}</span>}
                  </h3>
                  {p.date && <span className={mutedColor} style={{ fontSize: fontScale.sub }}>{p.date}</span>}
                </div>
                {p.description && (
                  <p className={`${textColor} mt-0.5`} style={{ fontSize: fontScale.base, lineHeight }}>{p.description}</p>
                )}
                {p.highlights.filter(Boolean).length > 0 && (
                  <ul className={`list-disc pl-4 mt-0.5 space-y-0.5 ${textColor}`} style={{ fontSize: fontScale.sub }}>
                    {p.highlights.filter(Boolean).map((h, i) => <li key={i}>{h}</li>)}
                  </ul>
                )}
                {p.link && (
                  <p className="mt-0.5 truncate" style={{ fontSize: fontScale.sub, color: inDarkSidebar ? '#93C5FD' : primary }}>
                    {p.link}
                  </p>
                )}
              </div>
            ))}
          </div>
        );

      case 'certifications':
        return (
          <ul className="space-y-1.5" style={{ fontSize: fontScale.base }}>
            {cv.certifications.map((c) => (
              <li key={c.id} className="cv-avoid-break flex flex-wrap justify-between gap-2">
                <span className={textColor}>
                  <strong>{c.name}</strong>
                  {c.issuer && <span className={mutedColor}> — {c.issuer}</span>}
                </span>
                {c.date && <span className={mutedColor} style={{ fontSize: fontScale.sub }}>{c.date}</span>}
              </li>
            ))}
          </ul>
        );

      case 'volunteer':
        return (
          <div className="space-y-2.5">
            {cv.volunteer.map((v) => (
              <div key={v.id} className="cv-avoid-break">
                <div className="flex justify-between gap-2">
                  <strong className={textColor} style={{ fontSize: fontScale.base }}>{v.role} — {v.organization}</strong>
                  <span className={mutedColor} style={{ fontSize: fontScale.sub }}>{[v.startDate, v.endDate].filter(Boolean).join(' – ')}</span>
                </div>
                {v.description && <p className={textColor} style={{ fontSize: fontScale.sub }}>{v.description}</p>}
              </div>
            ))}
          </div>
        );

      case 'awards':
        return (
          <ul className="space-y-1.5" style={{ fontSize: fontScale.base }}>
            {cv.awards.map((a) => (
              <li key={a.id} className="cv-avoid-break">
                <div className="flex justify-between gap-2">
                  <span className={textColor}><strong>{a.title}</strong>{a.issuer ? ` — ${a.issuer}` : ''}</span>
                  {a.date && <span className={mutedColor} style={{ fontSize: fontScale.sub }}>{a.date}</span>}
                </div>
                {a.description && <p className={mutedColor} style={{ fontSize: fontScale.sub }}>{a.description}</p>}
              </li>
            ))}
          </ul>
        );

      case 'publications':
        return (
          <ul className="space-y-1.5" style={{ fontSize: fontScale.base }}>
            {cv.publications.map((pub) => (
              <li key={pub.id} className="cv-avoid-break">
                <strong className={textColor}>{pub.title}</strong>
                {pub.publisher && <span className={mutedColor}>, {pub.publisher}</span>}
                {pub.date && <span className={mutedColor}> ({pub.date})</span>}
                {pub.description && <p className={mutedColor} style={{ fontSize: fontScale.sub }}>{pub.description}</p>}
              </li>
            ))}
          </ul>
        );

      case 'memberships':
        return (
          <ul className="space-y-1" style={{ fontSize: fontScale.base }}>
            {cv.memberships.map((m) => (
              <li key={m.id} className="flex justify-between gap-2">
                <span className={textColor}><strong>{m.organization}</strong>{m.role ? ` — ${m.role}` : ''}</span>
                {m.period && <span className={mutedColor} style={{ fontSize: fontScale.sub }}>{m.period}</span>}
              </li>
            ))}
          </ul>
        );

      case 'languages':
        return (
          <div className="flex flex-wrap gap-x-4 gap-y-1" style={{ fontSize: fontScale.base }}>
            {cv.languages.map((l) => (
              <span key={l.id} className={textColor}>
                <strong>{l.language}</strong> <span className={mutedColor}>({l.proficiency})</span>
              </span>
            ))}
          </div>
        );

      case 'interests':
        return (
          <p className={textColor} style={{ fontSize: fontScale.base }}>
            {cv.interests.join('  •  ')}
          </p>
        );

      case 'references':
        return (
          <div className="space-y-2" style={{ fontSize: fontScale.base }}>
            {cv.references.map((ref) =>
              ref.availableOnRequest ? (
                <p key={ref.id} className={`italic ${mutedColor}`}>References available upon request.</p>
              ) : (
                <div key={ref.id} className="cv-avoid-break">
                  <strong className={textColor}>{ref.name}</strong>
                  {ref.position && <span className={mutedColor}>, {ref.position}</span>}
                  {ref.company && <span className={mutedColor}> — {ref.company}</span>}
                  <div className={mutedColor} style={{ fontSize: fontScale.sub }}>
                    {[ref.email, ref.phone].filter(Boolean).join(' • ')}
                  </div>
                </div>
              )
            )}
          </div>
        );
    }
  };

  // --- LAYOUT 1: LEFT SIDEBAR (modern-professional, marketing-pulse) ---
  if (tpl === 'modern-professional' || tpl === 'marketing-pulse') {
    const isDarkSide = tpl === 'marketing-pulse';
    const sideIds: SectionId[] = ['skills', 'languages', 'certifications', 'interests'];
    const sidebarSections = visibleSections.filter((s) => sideIds.includes(s) && hasContent(s));
    const mainSections = visibleSections.filter((s) => !sideIds.includes(s) && hasContent(s));

    return (
      <div className={`${paperClass} flex flex-row`} style={{ fontFamily }}>
        {/* Left Sidebar */}
        <aside
          className="w-[33%] shrink-0 p-6 space-y-5"
          style={{
            backgroundColor: isDarkSide ? primary : `${primary}0D`,
            color: isDarkSide ? '#FFFFFF' : '#172033',
            borderRight: isDarkSide ? 'none' : `1px solid ${primary}22`,
          }}
        >
          {cv.settings.showPhoto && cv.personal.photoDataUrl && (
            <div className="flex justify-center pb-1">
              {renderPhoto('w-24 h-24', isDarkSide ? 'rounded-2xl' : 'rounded-full')}
            </div>
          )}

          <div>
            <h2
              className="font-bold uppercase tracking-[0.12em] mb-2.5"
              style={{
                fontSize: `calc(${fontScale.heading} - 1px)`,
                color: isDarkSide ? '#BFDBFE' : primary,
              }}
            >
              Contact
            </h2>
            <ul className="space-y-2" style={{ fontSize: fontScale.sub }}>
              {contactItems.map((c, idx) => (
                <li key={idx} className="flex items-start gap-2 break-all">
                  <span className="mt-0.5 opacity-80">{c.icon}</span>
                  <span>{c.label}</span>
                </li>
              ))}
            </ul>
          </div>

          {sidebarSections.map((s) => (
            <div key={s} className="cv-section-block">
              {renderHeading(sectionLabels[s], isDarkSide ? '#FFFFFF' : primary)}
              {renderSectionBody(s, isDarkSide)}
            </div>
          ))}
        </aside>

        {/* Main Column */}
        <main className="flex-1 p-7 space-y-5">
          <header className="pb-4 border-b border-slate-200">
            <h1 className="font-extrabold tracking-tight text-[#14243A]" style={{ fontSize: fontScale.name, lineHeight: 1.15 }}>
              {cv.personal.fullName || 'Your Name'}
            </h1>
            {cv.personal.jobTitle && (
              <p className="font-semibold mt-1" style={{ fontSize: fontScale.title, color: primary }}>
                {cv.personal.jobTitle}
              </p>
            )}
          </header>

          {mainSections.map((s) => (
            <section key={s} className="cv-section-block">
              {renderHeading(sectionLabels[s])}
              {renderSectionBody(s)}
            </section>
          ))}
        </main>
      </div>
    );
  }

  // --- LAYOUT 2: RIGHT SIDEBAR (creative-studio, engineering-blueprint) ---
  if (tpl === 'creative-studio' || tpl === 'engineering-blueprint') {
    const sideIds: SectionId[] = ['skills', 'education', 'certifications', 'languages', 'interests'];
    const sidebarSections = visibleSections.filter((s) => sideIds.includes(s) && hasContent(s));
    const mainSections = visibleSections.filter((s) => !sideIds.includes(s) && hasContent(s));

    return (
      <div className={`${paperClass} flex flex-col`} style={{ fontFamily }}>
        {/* Top Accent Strip */}
        <div className="h-2.5 w-full" style={{ backgroundColor: primary }} />
        <header className="px-8 pt-6 pb-5 flex items-center justify-between gap-5 border-b border-slate-200">
          <div>
            <h1 className="font-extrabold tracking-tight text-[#14243A]" style={{ fontSize: fontScale.name, lineHeight: 1.1 }}>
              {cv.personal.fullName || 'Your Name'}
            </h1>
            {cv.personal.jobTitle && (
              <p className="font-semibold mt-1 tracking-wide" style={{ fontSize: fontScale.title, color: primary }}>
                {cv.personal.jobTitle}
              </p>
            )}
            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2.5 text-[#64748B]" style={{ fontSize: fontScale.sub }}>
              {contactItems.map((c, idx) => (
                <span key={idx} className="inline-flex items-center gap-1">{c.icon}{c.label}</span>
              ))}
            </div>
          </div>
          {renderPhoto('w-20 h-20', tpl === 'creative-studio' ? 'rounded-2xl' : 'rounded-lg')}
        </header>

        <div className="flex-1 flex flex-row">
          <main className="w-[64%] p-7 space-y-5">
            {mainSections.map((s) => (
              <section key={s} className="cv-section-block">
                {renderHeading(sectionLabels[s])}
                {renderSectionBody(s)}
              </section>
            ))}
          </main>

          <aside
            className="w-[36%] p-6 space-y-5"
            style={{
              backgroundColor: tpl === 'engineering-blueprint' ? '#F8FAFC' : `${primary}08`,
              borderLeft: tpl === 'engineering-blueprint' ? '1px solid #CBD5E1' : `1px solid ${primary}20`,
            }}
          >
            {sidebarSections.map((s) => (
              <section key={s} className="cv-section-block">
                {renderHeading(sectionLabels[s])}
                {renderSectionBody(s)}
              </section>
            ))}
          </aside>
        </div>
      </div>
    );
  }

  // --- LAYOUT 3: TOP BANNER (corporate-executive, international-global) ---
  if (tpl === 'corporate-executive' || tpl === 'international-global') {
    return (
      <div className={`${paperClass} flex flex-col`} style={{ fontFamily }}>
        <header className="px-9 py-7 text-white flex items-center justify-between gap-6" style={{ backgroundColor: primary }}>
          <div className="space-y-1.5">
            <h1 className="font-bold tracking-tight" style={{ fontSize: fontScale.name, lineHeight: 1.15 }}>
              {cv.personal.fullName || 'Your Name'}
            </h1>
            {cv.personal.jobTitle && (
              <p className="text-blue-200 font-medium" style={{ fontSize: fontScale.title }}>
                {cv.personal.jobTitle}
              </p>
            )}
            <div className="flex flex-wrap gap-x-4 gap-y-1 pt-2 text-slate-200" style={{ fontSize: fontScale.sub }}>
              {contactItems.map((c, idx) => (
                <span key={idx} className="inline-flex items-center gap-1.5">{c.icon}{c.label}</span>
              ))}
            </div>
          </div>
          {renderPhoto('w-20 h-20', 'rounded-full')}
        </header>
        <div className="h-1 w-full bg-[#60A5FA]" />
        <main className="space-y-5" style={{ padding: pad }}>
          {visibleSections.filter(hasContent).map((s) => (
            <section key={s} className="cv-section-block">
              {renderHeading(sectionLabels[s])}
              {renderSectionBody(s)}
            </section>
          ))}
        </main>
      </div>
    );
  }

  // --- LAYOUT 4: SPLIT HEADER (student-compact, healthcare-care) ---
  if (tpl === 'student-compact' || tpl === 'healthcare-care') {
    return (
      <div className={paperClass} style={{ fontFamily, padding: pad }}>
        <header className="flex flex-wrap items-start justify-between gap-4 pb-4 mb-5" style={{ borderBottom: `2.5px solid ${primary}` }}>
          <div className="flex items-center gap-4">
            {renderPhoto('w-16 h-16', 'rounded-full')}
            <div>
              <h1 className="font-bold text-[#14243A]" style={{ fontSize: fontScale.name, lineHeight: 1.15 }}>
                {cv.personal.fullName || 'Your Name'}
              </h1>
              {cv.personal.jobTitle && (
                <p className="font-semibold mt-0.5" style={{ fontSize: fontScale.title, color: primary }}>
                  {cv.personal.jobTitle}
                </p>
              )}
            </div>
          </div>
          <div className="text-right space-y-1 text-[#64748B]" style={{ fontSize: fontScale.sub }}>
            {contactItems.map((c, idx) => (
              <div key={idx} className="flex items-center justify-end gap-1.5">
                <span>{c.label}</span>
                {c.icon}
              </div>
            ))}
          </div>
        </header>

        <div className="space-y-4">
          {visibleSections.filter(hasContent).map((s) => (
            <section key={s} className="cv-section-block">
              {renderHeading(sectionLabels[s])}
              {renderSectionBody(s)}
            </section>
          ))}
        </div>
      </div>
    );
  }

  // --- LAYOUT 5: EXECUTIVE GRID (management-leader) ---
  if (tpl === 'management-leader') {
    return (
      <div className={paperClass} style={{ fontFamily, padding: pad }}>
        <header className="grid grid-cols-12 gap-4 items-center pb-5 mb-5 border-b-2 border-[#14243A]">
          <div className="col-span-8 flex items-center gap-4">
            {renderPhoto('w-16 h-16', 'rounded-lg')}
            <div>
              <h1 className="font-black uppercase tracking-wide text-[#14243A]" style={{ fontSize: fontScale.name, lineHeight: 1.1 }}>
                {cv.personal.fullName || 'Your Name'}
              </h1>
              {cv.personal.jobTitle && (
                <p className="font-semibold uppercase tracking-[0.12em] mt-1" style={{ fontSize: `calc(${fontScale.sub} + 1px)`, color: primary }}>
                  {cv.personal.jobTitle}
                </p>
              )}
            </div>
          </div>
          <div className="col-span-4 bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1 text-[#172033]" style={{ fontSize: `calc(${fontScale.sub} - 0.3px)` }}>
            {contactItems.slice(0, 4).map((c, idx) => (
              <div key={idx} className="flex items-center gap-1.5 truncate">
                <span style={{ color: primary }}>{c.icon}</span>
                <span className="truncate">{c.label}</span>
              </div>
            ))}
          </div>
        </header>

        <div className="space-y-5">
          {visibleSections.filter(hasContent).map((s) => (
            <section key={s} className="cv-section-block">
              {renderHeading(sectionLabels[s])}
              {renderSectionBody(s)}
            </section>
          ))}
        </div>
      </div>
    );
  }

  // --- LAYOUT 6: SINGLE-COLUMN VARIANTS (classic-professional, minimalist-clean, graduate-launch, tech-engineer, academic-scholar, finance-ledger) ---
  const isCentered = tpl === 'classic-professional' || tpl === 'academic-scholar' || tpl === 'finance-ledger';
  return (
    <div className={paperClass} style={{ fontFamily, padding: pad }}>
      <header
        className={`pb-4 mb-5 ${isCentered ? 'text-center' : 'text-left'} ${
          tpl === 'tech-engineer' ? 'border-l-4 pl-4' : 'border-b border-slate-200'
        }`}
        style={tpl === 'tech-engineer' ? { borderColor: primary } : undefined}
      >
        {cv.settings.showPhoto && cv.personal.photoDataUrl && (
          <div className={`mb-3 flex ${isCentered ? 'justify-center' : 'justify-start'}`}>
            {renderPhoto('w-20 h-20', 'rounded-full')}
          </div>
        )}
        <h1
          className={`text-[#14243A] ${tpl === 'minimalist-clean' ? 'font-semibold tracking-tight' : 'font-bold tracking-tight'}`}
          style={{ fontSize: fontScale.name, lineHeight: 1.15 }}
        >
          {cv.personal.fullName || 'Your Name'}
        </h1>
        {cv.personal.jobTitle && (
          <p className="font-medium mt-1" style={{ fontSize: fontScale.title, color: tpl === 'minimalist-clean' ? '#64748B' : primary }}>
            {cv.personal.jobTitle}
          </p>
        )}
        <div
          className={`flex flex-wrap gap-x-4 gap-y-1 mt-2.5 text-[#64748B] ${isCentered ? 'justify-center' : 'justify-start'}`}
          style={{ fontSize: fontScale.sub }}
        >
          {contactItems.map((c, idx) => (
            <span key={idx} className="inline-flex items-center gap-1">
              {c.icon}
              {c.label}
            </span>
          ))}
        </div>
      </header>

      <div className="space-y-4.5">
        {visibleSections.filter(hasContent).map((s) => (
          <section key={s} className="cv-section-block mb-4">
            {renderHeading(sectionLabels[s])}
            {renderSectionBody(s)}
          </section>
        ))}
      </div>
    </div>
  );
};
