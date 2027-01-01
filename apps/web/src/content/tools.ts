import type { Accent, IconName } from '@shimanto/ui';

export type ToolKind =
  'Chrome extension' | 'Desktop app' | 'Web app' | 'Script' | 'Template' | 'Source code';

export interface ToolImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

/** One tool inside a bigger app, shown with its own screenshot when it has one. */
export interface ToolboxItem {
  name: string;
  body: string;
  icon: IconName;
  /** Two to four specifics, shown as a checklist next to the screenshot. */
  points?: string[];
  shot?: ToolImage;
}

/** A group of tools inside an app (Video, Voice...), each in its own world colour. */
export interface ToolboxGroup {
  id: string;
  title: string;
  blurb: string;
  icon: IconName;
  tone: Accent;
  items: ToolboxItem[];
}

/** A tool I built and share. Listed on /tools, with its own page at /tools/[slug]. */
export interface Tool {
  slug: string;
  /** When it went up on the site (its first push), for the timeline. ISO date. */
  publishedAt?: string;
  name: string;
  kind: ToolKind;
  /** One line: what it does for you. Used on the card and as the meta description. */
  tagline: string;
  /** A short paragraph for the top of the tool's page. */
  intro: string;
  /** Leave out for a free tool. Set it (e.g. '$9' or '$5/mo') when a tool becomes paid. */
  price?: string;
  /** Where people get it (store listing, live app, repo). */
  href: string;
  cta: string;
  /** The tool's YouTube video (the ID from youtu.be/<id>), shown on its page. */
  youtubeId?: string;
  /** Public source code, for an open-source tool. */
  source?: string;
  /** What it runs on, for search engines. Defaults to 'Chrome'. */
  os?: string;
  /** The tool's own logo. */
  logo: ToolImage;
  screenshots: ToolImage[];
  tone: Accent;
  tags: string[];
  /** The main things it does, shown as a grid. */
  capabilities: Array<{ title: string; body: string; icon: IconName }>;
  /** Smaller details, shown as a checklist. */
  features: string[];
  audience: string[];
  privacy?: string;
  disclaimer?: string;
  facts: Array<{ term: string; value: string }>;
  /** For an app with many tools inside: every one of them, grouped. Replaces the capability grid. */
  toolbox?: ToolboxGroup[];
  /** What runs the AI, on the user's own machine. */
  engines?: Array<{ job: string; name: string; size: string; note: string; icon: IconName }>;
  faq?: Array<{ q: string; a: string }>;
}

/** A 1440×900 DotMate screenshot. */
const dotmateShot = (name: string, alt: string): ToolImage => ({
  src: `/tools/dotmate/${name}.png`,
  alt,
  width: 1440,
  height: 900,
});

export const priceLabel = (tool: Tool) => tool.price ?? 'Free';

