import type { Accent, IconName } from '@shimanto/ui';
import type { GuideBlock } from './guides';

/**
 * "Start here": one page a buyer can follow from the download to a first video, in the AI app
 * they already use. Written for people who have never opened a terminal.
 */

/** A guide block, plus the two pieces only this page has. */
export type StartBlock =
  | GuideBlock
  /** A button. `{portal}` in the href becomes the customer portal's address. */
  | { kind: 'link'; label: string; href: string; icon: IconName }
  /** The Claude / Codex / Antigravity tabs. */
  | { kind: 'platforms' };

export interface StartStep {
  id: string;
  title: string;
  icon: IconName;
  tone: Accent;
  lead: string;
  blocks: StartBlock[];
}

export interface StartPlatform {
  id: 'claude' | 'codex' | 'antigravity';
  name: string;
  /** "Claude", "ChatGPT", "Google": the account it runs on. */
  by: string;
  /** Which plan it needs, in a few words. */
  plan: string;
  /** Free accounts work (true) or not (false). */
  free: boolean;
  steps: string[];
  tip?: string;
  link: { label: string; href: string };
}

export interface StartCopy {
  meta: { title: string; description: string };
  hero: {
    badge: string;
    title: string;
    rest: string;
    intro: string;
    time: string;
    /** Above the three AI app logos. */
    worksWith: string;
  };
  sections: Array<{ href: string; label: string; icon: IconName }>;
  toc: string;
  copy: string;
  copied: string;
  promptFor: string;
  /** Labels on the platform tabs. */
  platforms: {
    label: string;
    plan: string;
    freeOk: string;
    freeNo: string;
    items: StartPlatform[];
  };
  steps: StartStep[];
  /** Words inside the drawn pictures next to each step. */
  visuals: StartVisuals;
  help: { title: string; body: string; guides: string };
}

export interface StartVisuals {
  download: { from: string; subject: string; downloads: string; download: string; version: string };
  unzip: { where: string };
  app: { openFolder: string; placeholder: string };
  setup: {
    ask: string;
    question: string;
    yes: string;
    checks: string[];
    ready: string;
  };
  page: {
    name: string;
    initial: string;
    rows: Array<[string, string]>;
    ready: string;
  };
  video: { title: string; steps: string[]; final: string; exported: string; tags: string[] };
  daily: { ideas: Array<{ title: string; why: string }>; pick: string };
}

const setupPrompt = `Set up Content OS in this folder.

This folder is Content OS. If you only see a content-os zip or a content-os folder here, unzip it and move everything from inside content-os into this folder first.

1. Check Node.js 22+, pnpm, Git and FFmpeg. Install what's missing after I say yes.
2. Run pnpm install, then pnpm exec playwright install chromium.
3. Copy .env.example to .env.local.
4. Run pnpm cos doctor and fix everything it flags.
5. Start the Studio with pnpm dev and give me the link.

Explain each step in one short, simple line. Ask before anything that needs my password or costs money.`;

