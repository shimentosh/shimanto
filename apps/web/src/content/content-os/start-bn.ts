import type { StartCopy } from './start';

const setupPrompt = `এই folder-এ Content OS সেট আপ করে দাও

এই folder টাই Content OS, এখানে যদি শুধু content-os-এর zip বা একটা content-os folder দেখো, তাহলে আগে zip খুলে content-os-এর ভেতরের সব ফাইল এই folder-এ নিয়ে এসো

১. Node.js 22+, pnpm, Git আর FFmpeg আছে কিনা চেক করো, যা নেই আমি হ্যাঁ বললে install করো
২. pnpm install চালাও, তারপর pnpm exec playwright install chromium
৩. .env.example কপি করে .env.local বানাও
৪. pnpm cos doctor চালাও, যা ধরা পড়ে সব ঠিক করো
৫. pnpm dev দিয়ে Studio চালু করো, আর link টা দাও

প্রতিটা ধাপ এক লাইনে সহজ বাংলায় বলো, আমার password লাগে বা টাকা খরচ হয়, এমন কিছুর আগে জিজ্ঞেস করো`;

export const startBn: StartCopy = {
  meta: {
    title: 'এখান থেকে শুরু: Content OS সেট আপ আর প্রথম ভিডিও',
    description:
      'একদম নতুনদের জন্য ধাপে ধাপে: Content OS ডাউনলোড করে zip খুলুন, Claude, Codex (ChatGPT) বা Antigravity-তে (Gemini) খুলুন, একটা prompt পেস্ট করুন, আপনার page সেট আপ করে প্রথম ভিডিও বানান',
  },
  hero: {
    badge: 'এখান থেকে শুরু',
    title: 'ডাউনলোড থেকে',
    rest: 'প্রথম ভিডিও পর্যন্ত',
    intro:
      'সাতটা ধাপ, কোডিং জানা লাগবে না, যে AI app আপনি আগে থেকেই ব্যবহার করেন সেটা বেছে নিন, prompt কপি করুন, বাকিটা Content OS করে দেবে',
    time: 'মোটামুটি ৩০ মিনিট, বেশিরভাগটাই অপেক্ষা',
    worksWith: 'যেগুলোতে চলে',
  },
  sections: [
    { href: '#download', label: 'ডাউনলোড', icon: 'download' },
    { href: '#open', label: 'আপনার AI', icon: 'monitor' },
    { href: '#setup', label: 'সেট আপ', icon: 'spark' },
    { href: '#video', label: 'ভিডিও', icon: 'video' },
  ],
  toc: 'ধাপগুলো',
  copy: 'কপি',
  copied: 'কপি হয়েছে',
  promptFor: 'Claude, Codex বা Antigravity-তে পেস্ট করুন',
  platforms: {
    label: 'আপনি কোন AI app ব্যবহার করেন?',
    plan: 'যে plan লাগবে',
    freeOk: 'ফ্রি অ্যাকাউন্টে চলবে',
    freeNo: 'ফ্রি plan-এ চলবে না',
    items: [
      {
        id: 'claude',
        name: 'Claude',
        by: 'Claude',
        plan: 'Claude Pro বা তার উপরের plan',
        free: false,
        steps: [
          'Claude-এর desktop app install করে sign in করুন',
          'উপরের Code ট্যাবে যান',
          'মেসেজ লেখার ঘরের নিচে Local বেছে নিন, তারপর Open folder… চেপে content-os folder টা দিন',
          'মেসেজের ঘরেই নিচের prompt গুলো পেস্ট করবেন',
        ],
        tip: 'Windows-এ আগে Git for Windows install করুন (git-scm.com), তারপর Claude app টা বন্ধ করে আবার খুলুন, VS Code-এ Claude Code extension দিয়েও একইভাবে চলে',
        link: { label: 'Claude app নামান', href: 'https://claude.com/download' },
      },
      {
        id: 'codex',
        name: 'Codex',
        by: 'ChatGPT',
        plan: 'ChatGPT Plus বা তার উপরের plan',
        free: false,
        steps: [
          'OpenAI-এর Codex app install করুন (Mac বা Windows), আপনার ChatGPT অ্যাকাউন্ট দিয়ে sign in করুন',
          'Project folder হিসেবে content-os folder টা বেছে নিন, Windows-এ Add new project বা Ctrl+O',
          'মেসেজের ঘরেই নিচের prompt গুলো পেস্ট করবেন',
        ],
        tip: 'ChatGPT-এর ফ্রি plan-এ desktop app-এ Codex চালিয়ে দেখা যায়, কিন্তু সীমা খুব কম, পরীক্ষা করতে চলবে, রোজ ভিডিও বানাতে চলবে না',
        link: { label: 'Codex app নামান', href: 'https://developers.openai.com/codex/app' },
      },
      {
        id: 'antigravity',
        name: 'Antigravity',
        by: 'Google (Gemini)',
        plan: 'একটা ফ্রি Google অ্যাকাউন্ট',
        free: true,
        steps: [
          'Google Antigravity install করে আপনার Google অ্যাকাউন্ট দিয়ে sign in করুন',
          'content-os folder টা খুলুন (File → Open Folder)',
          'Agent-এর সাথে নতুন কথোপকথন শুরু করুন, সেখানেই নিচের prompt গুলো পেস্ট করবেন',
        ],
        tip: 'ফ্রি অ্যাকাউন্টে সপ্তাহে একটা ব্যবহারের সীমা আছে, Google AI Pro নিলে সীমা বাড়ে',
        link: { label: 'Antigravity নামান', href: 'https://antigravity.google' },
      },
    ],
  },
  steps: [
    {
      id: 'download',
      title: 'Content OS ডাউনলোড করুন',
      icon: 'download',
      tone: 'signal',
      lead: 'পেমেন্ট কনফার্ম হলেই আপনার অ্যাকাউন্টে পেয়ে যাবেন',
      blocks: [
        {
          kind: 'steps',
          items: [
            'আপনার অ্যাকাউন্ট খুলুন, ইমেইল দিন, আমরা ইমেইলে ৬ সংখ্যার একটা কোড পাঠাব, password লাগবে না',
            'Downloads-এ গিয়ে Content OS নামান, এটা content-os-….zip নামের একটা zip ফাইল',
          ],
        },
        {
          kind: 'link',
          label: 'আমার অ্যাকাউন্ট খুলুন',
          href: '{portal}/downloads',
          icon: 'download',
        },
        {
          kind: 'tip',
          text: 'আমাদের ইমেইল পাননি? Spam আর Promotions ফোল্ডার দেখুন, আর inbox-এ “shimanto” লিখে সার্চ করুন',
        },
      ],
    },
    {
      id: 'unzip',
      title: 'Zip খুলুন',
      icon: 'archive',
      tone: 'idea',
      lead: 'content-os নামের একটা folder পাবেন',
      blocks: [
        {
          kind: 'table',
          head: ['কম্পিউটার', 'যা করবেন'],
          rows: [
            ['Mac', 'zip-এ ডাবল ক্লিক করুন, পাশেই content-os folder চলে আসবে'],
            ['Windows', 'zip-এ রাইট ক্লিক → Extract All → Extract'],
          ],
        },
        {
          kind: 'tip',
          text: 'content-os folder টা সহজ কোনো জায়গায় রাখুন, যেমন Documents, iCloud, OneDrive বা Google Drive-এর folder-এ রাখবেন না, sync হতে গিয়ে ধীর হয়ে যায়',
        },
      ],
    },
    {
      id: 'open',
      title: 'আপনার AI-তে folder টা খুলুন',
      icon: 'monitor',
      tone: 'build',
      lead: 'যেটার plan আপনার আছে সেটাই ব্যবহার করুন, তিনটাই Content OS-এর একই নিয়ম মেনে চলে',
      blocks: [{ kind: 'platforms' }],
    },
    {
      id: 'setup',
      title: 'সেটআপ prompt পেস্ট করুন',
      icon: 'spark',
      tone: 'spark',
      lead: 'আপনার AI সব install করে Studio চালু করে দেবে',
      blocks: [
        { kind: 'prompt', label: 'সেটআপ prompt', text: setupPrompt },
        {
          kind: 'steps',
          items: [
            'ও আপনার কম্পিউটার চেক করবে, প্রতিটা টুল install করার আগে জিজ্ঞেস করবে, হ্যাঁ বলুন',
            'কম্পিউটার যদি তার password চায়, সেটা নিজে টাইপ করবেন',
            '১০ থেকে ২০ মিনিট লাগে, চলতে দিন',
            'শেষে localhost:3000/studio-এর মতো একটা link দেবে, browser-এ খুলুন, এটাই আপনার Studio',
          ],
        },
        {
          kind: 'tip',
          text: 'ওর সাথে বাংলায় বা ইংরেজিতে কথা বলতে পারবেন, কোথাও আটকে গেলে যা দেখছেন সেটাই লিখে দিন',
        },
      ],
    },
    {
      id: 'page',
      title: 'আপনার page সেট আপ করুন',
      icon: 'palette',
      tone: 'create',
      lead: 'একটা page মানে একটা brand বা চ্যানেল, আপনার ভাষা, রং আর দর্শক ও একবারেই শিখে নেয়',
      blocks: [
        {
          kind: 'p',
          text: 'এগুলো হাতের কাছে রাখুন: brand বা চ্যানেলের নাম, লোগো, দুই-তিনটা রং, কাদের জন্য কনটেন্ট বানান, আর কোন ভাষায়',
        },
        {
          kind: 'prompt',
          label: 'Page prompt',
          text: 'আমার brand-এর জন্য একটা নতুন Content OS page বানাও\n\nনাম: <আপনার brand>\nভাষা: <বাংলা বা ইংরেজি>\nমূল প্ল্যাটফর্ম: <Facebook, YouTube, Instagram বা TikTok>\nলোগো আর ছবি: <যে folder-এ আছে>\n\nআমার দর্শক, আমার কথা বলার ধরন, আমি কী অফার করি আর আমার নিয়মগুলো নিয়ে একটা একটা করে প্রশ্ন করো, তারপর brand kit সেট আপ করে Studio-তে page টা দেখাও',
        },
        {
          kind: 'tip',
          text: 'কয়েকটা brand-এর জন্য কনটেন্ট বানান? প্রতিটার জন্য আলাদা page বানান, page গুলো কখনো মিশে যায় না',
        },
      ],
    },
    {
      id: 'video',
      title: 'প্রথম ভিডিও বানান',
      icon: 'video',
      tone: 'signal',
      lead: 'স্ক্রিপ্ট, দৃশ্য, render আর চেক, সব এক মেসেজে',
      blocks: [
        {
          kind: 'prompt',
          label: 'ভিডিও prompt',
          text: 'আমার page <page-এর নাম>-এর জন্য <আপনার বিষয়> নিয়ে ৪৫ সেকেন্ডের একটা Reel বানাও\n\nআমার ভঙ্গিতে স্ক্রিপ্ট লেখো, মানানসই একটা format বেছে নাও, দৃশ্যগুলো বানাও, render করো, টাইমিং আর অডিও চেক করো, তারপর বলো কোথায় দেখব',
        },
        {
          kind: 'steps',
          items: [
            'Studio-র Videos-এ গিয়ে দেখুন',
            'কিছু বদলাতে চান? সোজা ভাষায় বলুন: “শুরুর লাইনটা আরও জোরালো করো”, “একটু ধীরে”, “আমার brand-এর রং বেশি ব্যবহার করো”',
            'পছন্দ হলে বলুন: “final render করে caption আর hashtag সহ export করো”',
          ],
        },
        {
          kind: 'tip',
          text: 'Voice-over, AI ছবি আর AI ভিডিওর জন্য আপনার নিজের API key লাগে, এগুলো ঐচ্ছিক, বিল আসে আপনার নিজের অ্যাকাউন্টে, Studio-র Settings-এ যোগ করবেন, key ছাড়া কী কী বানানো যায় আপনার AI-কে জিজ্ঞেস করুন',
        },
      ],
    },
    {
      id: 'daily',
      title: 'এরপর প্রতিদিন',
      icon: 'calendar',
      tone: 'build',
      lead: 'বলুন, দেখে নিন, পোস্ট করুন',
      blocks: [
        {
          kind: 'prompt',
          label: 'রোজকার prompt',
          text: '<page-এর নাম> আজ কী পোস্ট করবে? কারণসহ তিনটা আইডিয়া দাও, তারপর যেটা বেছে নেব সেটা বানিয়ে, চেক করে, পোস্ট করার মতো করে export করো',
        },
        {
          kind: 'tip',
          text: 'Claude-এ শর্টকাটও আছে: /next-post, /video, /carousels, সবগুলো গাইডে লেখা আছে',
        },
      ],
    },
  ],
  visuals: {
    download: {
      from: 'Shimanto',
      subject: 'is your sign-in code',
      downloads: 'Downloads',
      download: 'ডাউনলোড',
      version: 'সর্বশেষ ভার্সন',
    },
    unzip: { where: 'Documents' },
    app: { openFolder: 'Open folder…', placeholder: 'এখানে prompt পেস্ট করুন' },
    setup: {
      ask: 'এই folder-এ Content OS সেট আপ করে দাও',
      question: 'FFmpeg নেই, install করব?',
      yes: 'হ্যাঁ',
      checks: ['Node.js 22', 'pnpm আর Git', 'FFmpeg', 'সব install হয়েছে'],
      ready: 'Studio চালু',
    },
    page: {
      name: 'ঢাকার খাবার ডায়েরি',
      initial: 'ঢ',
      rows: [
        ['দর্শক', 'ঢাকার খাদ্যপ্রেমী'],
        ['ভঙ্গি', 'আন্তরিক, মজার, ছোট'],
        ['ভাষা', 'বাংলা'],
      ],
      ready: 'Page তৈরি',
    },
    video: {
      title: '৩০০ টাকার নিচে সেরা বিরিয়ানি',
      steps: ['স্ক্রিপ্ট', 'দৃশ্য', 'ভয়েস', 'Render', 'চেক'],
      final: 'Final render',
      exported: 'Export হয়েছে',
      tags: ['Caption', '#hashtag', 'Thumbnail'],
    },
    daily: {
      ideas: [
        {
          title: '৫০ টাকার নিচে ৩টা স্ট্রিট ফুড',
          why: 'গত সপ্তাহে সস্তা খাবারের পোস্ট সবচেয়ে ভালো চলেছে',
        },
        { title: 'সকাল ৭টায় পুরান ঢাকার নাস্তা', why: 'সকালের পোস্ট বেশি save হয়' },
        { title: 'কাচ্চি না তেহারি, সত্যি করে', why: 'তুলনার পোস্টে কমেন্ট বেশি আসে' },
      ],
      pick: 'এটা বানাও',
    },
  },
  help: {
    title: 'আটকে গেছেন?',
    body: 'আপনার AI-কে সোজা ভাষায় জিজ্ঞেস করুন, পুরো project টা ও চেনে, তাও না হলে WhatsApp গ্রুপ, Discord বা Telegram-এ জিজ্ঞেস করুন, link গুলো আপনার কেনার ইমেইলে, অ্যাকাউন্টে আর সাইটের নিচে আছে',
    guides: 'সব গাইড',
  },
};