/** Newest first. */
export const tools: Tool[] = [
  {
    slug: 'brand-hq',
    publishedAt: '2026-12-07',
    name: 'Brand HQ',
    kind: 'Source code',
    tagline:
      'The open-source code behind shimanto.xyz: your own website, a store with no platform fees, an admin panel, a customer portal and an AI that can run the shop.',
    intro:
      'Social platforms are rented. Your site, your store and your customer list are owned. This is everything I use to run mine: the site you’re reading, the store people buy from, the portal where they download what they bought and the admin where I run it all. It isn’t a template or a demo, it’s the real production code. Fork it, put your name on it and build your own. MIT licensed.',
    href: 'https://github.com/shimentosh/shimanto/fork',
    cta: 'Fork it on GitHub',
    source: 'https://github.com/shimentosh/shimanto',
    os: 'Linux, macOS, Windows (Node.js 24 and Docker)',
    logo: {
      src: '/tools/brand-hq/icon.png',
      alt: 'Brand HQ logo',
      width: 256,
      height: 256,
    },
    screenshots: [
      {
        src: '/tools/brand-hq/home.jpg',
        alt: 'The home page of shimanto.xyz, built with Brand HQ',
        width: 1440,
        height: 900,
      },
      {
        src: '/tools/brand-hq/contentos.jpg',
        alt: 'A full product sales page with the price, an early-bird offer and the order button',
        width: 1440,
        height: 900,
      },
      {
        src: '/tools/brand-hq/products.jpg',
        alt: 'The store, with live prices and offers for each product',
        width: 1440,
        height: 900,
      },
      {
        src: '/tools/brand-hq/checkout.jpg',
        alt: 'Checkout with an automatic early-bird coupon applied and card payment',
        width: 1440,
        height: 900,
      },
      {
        src: '/tools/brand-hq/architecture.jpg',
        alt: 'How it fits together: four apps on one API, with Postgres, Redis, R2, Stripe, PayPal, bKash, Resend and a GitHub App',
        width: 1440,
        height: 765,
      },
    ],
    tone: 'build',
    tags: ['Open source', 'Creators', 'AI', 'Automation'],
    capabilities: [
      {
        title: 'A website that’s yours',
        body: 'Home, work, blog, playbooks, tools and long sales pages. Pages live in code, so there’s no CMS to host or pay for.',
        icon: 'globe',
      },
      {
        title: 'A store with no fees',
        body: 'Sell software, ebooks, templates, courses and source code, with coupons, sale prices and offers like “first 100 buyers”.',
        icon: 'cart',
      },
      {
        title: 'Get paid your way',
        body: 'Stripe for cards, PayPal, and manual methods like bKash or bank transfer that you confirm in the admin.',
        icon: 'receipt',
      },
      {
        title: 'Delivery on autopilot',
        body: 'Private files through short-lived download links, and access to private GitHub repos sent by a GitHub App.',
        icon: 'download',
      },
      {
        title: 'A customer portal',
        body: 'Buyers see their orders and downloads, connect GitHub and open support tickets, all in one place.',
        icon: 'user',
      },
      {
        title: 'An admin for everything',
        body: 'Orders, products, customers, coupons, reviews, leads, analytics and sales reports, with roles and an audit log.',
        icon: 'grid',
      },
      {
        title: 'An AI can run the shop',
        body: 'A built-in MCP server lets Claude, ChatGPT or n8n make products, payment links and reports, within the key’s access level.',
        icon: 'cpu',
      },
      {
        title: 'Ready to ship',
        body: 'Docker images, a one-VPS deploy guide, strict TypeScript, tests and CI. Run it yourself, keep every sale.',
        icon: 'rocket',
      },
    ],
    features: [
      'Next.js 16 site, admin and portal on one NestJS API',
      'Postgres with Prisma, Redis job queue, S3 or Cloudflare R2 storage',
      'Payments marked paid only by verified webhooks or an admin',
      'Refunds take the access back, files and GitHub repos alike',
      '20+ branded emails through Resend, each logged and sent once',
      'GA4, GTM and Meta Pixel plus Conversions API, behind cookie consent',
      'Prices in more than one currency, like USD and BDT',
      'Reviews held for your approval before they go live',
      'Typed API client generated from the OpenAPI spec',
      'MIT licensed: use it, change it, sell what you build',
    ],
    audience: [
      'Creators and founders who sell digital products and want to own the customer',
      'Developers and agencies who need a site, store and admin to start from',
      'Anyone tired of paying a platform a cut of every sale',
      'People learning how a real production TypeScript app fits together',
    ],
    disclaimer:
      'The code is yours to use. My name, logo, photos and writing aren’t, so swap in your own before you publish.',
    facts: [
      { term: 'Built with', value: 'Next.js, NestJS, Postgres' },
      { term: 'Runs on', value: 'Any VPS with Docker' },
      { term: 'Licence', value: 'MIT, open source' },
    ],
    faq: [
      {
        q: 'Is it really free?',
        a: 'Yes. The code is MIT licensed, so you can use it, change it and even sell what you build with it. You only pay for your own hosting and the services you turn on, like Stripe or Resend.',
      },
      {
        q: 'Do I need to know how to code?',
        a: 'To run it, a little: you clone the repo, fill in a few settings and start it with Docker. Products, prices, coupons and payment methods are then managed in the admin, with no code.',
      },
      {
        q: 'Can I take payments in Bangladesh?',
        a: 'Yes. Next to Stripe and PayPal it has manual methods such as bKash and bank transfer: the buyer pays, and you confirm the payment in the admin.',
      },
      {
        q: 'How do I make it mine?',
        a: 'Change the words in a few content files, your colours and fonts in one tokens file, and your logo and photos in the public folder. The README on GitHub lists where everything lives.',
      },
      {
        q: 'Where do I deploy it?',
        a: 'Any VPS that runs Docker. The repo has Dockerfiles and a step-by-step guide for a single server with Dokploy.',
      },
    ],
  },
  {
    slug: 'scalekit',
    publishedAt: '2026-10-10',
    name: 'ScaleKit',
    kind: 'Desktop app',
    tagline:
      'Sharp 125%, 150% and 175% HiDPI scaling for ultrawide and 1440p monitors on Mac: bigger text without the blur, and still 120 Hz.',
    intro:
      'I built it for myself. On my new 34″ ultrawide, text on my Mac mini was tiny at 100%, and every larger size in System Settings made it blurry. The only sharp option, 200%, made everything huge. ScaleKit adds the sizes in between, 125%, 150% and 175%, rendered at 2× and scaled down so text stays crisp, with your refresh rate kept. Every change is a trial that reverts by itself unless you keep it. No admin rights, no SIP changes, MIT licensed.',
    href: 'https://github.com/shimentosh/scalekit/releases',
    cta: 'Download for Mac',
    youtubeId: '_cxdOH4wKOg',
    source: 'https://github.com/shimentosh/scalekit',
    os: 'macOS',
    logo: {
      src: '/tools/scalekit/icon.png',
      alt: 'ScaleKit logo',
      width: 256,
      height: 256,
    },
    screenshots: [
      {
        src: '/tools/scalekit/main-dark.png',
        alt: 'ScaleKit main window: 125% verified on an ASUS 3440 × 1440 ultrawide, looks like 2752 × 1152, HiDPI 2×, 120 Hz',
        width: 1440,
        height: 1138,
      },
      {
        src: '/tools/scalekit/preview-dark.png',
        alt: 'Scaling preview: an illustrative mock-up of the desktop at 125%, drawn in a window without touching the display',
        width: 1440,
        height: 1058,
      },
      {
        src: '/tools/scalekit/advanced-dark.png',
        alt: 'Advanced window listing every display mode macOS reports, with backing size, scale, refresh rate and rendering path',
        width: 1440,
        height: 1070,
      },
      {
        src: '/tools/scalekit/main-light.png',
        alt: 'ScaleKit main window in the light theme',
        width: 1440,
        height: 1138,
      },
      {
        src: '/tools/scalekit/settings-dark.png',
        alt: 'Settings: preferred refresh rate, confirmation timeout and open at login',
        width: 1440,
        height: 1167,
      },
    ],
    tone: 'spark',
    tags: ['Open source', 'macOS', 'Displays', 'Productivity'],
    capabilities: [
      {
        title: 'The missing sizes',
        body: '125%, 150% and 175% on monitors macOS won’t offer them for, alongside native 100% and 200%.',
        icon: 'monitor',
      },
      {
        title: 'Sharp, not blurry',
        body: 'The desktop is rendered at 2× above your panel’s resolution and scaled down, the same way a Retina Mac does it.',
        icon: 'eye',
      },
      {
        title: 'Keeps 120 Hz',
        body: 'Your preferred refresh rate is kept and pinned. Anything that would lower it needs your explicit OK.',
        icon: 'bolt',
      },
      {
        title: 'Every change is a trial',
        body: 'Review the change, then a countdown appears on every screen. Don’t press Keep Changes and it reverts by itself.',
        icon: 'repeat',
      },
      {
        title: 'Can’t get stuck',
        body: 'Scaling lasts only while ScaleKit runs. Quit, crash or force-quit, and macOS restores your monitor.',
        icon: 'shield',
      },
      {
        title: 'Honest labels',
        body: 'Every size is Verified, Available, Experimental or Unsupported. It never quietly switches you to a blurry mode.',
        icon: 'check',
      },
      {
        title: 'Preview first',
        body: 'See what each size looks like in a window before changing anything on your display.',
        icon: 'search',
      },
      {
        title: 'Layout kept',
        body: 'Monitors next to the scaled one stay where they were, and it repairs itself after sleep, wake or reconnecting.',
        icon: 'layers',
      },
    ],
    features: [
      'No admin rights, no SIP changes, no kernel extensions or drivers',
      'A watchdog helper reverts everything if the app ever hangs during a trial',
      'A transparent 100-point recommendation with the reason for each part',
      'Per-app zoom guide for VS Code, browsers and terminals',
      'Every mode macOS reports, with rendering path and refresh rate',
      'Exportable diagnostics report and a command-line tool',
      'Menu bar icon to switch sizes or turn scaling off',
      'Opens at login so your size comes back after a restart',
      'Native SwiftUI, dark and light',
      '236 automated tests, MIT licensed',
    ],
    audience: [
      'Anyone whose text looks tiny on a 34″ 3440 × 1440 ultrawide',
      'Mac users with a 27″ 1440p monitor who find Larger Text blurry',
      'Developers who want readable code without giving up workspace',
      'Gamers and designers who don’t want to lose 120 Hz or 144 Hz',
    ],
    privacy:
      'ScaleKit has no network access, no account and no analytics. Diagnostic reports are written to your disk only when you export them.',
    disclaimer:
      'The 125%, 150% and 175% sizes use a virtual display through one private macOS API, the same one BetterDisplay and DeskPad use. If a future macOS removes it, ScaleKit shows those sizes as unavailable instead of breaking.',
    facts: [
      { term: 'Works on', value: 'macOS 14+, Apple silicon' },
      { term: 'Admin rights', value: 'None needed' },
      { term: 'Licence', value: 'MIT, open source' },
    ],
    faq: [
      {
        q: 'Why is text blurry on my external monitor on a Mac?',
        a: 'At the Larger Text sizes on a non-Retina monitor, macOS renders a smaller desktop at 1× and stretches it up to the panel, so every letter is scaled by an odd factor and looks soft. ScaleKit renders at 2× above the panel’s resolution and scales down, which stays sharp.',
      },
      {
        q: 'How do I get 125% or 150% scaling on a 1440p or ultrawide monitor?',
        a: 'macOS only offers sharp in-between sizes on displays it considers high density, and a 34″ 3440 × 1440 or 27″ 2560 × 1440 panel is about 109 PPI, so it doesn’t qualify. ScaleKit adds those sizes through a virtual HiDPI display. Pick a size, click Apply, try it and keep it.',
      },
      {
        q: 'Will I lose 120 Hz or 144 Hz?',
        a: 'No. ScaleKit keeps your preferred refresh rate and pins the monitor to it while scaling. Any change that would lower it asks you first.',
      },
      {
        q: 'Does it need SIP disabled or admin rights?',
        a: 'No, neither. It doesn’t touch system files and installs no drivers.',
      },
      {
        q: 'Why does scaling stop when I quit ScaleKit?',
        a: 'The virtual display belongs to the app, so quitting always restores your monitor. That’s the safety net. Turn on Open ScaleKit at login to keep your size.',
      },
      {
        q: 'How is it different from BetterDisplay?',
        a: 'BetterDisplay is a powerful, general-purpose display tool. ScaleKit does one thing, comfortable and sharp interface sizes on an external monitor, with a review, trial and keep flow and open source code you can read.',
      },
      {
        q: 'macOS says it can’t verify the app. Is it safe?',
        a: 'ScaleKit isn’t notarized by Apple yet, so macOS blocks it once. Go to System Settings › Privacy & Security, scroll down and click Open Anyway. Or build it yourself from the source.',
      },
    ],
  },
  {
    slug: 'financeos',
    publishedAt: '2026-10-09',
    name: 'FinanceOS',
    kind: 'Web app',
    tagline:
      'A free, self-hosted AI finance app for personal and business money: expenses, subscriptions, projects, payroll, investments and net worth in one ledger.',
    intro:
      'Most money apps make you choose between a budgeting app that can’t handle a side business and accounting software that’s overkill for your own life. FinanceOS keeps both on one double-entry ledger, in separate personal and business workspaces. AI reads your receipts, takes entries in Bangla or English and answers questions from your own numbers, but nothing touches the books until you confirm it. Self-hosted, open source under the AGPL-3.0 licence.',
    href: 'https://github.com/shimentosh/financeos#quick-start',
    cta: 'Self-host it free',
    youtubeId: 'ZpeNk6ukJpg',
    source: 'https://github.com/shimentosh/financeos',
    os: 'Web, Windows',
    logo: {
      src: '/tools/financeos/icon.png',
      alt: 'FinanceOS logo',
      width: 256,
      height: 256,
    },
    screenshots: [
      {
        src: '/tools/financeos/dashboard.png',
        alt: 'Personal overview with net worth, cash, income and spending this month, a 12-month income and spending chart, goals and AI insights',
        width: 1920,
        height: 1200,
      },
      {
        src: '/tools/financeos/inbox.png',
        alt: 'AI Inbox with two receipt drafts to review, each with a confidence score, and unusual spending flagged with the transactions behind it',
        width: 1920,
        height: 1200,
      },
      {
        src: '/tools/financeos/transactions.png',
        alt: 'Transactions across bKash, card, bank and cash accounts, with categories and AI drafts marked Needs Review',
        width: 1920,
        height: 1200,
      },
      {
        src: '/tools/financeos/subscriptions.png',
        alt: 'Subscription tracker with the monthly total, renewals due in the next 30 days and a Mark paid button on each',
        width: 1920,
        height: 1200,
      },
      {
        src: '/tools/financeos/forecast.png',
        alt: '90-day cash forecast with the projected balance, its likely range and the payments scheduled in the window',
        width: 1920,
        height: 1200,
      },
      {
        src: '/tools/financeos/net-worth.png',
        alt: 'Net worth over 12 months, with what you own and what you owe broken down by accounts, investments, assets and loans',
        width: 1920,
        height: 1200,
      },
      {
        src: '/tools/financeos/business-dashboard.png',
        alt: 'Business workspace overview with revenue, costs, monthly burn, receivables and AI insights on unusual spending',
        width: 1920,
        height: 1200,
      },
    ],
    tone: 'build',
    tags: ['Finance', 'AI', 'Self-hosted', 'Open source'],
    capabilities: [
      {
        title: 'Personal and business, one app',
        body: 'Separate workspaces for your own money and your company, on one double-entry ledger. Salary and client payments, Netflix and AWS.',
        icon: 'layers',
      },
      {
        title: 'AI drafts, you decide',
        body: 'Snap a receipt or type “lunch 450 bkash” in Bangla or English. AI fills it in, and nothing posts until you confirm.',
        icon: 'receipt',
      },
      {
        title: 'Ask your books',
        body: 'The Copilot answers questions like what you spent on AI tools this quarter, and every figure links to its transactions.',
        icon: 'chat',
      },
      {
        title: 'Subscriptions and bills',
        body: 'Renewals, price-change detection, and rent, salary and loan schedules on one payment calendar, with reminders.',
        icon: 'calendar',
      },
      {
        title: 'Projects and payroll',
        body: 'Revenue, cost, burn and runway for each project, and salaries paid month by month with proof.',
        icon: 'briefcase',
      },
      {
        title: 'Net worth and investments',
        body: 'Assets, investments with realised and unrealised gains, loans and receivables, and net worth over time.',
        icon: 'chart',
      },
      {
        title: 'Cash-flow forecast',
        body: '30, 60 and 90-day projections from your real schedules, so you see the low point before you reach it.',
        icon: 'clock',
      },
      {
        title: 'Any AI, or none',
        body: 'Claude, OpenAI, Gemini, DeepSeek and more, or a local model with Ollama or LM Studio. Without a key, the built-in parser and rules still work.',
        icon: 'cpu',
      },
    ],
    features: [
      'bKash, Nagad and Rocket alongside banks, cards, Wise, Payoneer and Stripe',
      'Multi-currency, keeping the original amount and the FX rate used',
      'Budgets with pace warnings before you overspend',
      'Savings goals with the monthly amount needed',
      'Weekly, monthly and quarterly reports',
      'CSV and Excel import, a Stripe connector, webhooks and a public API',
      'An MCP server so other AI agents can use your books safely',
      'Team roles, email invites and two-factor sign-in',
      'An audit record on every financial change',
      'Self-host with Docker, with files on disk, S3 or Cloudflare R2',
      'Windows desktop app',
    ],
    audience: [
      'Freelancers and solo founders who mix personal and business money',
      'Small agencies and startups tracking project profit, burn and payroll',
      'Families who want budgets, subscriptions, goals and net worth in one place',
      'Anyone paying with bKash, Nagad and Rocket who wants Bangla input to just work',
      'Self-hosters who want a finance app they control',
    ],
    privacy:
      'FinanceOS runs on your own server, and your ledger stays in your own PostgreSQL. You choose the AI provider, or run a local model so nothing leaves your machine. API keys and integration secrets are encrypted with AES-256-GCM and never returned by the API.',
    facts: [
      { term: 'Runs on', value: 'Your own server (Docker)' },
      { term: 'AI', value: 'Claude, OpenAI, Gemini, Ollama and more' },
      { term: 'Licence', value: 'AGPL-3.0, open source' },
    ],
    faq: [
      {
        q: 'Is FinanceOS free?',
        a: 'Yes. It’s open source under the AGPL-3.0 licence. Self-host it at no cost, and with billing off, the default when you self-host, every feature is available.',
      },
      {
        q: 'Can I use it without AI?',
        a: 'Yes. The ledger, budgets, subscriptions, reports, forecasts and the Bangla and English quick-entry parser all work without an AI key.',
      },
      {
        q: 'Can the AI change my numbers?',
        a: 'No. Every AI output is a draft until you, or a rule you wrote, confirms it. The Copilot reads your ledger only through read-only queries, and the figures beside its answers come from those queries, not from the model’s text.',
      },
      {
        q: 'How is it different from a budgeting app or accounting software?',
        a: 'Budgeting apps usually stop at categories and can’t handle projects, payroll or receivables. Accounting software is built for accountants and rarely covers personal goals, subscriptions or net worth. FinanceOS runs one ledger under both, with personal and business workspaces on top.',
      },
      {
        q: 'Does it support bKash, Nagad and Bangladeshi Taka?',
        a: 'Yes. Mobile-wallet accounts, BDT and Bangla natural-language input are built in, alongside any other currency.',
      },
      {
        q: 'Can I try it with sample data?',
        a: 'Yes. One command creates a demo account with a year of personal and business activity. It’s the same data you see in these screenshots.',
      },
    ],
  },
  {
    slug: 'google-drive-backup-downloader',
    publishedAt: '2026-10-09',
    name: 'Google Drive Backup Downloader',
    kind: 'Desktop app',
    tagline:
      'A free Google Takeout alternative for Windows: download your entire Google Drive to your PC or an external hard drive, with every folder kept.',
    intro:
      'Google Takeout hands you a stack of zip files to download and extract by hand, and starts from scratch every time. This app copies your whole Drive straight into an ordinary folder on your PC, an external hard drive or a NAS, laid out exactly as it is in Drive. Interrupted files resume from the byte where they stopped, and the next run only fetches what is new or changed. Read-only, no telemetry, MIT licensed.',
    href: 'https://github.com/shimentosh/google-drive-backup-downloader/releases/latest',
    cta: 'Download for Windows',
    youtubeId: 'Dw99IVMUDHE',
    source: 'https://github.com/shimentosh/google-drive-backup-downloader',
    os: 'Windows',
    logo: {
      src: '/tools/google-drive-backup-downloader/icon.png',
      alt: 'Google Drive Backup Downloader logo',
      width: 256,
      height: 256,
    },
    screenshots: [
      {
        src: '/tools/google-drive-backup-downloader/overview.png',
        alt: 'Overview of a 684.5 GB Google Drive: 12,483 files in 1,274 folders, a breakdown by file type and the backup folder on drive D',
        width: 1280,
        height: 900,
      },
      {
        src: '/tools/google-drive-backup-downloader/backup.png',
        alt: 'A backup at 76% with speed, time remaining, the files downloading now and the download queue',
        width: 1280,
        height: 900,
      },
      {
        src: '/tools/google-drive-backup-downloader/setup.png',
        alt: 'Full Drive Backup setup with the file count, total size, free space on the destination and options like keeping the folder structure',
        width: 1280,
        height: 900,
      },
      {
        src: '/tools/google-drive-backup-downloader/welcome-setup.png',
        alt: 'First-run screen walking through the five-minute Google Cloud setup, with an Open button for each step',
        width: 1280,
        height: 900,
      },
      {
        src: '/tools/google-drive-backup-downloader/settings-light.png',
        alt: 'Settings in the light theme: destination, concurrent downloads, retries, chunk size and Google Workspace export formats',
        width: 1280,
        height: 900,
      },
    ],
    tone: 'signal',
    tags: ['Backup', 'Google Drive', 'Windows', 'Open source'],
    capabilities: [
      {
        title: 'The whole Drive, one click',
        body: 'Back Up Entire Drive copies every folder and file. No picking folders one by one, no zips to split or extract.',
        icon: 'download',
      },
      {
        title: 'Folders exactly as in Drive',
        body: 'Videos/YouTube/2026 in Drive lands in the same folders on your disk. Nothing is flattened.',
        icon: 'layers',
      },
      {
        title: 'Resumes where it stopped',
        body: 'If the network drops, the PC restarts or you pause, a half-downloaded file continues from the exact byte it reached.',
        icon: 'repeat',
      },
      {
        title: 'Only what changed',
        body: 'Run it again next week against the same folder and it downloads only new and modified files.',
        icon: 'clock',
      },
      {
        title: 'Every file verified',
        body: 'Size always, plus the MD5 checksum Drive publishes for stored files. A file is only put in place once it passes.',
        icon: 'check',
      },
      {
        title: 'Docs, Sheets and Slides too',
        body: 'Google Workspace files are exported: Docs to DOCX or PDF, Sheets to XLSX or CSV, Slides to PPTX or PDF.',
        icon: 'file',
      },
      {
        title: 'Any disk you like',
        body: 'Your PC, an external HDD or SSD, a USB drive or a NAS. It checks free space first and pauses safely if the drive is unplugged.',
        icon: 'archive',
      },
      {
        title: 'Read-only and private',
        body: 'It asks Google for read-only access, so it can’t change or delete anything in your Drive, and it talks to no server but Google’s.',
        icon: 'shield',
      },
    ],
    features: [
      'Shared drives and files shared with you, both optional',
      'Streams big files: a 40 GB video uses the same memory as a 40 KB one',
      'Never deletes your local files, even when they disappear from Drive',
      'One failed file never stops the run, and failures can be retried',
      'Keeps the PC awake during a backup and tells you when it finishes',
      '1 to 16 downloads at once, inside Google’s rate limits',
      'Guided five-minute Google setup, with a guide in English and Bangla',
      'Portable .exe, nothing to install',
      'Dark and light themes',
      'MIT licensed',
    ],
    audience: [
      'Anyone who has given up on Google Takeout’s zip files',
      'Keeping an offline copy of your Drive on an external hard drive or NAS',
      'Photographers and video creators with hundreds of GB in Drive',
      'Leaving a job, a school or a Google account and taking your files with you',
      'A weekly backup that only downloads what changed',
    ],
    privacy:
      'Your files go from Google straight to the folder you choose, and nowhere else. The app asks only for read-only access, you sign in on Google’s own page, the sign-in token is kept in Windows Credential Manager, and there is no telemetry.',
    disclaimer:
      'You need your own free Google Cloud OAuth client, a one-time setup of about five minutes that the app walks you through. Not affiliated with or endorsed by Google.',
    facts: [
      { term: 'Works on', value: 'Windows 10 and 11' },
      { term: 'Drive access', value: 'Read-only' },
      { term: 'Licence', value: 'MIT, open source' },
    ],
    faq: [
      {
        q: 'How do I download my entire Google Drive at once?',
        a: 'Do the one-time Google setup, click Connect Google Drive, pick a destination folder and click Back Up Entire Drive. Every file and folder is copied, with the folder structure kept.',
      },
      {
        q: 'Is it a good Google Takeout alternative?',
        a: 'For regular backups, yes. Takeout makes 2 GB or 50 GB zips that you download and extract by hand, and starts over every time. This app downloads into a normal folder tree, resumes interrupted files and only fetches what changed on later runs.',
      },
      {
        q: 'Can it delete or change my Google Drive files?',
        a: 'No. It asks only for read-only access, so Google itself stops it from changing, moving or deleting anything. It never deletes files from your backup folder either.',
      },
      {
        q: 'Does it back up Google Docs, Sheets and Slides?',
        a: 'Yes, exported to DOCX or PDF, XLSX or CSV, and PPTX or PDF. Google Forms, Sites and My Maps have no export format, so they are listed with that reason instead of being skipped silently.',
      },
      {
        q: 'Why do I need my own Google Cloud credentials?',
        a: 'The app talks to Google directly from your PC, with no server in the middle, so your sign-in belongs to a project only you control. It’s free, needs no credit card and takes about five minutes, and the welcome screen walks you through it.',
      },
      {
        q: 'Windows says it protected my PC. Is it safe?',
        a: 'The .exe isn’t code-signed yet, so SmartScreen asks once. Click More info, then Run anyway. Or build it yourself from the source.',
      },
      {
        q: 'Does it work on Mac or Linux?',
        a: 'The Python source runs on macOS and Linux, but the ready-made download and the testing are for Windows 10 and 11.',
      },
    ],
  },
  {
    slug: 'dotcontent',
    publishedAt: '2026-10-09',
    name: 'dotcontent',
    kind: 'Web app',
    tagline:
      'A free, self-hosted AI content studio: turn any topic into blog posts, social posts, captions, first comments, newsletters and video scripts from one template.',
    intro:
      'Describe a piece of content once, as a template: what it is for, the rules it follows and the sections it is made of. Then every topic you add, whether a keyword, a product, a link or a video, becomes the whole set in one click, written in your brand voice by Claude, ChatGPT, Gemini or a local Ollama model. Self-hosted, built for teams, MIT licensed.',
    href: 'https://github.com/shimentosh/dotcontent#quick-start',
    cta: 'Self-host it free',
    youtubeId: 'pNe1qWDQ3Qw',
    source: 'https://github.com/shimentosh/dotcontent',
    os: 'Web, Windows, macOS, Linux',
    logo: {
      src: '/tools/dotcontent/icon.png',
      alt: 'dotcontent logo',
      width: 256,
      height: 256,
    },
    screenshots: [
      {
        src: '/tools/dotcontent/templates.png',
        alt: 'Template library with seven AI content templates: SEO blog post, social media post pack, product review, newsletter email, repurpose a video, product launch campaign and website shorts',
        width: 1584,
        height: 905,
      },
      {
        src: '/tools/dotcontent/template.png',
        alt: 'Social Media Post Pack template with sections for Facebook posts, Instagram caption, LinkedIn post, X thread, first comments and hashtags',
        width: 1584,
        height: 905,
      },
      {
        src: '/tools/dotcontent/builder.png',
        alt: 'Template builder with steps for article, social post, script, caption, email, first comment, hook, title, description, hashtags and CTA',
        width: 1584,
        height: 905,
      },
      {
        src: '/tools/dotcontent/content.png',
        alt: 'Content list with topics grouped by template: website shorts, newsletter email and SEO blog post',
        width: 1584,
        height: 905,
      },
      {
        src: '/tools/dotcontent/integrations.png',
        alt: 'Integrations page listing Claude, ChatGPT, Gemini and Ollama and how each model is reached',
        width: 1584,
        height: 905,
      },
    ],
    tone: 'create',
    tags: ['AI writing', 'Content', 'Self-hosted', 'Open source'],
    capabilities: [
      {
        title: 'Template builder',
        body: 'Drag in sections (article, social post, script, caption, email, first comment, hashtags) and write each one’s instruction. No code.',
        icon: 'layers',
      },
      {
        title: 'One click, a whole package',
        body: 'Sections run in dependency order: research before the article, posts before the first comments under them.',
        icon: 'bolt',
      },
      {
        title: 'The AI you already pay for',
        body: 'Written by the Claude Code, Codex or Gemini CLI on your computer, billed to your subscription. Or an API key, or local Ollama.',
        icon: 'cpu',
      },
      {
        title: 'One workspace per brand',
        body: 'Each brand or client gets its own voice, languages, goal and model. Same template, different voice.',
        icon: 'megaphone',
      },
      {
        title: 'Video and web pages as sources',
        body: 'Paste a YouTube, Reels or TikTok link and it is downloaded and transcribed, so the content is written from the source.',
        icon: 'video',
      },
      {
        title: 'Built for teams',
        body: 'The console runs on one server; teammates’ laptops claim jobs from a queue. Close the tab and the run carries on.',
        icon: 'users',
      },
    ],
    features: [
      'Seven example templates included',
      'Placeholders like {{topic}} and {{series}}',
      'Rewrite a single failed section on its own',
      'Templates export and import as JSON',
      'Writes in any language the model writes well',
      'API keys encrypted with AES-256-GCM',
      'Docker Compose or Dokploy deploy',
      'Optional Windows desktop app',
      'MIT licensed',
    ],
    audience: [
      'Bloggers and SEO writers',
      'Social media managers posting every day',
      'Agencies with a voice per client',
      'Creators and podcasters repurposing video',
      'Affiliate and e-commerce review sites',
      'Small marketing teams running launches',
    ],
    privacy:
      'dotcontent runs on your own server. Topics, prompts and content stay in your own Postgres, and the writing happens on your own machines or the model you choose. Nothing is sent to dotcontent.',
    facts: [
      { term: 'Models', value: 'Claude, ChatGPT, Gemini, Ollama' },
      { term: 'Install', value: 'Self-host with Docker' },
      { term: 'Licence', value: 'MIT, open source' },
    ],
    faq: [
      {
        q: 'What kinds of content can dotcontent write?',
        a: 'Any text content: blog posts, social media posts, captions, first comments, hashtags, newsletters and emails, video and podcast scripts, product reviews, ad copy, and YouTube titles and descriptions. It does not generate images or audio.',
      },
      {
        q: 'Is dotcontent free?',
        a: 'Yes. It is open source under the MIT License, free to use, change and self-host, including commercially. You pay only for the model you choose, and with a CLI you already subscribe to there is no extra cost.',
      },
      {
        q: 'Do I need an OpenAI or Anthropic API key?',
        a: 'No. By default sections are written by the claude, codex or gemini CLI signed in on a teammate’s computer. An API key is optional, useful on a server or as a fallback.',
      },
      {
        q: 'Can I run it fully offline with a local model?',
        a: 'Yes. Point a workspace at Ollama and the writing, including whisper.cpp transcription, runs on your own hardware.',
      },
      {
        q: 'Can I write my own templates?',
        a: 'Yes, that is the point. Start from scratch in the builder or copy one of the examples. Templates export and import as JSON files, so a team can share them.',
      },
      {
        q: 'Does it post to Facebook, Instagram or my blog for me?',
        a: 'Not yet. dotcontent writes the content and you publish it with the tools you already use.',
      },
    ],
  },
  {
    slug: 'cookie-migrator',
    publishedAt: '2026-10-09',
    name: 'Cookie Migrator',
    kind: 'Chrome extension',
    tagline:
      'Move your logged-in sessions to another computer: export every cookie to a JSON file, import it on the other side.',
    intro:
      'New laptop, new OS or a fresh Chrome profile usually means logging in to every site again. Cookie Migrator copies your cookies, and with them your sessions, to the new browser in two clicks. No account, no server, no tracking: about 100 lines of open source JavaScript you can read in a few minutes.',
    href: 'https://github.com/shimentosh/cookie-migrator#-installation',
    cta: 'Get it on GitHub',
    youtubeId: 'qGxLrZxsCYA',
    source: 'https://github.com/shimentosh/cookie-migrator',
    os: 'Chrome, Edge, Brave, Opera, Vivaldi, Arc',
    logo: {
      src: '/tools/cookie-migrator/icon.png',
      alt: 'Cookie Migrator logo',
      width: 128,
      height: 128,
    },
    screenshots: [
      {
        src: '/tools/cookie-migrator/export.png',
        alt: 'Cookie Migrator popup after exporting 1,284 cookies to a JSON file',
        width: 1280,
        height: 800,
      },
      {
        src: '/tools/cookie-migrator/import.png',
        alt: 'Cookie Migrator popup in dark mode after importing the cookies on a new computer',
        width: 1280,
        height: 800,
      },
    ],
    tone: 'signal',
    tags: ['Cookies', 'Browser', 'Open source'],
    capabilities: [
      {
        title: 'One-click export',
        body: 'Every cookie from every site, saved to a single cookies-backup-YYYY-MM-DD.json file.',
        icon: 'download',
      },
      {
        title: 'One-click import',
        body: 'Pick the file on the other computer, reload your tabs, and you are signed in again.',
        icon: 'upload',
      },
      {
        title: 'Attributes kept',
        body: 'Domain, path, secure, httpOnly, sameSite and expiry all come across intact.',
        icon: 'check',
      },
      {
        title: 'Session cookies done right',
        body: 'Host-only and session cookies stay that way, instead of turning domain-wide or permanent.',
        icon: 'key',
      },
      {
        title: 'Any OS, any Chromium',
        body: 'Windows, macOS, Linux and ChromeOS. Export from Chrome, import into Edge or Brave.',
        icon: 'globe',
      },
      {
        title: '100% local',
        body: 'No network requests, no analytics, no remote code. The file goes where you save it.',
        icon: 'shield',
      },
    ],
    features: [
      'Manifest V3',
      'No build step, no dependencies',
      'About 100 lines of readable JavaScript',
      'Plain JSON export you can inspect',
      'Skipped cookies are listed in the console with the reason',
      'Light and dark mode popup',
      'MIT licensed',
    ],
    audience: [
      'Setting up a new laptop without logging in to everything again',
      'Switching between Windows, macOS and Linux',
      'Moving to a fresh Chrome profile or another Chromium browser',
      'Backing up your sessions before a reinstall',
    ],
    privacy:
      'Cookie Migrator collects, sends and stores nothing. Cookies are read from the browser into a file you choose, and read back from a file you pick. The code makes no network requests.',
    disclaimer:
      'The exported file holds live session cookies: anyone who gets it can sign in as you, often without your password or 2FA. Move it over a channel you trust (USB, AirDrop), never email or upload it, and delete it once imported.',
    facts: [
      { term: 'Works in', value: 'Chrome and every Chromium browser' },
      { term: 'Install', value: 'Load unpacked from GitHub' },
      { term: 'Licence', value: 'MIT, open source' },
    ],
    faq: [
      {
        q: 'How do I move cookies from one computer to another?',
        a: 'Install Cookie Migrator on both computers. Click Export all cookies on the old one, move the JSON file to the new one, and click Import cookies from file. Reload your tabs and you are logged in.',
      },
      {
        q: 'Is it on the Chrome Web Store?',
        a: 'Not yet. Download the repo from GitHub, open chrome://extensions, turn on Developer mode and click Load unpacked. It takes about a minute.',
      },
      {
        q: 'Does it work in Edge, Brave, Opera, Vivaldi or Arc?',
        a: 'Yes, in any Chromium browser that supports Manifest V3. You can even export from Chrome and import into Edge. Firefox and Safari are not supported yet.',
      },
      {
        q: 'Why does a site still ask me to log in?',
        a: 'Some services, like banks and Google, tie a session to your IP address, device or local storage as well as cookies. Logging in again on those is normal.',
      },
      {
        q: 'Does it move passwords, local storage or extensions?',
        a: 'No, only cookies. Use your browser’s sync or a password manager for the rest.',
      },
      {
        q: 'Is the export file encrypted?',
        a: 'No. It is plain JSON so you can see exactly what is in it, which is why you should move it privately and delete it afterwards. Password-protected exports are on the roadmap.',
      },
    ],
  },
  {
    slug: 'minions',
    publishedAt: '2026-10-08',
    name: 'Minions',
    kind: 'Web app',
    tagline:
      'A free, self-hosted password manager and secrets vault, end-to-end encrypted, for passwords, API keys, .env files and 2FA codes.',
    intro:
      'Logins, API keys, .env files, SSH keys, servers, databases, 2FA codes, cards and private notes, in one vault you run on your own server. Everything is encrypted on your device before it reaches the server, and you organise it the way you work: by project, collection and tag. Open source under the AGPL-3.0 licence.',
    href: 'https://github.com/shimentosh/minions#quick-start',
    cta: 'Self-host it free',
    youtubeId: 'AyiTy3WyXfM',
    source: 'https://github.com/shimentosh/minions',
    os: 'Web, Chrome, Windows',
    logo: {
      src: '/tools/minions/icon.png',
      alt: 'Minions logo',
      width: 256,
      height: 256,
    },
    screenshots: [
      {
        src: '/tools/minions/vault-table.png',
        alt: 'Minions vault: logins, API keys, cloud credentials and cards, grouped by project and collection',
        width: 1440,
        height: 900,
      },
      {
        src: '/tools/minions/vault-detail.png',
        alt: 'Item details next to the vault table, showing a login with its website, username and hidden password',
        width: 1440,
        height: 900,
      },
      {
        src: '/tools/minions/security.png',
        alt: 'Security Center with a health score and a list of reused, weak and expired passwords',
        width: 1440,
        height: 900,
      },
      {
        src: '/tools/minions/bulk-move.png',
        alt: 'Three logins ticked in the vault with the bulk bar: project, collection, tag, favourite, trash',
        width: 1440,
        height: 900,
      },
      {
        src: '/tools/minions/reports.png',
        alt: 'Reports with security health, items that need attention, projects and recent activity',
        width: 1440,
        height: 900,
      },
      {
        src: '/tools/minions/vault-dark.png',
        alt: 'The Minions vault table in dark mode',
        width: 1440,
        height: 900,
      },
    ],
    tone: 'spark',
    tags: ['Open source', 'Security', 'Self-hosted', 'Developers'],
    capabilities: [
      {
        title: 'End-to-end encrypted',
        body: 'Argon2id and AES-256-GCM on your device. Your master password never leaves it, and the server stores only ciphertext.',
        icon: 'lock',
      },
      {
        title: 'Every kind of secret',
        body: 'Logins, API keys, .env files, servers, SSH keys, databases, cloud credentials, cards, licences and notes.',
        icon: 'key',
      },
      {
        title: 'Organised by project',
        body: 'Group what each product or client depends on, then filter by project, collection, tag and type.',
        icon: 'layers',
      },
      {
        title: 'Paste anything',
        body: 'Paste a .env, card details, label: value lines or a 2FA QR screenshot, and the fields fill themselves in.',
        icon: 'paperclip',
      },
      {
        title: 'Security Center',
        body: 'Weak, reused, old and expired passwords and accounts without 2FA, with a health score that explains itself.',
        icon: 'shield',
      },
      {
        title: 'Built-in authenticator',
        body: 'Live 2FA codes, with QR import that includes Google Authenticator’s export.',
        icon: 'clock',
      },
      {
        title: 'Share safely',
        body: 'Share items by email, run team workspaces with roles, or send one-time links that expire.',
        icon: 'users',
      },
      {
        title: 'Autofill in Chrome',
        body: 'The extension fills logins on matching sites and offers to save new ones, with phishing-resistant matching.',
        icon: 'globe',
      },
    ],
    features: [
      'Self-host with Docker: one public web service and an API',
      'Web app for desktop and mobile, a Chrome extension and a Windows desktop app',
      'Import from Bitwarden, Chrome, Edge, Firefox, Notion and CSV/JSON, with duplicate detection',
      'Encrypted version history for every change',
      'Encrypted backups that only your master password can open',
      'Two-factor sign-in, passkeys, auto-lock and a full activity log',
      'Bulk move, tag, star or trash, and every move can be undone',
      'Vault-key rotation that re-encrypts everything on your device',
      'Optional AI organising that only ever sees names and websites',
      'Light and dark themes',
    ],
    audience: [
      'Developers keeping API keys, .env files and server logins out of chat and notes',
      'Freelancers and agencies with credentials for many clients',
      'Small teams that want shared secrets without a per-seat bill',
      'Anyone who wants a password manager they host and control',
    ],
    privacy:
      'Secrets are encrypted on your device with keys from your master password, which is never sent. The server cannot decrypt your vault. Some metadata, like item names, websites and tags, stays readable so search and the Security Center work.',
    disclaimer:
      'Minions has had an internal security review but no independent audit yet. Keep your own encrypted backups.',
    facts: [
      { term: 'Runs on', value: 'Your own server (Docker)' },
      { term: 'Apps', value: 'Web, Chrome, Windows' },
      { term: 'Licence', value: 'AGPL-3.0, open source' },
    ],
    faq: [
      {
        q: 'Is it really free?',
        a: 'Yes. It’s open source under the AGPL-3.0 licence, and you run it on your own server.',
      },
      {
        q: 'Is it a Bitwarden, 1Password or LastPass alternative?',
        a: 'It covers the same everyday needs: encrypted logins, autofill, 2FA codes, sharing and import from Bitwarden and browsers. It adds a vault for developer secrets like API keys, .env files, servers and SSH keys, organised by project.',
      },
      {
        q: 'Can the server owner read my passwords?',
        a: 'No. Secrets are encrypted on your device and your master password is never sent. The server can see some metadata, such as item names and websites.',
      },
      {
        q: 'What if I forget my master password?',
        a: 'The vault can’t be recovered, not even by the server owner. That’s the price of end-to-end encryption, so keep an encrypted backup and store your master password somewhere safe.',
      },
      {
        q: 'Does the AI see my passwords?',
        a: 'No. AI organising is optional and off without an API key. It only receives names and websites, and financial items are never sent.',
      },
      {
        q: 'Can I use it with a team?',
        a: 'Yes. Team workspaces have members, roles and per-item access, and you can share single items with people by email.',
      },
    ],
  },
  {
    slug: 'shotmate',
    publishedAt: '2026-10-08',
    name: 'ShotMate',
    kind: 'Desktop app',
    tagline:
      'A free screenshot app for Mac: press a hotkey, select, mark it up and paste it anywhere with ⌘V.',
    intro:
      'I built it for myself because I take screenshots all day. One shortcut freezes the screen, you drag over what matters, add an arrow, a box or a note, and press Enter. The annotated screenshot is on your clipboard, ready for Slack, ChatGPT, Notion or Mail. It lives in the menu bar, takes under 1 MB and never uploads anything. Open source under the MIT licence.',
    href: 'https://github.com/shimentosh/ShotMate/releases/latest/download/ShotMate.dmg',
    cta: 'Download for Mac',
    youtubeId: 'KGfP5Icg84k',
    source: 'https://github.com/shimentosh/ShotMate',
    os: 'macOS',
    logo: {
      src: '/tools/shotmate/icon.png',
      alt: 'ShotMate logo',
      width: 256,
      height: 256,
    },
    screenshots: [
      {
        src: '/tools/shotmate/capture.png',
        alt: 'ShotMate capture overlay: a selected area with an arrow, a red box and a text note, and the floating annotation toolbar',
        width: 1600,
        height: 1000,
      },
    ],
    tone: 'idea',
    tags: ['Open source', 'macOS', 'Screenshots', 'Productivity'],
    capabilities: [
      {
        title: 'Instant capture',
        body: 'One global shortcut (⇧⌘S by default) freezes the screen right away.',
        icon: 'bolt',
      },
      {
        title: 'Precise selection',
        body: 'Drag to select, then move, resize with handles or nudge with the arrow keys, with a live size readout.',
        icon: 'target',
      },
      {
        title: 'Simple markup',
        body: 'Pen, arrow, rectangle and text, in 6 colours and 3 thicknesses, with undo.',
        icon: 'pen',
      },
      {
        title: 'Copy to clipboard',
        body: 'Press Enter and paste anywhere. No file in between, and it takes you back to the app you were in.',
        icon: 'copy',
      },
      {
        title: 'Save as PNG',
        body: 'Optional: a save dialog that remembers your last folder, or automatic saving.',
        icon: 'download',
      },
      {
        title: 'Retina and multi-monitor',
        body: 'Captures at native pixel density on every display, with no blur or offset.',
        icon: 'monitor',
      },
      {
        title: 'Your shortcut',
        body: 'Change it in one click. It warns you about clashes with macOS and other apps.',
        icon: 'key',
      },
      {
        title: 'Private by design',
        body: 'No account, no network, no analytics. Screenshots never leave your Mac.',
        icon: 'lock',
      },
    ],
    features: [
      'Lives in the menu bar, under 1 MB on disk',
      'Native Swift, AppKit and SwiftUI on ScreenCaptureKit, no third-party code',
      'Keyboard first: P, A, R and T switch tools, ⌘Z undoes, Esc cancels',
      'Click without dragging to capture the whole display',
      'After capture: copy, save to file, or both',
      'Launches at login (you can turn it off)',
      'Universal build for Apple Silicon and Intel',
    ],
    audience: [
      'Developers pasting screenshots into VS Code, ChatGPT or a pull request',
      'Designers and PMs pointing at exactly what needs to change',
      'Support teams answering with an annotated screenshot',
      'Anyone on a Mac who misses Lightshot',
    ],
    privacy:
      'ShotMate has no network code at all. Screenshots go only to your clipboard, or to a folder you choose. There is no account and no analytics.',
    facts: [
      { term: 'Works on', value: 'macOS 14+, Apple Silicon and Intel' },
      { term: 'Licence', value: 'MIT, open source' },
      { term: 'Account needed', value: 'None' },
    ],
    faq: [
      {
        q: 'Is it really free?',
        a: 'Yes. It’s open source under the MIT licence, with no account, subscription or ads.',
      },
      {
        q: 'Is it a good Lightshot alternative for Mac?',
        a: 'Yes. It keeps Lightshot’s select, mark and copy flow, but it’s a native Mac app with Retina-sharp captures, multi-monitor support, a custom hotkey and no cloud upload.',
      },
      {
        q: 'macOS says it can’t verify the app. Is it safe?',
        a: 'ShotMate isn’t notarized by Apple yet, so macOS asks once. Go to System Settings › Privacy & Security, scroll down and click Open Anyway. Or build it yourself from the source.',
      },
      {
        q: 'Why does it need Screen Recording permission?',
        a: 'macOS asks for it for any app that captures the screen. Without it, ShotMate can only see your wallpaper. The capture happens entirely on your Mac.',
      },
      {
        q: 'Does it work on Windows?',
        a: 'No, ShotMate is Mac only. It needs macOS 14 Sonoma or later, on Apple Silicon or Intel.',
      },
    ],
  },
  {
    slug: 'dotmate',
    publishedAt: '2026-10-05',
    name: 'DotMate',
    kind: 'Desktop app',
    tagline:
      'A free, offline toolbox for creators: clip, trim and merge videos, make voiceovers, transcribe and write scripts, all on your own PC.',
    intro:
      'Twelve video, voice and AI tools in one small desktop app. No account, no subscription, no cloud: your files never leave your computer, and every tool except the downloader works offline. Open source under the MIT licence.',
    href: 'https://github.com/shimentosh/dotmate/releases/latest',
    cta: 'Download free',
    youtubeId: 'YK7uuxwIAso',
    source: 'https://github.com/shimentosh/dotmate',
    os: 'Windows, macOS',
    logo: {
      src: '/tools/dotmate/icon.png',
      alt: 'DotMate logo',
      width: 256,
      height: 256,
    },
    screenshots: [
      {
        src: '/tools/dotmate/home.png',
        alt: 'DotMate home screen with its video, voice, writing and download tools',
        width: 1440,
        height: 900,
      },
      {
        src: '/tools/dotmate/quick-trim.png',
        alt: 'Quick Trim marking short clips across long recordings for batch export',
        width: 1440,
        height: 900,
      },
      {
        src: '/tools/dotmate/carousel-video.png',
        alt: 'Carousel Video mixing images and clips with cinematic transitions and music',
        width: 1440,
        height: 900,
      },
      {
        src: '/tools/dotmate/text-to-voice.png',
        alt: 'AI Voiceover turning a script into speech with offline Kokoro voices',
        width: 1440,
        height: 900,
      },
      {
        src: '/tools/dotmate/script-writer.png',
        alt: 'Script Writer drafting a video script with a local LLM',
        width: 1440,
        height: 900,
      },
      {
        src: '/tools/dotmate/video-downloader.png',
        alt: 'Video Downloader pulling videos from YouTube, TikTok and more with yt-dlp',
        width: 1440,
        height: 900,
      },
      {
        src: '/tools/dotmate/clip-merger.png',
        alt: 'Clip Merger pairing main clips with B-roll and background music',
        width: 1440,
        height: 900,
      },
    ],
    tone: 'signal',
    tags: ['Open source', 'Video editing', 'Local AI', 'Creators'],
    capabilities: [
      {
        title: 'Batch clips',
        body: 'Mark hundreds of short moments across long recordings and export them all at source quality.',
        icon: 'video',
      },
      {
        title: 'Trim and merge',
        body: 'Batch-trim whole files, or pair main clips with random B-roll and background music.',
        icon: 'layers',
      },
      {
        title: 'Images to video',
        body: 'Slideshows and carousels with 18 cinematic transitions, effects, watermark and music.',
        icon: 'play',
      },
      {
        title: 'AI voiceover',
        body: 'Offline text-to-speech with natural Kokoro voices, one script or hundreds at once.',
        icon: 'mic',
      },
      {
        title: 'Speech to text',
        body: 'Transcribe audio, video or your mic on-device with Whisper.',
        icon: 'file',
      },
      {
        title: 'Script writer',
        body: 'Long and short video scripts from a local LLM, sent straight to the voiceover tool.',
        icon: 'pen',
      },
      {
        title: 'Video downloader',
        body: 'YouTube, TikTok, Instagram, X and 1000+ more sites, including playlists, via yt-dlp.',
        icon: 'download',
      },
      {
        title: 'Audio toolkit',
        body: 'Merge, loop or pull MP3 and WAV audio out of any audio or video file.',
        icon: 'music',
      },
    ],
    features: [
      '12 tools in a ~12 MB installer, built on Tauri 2 and Rust',
      'Hardware-accelerated encoding through WebCodecs where supported',
      'Guided first-run setup for FFmpeg, yt-dlp and AI models',
      'Re-downloads FFmpeg or yt-dlp automatically if one goes missing',
      'Render dock keeps exports visible while you switch tools',
      'A guard that stops you losing a running export',
      'Install, change or remove models any time in Settings',
      'Light and dark themes, minimise to tray',
    ],
    audience: [
      'YouTubers cutting long streams and recordings into Shorts',
      'Faceless channels making scripts and voiceovers at scale',
      'Reels and TikTok creators building carousels and slideshows',
      'Anyone who wants creator tools without subscriptions or uploads',
    ],
    privacy:
      'Everything runs on your own computer. Your videos, audio and scripts are never uploaded, there is no account and no telemetry. The AI models download once, then work offline.',
    facts: [
      { term: 'Works on', value: 'Windows, macOS' },
      { term: 'Licence', value: 'MIT, open source' },
      { term: 'Account needed', value: 'None' },
    ],
    toolbox: [
      {
        id: 'video',
        title: 'Video',
        blurb: 'Cut, combine and build videos in batches, at the quality you recorded them.',
        icon: 'video',
        tone: 'signal',
        items: [
          {
            name: 'Quick Trim',
            icon: 'video',
            body: 'Turn long recordings into hundreds of short clips, or batch-trim whole files with one range.',
            points: [
              'Batch Clips: mark as many 2.5 s moments as you like, then slide, resize or edit any clip',
              'Exports clip_001.mp4 … clip_500.mp4 at the source resolution and frame rate',
              'Trim Files: one draggable range for a whole batch of videos',
              'Your originals are only read, never changed or uploaded',
            ],
            shot: dotmateShot(
              'quick-trim',
              'Quick Trim: import long videos, mark moments, add clips, export them all',
            ),
          },
          {
            name: 'Clip Merger',
            icon: 'layers',
            body: 'Pair your main clips with random B-roll and background music, in batches.',
            points: [
              'Separate drop zones for main clips, B-roll and music',
              'Aspect-ratio presets for Shorts, Reels and YouTube',
              'A merge queue, so many outputs build in one go',
            ],
            shot: dotmateShot(
              'clip-merger',
              'Clip Merger with main clips, B-roll, background music and a merge queue',
            ),
          },
          {
            name: 'Image to Video',
            icon: 'play',
            body: 'Turn a folder of photos into a polished slideshow video.',
            points: [
              'Transitions, effects and colour adjustment',
              'A styled progress bar and your own watermark',
              'Background music, 9:16 or any size, with a live preview',
            ],
            shot: dotmateShot(
              'image-to-video',
              'Image to Video: images, a live 9:16 preview and the styling panel',
            ),
          },
          {
            name: 'Carousel Video',
            icon: 'grid',
            body: 'Mix images and clips into carousels made for Reels, Shorts and TikTok.',
            points: [
              '18 cinematic transitions and a dozen layout styles',
              'Transition sound effects and background audio',
              'Colour adjustment and slide templates',
            ],
            shot: dotmateShot(
              'carousel-video',
              'Carousel Video with its layout styles: full screen, 3D carousel, polaroid and more',
            ),
          },
          {
            name: 'File Shuffler',
            icon: 'repeat',
            body: 'Randomise the names, order and dates of video files, then export them as a ZIP or into a folder.',
          },
        ],
      },
      {
        id: 'voice',
        title: 'Audio & voice',
        blurb: 'Voiceovers and transcripts from AI that runs on your own computer.',
        icon: 'mic',
        tone: 'create',
        items: [
          {
            name: 'AI Voiceover',
            icon: 'mic',
            body: 'Text-to-speech on your PC, with no credits and no character limits.',
            points: [
              '10 natural Kokoro voices, plus 10 optional Supertonic voices',
              'Speed control, one script or many, saved as WAV',
              'Runs offline once the voices are downloaded',
            ],
            shot: dotmateShot(
              'text-to-voice',
              'AI Voiceover: pick a Kokoro voice, paste a script, generate speech',
            ),
          },
          {
            name: 'Speech to Text',
            icon: 'file',
            body: 'Transcribe audio, video or a microphone recording, privately, on-device.',
            points: [
              'Whisper tiny, base or small: pick speed or accuracy',
              'Auto-detects the language, or record straight from the mic',
              'MP3, WAV, M4A, FLAC, MP4 and more',
            ],
            shot: dotmateShot(
              'speech-to-text',
              'Speech to Text with the on-device Whisper engine and a record button',
            ),
          },
          {
            name: 'Bulk Voice',
            icon: 'list',
            body: 'Turn many scripts into many voice files in a single run.',
          },
          {
            name: 'Audio Toolkit',
            icon: 'music',
            body: 'Merge, loop or extract MP3 and WAV audio from any audio or video file.',
          },
        ],
      },
      {
        id: 'writing',
        title: 'Writing',
        blurb: 'Scripts and prompts from a local LLM, with nothing sent to the cloud.',
        icon: 'pen',
        tone: 'idea',
        items: [
          {
            name: 'Script Writer',
            icon: 'pen',
            body: 'Long-form YouTube and short-form video scripts, streamed as they’re written.',
            points: [
              'Tone, point of view, duration and structure controls',
              '“Viral mode” for open loops and curiosity gaps',
              'Sends the script straight to AI Voiceover',
            ],
            shot: dotmateShot(
              'script-writer',
              'Script Writer with tone, point of view, duration and structure controls',
            ),
          },
          {
            name: 'Script to Image Prompts',
            icon: 'spark',
            body: 'Split a script into scenes and write a matching image-generation prompt for each one.',
          },
        ],
      },
      {
        id: 'download',
        title: 'Download',
        blurb: 'Grab your source material from almost anywhere.',
        icon: 'download',
        tone: 'build',
        items: [
          {
            name: 'Video Downloader',
            icon: 'download',
            body: 'Download video or audio from YouTube, TikTok, Instagram, X and 1000+ more sites.',
            points: [
              'Up to 4K, as MP4, WebM or MKV, or audio only',
              'Paste many links at once, playlists included',
              'Download just a section of a long video',
              'Optional cookies.txt for sites that need a login',
            ],
            shot: dotmateShot(
              'video-downloader',
              'Video Downloader with format, quality, file type and clip section options',
            ),
          },
        ],
      },
    ],
    engines: [
      {
        job: 'Speech to text',
        name: 'Whisper',
        size: '75–466 MB',
        note: 'whisper.cpp, in tiny, base or small',
        icon: 'file',
      },
      {
        job: 'Text to speech',
        name: 'Kokoro-82M',
        size: '~330 MB',
        note: 'Through sherpa-onnx, with optional Supertonic voices',
        icon: 'mic',
      },
      {
        job: 'Script writing',
        name: 'Ollama',
        size: 'Your choice',
        note: 'Llama 3.2, Qwen 2.5 or any chat model',
        icon: 'cpu',
      },
      {
        job: 'Script writing',
        name: 'Claude Code, Codex, Gemini',
        size: 'Already installed',
        note: 'Detected automatically and run read-only in a scratch folder',
        icon: 'code',
      },
    ],
    faq: [
      {
        q: 'Is it really free?',
        a: 'Yes. It’s open source under the MIT licence: no credits, watermarks, accounts or paid tiers.',
      },
      {
        q: 'Does it work offline?',
        a: 'Yes. After the first-run download of FFmpeg and the models you choose, every tool except the Video Downloader works without internet.',
      },
      {
        q: 'Do I need a powerful GPU?',
        a: 'No. Whisper and Kokoro run on a normal CPU. Ollama is faster with a GPU, but small models like Llama 3.2 3B work on most modern laptops.',
      },
      {
        q: 'Is it a CapCut, Descript or ElevenLabs alternative?',
        a: 'For everyday jobs like batch trimming, slideshows, carousels, voiceovers and transcripts, yes, and it runs offline. It isn’t a full timeline editor.',
      },
      {
        q: 'Windows says “Windows protected your PC”. Is it safe?',
        a: 'Releases aren’t code-signed yet, so SmartScreen warns about every new version. Click More info, then Run anyway. Or build it yourself from the source.',
      },
      {
        q: 'Does it run on Linux or Intel Macs?',
        a: 'Not yet. Windows 10/11 and Apple Silicon Macs have downloads today; Intel Mac and Linux builds are on the roadmap.',
      },
    ],
  },
  {
    slug: 'chatgpt-auto-chat',
    publishedAt: '2026-10-05',
    name: 'ChatGPT Auto Chat',
    kind: 'Chrome extension',
    tagline:
      'Queue up prompts and let ChatGPT answer them one by one, automatically. Then collect the replies.',
    intro:
      'Paste a list of prompts, hit start and walk away. It waits for ChatGPT to finish each reply before sending the next one: no clicking, no waiting, no copy-pasting.',
    href: 'https://chromewebstore.google.com/detail/chatgpt-auto-chat/fpbogjahcaeiojmjnocfgdogammodjli',
    cta: 'Add to Chrome',
    youtubeId: 'YJA_T8wg29M',
    logo: {
      src: '/tools/chatgpt-auto-chat/icon.png',
      alt: 'ChatGPT Auto Chat logo',
      width: 128,
      height: 128,
    },
    screenshots: [
      {
        src: '/tools/chatgpt-auto-chat/overview.png',
        alt: 'ChatGPT Auto Chat sidebar running a queue of five prompts over two cycles',
        width: 1280,
        height: 800,
      },
    ],
    tone: 'build',
    tags: ['ChatGPT', 'AI', 'Automation'],
    capabilities: [
      {
        title: 'Bulk prompt queue',
        body: 'Paste 10, 50 or 100 prompts, one per line, and let them run.',
        icon: 'list',
      },
      {
        title: 'Multi-cycle loops',
        body: 'Repeat the whole list as many times as you want.',
        icon: 'repeat',
      },
      {
        title: 'Smart wait',
        body: 'Detects when ChatGPT has finished replying before it sends the next prompt.',
        icon: 'clock',
      },
      {
        title: 'Stop and resume',
        body: 'Pause any time and pick up right where you left off.',
        icon: 'play',
      },
      {
        title: 'Response collector',
        body: 'Pull full replies, code blocks, paragraphs, list items or headers off the page.',
        icon: 'inbox',
      },
      {
        title: 'Live pick',
        body: 'Click any element on the page and it writes the CSS selector for you.',
        icon: 'target',
      },
      {
        title: 'Copy or download',
        body: 'Copy everything you collected to the clipboard, or save it as a .txt file.',
        icon: 'download',
      },
      {
        title: 'Live progress',
        body: 'Progress bar, live status and elapsed time while it runs.',
        icon: 'chart',
      },
    ],
    features: [
      'Prompts go in the sidebar, one per line',
      'Set how many cycles to run',
      'Optional delay (ms) before each send for extra reliability',
      'Waits for each reply to finish before moving on',
      'Activity log panel',
      'Light and dark theme',
      'Works on chatgpt.com',
    ],
    audience: [
      'Generating content in bulk: blog posts, product descriptions, emails',
      'Running the same set of prompts across many topics',
      'Prompt experiments and automated testing',
      'Collecting and exporting ChatGPT responses',
    ],
    facts: [
      { term: 'Works in', value: 'Google Chrome' },
      { term: 'Works on', value: 'chatgpt.com' },
      { term: 'Exports', value: 'Clipboard, TXT' },
    ],
  },
  {
    slug: 'instagram-scraper',
    publishedAt: '2026-10-05',
    name: 'Instagram Scraper',
    kind: 'Chrome extension',
    tagline:
      'Export Instagram profiles, posts, followers, hashtags and comments to CSV or JSON in a click.',
    intro:
      'Collect public Instagram data straight from your browser. No API key, no third-party server, no signup: install it, open Instagram and start scraping.',
    href: 'https://chromewebstore.google.com/detail/instagram-scraper-posts-h/ppkljldebhpengdgcpbghkckgdnkfadm',
    cta: 'Add to Chrome',
    youtubeId: '3pz56-mJyd8',
    logo: {
      src: '/tools/instagram-scraper/icon.png',
      alt: 'Instagram Scraper logo',
      width: 128,
      height: 128,
    },
    screenshots: [
      {
        src: '/tools/instagram-scraper/overview.png',
        alt: 'Instagram Scraper popup with the seven scrape types and the Start Scraping button',
        width: 1280,
        height: 800,
      },
      {
        src: '/tools/instagram-scraper/posts.png',
        alt: 'Scraping posts: likes, comments, captions, views, dates and URLs collected into a table',
        width: 1280,
        height: 800,
      },
      {
        src: '/tools/instagram-scraper/hashtags-comments.png',
        alt: 'Scraping a hashtag and a post’s comments side by side',
        width: 1280,
        height: 800,
      },
      {
        src: '/tools/instagram-scraper/export.png',
        alt: 'Exporting scraped data to CSV, JSON, HTML or TXT',
        width: 1280,
        height: 800,
      },
    ],
    tone: 'create',
    tags: ['Instagram', 'Data export', 'Marketing research'],
    capabilities: [
      {
        title: 'Profiles',
        body: 'Bio, follower, following and post counts, verification, business category, website and user ID.',
        icon: 'user',
      },
      {
        title: 'Posts',
        body: 'URLs, captions, hashtags, mentions, likes, comments, views, timestamps, media type and location.',
        icon: 'grid',
      },
      {
        title: 'Followers',
        body: 'Full list with usernames, names, verification and privacy status, counts and profile URLs.',
        icon: 'users',
      },
      {
        title: 'Following',
        body: 'The same detail as followers, for any account’s following list.',
        icon: 'users',
      },
      {
        title: 'Hashtags',
        body: 'Top posts under any hashtag, with engagement, captions, media type and owner details.',
        icon: 'tag',
      },
      {
        title: 'Comments',
        body: 'Every comment on a public post, with nested replies. Sort by popular or most recent.',
        icon: 'chat',
      },
      {
        title: 'Likers',
        body: 'Who liked a public post: up to 500 accounts with verification and follower counts.',
        icon: 'heart',
      },
      {
        title: 'Export anywhere',
        body: 'CSV for Excel and Sheets, JSON for code and automations, HTML to share, TXT for anything else.',
        icon: 'download',
      },
    ],
    features: [
      'Up to 5,000 items per session',
      'Pick exactly which fields to collect',
      'Verified-only and skip-private filters',
      'Filter posts by image, video or carousel',
      'Include or skip comment replies',
      'Live progress bar and activity log',
      'Stop at any time with one click',
      'Detects the Instagram page you’re on',
      'Files auto-named with the date',
      'Light and dark mode',
    ],
    audience: [
      'Social media managers tracking competitors',
      'Marketers researching influencers and engagement',
      'Recruiters looking for creators and brand ambassadors',
      'Analysts and researchers building Instagram datasets',
      'Agencies putting together client reports',
    ],
    privacy:
      'It runs entirely in your browser using your existing Instagram session. Nothing is sent to an external server and no credentials are stored. It only reads public accounts and content you can already see.',
    disclaimer:
      'For publicly available Instagram data only. Use it responsibly and within Instagram’s Terms of Service.',
    facts: [
      { term: 'Works in', value: 'Google Chrome' },
      { term: 'Exports', value: 'CSV, JSON, HTML, TXT' },
      { term: 'Account needed', value: 'Your Instagram login' },
    ],
  },
];
