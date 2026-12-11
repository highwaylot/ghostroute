import type { Chapter } from './chapters';

// Web security, taught as hardening: the learner gets one fake shop page
// with real, common weak spots and fixes them one at a time. Chapters
// follow where weak spots appear: forms, links, other people's code,
// what visitors type, and finally a safety net. Same writing standard as
// the other routes (docs/WRITING.md).
export const SEC_CHAPTERS: Chapter[] = [
  {
    id: 'start',
    title: 'your first fix',
    blurb:
      "Attackers look for weak spots. Defenders fix them first. You will fix a fake shop page. Only ever test things you own or have permission to test.",
  },
  {
    id: 'forms',
    title: 'safer forms',
    blurb:
      "A form is where visitors hand you emails and passwords. Each box and each setting can help an attacker or stop one.",
  },
  {
    id: 'links',
    title: 'safer links',
    blurb:
      "Links look simple. A few small settings decide who can touch your page, and where a visitor really ends up.",
  },
  {
    id: 'embeds',
    title: "other people's code",
    blurb:
      "Pages often pull in code and pages from other sites. You trust that code with your visitors, so limit what it can do.",
  },
  {
    id: 'input',
    title: 'what people type',
    blurb:
      "Never trust what people type. Treat it as plain text, never as code. And never leave secrets where visitors can read them.",
  },
  {
    id: 'policy',
    title: 'a safety net',
    blurb:
      "A policy is a last safety net. If something slips through, the browser can still refuse to run it.",
  },
];