export const startEn: StartCopy = {
  meta: {
    title: 'Start here: set up Content OS and make your first video',
    description:
      'Step by step, for beginners: download and unzip Content OS, open it in Claude, Codex (ChatGPT) or Antigravity (Gemini), paste one prompt, set up your page and make your first video.',
  },
  hero: {
    badge: 'Start here',
    title: 'From download',
    rest: 'to your first video.',
    intro:
      'Seven steps, no coding. Pick the AI app you already use, copy the prompts, and Content OS does the rest.',
    time: 'About 30 minutes, most of it waiting',
    worksWith: 'Works in',
  },
  sections: [
    { href: '#download', label: 'Download', icon: 'download' },
    { href: '#open', label: 'Your AI', icon: 'monitor' },
    { href: '#setup', label: 'Set up', icon: 'spark' },
    { href: '#video', label: 'Video', icon: 'video' },
  ],
  toc: 'Steps',
  copy: 'Copy',
  copied: 'Copied',
  promptFor: 'Paste into Claude, Codex or Antigravity',
  platforms: {
    label: 'Which AI app do you use?',
    plan: 'Plan you need',
    freeOk: 'Free account works',
    freeNo: 'Not on the free plan',
    items: [
      {
        id: 'claude',
        name: 'Claude',
        by: 'Claude',
        plan: 'Claude Pro or higher',
        free: false,
        steps: [
          'Install the Claude desktop app and sign in.',
          'Open the Code tab at the top.',
          'Under the message box, choose Local, then Open folder…, and pick the content-os folder.',
          'Type in the message box: that’s where you paste the prompts below.',
        ],
        tip: 'On Windows, install Git for Windows first (git-scm.com), then restart the Claude app. VS Code with the Claude Code extension works the same way.',
        link: { label: 'Get the Claude app', href: 'https://claude.com/download' },
      },
      {
        id: 'codex',
        name: 'Codex',
        by: 'ChatGPT',
        plan: 'ChatGPT Plus or higher',
        free: false,
        steps: [
          'Install the Codex app from OpenAI (Mac or Windows) and sign in with your ChatGPT account.',
          'Choose a project folder: pick the content-os folder. On Windows: Add new project, or Ctrl+O.',
          'Type in the message box: that’s where you paste the prompts below.',
        ],
        tip: 'ChatGPT Free can try Codex in the desktop app, but its limits are small: fine for a test, not for daily videos.',
        link: { label: 'Get the Codex app', href: 'https://developers.openai.com/codex/app' },
      },
      {
        id: 'antigravity',
        name: 'Antigravity',
        by: 'Google (Gemini)',
        plan: 'A free Google account',
        free: true,
        steps: [
          'Install Google Antigravity and sign in with your Google account.',
          'Open the content-os folder (File → Open Folder).',
          'Start a conversation with the agent: that’s where you paste the prompts below.',
        ],
        tip: 'Free accounts get a weekly limit. A Google AI Pro plan raises it.',
        link: { label: 'Get Antigravity', href: 'https://antigravity.google' },
      },
    ],
  },
  steps: [
    {
      id: 'download',
      title: 'Download Content OS',
      icon: 'download',
      tone: 'signal',
      lead: 'It’s in your account, ready once your payment is confirmed.',
      blocks: [
        {
          kind: 'steps',
          items: [
            'Open your account. Type your email: we send you a 6-digit code, no password needed.',
            'Go to Downloads and download Content OS. It’s a zip file named content-os-….zip.',
          ],
        },
        { kind: 'link', label: 'Open my account', href: '{portal}/downloads', icon: 'download' },
        {
          kind: 'tip',
          text: 'No email from us? Look in Spam and Promotions, and search your inbox for “shimanto”.',
        },
      ],
    },
    {
      id: 'unzip',
      title: 'Unzip it',
      icon: 'archive',
      tone: 'idea',
      lead: 'One folder, named content-os.',
      blocks: [
        {
          kind: 'table',
          head: ['Computer', 'What to do'],
          rows: [
            ['Mac', 'Double-click the zip. A content-os folder appears next to it.'],
            ['Windows', 'Right-click the zip → Extract All → Extract.'],
          ],
        },
        {
          kind: 'tip',
          text: 'Move the content-os folder somewhere simple, like Documents. Keep it out of iCloud, OneDrive and Google Drive folders: syncing slows it down.',
        },
      ],
    },
    {
      id: 'open',
      title: 'Open the folder in your AI',
      icon: 'monitor',
      tone: 'build',
      lead: 'Use the one you already pay for. All three follow the same Content OS rules.',
      blocks: [{ kind: 'platforms' }],
    },
    {
      id: 'setup',
      title: 'Paste the setup prompt',
      icon: 'spark',
      tone: 'spark',
      lead: 'Your AI installs everything and starts the Studio.',
      blocks: [
        { kind: 'prompt', label: 'Setup prompt', text: setupPrompt },
        {
          kind: 'steps',
          items: [
            'It checks your computer and asks before installing each tool. Say yes.',
            'If your computer asks for its password, type it yourself.',
            'It takes 10 to 20 minutes. Let it run.',
            'At the end it gives you a link like localhost:3000/studio. Open it in your browser: that’s your Studio.',
          ],
        },
        {
          kind: 'tip',
          text: 'You can talk to it in Bangla or English. If anything stops, just say what you see.',
        },
      ],
    },
    {
      id: 'page',
      title: 'Set up your page',
      icon: 'palette',
      tone: 'create',
      lead: 'A page is one brand or channel. It learns your voice, colours and audience once.',
      blocks: [
        {
          kind: 'p',
          text: 'Have these ready: your brand or channel name, your logo, two or three colours, who you make content for, and the language.',
        },
        {
          kind: 'prompt',
          label: 'Page prompt',
          text: 'Make a new Content OS page for my brand.\n\nName: <your brand>\nLanguage: <Bangla or English>\nMain platform: <Facebook, YouTube, Instagram or TikTok>\nLogo and photos: <the folder they are in>\n\nAsk me one question at a time about my audience, my voice, what I offer and my rules. Then set up the brand kit and show me the page in the Studio.',
        },
        {
          kind: 'tip',
          text: 'Making content for several brands? Make one page each. Pages never mix.',
        },
      ],
    },
    {
      id: 'video',
      title: 'Make your first video',
      icon: 'video',
      tone: 'signal',
      lead: 'Script, scenes, render and checks, from one message.',
      blocks: [
        {
          kind: 'prompt',
          label: 'Video prompt',
          text: 'Make a 45-second Reel for my page <page name> about <your topic>.\n\nWrite the script in my voice, pick a format that fits, build the scenes, render it, and check the timing and the audio. Then tell me where to watch it.',
        },
        {
          kind: 'steps',
          items: [
            'Watch it in the Studio, under Videos.',
            'Want changes? Say it plainly: “make the first line stronger”, “slower”, “use my brand colours more”.',
            'Happy with it? Ask: “Render the final and export it with a caption and hashtags.”',
          ],
        },
        {
          kind: 'tip',
          text: 'Voice-overs, AI images and AI video use your own API keys. They’re optional and billed to your own accounts: add them in the Studio under Settings. Ask your AI what you can make without them.',
        },
      ],
    },
    {
      id: 'daily',
      title: 'Every day after that',
      icon: 'calendar',
      tone: 'build',
      lead: 'Ask, check, post.',
      blocks: [
        {
          kind: 'prompt',
          label: 'Daily prompt',
          text: 'What should <page name> post today? Give me three ideas with a reason for each. Then make the one I pick, check it, and export it ready to post.',
        },
        {
          kind: 'tip',
          text: 'In Claude you can also use the shortcuts: /next-post, /video, /carousels. All of them are in the guides.',
        },
      ],
    },
  ],
  visuals: {
    download: {
      from: 'Shimanto',
      subject: 'is your sign-in code',
      downloads: 'Downloads',
      download: 'Download',
      version: 'Latest version',
    },
    unzip: { where: 'Documents' },
    app: { openFolder: 'Open folder…', placeholder: 'Paste the prompt here' },
    setup: {
      ask: 'Set up Content OS in this folder.',
      question: 'FFmpeg is missing. Install it?',
      yes: 'Yes',
      checks: ['Node.js 22', 'pnpm and Git', 'FFmpeg', 'Everything installed'],
      ready: 'Studio is running',
    },
    page: {
      name: 'Dhaka Food Diary',
      initial: 'D',
      rows: [
        ['Audience', 'Food lovers in Dhaka'],
        ['Voice', 'Warm, funny, short'],
        ['Language', 'Bangla'],
      ],
      ready: 'Page ready',
    },
    video: {
      title: 'Best biryani under 300 taka',
      steps: ['Script', 'Scenes', 'Voice', 'Render', 'Checked'],
      final: 'Render final',
      exported: 'Exported',
      tags: ['Caption', '#hashtags', 'Thumbnail'],
    },
    daily: {
      ideas: [
        { title: '3 street foods under 50 taka', why: 'Cheap eats did best last week' },
        { title: 'Old Dhaka breakfast at 7am', why: 'Morning posts get more saves' },
        { title: 'Kacchi vs tehari, honestly', why: 'Comparisons start comments' },
      ],
      pick: 'Make this',
    },
  },
  help: {
    title: 'Stuck?',
    body: 'Ask your AI in plain words: it knows the whole project. Still stuck? Ask in the WhatsApp group, Discord or Telegram: the links are in your purchase email, your account and the site footer.',
    guides: 'All guides',
  },
};
