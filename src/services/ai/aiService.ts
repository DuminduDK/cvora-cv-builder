import type { CVData } from '../../types/cv';
import type { CoverLetterData, CoverLetterTone } from '../../types/coverLetter';

export interface JobDescriptionAnalysis {
  extractedKeywords: string[];
  presentInCV: string[];
  missingKeywords: string[];
  suggestedSkills: string[];
  qualificationHighlights: string[];
  improvements: string[];
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'this', 'with', 'from', 'your', 'will', 'have', 'has', 'are', 'our',
  'you', 'not', 'but', 'all', 'can', 'who', 'was', 'were', 'been', 'their', 'they', 'them', 'what',
  'when', 'where', 'which', 'about', 'into', 'more', 'other', 'such', 'only', 'also', 'than', 'then',
  'most', 'some', 'over', 'both', 'each', 'work', 'working', 'role', 'team', 'company', 'ability',
  'strong', 'excellent', 'good', 'experience', 'years', 'year', 'using', 'used', 'skills', 'skill',
  'including', 'within', 'across', 'support', 'ensure', 'help', 'make', 'join', 'looking', 'ideal',
  'candidate', 'required', 'preferred', 'responsibilities', 'qualifications', 'must', 'plus', 'well',
  'high', 'level', 'based', 'time', 'full', 'part', 'new', 'day', 'like', 'need', 'able', 'every',
]);

const KNOWN_SKILLS = [
  'javascript', 'typescript', 'react', 'node.js', 'python', 'java', 'sql', 'postgresql', 'mysql',
  'mongodb', 'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'git', 'ci/cd', 'rest api', 'graphql',
  'agile', 'scrum', 'jira', 'figma', 'excel', 'power bi', 'tableau', 'salesforce', 'hubspot',
  'seo', 'google analytics', 'project management', 'stakeholder management', 'data analysis',
  'product management', 'ux design', 'ui design', 'communication', 'leadership', 'problem solving',
  'accounting', 'financial modeling', 'budgeting', 'forecasting', 'audit', 'compliance', 'sap',
  'autocad', 'solidworks', 'lean', 'six sigma', 'nursing', 'patient care', 'clinical', 'html', 'css',
  'tailwind', 'next.js', 'devops', 'terraform', 'linux', 'testing', 'qa', 'automation', 'crm',
  'copywriting', 'content strategy', 'social media', 'marketing', 'negotiation', 'sales',
];

const WEAK_OPENERS: Record<string, string> = {
  'helped with': 'Supported',
  'responsible for': 'Managed',
  'worked on': 'Delivered',
  'did': 'Executed',
  'made': 'Created',
  'was in charge of': 'Directed',
  'assisted in': 'Contributed to',
  'handled': 'Oversaw',
  'got': 'Achieved',
};

function cleanSpaces(text: string): string {
  return text.replace(/\s+/g, ' ').replace(/\s+([.,;!?])/g, '$1').trim();
}

function capitalizeSentence(text: string): string {
  const trimmed = cleanSpaces(text);
  if (!trimmed) return '';
  const first = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
  return /[.!?]$/.test(first) ? first : `${first}.`;
}

/**
 * Optional external endpoint integration (no API key is ever bundled in frontend code).
 * If VITE_AI_API_ENDPOINT is configured, requests can route through a secure serverless proxy.
 * Otherwise, local structured writing assistance runs seamlessly offline.
 */
async function tryExternalAI(action: string, payload: Record<string, unknown>): Promise<string | null> {
  const endpoint = import.meta.env.VITE_AI_API_ENDPOINT as string | undefined;
  if (!endpoint) return null;
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, payload }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { result?: string };
    return typeof data.result === 'string' && data.result.trim() ? data.result.trim() : null;
  } catch {
    return null;
  }
}

export async function generateSummaryFromCV(cv: CVData): Promise<string> {
  const external = await tryExternalAI('generate_summary', {
    jobTitle: cv.personal.jobTitle,
    experienceCount: cv.experience.length,
    skills: [...cv.skills.technical, ...cv.skills.tools, ...cv.skills.soft].slice(0, 8),
    latestRole: cv.experience[0]?.jobTitle,
    latestCompany: cv.experience[0]?.company,
  });
  if (external) return external;

  const title = cv.personal.jobTitle || cv.experience[0]?.jobTitle || 'Professional';
  const topSkills = [...cv.skills.technical, ...cv.skills.tools, ...cv.skills.soft]
    .filter(Boolean)
    .slice(0, 4);
  const degree = cv.education[0]?.degree;
  const latestCompany = cv.experience[0]?.company;

  const sentences: string[] = [];
  if (topSkills.length > 0) {
    sentences.push(
      `${title} with hands-on experience in ${topSkills.join(', ')}.`
    );
  } else {
    sentences.push(
      `${title} focused on delivering reliable, high-quality outcomes in collaborative environments.`
    );
  }

  if (latestCompany) {
    sentences.push(
      `Brings practical background from ${latestCompany}, contributing to streamlined workflows and measurable team results.`
    );
  } else if (degree) {
    sentences.push(
      `Academic foundation in ${degree} combined with strong analytical and communication strengths.`
    );
  }

  sentences.push(
    'Seeking to apply these strengths in a role focused on continuous improvement and meaningful impact.'
  );

  return sentences.join(' ');
}

