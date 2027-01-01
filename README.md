# CVora — International CV & Cover Letter Builder

> **Your Career. Your Next Chapter.**  
> Website: [freecvsite.cv](https://freecvsite.cv)

A modern, responsive, privacy-first international CV and cover letter builder built with **React**, **TypeScript**, **Tailwind CSS v4**, and **jsPDF**. Create ATS-friendly CVs and matching cover letters tailored to job markets around the world — **no account required**.

---

## Key Features

- **Interactive Multi-Step CV Builder** with desktop split view (editor + live preview) and mobile Editor/Preview toggle
- **15 Distinct CV Templates** covering Classic Professional, Modern Professional, Minimalist, Corporate Executive, Graduate, Student, Technology, Creative, Academic, Management, Finance, Healthcare, Marketing, Engineering, and International layouts
- **8 Matching Cover Letter Templates** with one-click *Import from CV* and *Match Active CV Style*
- **Country-Specific Guidance (19+ Markets + Global)** including UK, US, Canada, Australia, New Zealand, Germany, France, Ireland, Netherlands, Switzerland, Singapore, UAE, India, Sri Lanka, Japan, South Korea, Sweden, Norway, and Denmark — with inline SVG flags
- **Template-Matched Text-Selectable PDF Export** (`A4` & `US Letter`) plus exact CSS `@media print` output
- **Local-First Privacy** — drafts auto-save in browser `localStorage` with multi-draft management, duplication, JSON backup/restore, and one-click local data clearing
- **Optional Writing Assistance & ATS Checklist** — works completely offline with no API keys exposed in the frontend

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router, Lucide Icons
- **PDF Generation:** `jspdf` (vector, text-selectable, template-matched) + CSS `@media print`

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start local development server
npm run dev

# 3. Type-check and build for production
npm run build

# 4. Preview the production build
npm run preview
```

---

## Project Structure

```text
├── public/                  # favicon.svg, robots.txt, sitemap.xml
├── src/
│   ├── components/          # Shared UI, Logo, Flags, Navbar, Footer, Builder modals
│   ├── context/             # CVContext (state, undo/redo, auto-save, toasts)
│   ├── data/                # Country guides, templates metadata, FAQ, sample CV
│   ├── pages/               # Homepage, Builder, Cover Letter, Guides, 404, Legal
│   ├── services/            # Local storage, AI assistant, PDF export, CV import
│   ├── templates/           # 15 CV & 8 cover letter renderers
│   ├── types/               # TypeScript models
│   └── utils/               # ATS checklist, country labels, i18n
└── README.md
```

---

## Credits

Developed by **[Web Mindr](https://webmindr.com)**.
