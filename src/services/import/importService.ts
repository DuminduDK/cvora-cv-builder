import type { CVData } from '../../types/cv';

export interface ParsedCVImport {
  rawText: string;
  fullName: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  summary: string;
  skills: string[];
  jsonCV?: CVData;
  warning?: string;
}

export async function parseUploadedCVFile(file: File): Promise<ParsedCVImport> {
  const lowerName = file.name.toLowerCase();

  // CVora JSON Backup
  if (lowerName.endsWith('.json')) {
    const text = await file.text();
    const parsed = JSON.parse(text) as CVData;
    if (parsed && parsed.personal && parsed.settings) {
      return {
        rawText: text,
        fullName: parsed.personal.fullName || '',
        email: parsed.personal.email || '',
        phone: parsed.personal.phone || '',
        linkedin: parsed.personal.linkedin || '',
        github: parsed.personal.github || '',
        summary: parsed.summary || '',
        skills: [...(parsed.skills?.technical || []), ...(parsed.skills?.tools || [])],
        jsonCV: parsed,
      };
    }
  }

  let extractedText = '';
  let warning: string | undefined;

  if (lowerName.endsWith('.txt') || lowerName.endsWith('.md')) {
    extractedText = await file.text();
  } else if (lowerName.endsWith('.pdf')) {
    const buffer = await file.arrayBuffer();
    const decoder = new TextDecoder('latin1');
    const raw = decoder.decode(buffer);
    // Extract readable parenthesized strings inside PDF text streams (best-effort client-side)
    const matches = raw.match(/\(([^()\\]{2,120})\)/g) || [];
    const cleaned = matches
      .map((m) => m.slice(1, -1))
      .filter((s) => /[a-zA-Z]{2,}/.test(s) && !/^(Type|Font|Filter|FlateDecode|Parent|MediaBox|Resources)/.test(s));
    extractedText = cleaned.join(' ');
    warning =
      extractedText.length < 40
        ? 'Limited text could be extracted from this PDF (it may be scanned or heavily compressed). You can paste your CV text below to populate fields accurately.'
        : 'Best-effort text extracted locally from PDF. Please review and adjust the fields carefully before importing—scanned PDFs may not extract accurately.';
  } else if (lowerName.endsWith('.docx')) {
    const buffer = await file.arrayBuffer();
    const decoder = new TextDecoder('utf-8', { fatal: false });
    const raw = decoder.decode(buffer);
    const xmlMatches = raw.match(/<w:t[^>]*>([^<]+)<\/w:t>/g) || [];
    extractedText = xmlMatches.map((tag) => tag.replace(/<[^>]+>/g, '')).join(' ');
    warning =
      extractedText.length < 40
        ? 'This DOCX uses compressed XML streams that require manual review. Please paste your CV text below to populate fields cleanly.'
        : 'Best-effort text extracted locally from DOCX. Please verify all fields before importing.';
  } else {
    extractedText = await file.text();
  }

  return extractFieldsFromText(extractedText, warning);
}

export function extractFieldsFromText(rawText: string, warning?: string): ParsedCVImport {
  const emailMatch = rawText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = rawText.match(/(\+?\d{1,3}[\s.-]?)?(\(?\d{2,4}\)?[\s.-]?)?\d{3,4}[\s.-]?\d{3,4}/);
  const linkedinMatch = rawText.match(/(linkedin\.com\/in\/[a-zA-Z0-9-_%]+)/i);
  const githubMatch = rawText.match(/(github\.com\/[a-zA-Z0-9-_%]+)/i);

  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const candidateName =
    lines.find((l) => l.length >= 3 && l.length <= 45 && !l.includes('@') && !/\d{3}/.test(l) && /^[A-Za-z\s.'-]+$/.test(l)) ||
    '';

  const summaryBlock = lines
    .filter((l) => l.length > 60)
    .slice(0, 2)
    .join(' ');

  return {
    rawText,
    fullName: candidateName,
    email: emailMatch ? emailMatch[0] : '',
    phone: phoneMatch ? phoneMatch[0].trim() : '',
    linkedin: linkedinMatch ? linkedinMatch[1] : '',
    github: githubMatch ? githubMatch[1] : '',
    summary: summaryBlock.slice(0, 450),
    skills: [],
    warning,
  };
}
