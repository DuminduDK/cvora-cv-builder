import { jsPDF } from 'jspdf';
import type { CVData, SectionId } from '../../types/cv';
import type { CoverLetterData } from '../../types/coverLetter';
import { getCountrySectionLabels } from '../../utils/countryLabels';
import { getCoverLetterTemplateById } from '../../data/cover-letter-templates/templates';

type RGB = [number, number, number];

function hexToRgb(hex: string): RGB {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [20, 36, 58];
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return [20, 36, 58];
  return [r, g, b];
}

function blendWithWhite(rgb: RGB, ratio: number): RGB {
  // ratio = 0.08 means 8% color + 92% white
  return [
    Math.round(255 - (255 - rgb[0]) * ratio),
    Math.round(255 - (255 - rgb[1]) * ratio),
    Math.round(255 - (255 - rgb[2]) * ratio),
  ];
}

function getFontFamilyForPdf(fontFamily: string): 'helvetica' | 'times' {
  if (fontFamily === 'Lora' || fontFamily === 'Merriweather') return 'times';
  return 'helvetica';
}

function tryAddPhoto(doc: jsPDF, dataUrl: string | undefined, x: number, y: number, w: number, h: number): boolean {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) return false;
  try {
    const format = dataUrl.includes('image/png') ? 'PNG' : dataUrl.includes('image/webp') ? 'WEBP' : 'JPEG';
    doc.addImage(dataUrl, format, x, y, w, h);
    return true;
  } catch {
    return false;
  }
}

export function triggerPrintPdf(documentTitle?: string): void {
  const prevTitle = document.title;
  if (documentTitle) {
    document.title = documentTitle;
  }
  window.print();
  setTimeout(() => {
    document.title = prevTitle;
  }, 500);
}

function getContactList(cv: CVData): string[] {
  return [
    cv.personal.email,
    cv.personal.phone ? `${cv.personal.phoneCountryCode} ${cv.personal.phone}`.trim() : '',
    [cv.personal.city, cv.personal.country].filter(Boolean).join(', '),
    cv.personal.linkedin,
    cv.personal.portfolio,
    cv.personal.github,
    cv.personal.otherLink,
  ].filter(Boolean);
}

function hasSectionContent(cv: CVData, s: SectionId): boolean {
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
}

/**
 * Generates a crisp, text-selectable, multi-page PDF document that mirrors the
 * selected CV template layout, colors, heading styles, fonts, spacing, and country labels.
 */
