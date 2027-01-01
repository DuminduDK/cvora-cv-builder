export interface FAQItem {
  category: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FAQItem[] = [
  {
    category: 'ATS & Formatting',
    question: 'What makes a CV or resume ATS-friendly?',
    answer:
      'Applicant Tracking Systems (ATS) scan text linearly. ATS-friendly CVs use clean selectable text, standard section headings (like Work Experience, Education, Skills), clear reverse-chronological dates, and minimal decorative graphics. CVora marks every template with its ATS compatibility level and offers a dedicated single-column ATS-Friendly category.',
  },
  {
    category: 'ATS & Formatting',
    question: 'Does a high ATS checklist score guarantee an interview?',
    answer:
      'No tool can guarantee an interview or job offer. CVora provides a practical quality checklist and job-description keyword suggestions to help improve clarity, readability, and relevance—never fabricated scores or guarantees.',
  },
  {
    category: 'CV vs Resume',
    question: 'What is the difference between a CV and a Resume?',
    answer:
      'In the United States and Canada, a "resume" is a concise 1–2 page summary of relevant work history and achievements, while a "CV" is typically reserved for academic or research roles. In the UK, Ireland, New Zealand, Europe, and many international markets, "CV" is the standard term for a 2-page professional application document.',
  },
  {
    category: 'Country Formats',
    question: 'Are country-specific formats legally mandatory?',
    answer:
      'No. Country guidance inside CVora reflects common hiring-market conventions and employer expectations—for example, avoiding photos in the UK/US or noting optional photo norms in Germany. Always prioritize instructions specified directly by the employer or job posting.',
  },
  {
    category: 'PDF Downloads',
    question: 'Are downloaded PDFs text-selectable and print-ready?',
    answer:
      'Yes. CVora supports both A4 and US Letter page sizes with clean CSS print-to-PDF rendering and direct text-selectable PDF export. This ensures crisp typography, proper multi-page breaks, and readable text instead of blurry screenshots.',
  },
  {
    category: 'Privacy & Storage',
    question: 'Where is my CV information stored?',
    answer:
      'Your CV and cover letter drafts are stored locally inside your own browser using localStorage. CVora does not require an account, does not ask for your email, and does not send your personal CV data to a cloud database.',
  },
  {
    category: 'Privacy & Storage',
    question: 'Is browser storage permanent?',
    answer:
      'No. Clearing your browser data, using private/incognito mode, or switching devices will remove local drafts. You can download a JSON backup or export your finished PDF at any time, and you can permanently clear all local drafts from inside the builder.',
  },
  {
    category: 'Cover Letters',
    question: 'Can I create a cover letter that matches my CV?',
    answer:
      'Yes. CVora includes 8 cover letter templates designed to visually match your CV styling, colors, and typography. You can also import your personal details and achievements straight from your active CV draft in one click.',
  },
  {
    category: 'Free Usage',
    question: 'Is CVora free to use without registration?',
    answer:
      'Yes. You can create, edit, customize templates, save multiple local drafts, and export your CV and cover letter without creating an account or paying a subscription.',
  },
  {
    category: 'AI Assistance',
    question: 'Does the CV builder work without AI?',
    answer:
      'Yes. Every editing, template, country guidance, preview, and PDF export feature works completely independently. Optional writing assistance works locally out of the box using structured templates and keyword analysis—without exposing private API keys or fabricating your experience.',
  },
];