export async function improveSummary(
  currentSummary: string,
  mode: 'improve' | 'shorten' | 'professional' | 'adapt',
  jobDescription?: string
): Promise<string> {
  const external = await tryExternalAI(`summary_${mode}`, { currentSummary, jobDescription });
  if (external) return external;

  const base = cleanSpaces(currentSummary);
  if (!base) return '';

  if (mode === 'shorten') {
    const parts = base.split(/(?<=[.!?])\s+/).filter(Boolean);
    return parts.slice(0, 2).join(' ');
  }

  if (mode === 'professional') {
    let polished = base
      .replace(/\bI am a\b/gi, '')
      .replace(/\bI have\b/gi, 'With')
      .replace(/\bI've\b/gi, 'Experienced with')
      .replace(/\breally good at\b/gi, 'skilled in')
      .replace(/\bgood at\b/gi, 'proficient in')
      .replace(/\bhard working\b/gi, 'dedicated')
      .replace(/\bteam player\b/gi, 'collaborative professional');
    return capitalizeSentence(polished);
  }

  if (mode === 'adapt' && jobDescription?.trim()) {
    const analysis = analyzeJobDescription(jobDescription, '');
    const relevant = analysis.extractedKeywords.slice(0, 3);
    if (relevant.length > 0 && !relevant.every((k) => base.toLowerCase().includes(k.toLowerCase()))) {
      return `${capitalizeSentence(base)} Core focus aligned with ${relevant.join(', ')}.`;
    }
    return capitalizeSentence(base);
  }

  return capitalizeSentence(base);
}

export function improveBulletPoint(bullet: string): string {
  let text = cleanSpaces(bullet).replace(/^[-•*]\s*/, '');
  if (!text) return '';

  const lower = text.toLowerCase();
  for (const [weak, strong] of Object.entries(WEAK_OPENERS)) {
    if (lower.startsWith(weak)) {
      text = `${strong}${text.slice(weak.length)}`;
      break;
    }
  }

  return capitalizeSentence(text);
}

export function analyzeJobDescription(jobDescription: string, cvText: string): JobDescriptionAnalysis {
  const jdLower = jobDescription.toLowerCase();
  const cvLower = cvText.toLowerCase();

  const foundKnown = KNOWN_SKILLS.filter((skill) => {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i').test(jdLower);
  });

  // Frequency-based keyword extraction for domain terms
  const tokens = jdLower
    .replace(/[^a-z0-9+#./\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));

  const counts = new Map<string, number>();
  for (const token of tokens) {
    counts.set(token, (counts.get(token) || 0) + 1);
  }

  const freqTerms = Array.from(counts.entries())
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([word]) => word);

  const combinedKeywords = Array.from(new Set([...foundKnown, ...freqTerms]))
    .slice(0, 18)
    .map((k) => (k.length <= 4 ? k.toUpperCase() : k.charAt(0).toUpperCase() + k.slice(1)));

  const presentInCV = combinedKeywords.filter((k) => cvLower.includes(k.toLowerCase()));
  const missingKeywords = combinedKeywords.filter((k) => !cvLower.includes(k.toLowerCase()));

  const qualificationHighlights = jobDescription
    .split(/\n|[.!?]/)
    .map((s) => s.trim())
    .filter((s) => /bachelor|master|degree|diploma|certified|certification|license|years? of|experience (in|with)|proficiency|fluent/i.test(s))
    .slice(0, 4);

  const improvements: string[] = [];
  if (missingKeywords.length > 0) {
    improvements.push(
      `Consider naturally incorporating truthful keywords you genuinely have experience with: ${missingKeywords.slice(0, 5).join(', ')}.`
    );
  }
  if (!/\d+%|\$\d+|£\d+|€\d+|\d+\+/.test(cvText)) {
    improvements.push('Add measurable figures (percentages, volumes, budgets, or time saved) where accurate to strengthen your bullet points.');
  }
  if (qualificationHighlights.length > 0) {
    improvements.push('Ensure any required qualifications or certifications you hold are clearly visible in Education or Certifications.');
  }
  if (improvements.length === 0) {
    improvements.push('Your CV already reflects many key terms from this job description. Review formatting and readability before exporting.');
  }

  return {
    extractedKeywords: combinedKeywords,
    presentInCV,
    missingKeywords,
    suggestedSkills: missingKeywords.slice(0, 8),
    qualificationHighlights,
    improvements,
  };
}

export function flattenCVText(cv: CVData): string {
  const parts: string[] = [
    cv.personal.fullName,
    cv.personal.jobTitle,
    cv.summary,
    ...cv.experience.flatMap((e) => [e.jobTitle, e.company, ...e.responsibilities, ...e.achievements]),
    ...cv.education.flatMap((ed) => [ed.degree, ed.institution, ed.coursework, ed.additionalInfo]),
    ...cv.skills.technical,
    ...cv.skills.soft,
    ...cv.skills.tools,
    ...cv.skills.languages,
    ...cv.skills.other,
    ...cv.projects.flatMap((p) => [p.name, p.role, p.description, ...p.highlights]),
    ...cv.certifications.flatMap((c) => [c.name, c.issuer]),
    ...cv.internships.flatMap((i) => [i.jobTitle, i.company, ...i.responsibilities, ...i.achievements]),
  ];
  return parts.filter(Boolean).join(' ');
}

export async function generateCoverLetterDraft(
  letter: CoverLetterData,
  tone: CoverLetterTone = letter.tone
): Promise<string[]> {
  const external = await tryExternalAI('generate_cover_letter', {
    jobTitle: letter.jobTitle,
    companyName: letter.companyName,
    experienceSummary: letter.experienceSummary,
    keySkills: letter.keySkills,
    achievements: letter.achievements,
    reasonForApplying: letter.reasonForApplying,
    tone,
  });
  if (external) {
    return external.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  }

  const role = letter.jobTitle || 'the advertised position';
  const company = letter.companyName || 'your organization';
  const skills = letter.keySkills ? letter.keySkills.trim() : '';
  const exp = letter.experienceSummary ? cleanSpaces(letter.experienceSummary) : '';
  const ach = letter.achievements ? cleanSpaces(letter.achievements) : '';
  const reason = letter.reasonForApplying ? cleanSpaces(letter.reasonForApplying) : '';

  const openingByTone: Record<CoverLetterTone, string> = {
    professional: `I am writing to express my interest in the ${role} position at ${company}.`,
    confident: `I am excited to apply for the ${role} role at ${company}, where I can contribute strong execution and measurable results.`,
    enthusiastic: `I was delighted to see the opening for ${role} at ${company} and would love the opportunity to bring my energy and experience to your team.`,
    formal: `Please accept this letter as my formal application for the ${role} position at ${company}.`,
    concise: `I am applying for the ${role} role at ${company}.`,
  };

  const p1Parts = [openingByTone[tone]];
  if (exp) {
    p1Parts.push(capitalizeSentence(exp));
  }

  const p2Parts: string[] = [];
  if (ach) {
    p2Parts.push(`A highlight of my background includes: ${ach.replace(/\.$/, '')}.`);
  }
  if (skills) {
    p2Parts.push(`My core strengths span ${skills.replace(/\.$/, '')}, which align directly with the responsibilities of this role.`);
  }
  if (p2Parts.length === 0) {
    p2Parts.push(
      `Throughout my background, I have focused on clear communication, dependable delivery, and continuous improvement to support team goals.`
    );
  }

  const p3Parts: string[] = [];
  if (reason) {
    p3Parts.push(capitalizeSentence(reason));
  } else {
    p3Parts.push(`I would welcome the opportunity to contribute to ${company}'s goals and collaborate closely with your team.`);
  }
  p3Parts.push(
    tone === 'formal'
      ? 'Thank you for your time and consideration. I look forward to the opportunity to discuss my application in further detail.'
      : 'Thank you for considering my application. I would appreciate the opportunity to discuss how my background can support your team.'
  );

  if (tone === 'concise') {
    return [
      `${openingByTone.concise} ${exp ? capitalizeSentence(exp) : ''}`.trim(),
      `${ach ? `Key achievement: ${ach.replace(/\.$/, '')}. ` : ''}${skills ? `Relevant skills: ${skills.replace(/\.$/, '')}.` : ''}`.trim() || p2Parts[0],
      `Thank you for your consideration. I look forward to speaking with you regarding this opportunity.`,
    ];
  }

  return [p1Parts.join(' '), p2Parts.join(' '), p3Parts.join(' ')];
}

export function adjustCoverLetterLength(paragraphs: string[], mode: 'shorten' | 'expand'): string[] {
  if (mode === 'shorten') {
    return paragraphs
      .map((p) => {
        const sentences = p.split(/(?<=[.!?])\s+/).filter(Boolean);
        return sentences.slice(0, 2).join(' ');
      })
      .filter(Boolean);
  }

  return paragraphs.map((p, idx) => {
    if (idx === 1 && p.length < 320) {
      return `${p} I consistently prioritize clear documentation, stakeholder alignment, and pragmatic problem-solving so projects stay on schedule and deliver lasting value.`;
    }
    return p;
  });
}

export function polishGrammar(paragraphs: string[]): string[] {
  return paragraphs.map((p) => capitalizeSentence(p));
}