export function downloadCVSelectablePdf(cv: CVData): void {
  const isLetter = cv.settings.pageSize === 'LETTER';
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: isLetter ? 'letter' : 'a4',
  });

  const tpl = cv.settings.templateId || 'modern-professional';
  const sectionLabels = getCountrySectionLabels(cv.countryCode);
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const baseMargin = cv.settings.margin === 'narrow' ? 10 : cv.settings.margin === 'wide' ? 18 : 13.5;
  const bottomLimit = pageHeight - baseMargin;
  const font = getFontFamilyForPdf(cv.settings.fontFamily);
  const primary = hexToRgb(cv.settings.primaryColor || '#2563EB');
  const navy: RGB = [20, 36, 58];
  const bodyColor: RGB = [23, 32, 51];
  const muted: RGB = [100, 116, 139];
  const softBg = blendWithWhite(primary, 0.06);
  const pillBg = blendWithWhite(primary, 0.09);

  const fontSizeBase = cv.settings.fontSize === 'compact' ? 8.3 : cv.settings.fontSize === 'comfortable' ? 9.6 : 8.9;
  const lhFactor = cv.settings.lineSpacing === 'tight' ? 1.24 : cv.settings.lineSpacing === 'relaxed' ? 1.48 : 1.36;
  const lineH = (fontSizeBase * 0.3527) * lhFactor;
  const nameSize = cv.settings.fontSize === 'compact' ? 19 : cv.settings.fontSize === 'comfortable' ? 23 : 21;
  const titleSize = cv.settings.fontSize === 'compact' ? 10 : cv.settings.fontSize === 'comfortable' ? 11.8 : 10.8;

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

  const visibleSections = cv.settings.sectionOrder.filter(
    (s) => !cv.settings.hiddenSections.includes(s) && hasSectionContent(cv, s)
  );

  // Reusable section writer within a bounded column (x, width)
  const renderSectionInColumn = (
    sectionId: SectionId,
    x: number,
    width: number,
    yRef: { y: number },
    inDarkSidebar: boolean,
    onNewPage?: () => void
  ) => {
    const fg: RGB = inDarkSidebar ? [248, 250, 252] : bodyColor;
    const subFg: RGB = inDarkSidebar ? [219, 234, 254] : muted;
    const accent: RGB = inDarkSidebar ? [255, 255, 255] : primary;

    const ensureSpace = (needed: number) => {
      if (yRef.y + needed > bottomLimit) {
        doc.addPage();
        yRef.y = baseMargin;
        if (onNewPage) onNewPage();
      }
    };

    const writeWrapped = (
      text: string,
      wx: number,
      ww: number,
      fs: number,
      lh: number,
      style: 'normal' | 'bold' | 'italic' = 'normal',
      color: RGB = fg
    ) => {
      doc.setFont(font, style);
      doc.setFontSize(fs);
      doc.setTextColor(color[0], color[1], color[2]);
      const lines = doc.splitTextToSize(text, ww) as string[];
      for (const line of lines) {
        ensureSpace(lh);
        doc.text(line, wx, yRef.y);
        yRef.y += lh;
      }
    };

    const drawHeading = (label: string) => {
      ensureSpace(10);
      yRef.y += 2.6;
      const upper = label.toUpperCase();
      doc.setFont(font, 'bold');
      doc.setFontSize(8.8);

      if (headingStyle === 'double') {
        doc.setTextColor(accent[0], accent[1], accent[2]);
        doc.text(upper, x, yRef.y);
        yRef.y += 1.4;
        doc.setDrawColor(accent[0], accent[1], accent[2]);
        doc.setLineWidth(0.45);
        doc.line(x, yRef.y, x + width, yRef.y);
        yRef.y += 3.8;
      } else if (headingStyle === 'left-bar') {
        doc.setFillColor(accent[0], accent[1], accent[2]);
        doc.rect(x, yRef.y - 3, 1.1, 3.8, 'F');
        doc.setTextColor(inDarkSidebar ? 255 : navy[0], inDarkSidebar ? 255 : navy[1], inDarkSidebar ? 255 : navy[2]);
        doc.text(upper, x + 2.8, yRef.y);
        yRef.y += 4.2;
      } else if (headingStyle === 'pill') {
        const tw = Math.min(width, doc.getTextWidth(upper) + 5);
        if (inDarkSidebar) {
          doc.setFillColor(255, 255, 255);
        } else {
          doc.setFillColor(pillBg[0], pillBg[1], pillBg[2]);
        }
        doc.roundedRect(x, yRef.y - 3.3, tw, 4.7, 1, 1, 'F');
        doc.setTextColor(inDarkSidebar ? primary[0] : primary[0], inDarkSidebar ? primary[1] : primary[1], inDarkSidebar ? primary[2] : primary[2]);
        doc.text(upper, x + 2.5, yRef.y);
        yRef.y += 4.6;
      } else if (headingStyle === 'minimal') {
        doc.setTextColor(subFg[0], subFg[1], subFg[2]);
        doc.text(upper, x, yRef.y);
        yRef.y += 3.8;
      } else if (headingStyle === 'underline-short') {
        doc.setTextColor(accent[0], accent[1], accent[2]);
        doc.text(upper, x, yRef.y);
        yRef.y += 1.4;
        doc.setDrawColor(accent[0], accent[1], accent[2]);
        doc.setLineWidth(0.75);
        doc.line(x, yRef.y, x + 11, yRef.y);
        yRef.y += 3.8;
      } else {
        doc.setTextColor(accent[0], accent[1], accent[2]);
        doc.text(upper, x, yRef.y);
        yRef.y += 1.3;
        doc.setDrawColor(inDarkSidebar ? 191 : 226, inDarkSidebar ? 219 : 232, inDarkSidebar ? 254 : 240);
        doc.setLineWidth(0.28);
        doc.line(x, yRef.y, x + width, yRef.y);
        yRef.y += 3.8;
      }
    };

    const drawSkillPills = (label: string, items: string[]) => {
      ensureSpace(7);
      doc.setFont(font, 'bold');
      doc.setFontSize(fontSizeBase - 0.9);
      doc.setTextColor(subFg[0], subFg[1], subFg[2]);
      doc.text(label, x, yRef.y);
      yRef.y += 3.6;

      let cx = x;
      doc.setFont(font, 'normal');
      doc.setFontSize(fontSizeBase - 1);
      for (const skill of items) {
        const w = doc.getTextWidth(skill) + 4;
        if (cx + w > x + width && cx > x) {
          cx = x;
          yRef.y += 5;
          ensureSpace(5.5);
        }
        if (inDarkSidebar) {
          const darkPill = blendWithWhite(primary, 0.78);
          doc.setFillColor(darkPill[0], darkPill[1], darkPill[2]);
        } else {
          doc.setFillColor(pillBg[0], pillBg[1], pillBg[2]);
        }
        doc.roundedRect(cx, yRef.y - 3, w, 4.1, 0.9, 0.9, 'F');
        doc.setTextColor(inDarkSidebar ? 255 : navy[0], inDarkSidebar ? 255 : navy[1], inDarkSidebar ? 255 : navy[2]);
        doc.text(skill, cx + 2, yRef.y - 0.1);
        cx += w + 1.5;
      }
      yRef.y += 5.4;
    };

    drawHeading(sectionLabels[sectionId]);

    switch (sectionId) {
      case 'summary':
        writeWrapped(cv.summary, x, width, fontSizeBase, lineH);
        break;

      case 'experience':
        for (const item of cv.experience) {
          ensureSpace(12);
          doc.setFont(font, 'bold');
          doc.setFontSize(fontSizeBase + 0.5);
          doc.setTextColor(fg[0], fg[1], fg[2]);
          doc.text(item.jobTitle || 'Role', x, yRef.y);

          const dateLabel = `${item.startDate}${item.startDate ? ' – ' : ''}${item.isCurrent ? 'Present' : item.endDate}`;
          doc.setFont(font, 'normal');
          doc.setFontSize(fontSizeBase - 0.8);
          doc.setTextColor(subFg[0], subFg[1], subFg[2]);
          doc.text(dateLabel, x + width, yRef.y, { align: 'right' });
          yRef.y += 3.8;

          const companyLine = [item.company, item.location, item.employmentType].filter(Boolean).join(' • ');
          if (companyLine) {
            writeWrapped(companyLine, x, width, fontSizeBase - 0.6, lineH - 0.3, 'bold', inDarkSidebar ? [191, 219, 254] : primary);
          }

          for (const b of [...item.responsibilities, ...item.achievements].filter(Boolean)) {
            writeWrapped(`•  ${b}`, x + 1.5, width - 1.5, fontSizeBase - 0.2, lineH - 0.15);
          }
          yRef.y += 2;
        }
        break;

      case 'internships':
        for (const item of cv.internships) {
          ensureSpace(10);
          writeWrapped(`${item.jobTitle}${item.company ? ` — ${item.company}` : ''}`, x, width, fontSizeBase, lineH, 'bold');
          for (const b of [...item.responsibilities, ...item.achievements].filter(Boolean)) {
            writeWrapped(`•  ${b}`, x + 1.5, width - 1.5, fontSizeBase - 0.2, lineH - 0.15);
          }
          yRef.y += 1.5;
        }
        break;

      case 'education':
        for (const ed of cv.education) {
          ensureSpace(10);
          doc.setFont(font, 'bold');
          doc.setFontSize(fontSizeBase + 0.3);
          doc.setTextColor(fg[0], fg[1], fg[2]);
          const degreeLines = doc.splitTextToSize(ed.degree || 'Qualification', width - 24) as string[];
          doc.text(degreeLines[0], x, yRef.y);

          const dateLabel = [ed.startDate, ed.graduationDate].filter(Boolean).join(' – ');
          doc.setFont(font, 'normal');
          doc.setFontSize(fontSizeBase - 0.9);
          doc.setTextColor(subFg[0], subFg[1], subFg[2]);
          doc.text(dateLabel, x + width, yRef.y, { align: 'right' });
          yRef.y += 3.8;

          if (degreeLines.length > 1) {
            writeWrapped(degreeLines.slice(1).join(' '), x, width, fontSizeBase + 0.2, lineH - 0.2, 'bold');
          }

          const inst = [ed.institution, ed.location, ed.grade].filter(Boolean).join(' • ');
          if (inst) {
            writeWrapped(inst, x, width, fontSizeBase - 0.6, lineH - 0.3, 'normal', inDarkSidebar ? [191, 219, 254] : primary);
          }
          if (ed.coursework) {
            writeWrapped(`Coursework: ${ed.coursework}`, x, width, fontSizeBase - 0.8, lineH - 0.35, 'normal', subFg);
          }
          if (ed.additionalInfo) {
            writeWrapped(ed.additionalInfo, x, width, fontSizeBase - 0.7, lineH - 0.3);
          }
          yRef.y += 1.8;
        }
        break;

      case 'skills': {
        const groups = [
          { label: 'Technical', items: cv.skills.technical },
          { label: 'Tools & Tech', items: cv.skills.tools },
          { label: 'Soft Skills', items: cv.skills.soft },
          { label: 'Languages', items: cv.skills.languages },
          { label: 'Other', items: cv.skills.other },
        ].filter((g) => g.items.length > 0);

        const usePills =
          tpl === 'tech-engineer' || tpl === 'marketing-pulse' || tpl === 'modern-professional' || tpl === 'creative-studio';
        if (usePills) {
          for (const g of groups) drawSkillPills(g.label, g.items);
        } else {
          for (const g of groups) {
            writeWrapped(`${g.label}: ${g.items.join(', ')}`, x, width, fontSizeBase - 0.2, lineH - 0.1);
          }
        }
        break;
      }

      case 'projects':
        for (const p of cv.projects) {
          ensureSpace(9);
          writeWrapped(`${p.name}${p.role ? ` — ${p.role}` : ''}${p.date ? ` (${p.date})` : ''}`, x, width, fontSizeBase, lineH, 'bold');
          if (p.description) writeWrapped(p.description, x, width, fontSizeBase - 0.2, lineH - 0.2);
          for (const h of p.highlights.filter(Boolean)) {
            writeWrapped(`•  ${h}`, x + 1.5, width - 1.5, fontSizeBase - 0.5, lineH - 0.25);
          }
          if (p.link) writeWrapped(p.link, x, width, fontSizeBase - 0.8, lineH - 0.35, 'normal', inDarkSidebar ? [191, 219, 254] : primary);
          yRef.y += 1.4;
        }
        break;

      case 'certifications':
        for (const c of cv.certifications) {
          writeWrapped(
            `•  ${c.name}${c.issuer ? ` — ${c.issuer}` : ''}${c.date ? ` (${c.date})` : ''}`,
            x,
            width,
            fontSizeBase - 0.3,
            lineH - 0.2
          );
        }
        break;

      case 'volunteer':
        for (const v of cv.volunteer) {
          writeWrapped(`${v.role} — ${v.organization} (${[v.startDate, v.endDate].filter(Boolean).join(' – ')})`, x, width, fontSizeBase - 0.2, lineH - 0.15, 'bold');
          if (v.description) writeWrapped(v.description, x, width, fontSizeBase - 0.4, lineH - 0.2);
        }
        break;

      case 'awards':
        for (const a of cv.awards) {
          writeWrapped(`•  ${a.title}${a.issuer ? ` — ${a.issuer}` : ''}${a.date ? ` (${a.date})` : ''}`, x, width, fontSizeBase - 0.3, lineH - 0.2);
        }
        break;

      case 'publications':
        for (const pub of cv.publications) {
          writeWrapped(`•  ${pub.title}${pub.publisher ? `, ${pub.publisher}` : ''}${pub.date ? ` (${pub.date})` : ''}`, x, width, fontSizeBase - 0.3, lineH - 0.2);
        }
        break;

      case 'memberships':
        for (const m of cv.memberships) {
          writeWrapped(`•  ${m.organization}${m.role ? ` — ${m.role}` : ''}${m.period ? ` (${m.period})` : ''}`, x, width, fontSizeBase - 0.3, lineH - 0.2);
        }
        break;

      case 'languages':
        writeWrapped(cv.languages.map((l) => `${l.language} (${l.proficiency})`).join('  •  '), x, width, fontSizeBase - 0.2, lineH - 0.15);
        break;

      case 'interests':
        writeWrapped(cv.interests.join('  •  '), x, width, fontSizeBase - 0.2, lineH - 0.15);
        break;

      case 'references':
        for (const ref of cv.references) {
          if (ref.availableOnRequest) {
            writeWrapped('References available upon request.', x, width, fontSizeBase - 0.2, lineH - 0.15, 'italic', subFg);
          } else {
            writeWrapped(
              `${ref.name}${ref.position ? `, ${ref.position}` : ''}${ref.company ? ` — ${ref.company}` : ''} (${[ref.email, ref.phone].filter(Boolean).join(' • ')})`,
              x,
              width,
              fontSizeBase - 0.4,
              lineH - 0.2
            );
          }
        }
        break;
    }
  };

  const contacts = getContactList(cv);

  // --- LAYOUT 1: LEFT SIDEBAR (modern-professional, marketing-pulse) ---
  if (tpl === 'modern-professional' || tpl === 'marketing-pulse') {
    const isDarkSide = tpl === 'marketing-pulse';
    const sideW = pageWidth * 0.33;
    const mainX = sideW + 8;
    const mainW = pageWidth - mainX - 9;
    const sideBg = isDarkSide ? primary : softBg;

    const paintSidebarBg = () => {
      doc.setFillColor(sideBg[0], sideBg[1], sideBg[2]);
      doc.rect(0, 0, sideW, pageHeight, 'F');
      if (!isDarkSide) {
        doc.setDrawColor(219, 234, 254);
        doc.setLineWidth(0.35);
        doc.line(sideW, 0, sideW, pageHeight);
      }
    };

    paintSidebarBg();

    const sideRef = { y: 14 };
    if (cv.settings.showPhoto && cv.personal.photoDataUrl) {
      if (tryAddPhoto(doc, cv.personal.photoDataUrl, (sideW - 26) / 2, sideRef.y, 26, 26)) {
        sideRef.y += 32;
      }
    }

    // Contact block inside sidebar
    doc.setFont(font, 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(isDarkSide ? 191 : primary[0], isDarkSide ? 219 : primary[1], isDarkSide ? 254 : primary[2]);
    doc.text('CONTACT', 8, sideRef.y);
    sideRef.y += 4.2;

    doc.setFont(font, 'normal');
    doc.setFontSize(fontSizeBase - 1);
    doc.setTextColor(isDarkSide ? 248 : bodyColor[0], isDarkSide ? 250 : bodyColor[1], isDarkSide ? 252 : bodyColor[2]);
    for (const c of contacts) {
      const lines = doc.splitTextToSize(c, sideW - 14) as string[];
      for (const l of lines) {
        doc.text(l, 8, sideRef.y);
        sideRef.y += 3.6;
      }
      sideRef.y += 0.8;
    }

    const sideIds: SectionId[] = ['skills', 'languages', 'certifications', 'interests'];
    const sidebarSections = visibleSections.filter((s) => sideIds.includes(s));
    const mainSections = visibleSections.filter((s) => !sideIds.includes(s));

    sideRef.y += 3;
    for (const s of sidebarSections) {
      renderSectionInColumn(s, 8, sideW - 14, sideRef, isDarkSide, paintSidebarBg);
    }

    // Main column on page 1
    doc.setPage(1);
    const mainRef = { y: 18 };
    doc.setFont(font, 'bold');
    doc.setFontSize(nameSize);
    doc.setTextColor(navy[0], navy[1], navy[2]);
    doc.text(cv.personal.fullName || 'Your Name', mainX, mainRef.y);
    mainRef.y += 6.5;

    if (cv.personal.jobTitle) {
      doc.setFont(font, 'bold');
      doc.setFontSize(titleSize);
      doc.setTextColor(primary[0], primary[1], primary[2]);
      doc.text(cv.personal.jobTitle, mainX, mainRef.y);
      mainRef.y += 5;
    }

    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.35);
    doc.line(mainX, mainRef.y, mainX + mainW, mainRef.y);
    mainRef.y += 3.5;

    for (const s of mainSections) {
      renderSectionInColumn(s, mainX, mainW, mainRef, false, paintSidebarBg);
    }
  }
  // --- LAYOUT 2: RIGHT SIDEBAR (creative-studio, engineering-blueprint) ---
  else if (tpl === 'creative-studio' || tpl === 'engineering-blueprint') {
    doc.setFillColor(primary[0], primary[1], primary[2]);
    doc.rect(0, 0, pageWidth, 3.2, 'F');

    let headerY = 14;
    const textMaxW = cv.settings.showPhoto && cv.personal.photoDataUrl ? pageWidth - 52 : pageWidth - 24;
    doc.setFont(font, 'bold');
    doc.setFontSize(nameSize);
    doc.setTextColor(navy[0], navy[1], navy[2]);
    doc.text(cv.personal.fullName || 'Your Name', 12, headerY);
    headerY += 6;

    if (cv.personal.jobTitle) {
      doc.setFont(font, 'bold');
      doc.setFontSize(titleSize);
      doc.setTextColor(primary[0], primary[1], primary[2]);
      doc.text(cv.personal.jobTitle, 12, headerY);
      headerY += 4.8;
    }

    doc.setFont(font, 'normal');
    doc.setFontSize(fontSizeBase - 0.9);
    doc.setTextColor(muted[0], muted[1], muted[2]);
    const contactLines = doc.splitTextToSize(contacts.join('  •  '), textMaxW) as string[];
    for (const l of contactLines) {
      doc.text(l, 12, headerY);
      headerY += 3.8;
    }

    if (cv.settings.showPhoto && cv.personal.photoDataUrl) {
      tryAddPhoto(doc, cv.personal.photoDataUrl, pageWidth - 33, 8.5, 21, 21);
    }

    const dividerY = Math.max(headerY + 2.5, 32);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.35);
    doc.line(0, dividerY, pageWidth, dividerY);

    const sideX = pageWidth * 0.64;
    const sideW = pageWidth - sideX;
    const sideBg = tpl === 'engineering-blueprint' ? [248, 250, 252] as RGB : softBg;
    doc.setFillColor(sideBg[0], sideBg[1], sideBg[2]);
    doc.rect(sideX, dividerY, sideW, pageHeight - dividerY, 'F');
    doc.setDrawColor(203, 213, 225);
    doc.line(sideX, dividerY, sideX, pageHeight);

    const sideIds: SectionId[] = ['skills', 'education', 'certifications', 'languages', 'interests'];
    const mainSections = visibleSections.filter((s) => !sideIds.includes(s));
    const sidebarSections = visibleSections.filter((s) => sideIds.includes(s));

    const mainRef = { y: dividerY + 6 };
    for (const s of mainSections) {
      renderSectionInColumn(s, 12, sideX - 18, mainRef, false);
    }

    doc.setPage(1);
    const sideRef = { y: dividerY + 6 };
    for (const s of sidebarSections) {
      renderSectionInColumn(s, sideX + 5.5, sideW - 11, sideRef, false);
    }
  }
  // --- LAYOUT 3: TOP BANNER (corporate-executive, international-global) ---
  else if (tpl === 'corporate-executive' || tpl === 'international-global') {
    const bannerH = 38;
    doc.setFillColor(primary[0], primary[1], primary[2]);
    doc.rect(0, 0, pageWidth, bannerH, 'F');
    doc.setFillColor(96, 165, 250);
    doc.rect(0, bannerH, pageWidth, 1.4, 'F');

    let hy = 15;
    doc.setFont(font, 'bold');
    doc.setFontSize(nameSize);
    doc.setTextColor(255, 255, 255);
    doc.text(cv.personal.fullName || 'Your Name', baseMargin, hy);
    hy += 6.2;

    if (cv.personal.jobTitle) {
      doc.setFont(font, 'normal');
      doc.setFontSize(titleSize);
      doc.setTextColor(191, 219, 254);
      doc.text(cv.personal.jobTitle, baseMargin, hy);
      hy += 5.5;
    }

    doc.setFont(font, 'normal');
    doc.setFontSize(fontSizeBase - 0.8);
    doc.setTextColor(226, 232, 240);
    const maxW = cv.settings.showPhoto && cv.personal.photoDataUrl ? pageWidth - baseMargin * 2 - 28 : pageWidth - baseMargin * 2;
    const cLines = doc.splitTextToSize(contacts.join('  •  '), maxW) as string[];
    for (const l of cLines.slice(0, 2)) {
      doc.text(l, baseMargin, hy);
      hy += 3.8;
    }

    if (cv.settings.showPhoto && cv.personal.photoDataUrl) {
      tryAddPhoto(doc, cv.personal.photoDataUrl, pageWidth - baseMargin - 22, 8, 22, 22);
    }

    const yRef = { y: bannerH + 7 };
    for (const s of visibleSections) {
      renderSectionInColumn(s, baseMargin, pageWidth - baseMargin * 2, yRef, false);
    }
  }
  // --- LAYOUT 4: SPLIT HEADER (student-compact, healthcare-care) ---
  else if (tpl === 'student-compact' || tpl === 'healthcare-care') {
    const contentW = pageWidth - baseMargin * 2;
    let ly = baseMargin + 6;
    const nameX = cv.settings.showPhoto && cv.personal.photoDataUrl ? baseMargin + 20 : baseMargin;
    if (cv.settings.showPhoto && cv.personal.photoDataUrl) {
      tryAddPhoto(doc, cv.personal.photoDataUrl, baseMargin, baseMargin, 16, 16);
    }

    doc.setFont(font, 'bold');
    doc.setFontSize(nameSize - 1);
    doc.setTextColor(navy[0], navy[1], navy[2]);
    doc.text(cv.personal.fullName || 'Your Name', nameX, ly);
    if (cv.personal.jobTitle) {
      doc.setFont(font, 'bold');
      doc.setFontSize(titleSize);
      doc.setTextColor(primary[0], primary[1], primary[2]);
      doc.text(cv.personal.jobTitle, nameX, ly + 5.2);
    }

    let ry = baseMargin + 2;
    doc.setFont(font, 'normal');
    doc.setFontSize(fontSizeBase - 1);
    doc.setTextColor(muted[0], muted[1], muted[2]);
    for (const c of contacts.slice(0, 4)) {
      doc.text(c, pageWidth - baseMargin, ry, { align: 'right' });
      ry += 3.6;
    }

    const endY = Math.max(ly + 10, ry + 1.5);
    doc.setDrawColor(primary[0], primary[1], primary[2]);
    doc.setLineWidth(0.75);
    doc.line(baseMargin, endY, pageWidth - baseMargin, endY);

    const yRef = { y: endY + 5 };
    for (const s of visibleSections) {
      renderSectionInColumn(s, baseMargin, contentW, yRef, false);
    }
  }
  // --- LAYOUT 5: EXECUTIVE GRID (management-leader) ---
  else if (tpl === 'management-leader') {
    const contentW = pageWidth - baseMargin * 2;
    const boxW = 62;
    const boxX = pageWidth - baseMargin - boxW;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(boxX, baseMargin, boxW, 21, 1.5, 1.5, 'FD');

    let by = baseMargin + 5;
    doc.setFont(font, 'normal');
    doc.setFontSize(fontSizeBase - 1.1);
    doc.setTextColor(bodyColor[0], bodyColor[1], bodyColor[2]);
    for (const c of contacts.slice(0, 4)) {
      const clipped = doc.splitTextToSize(c, boxW - 6) as string[];
      doc.text(clipped[0], boxX + 3, by);
      by += 4;
    }

    doc.setFont(font, 'bold');
    doc.setFontSize(nameSize);
    doc.setTextColor(navy[0], navy[1], navy[2]);
    doc.text((cv.personal.fullName || 'Your Name').toUpperCase(), baseMargin, baseMargin + 10);
    if (cv.personal.jobTitle) {
      doc.setFont(font, 'bold');
      doc.setFontSize(titleSize - 0.5);
      doc.setTextColor(primary[0], primary[1], primary[2]);
      doc.text(cv.personal.jobTitle.toUpperCase(), baseMargin, baseMargin + 15.5);
    }

    const lineY = baseMargin + 25;
    doc.setDrawColor(navy[0], navy[1], navy[2]);
    doc.setLineWidth(0.7);
    doc.line(baseMargin, lineY, pageWidth - baseMargin, lineY);

    const yRef = { y: lineY + 5 };
    for (const s of visibleSections) {
      renderSectionInColumn(s, baseMargin, contentW, yRef, false);
    }
  }
  // --- LAYOUT 6: SINGLE-COLUMN VARIANTS ---
  else {
    const isCentered = tpl === 'classic-professional' || tpl === 'academic-scholar' || tpl === 'finance-ledger';
    const contentW = pageWidth - baseMargin * 2;
    let y = baseMargin + 5;

    if (tpl === 'tech-engineer') {
      doc.setFillColor(primary[0], primary[1], primary[2]);
      doc.rect(baseMargin, baseMargin - 1, 1.4, 21, 'F');
    }

    const textX = isCentered ? pageWidth / 2 : tpl === 'tech-engineer' ? baseMargin + 4.5 : baseMargin;
    const alignOpt = isCentered ? { align: 'center' as const } : undefined;

    if (cv.settings.showPhoto && cv.personal.photoDataUrl) {
      const px = isCentered ? (pageWidth - 20) / 2 : baseMargin;
      if (tryAddPhoto(doc, cv.personal.photoDataUrl, px, baseMargin, 20, 20)) {
        y = baseMargin + 26;
      }
    }

    doc.setFont(font, 'bold');
    doc.setFontSize(nameSize);
    doc.setTextColor(navy[0], navy[1], navy[2]);
    doc.text(cv.personal.fullName || 'Your Name', textX, y, alignOpt);
    y += 5.8;

    if (cv.personal.jobTitle) {
      doc.setFont(font, tpl === 'minimalist-clean' ? 'normal' : 'bold');
      doc.setFontSize(titleSize);
      const tColor = tpl === 'minimalist-clean' ? muted : primary;
      doc.setTextColor(tColor[0], tColor[1], tColor[2]);
      doc.text(cv.personal.jobTitle, textX, y, alignOpt);
      y += 4.8;
    }

    doc.setFont(font, 'normal');
    doc.setFontSize(fontSizeBase - 0.8);
    doc.setTextColor(muted[0], muted[1], muted[2]);
    const cLines = doc.splitTextToSize(contacts.join('  •  '), contentW - (tpl === 'tech-engineer' ? 5 : 0)) as string[];
    for (const l of cLines) {
      doc.text(l, textX, y, alignOpt);
      y += 3.8;
    }

    if (tpl !== 'tech-engineer') {
      y += 1.5;
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.35);
      doc.line(baseMargin, y, pageWidth - baseMargin, y);
      y += 3;
    } else {
      y += 2;
    }

    const yRef = { y };
    for (const s of visibleSections) {
      renderSectionInColumn(s, baseMargin, contentW, yRef, false);
    }
  }

  const safeName = (cv.personal.fullName || cv.title || 'CVora-CV')
    .replace(/[^a-zA-Z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
  doc.save(`${safeName || 'CVora-CV'}.pdf`);
}

/**
 * Generates a text-selectable Cover Letter PDF matching all 8 cover letter layouts.
 */
export function downloadCoverLetterSelectablePdf(letter: CoverLetterData): void {
  const isLetter = letter.pageSize === 'LETTER';
  const meta = getCoverLetterTemplateById(letter.templateId);
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: isLetter ? 'letter' : 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const font = getFontFamilyForPdf(letter.fontFamily || meta.defaultFont);
  const primary = hexToRgb(letter.primaryColor || meta.defaultColor || '#2563EB');
  const navy: RGB = [20, 36, 58];
  const muted: RGB = [100, 116, 139];
  const bodyColor: RGB = [23, 32, 51];
  const contacts = [letter.email, letter.phone, letter.location, letter.linkedin].filter(Boolean);

  const writeBody = (startX: number, startY: number, width: number) => {
    let y = startY;
    const bottom = pageHeight - 18;
    const ensure = (h: number) => {
      if (y + h > bottom) {
        doc.addPage();
        y = 20;
      }
    };

    doc.setFont(font, 'normal');
    doc.setFontSize(9.8);
    doc.setTextColor(muted[0], muted[1], muted[2]);
    if (letter.date) {
      doc.text(letter.date, startX, y);
      y += 7;
    }

    doc.setFont(font, 'bold');
    doc.setTextColor(navy[0], navy[1], navy[2]);
    if (letter.hiringManagerName) {
      doc.text(letter.hiringManagerName, startX, y);
      y += 4.6;
    }
    doc.setFont(font, 'normal');
    if (letter.companyName) {
      doc.text(letter.companyName, startX, y);
      y += 4.6;
    }
    if (letter.companyLocation) {
      doc.setTextColor(muted[0], muted[1], muted[2]);
      doc.text(letter.companyLocation, startX, y);
      y += 4.6;
    }

    y += 5;
    if (letter.jobTitle) {
      doc.setFont(font, 'bold');
      doc.setTextColor(primary[0], primary[1], primary[2]);
      doc.text(`Re: Application for ${letter.jobTitle}`, startX, y);
      y += 8;
    }

    doc.setFont(font, 'normal');
    doc.setFontSize(10.2);
    doc.setTextColor(bodyColor[0], bodyColor[1], bodyColor[2]);
    doc.text(letter.salutation || 'Dear Hiring Manager,', startX, y);
    y += 7;

    for (const para of letter.bodyParagraphs.filter((p) => p.trim())) {
      const lines = doc.splitTextToSize(para, width) as string[];
      for (const line of lines) {
        ensure(5.5);
        doc.text(line, startX, y);
        y += 5.1;
      }
      y += 4;
    }

    ensure(20);
    y += 4;
    doc.text(letter.closing || 'Sincerely,', startX, y);
    y += 9;
    doc.setFont(font, 'bold');
    doc.setTextColor(navy[0], navy[1], navy[2]);
    doc.text(letter.applicantName || 'Your Name', startX, y);
    if (letter.applicantTitle) {
      y += 4.5;
      doc.setFont(font, 'normal');
      doc.setFontSize(9.2);
      doc.setTextColor(muted[0], muted[1], muted[2]);
      doc.text(letter.applicantTitle, startX, y);
    }
  };

  if (meta.layoutStyle === 'corporate-band') {
    doc.setFillColor(primary[0], primary[1], primary[2]);
    doc.rect(0, 0, pageWidth, 40, 'F');
    doc.setFillColor(96, 165, 250);
    doc.rect(0, 40, pageWidth, 1.4, 'F');

    doc.setFont(font, 'bold');
    doc.setFontSize(22);
    doc.setTextColor(255, 255, 255);
    doc.text(letter.applicantName || 'Your Name', 20, 17);
    if (letter.applicantTitle) {
      doc.setFont(font, 'normal');
      doc.setFontSize(11);
      doc.setTextColor(191, 219, 254);
      doc.text(letter.applicantTitle, 20, 23.5);
    }
    doc.setFontSize(8.8);
    doc.setTextColor(226, 232, 240);
    doc.text(contacts.join('  •  '), 20, 31.5);
    writeBody(20, 52, pageWidth - 40);
  } else if (meta.layoutStyle === 'sidebar') {
    const sideW = pageWidth * 0.30;
    const bg = blendWithWhite(primary, 0.06);
    doc.setFillColor(bg[0], bg[1], bg[2]);
    doc.rect(0, 0, sideW, pageHeight, 'F');
    doc.setDrawColor(219, 234, 254);
    doc.line(sideW, 0, sideW, pageHeight);

    let sy = 20;
    doc.setFont(font, 'bold');
    doc.setFontSize(16);
    doc.setTextColor(navy[0], navy[1], navy[2]);
    const nameLines = doc.splitTextToSize(letter.applicantName || 'Your Name', sideW - 14) as string[];
    for (const l of nameLines) {
      doc.text(l, 10, sy);
      sy += 6.2;
    }
    if (letter.applicantTitle) {
      doc.setFontSize(9.2);
      doc.setTextColor(primary[0], primary[1], primary[2]);
      doc.text(letter.applicantTitle, 10, sy);
      sy += 8;
    }

    doc.setFont(font, 'bold');
    doc.setFontSize(8.5);
    doc.text('CONTACT', 10, sy);
    sy += 4.5;
    doc.setFont(font, 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(bodyColor[0], bodyColor[1], bodyColor[2]);
    for (const c of contacts) {
      const lines = doc.splitTextToSize(c, sideW - 14) as string[];
      for (const l of lines) {
        doc.text(l, 10, sy);
        sy += 3.8;
      }
      sy += 1;
    }
    writeBody(sideW + 10, 22, pageWidth - sideW - 22);
  } else if (meta.layoutStyle === 'creative-split') {
    doc.setFillColor(primary[0], primary[1], primary[2]);
    doc.rect(0, 0, 4.5, pageHeight, 'F');

    doc.setFont(font, 'bold');
    doc.setFontSize(22);
    doc.setTextColor(navy[0], navy[1], navy[2]);
    doc.text(letter.applicantName || 'Your Name', 20, 21);
    if (letter.applicantTitle) {
      doc.setFontSize(11);
      doc.setTextColor(primary[0], primary[1], primary[2]);
      doc.text(letter.applicantTitle, 20, 27);
    }

    let ry = 16;
    doc.setFont(font, 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(muted[0], muted[1], muted[2]);
    for (const c of contacts) {
      doc.text(c, pageWidth - 20, ry, { align: 'right' });
      ry += 3.9;
    }

    doc.setDrawColor(226, 232, 240);
    doc.line(20, 34, pageWidth - 20, 34);
    writeBody(20, 44, pageWidth - 40);
  } else if (meta.layoutStyle === 'executive-serif') {
    doc.setFont(font, 'bold');
    doc.setFontSize(22);
    doc.setTextColor(navy[0], navy[1], navy[2]);
    doc.text(letter.applicantName || 'Your Name', pageWidth / 2, 21, { align: 'center' });
    if (letter.applicantTitle) {
      doc.setFontSize(10.5);
      doc.setTextColor(primary[0], primary[1], primary[2]);
      doc.text(letter.applicantTitle.toUpperCase(), pageWidth / 2, 27, { align: 'center' });
    }
    doc.setFont(font, 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(muted[0], muted[1], muted[2]);
    doc.text(contacts.join('  •  '), pageWidth / 2, 33, { align: 'center' });
    doc.setDrawColor(primary[0], primary[1], primary[2]);
    doc.setLineWidth(0.7);
    doc.line(20, 37, pageWidth - 20, 37);
    writeBody(20, 46, pageWidth - 40);
  } else {
    let xStart = 20;
    if (meta.layoutStyle === 'modern-accent') {
      doc.setFillColor(primary[0], primary[1], primary[2]);
      doc.rect(20, 14, 1.5, 20, 'F');
      xStart = 25;
    }
    doc.setFont(font, 'bold');
    doc.setFontSize(21);
    doc.setTextColor(navy[0], navy[1], navy[2]);
    doc.text(letter.applicantName || 'Your Name', xStart, 20);
    if (letter.applicantTitle) {
      doc.setFontSize(10.8);
      const tCol = meta.layoutStyle === 'minimal' ? muted : primary;
      doc.setTextColor(tCol[0], tCol[1], tCol[2]);
      doc.text(letter.applicantTitle, xStart, 26);
    }
    doc.setFont(font, 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(muted[0], muted[1], muted[2]);
    doc.text(contacts.join('  •  '), xStart, 32);

    if (meta.layoutStyle !== 'modern-accent') {
      doc.setDrawColor(meta.layoutStyle === 'classic' ? primary[0] : 226, meta.layoutStyle === 'classic' ? primary[1] : 232, meta.layoutStyle === 'classic' ? primary[2] : 240);
      doc.setLineWidth(meta.layoutStyle === 'classic' ? 0.7 : 0.35);
      doc.line(20, 36, pageWidth - 20, 36);
    }
    writeBody(20, 46, pageWidth - 40);
  }

  const safeName = (letter.applicantName || 'CVora-Cover-Letter')
    .replace(/[^a-zA-Z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
  doc.save(`${safeName}-Cover-Letter.pdf`);
}
