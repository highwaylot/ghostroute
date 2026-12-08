// The blog: friendly, hands-on posts for people starting to code. Each
// post is a list of blocks; "widget" blocks drop in something to play with
// (see components/blog). Same writing standard as the rest of the site
// (docs/WRITING.md), gated at grade 9 in scripts/copy-gate.ts.
//
// Text can use `backticks` for code. Nothing else is parsed.

export type BlogWidget = 'toolkit' | 'tryit' | 'myths' | 'language-quiz' | 'spot-the-bug' | 'error-decoder' | 'minutes' | 'plan30';

export type BlogBlock =
  | { kind: 'p'; text: string }
  | { kind: 'h2'; id: string; text: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'tip'; title: string; text: string }
  | { kind: 'widget'; widget: BlogWidget }
  | { kind: 'links'; title: string; items: { label: string; to: string }[] };

export type BlogPost = {
  slug: string;
  // The headline on the page.
  title: string;
  // The <title>: what people type into a search box, 60 characters at most.
  seoTitle: string;
  description: string;
  published: string;
  // The answer, before anything else.
  shortAnswer: string;
  blocks: BlogBlock[];
  sources?: { label: string; url: string }[];
};

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'what-you-need-to-start-coding',
    title: 'What do you need to start coding? Less than you think.',
    seoTitle: "What do you need to start coding? A beginner's checklist",
    description:
      'Everything you need to start coding, and all the things you don\'t. A friendly checklist, a tiny editor to try right now and a quiz to pick your first language.',
    published: '2026-12-08',
    shortAnswer:
      "A computer, a web browser and a place to type code. That's it. You don't need a fancy laptop, a head for math or any money. Everything else can wait until you need it.",
    blocks: [
      { kind: 'h2', id: 'the-list', text: 'The whole list fits on a sticky note' },
      {
        kind: 'p',
        text: 'People often think coding needs special gear. It does not. If you can read this page, you already have most of what you need. Tick off what you have.',
      },
      { kind: 'widget', widget: 'toolkit' },
      {
        kind: 'list',
        items: [
          'A computer. Any laptop or desktop works, even an old one. For web code, a Chromebook or a tablet is fine too.',
          'A web browser, like Chrome, Firefox, Edge or Safari. It is where your web code runs and where you test it.',
          'A place to type code. To begin, a site with a built-in editor is enough. Later you can get VS Code, which is free.',
        ],
      },
      { kind: 'h2', id: 'try-it', text: 'Write your first line of code, right here' },
      {
        kind: 'p',
        text: 'Change the words between the tags and watch the page on the right change with you. Then press "surprise me" to see what else a few tags can do.',
      },
      { kind: 'widget', widget: 'tryit' },
      {
        kind: 'p',
        text: 'You just wrote HTML, the language every web page is made of. The words in angle brackets, like `<h1>`, are tags. They tell the browser what each piece of text is.',
      },
      { kind: 'h2', id: 'myths', text: "Things you don't need (yet)" },
      { kind: 'p', text: 'Lots of people never start because of something they heard. Tap each card to see if it is true.' },
      { kind: 'widget', widget: 'myths' },
      { kind: 'h2', id: 'first-language', text: 'Pick your first language' },
      {
        kind: 'p',
        text: 'There is no wrong first language. The best one is the one that lets you make something you care about soon. Answer three quick questions.',
      },
      { kind: 'widget', widget: 'language-quiz' },
      { kind: 'h2', id: 'later', text: 'What to add later, when you need it' },
      {
        kind: 'list',
        items: [
          'VS Code, a free code editor, when you want to keep your work in files on your own computer.',
          'Git and GitHub, when you want to save every version of your work and share it with people.',
          'The terminal, when a guide asks you to run a command. A handful of commands goes a long way.',
          'A free host like GitHub Pages or Vercel, when you want your page online for anyone to see.',
        ],
      },
      { kind: 'h2', id: 'habits', text: 'What matters more than any tool' },
      {
        kind: 'list',
        items: [
          'Read the error message. It usually says what went wrong and on which line.',
          'Look things up. Every coder searches all day, so it is not cheating.',
          'Build small things you like. A page about your dog teaches more than ten tutorials.',
          'Do a little every day. Twenty minutes daily beats three hours once a week.',
        ],
      },
      {
        kind: 'tip',
        title: 'Getting stuck is the job',
        text: 'Every coder gets stuck many times a day, even experts. Being stuck means you are working on something just past what you know. That is exactly where learning happens.',
      },
      {
        kind: 'links',
        title: 'Where to go next',
        items: [
          { label: 'Start the free HTML course', to: '/html/website' },
          { label: 'How to read error messages', to: '/blog/how-to-read-error-messages' },
          { label: 'A 30-day plan, 20 minutes a day', to: '/blog/learn-to-code-20-minutes-a-day' },
        ],
      },
    ],
    sources: [
      { label: 'MDN, Learn web development', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development' },
      { label: 'VS Code, the free editor', url: 'https://code.visualstudio.com/' },
    ],
  },
  {
    slug: 'how-to-read-error-messages',
    title: "Error messages aren't scary. They're clues.",
    seoTitle: 'How to read an error message: a beginner\'s guide',
    description:
      'Error messages tell you what went wrong and where. Learn to read one in five steps, then play spot the bug and take a real JavaScript error apart.',
    published: '2026-12-08',
    shortAnswer:
      'An error message tells you what went wrong and where. Find the line number first, then read the first sentence. Fix the first error before the rest, because one mistake often causes many.',
    blocks: [
      { kind: 'h2', id: 'everyone', text: 'Every coder sees errors all day' },
      {
        kind: 'p',
        text: "When you start, an error feels like the computer telling you that you failed. It isn't. It is the computer telling you exactly where to look. Experts see errors all day. They just read them faster.",
      },
      { kind: 'h2', id: 'spot-the-bug', text: 'Warm up: spot the bug' },
      { kind: 'p', text: 'Each snippet has one mistake. Tap the line you think is wrong.' },
      { kind: 'widget', widget: 'spot-the-bug' },
      { kind: 'h2', id: 'decode', text: 'Take an error apart' },
      {
        kind: 'p',
        text: 'Here is a real error from JavaScript, the language that makes web pages interactive. It looks like a wall of words. Tap each piece to see what it means.',
      },
      { kind: 'widget', widget: 'error-decoder' },
      { kind: 'h2', id: 'routine', text: 'A five-step routine for any error' },
      {
        kind: 'list',
        items: [
          'Breathe. The error is information, not a grade.',
          'Find the line number and go to that line.',
          'Read the first sentence of the message slowly. Look for a name you typed.',
          'Check the line just before it too. A missing bracket often shows up one line late.',
          'Fix only the first error, then run it again. Many of the others will disappear.',
        ],
      },
      {
        kind: 'tip',
        title: 'HTML hardly ever shows errors',
        text: "Browsers try to guess what you meant, so broken HTML just looks wrong, with no message at all. That is why the tagsmiths editor counts unclosed tags for you as you type.",
      },
      {
        kind: 'p',
        text: 'Still stuck after the five steps? Copy the first line of the error and search for it. Thousands of people have seen the same one, and someone has explained it.',
      },
      {
        kind: 'links',
        title: 'Keep going',
        items: [
          { label: 'Practice: fix broken code in the solve puzzles', to: '/html/website/solve' },
          { label: 'What you need to start coding', to: '/blog/what-you-need-to-start-coding' },
          { label: 'Look up any tag in the reference', to: '/reference' },
        ],
      },
    ],
    sources: [{ label: 'MDN, ReferenceError: "x" is not defined', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Not_defined' }],
  },
  {
    slug: 'learn-to-code-20-minutes-a-day',
    title: 'Learn to code in 20 minutes a day',
    seoTitle: 'How to learn to code in 20 minutes a day: a 30-day plan',
    description:
      'Short daily practice beats long weekend sessions. See what 20 minutes a day adds up to. Then follow a free 30-day plan, from your first tag to a page online.',
    published: '2026-12-08',
    shortAnswer:
      'Short, daily practice beats long sessions once a week. Twenty minutes a day for 30 days is 10 hours. That is enough to build your first web page and put it online.',
    blocks: [
      { kind: 'h2', id: 'add-up', text: 'Small sessions add up fast' },
      { kind: 'p', text: 'Drag the slider to see what a little time each day turns into.' },
      { kind: 'widget', widget: 'minutes' },
      { kind: 'h2', id: 'why', text: 'Why little and often works' },
      {
        kind: 'p',
        text: 'Your brain keeps what you practice again after a gap. Researchers call this spaced practice, and it has been tested for over a hundred years. A review of hundreds of studies found it beats cramming for remembering things.',
      },
      {
        kind: 'p',
        text: "There is a simpler reason too. Twenty minutes is easy to find, so you actually do it. A three-hour session is easy to put off until next week.",
      },
      { kind: 'h2', id: 'plan', text: 'Your 30-day plan' },
      {
        kind: 'p',
        text: 'Tick off each day as you go. Your ticks stay in this browser, so you can come back tomorrow. Each day links to the page that helps with it.',
      },
      { kind: 'widget', widget: 'plan30' },
      {
        kind: 'tip',
        title: 'Missed a day?',
        text: 'Just do the next one. A plan is a map, not a test. Two days off in a row is the one thing to avoid, because that is how a habit quietly stops.',
      },
      {
        kind: 'links',
        title: 'Start today',
        items: [
          { label: 'Day 1: the HTML course', to: '/html/website' },
          { label: 'What you need to start coding', to: '/blog/what-you-need-to-start-coding' },
          { label: 'The HTML and CSS reference', to: '/reference' },
        ],
      },
    ],
    sources: [
      {
        label: 'Cepeda et al., "Distributed practice in verbal recall tasks" (2006)',
        url: 'https://doi.org/10.1037/0033-2909.132.3.354',
      },
    ],
  },
];

export const findPost = (slug: string) => BLOG_POSTS.find((p) => p.slug === slug);

// Words in a post, for "x min read" (about 220 words a minute, plus a
// minute for each thing to play with).
export function readMinutes(post: BlogPost): number {
  const words = [post.shortAnswer, ...post.blocks.flatMap((b) => ('text' in b ? [b.text] : 'items' in b ? b.items.map((i) => (typeof i === 'string' ? i : i.label)) : []))]
    .join(' ')
    .split(/\s+/).length;
  const widgets = post.blocks.filter((b) => b.kind === 'widget').length;
  return Math.max(2, Math.round(words / 220) + widgets);
}
