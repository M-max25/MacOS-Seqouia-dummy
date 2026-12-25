export interface PagesTemplate {
  id: 'blank' | 'report' | 'resume' | 'letter';
  name: string;
  subtitle: string;
  accent: string;
  defaultTitle: string;
  html: string;
}

export const PAGES_TEMPLATES: PagesTemplate[] = [
  {
    id: 'blank',
    name: 'Blank',
    subtitle: 'Clean empty page',
    accent: '#FF9500',
    defaultTitle: 'Untitled Document',
    html: '<p>Start writing your document...</p>',
  },
  {
    id: 'report',
    name: 'Report',
    subtitle: 'Executive & quarterly layout',
    accent: '#0A84FF',
    defaultTitle: 'Q4 Product Strategy Report',
    html: `<h1>Q4 Product Strategy Report</h1>
<p><strong>Prepared by Alex · December 2026</strong></p>
<h2>Executive Summary</h2>
<p>Our desktop environment initiative delivered measurable gains across interaction latency, visual craft, and suite completeness. The introduction of Pages, Numbers, and Keynote gives teams a unified document workflow directly inside the workspace.</p>
<h2>Key Highlights</h2>
<p>• Window compositing and spring animations now settle smoothly under 200ms.<br/>• Real-time formula evaluation powers live financial modeling and charts.<br/>• Interactive presentations transition seamlessly in full-window Play Mode.</p>`,
  },
  {
    id: 'resume',
    name: 'Resume',
    subtitle: 'Modern editorial curriculum',
    accent: '#30D158',
    defaultTitle: 'Alex — Resume',
    html: `<h1>Alex</h1>
<p><strong>Senior Product Engineer · San Francisco, CA</strong></p>
<h2>Experience</h2>
<p><strong>Staff Frontend Engineer, Horizon Systems (2023–Present)</strong><br/>Led interface architecture for collaborative creative tools, driving crisp 60fps windowing, accessible controls, and modular TypeScript libraries.</p>
<p><strong>Design Technologist, Northwind Labs (2020–2023)</strong><br/>Built cross-platform design systems and interactive prototyping suites used by 40+ product teams.</p>
<h2>Skills</h2>
<p>TypeScript · React · Interface Design Systems · Motion Physics · Web Audio · Data Visualization</p>`,
  },
  {
    id: 'letter',
    name: 'Letter',
    subtitle: 'Formal correspondence',
    accent: '#BF5AF2',
    defaultTitle: 'Project Update Letter',
    html: `<p>December 18, 2026</p>
<p>Dear Team,</p>
<p>Thank you for your thoughtful collaboration throughout this release cycle. The new productivity suite—spanning long-form writing, structured spreadsheets, and animated presentations—brings our workspace vision together with remarkable clarity.</p>
<p>Please review the updated templates and share any feedback before Friday afternoon so we can finalize our launch notes.</p>
<p>Warm regards,<br/><strong>Alex</strong></p>`,
  },
];

export function stripHtmlToText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|h1|h2|h3|li|div)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function countWordsAndChars(plainText: string): {
  words: number;
  chars: number;
} {
  const normalized = plainText.trim();
  const words = normalized ? normalized.split(/\s+/).filter(Boolean).length : 0;
  return { words, chars: plainText.length };
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildExportHtml(
  title: string,
  bodyHtml: string,
  options: {
    fontFamily: string;
    fontSize: number;
    lineHeight: number;
    textAlign: string;
    textColor: string;
  }
): string {
  const safeTitle = escapeHtml(title || 'Untitled Document');
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${safeTitle}</title>
  <style>
    body {
      max-width: 720px;
      margin: 48px auto;
      padding: 0 24px;
      font-family: ${options.fontFamily};
      font-size: ${options.fontSize}px;
      line-height: ${options.lineHeight};
      text-align: ${options.textAlign};
      color: ${options.textColor};
      background: #ffffff;
    }
    h1 { font-size: 1.9em; margin: 0 0 0.5em; }
    h2 { font-size: 1.25em; margin: 1.2em 0 0.4em; }
    p { margin: 0 0 0.85em; }
  </style>
</head>
<body>
${bodyHtml}
</body>
</html>`;
}
