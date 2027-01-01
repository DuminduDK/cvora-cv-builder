import type { CVData } from '../types/cv';
import { getCVTemplateById } from '../data/cv-templates/templates';
import { analyzeJobDescription, flattenCVText } from '../services/ai/aiService';

export interface ChecklistItem {
  id: string;
  category:
    | 'Contact Details'
    | 'Professional Summary'
    | 'Work Experience'
    | 'Education'
    | 'Skills'
    | 'Formatting'
    | 'Keyword Relevance'
    | 'Readability';
  label: string;
  status: 'pass' | 'warning';
  suggestion: string;
}

export function evaluateCVChecklist(cv: CVData): ChecklistItem[] {
  const template = getCVTemplateById(cv.settings.templateId);
  const allSkills = [
    ...cv.skills.technical,
    ...cv.skills.soft,
    ...cv.skills.tools,
    ...cv.skills.languages,
    ...cv.skills.other,
  ];
  const allBullets = cv.experience.flatMap((e) => [...e.responsibilities, ...e.achievements]).filter(Boolean);
  const hasMetrics = allBullets.some((b) => /\d+%|\$\d+|£\d+|€\d+|\b\d+\s*(users|clients|projects|team|hours|days|weeks|months|years|sales|tickets)\b/i.test(b));

  const items: ChecklistItem[] = [
    {
      id: 'contact',
      category: 'Contact Details',
      label: 'Essential contact info complete',
      status: cv.personal.fullName && cv.personal.email && cv.personal.phone ? 'pass' : 'warning',
      suggestion:
        cv.personal.fullName && cv.personal.email && cv.personal.phone
          ? 'Full name, email, and phone number are included.'
          : 'Add your full name, professional email address, and phone number.',
    },
    {
      id: 'summary',
      category: 'Professional Summary',
      label: 'Concise professional summary',
      status: cv.summary.trim().length >= 60 && cv.summary.trim().length <= 650 ? 'pass' : 'warning',
      suggestion:
        cv.summary.trim().length < 60
          ? 'Write a focused 2–4 line summary highlighting your experience and target role.'
          : cv.summary.trim().length > 650
          ? 'Consider trimming your summary so recruiters can scan it in seconds.'
          : 'Your summary length is balanced and scannable.',
    },
    {
      id: 'experience',
      category: 'Work Experience',
      label: 'Measurable achievements included',
      status: cv.experience.length > 0 && hasMetrics ? 'pass' : 'warning',
      suggestion:
        cv.experience.length === 0
          ? 'Add work experience, internships, or relevant projects.'
          : hasMetrics
          ? 'At least one bullet includes concrete metrics or measurable outcomes.'
          : 'Where accurate, add numbers, percentages, or concrete outcomes to show impact.',
    },
    {
      id: 'education',
      category: 'Education',
      label: 'Education details present',
      status: cv.education.length > 0 ? 'pass' : 'warning',
      suggestion:
        cv.education.length > 0
          ? 'Academic qualifications are clearly listed.'
          : 'Add your highest degree, diploma, or relevant qualification.',
    },
    {
      id: 'skills',
      category: 'Skills',
      label: 'Relevant skills section populated',
      status: allSkills.length >= 4 ? 'pass' : 'warning',
      suggestion:
        allSkills.length >= 4
          ? `${allSkills.length} skills listed across your profile.`
          : 'List at least 4–6 relevant technical, tool, or transferable skills.',
    },
    {
      id: 'formatting',
      category: 'Formatting',
      label: 'ATS-conscious template check',
      status: template.atsLevel === 'optimal' ? 'pass' : 'warning',
      suggestion: template.atsNote,
    },
    {
      id: 'readability',
      category: 'Readability',
      label: 'Scannable bullet length',
      status: allBullets.every((b) => b.length <= 240) ? 'pass' : 'warning',
      suggestion: allBullets.every((b) => b.length <= 240)
        ? 'Your experience bullet points are crisp and easy to scan.'
        : 'Split very long bullets (over ~2 lines) into shorter, punchy statements.',
    },
  ];

  if (cv.targetJobDescription?.trim()) {
    const analysis = analyzeJobDescription(cv.targetJobDescription, flattenCVText(cv));
    const ratio =
      analysis.extractedKeywords.length > 0
        ? analysis.presentInCV.length / analysis.extractedKeywords.length
        : 1;
    items.push({
      id: 'keywords',
      category: 'Keyword Relevance',
      label: 'Target job description alignment',
      status: ratio >= 0.45 ? 'pass' : 'warning',
      suggestion:
        analysis.missingKeywords.length > 0
          ? `Review missing terms you genuinely hold: ${analysis.missingKeywords.slice(0, 5).join(', ')}.`
          : 'Your CV reflects strong overlap with the keywords from the job description.',
    });
  } else {
    items.push({
      id: 'keywords',
      category: 'Keyword Relevance',
      label: 'Target job description check',
      status: 'warning',
      suggestion: 'Paste a job description in the AI & Job Match panel to inspect keyword alignment.',
    });
  }

  return items;
}
