import type { IconName } from '@shimanto/ui';
import { clientOsBd } from './clientos-bd';
import { community } from './navigation';

/**
 * The ClientOS Bangladesh niche pages, in English (`/clientos/bd/<niche>`): one short page per
 * kind of buyer a Facebook ad speaks to, read mostly on a phone. Same product, store price,
 * bKash/Nagad checkout and setup promise as `/clientos/bd`. The shared parts take the English
 * page's copy (`clientos-bd.ts`) where it says the same thing; the setup promise, the server's
 * cost and how to pay by hand are written here in English, matching the Bangla page's facts.
 *
 * Every claim is something ClientOS does today, checked against getclientos.com's feature list
 * and the ClientOS repo (December 2026). ClientOS never finds sites, writes, edits videos, runs
 * ads or builds links itself: the agency's team does the work, ClientOS keeps it in order.
 *
 * Copy rules: plain English for readers whose first language is Bangla (short words, short
 * sentences, no idioms), benefit-led names (what the buyer gets, not what the feature is called),
 * two-line headlines, no income promises, no crypto, no em dashes.
 */

export type NicheSlug =
  | 'freelancers'
  | 'agencies'
  | 'seo-agencies'
  | 'video-editing-agencies'
  | 'digital-marketing-agencies';

const MEDIA = 'https://media.shimanto.xyz/media/clientos';

/**
 * Real screenshots of ClientOS (the public demo, December 2026), WebP in two widths on R2: the
 * agency's admin and the client portal. Demo data, mostly a link-building agency's.
 */
const SHOT_SIZES = {
  'admin-dashboard': 1081,
  'admin-todo': 1085,
  'admin-messages': 1073,
  'admin-tickets': 1064,
  'admin-orders': 1088,
  'admin-clients': 1088,
  'admin-invoices': 1093,
  'admin-subscriptions': 1085,
  'admin-reports': 1084,
  'admin-expenses': 1086,
  'admin-store': 1089,
  'admin-sales': 1090,
  'admin-leads': 1083,
  'portal-overview': 1093,
  'portal-order-brief': 1081,
  'portal-service': 1077,
} as const;
export type ShotKey = keyof typeof SHOT_SIZES;

/** A screenshot's two files and its size, for `<img srcSet>`. */
export function shot(key: ShotKey) {
  return {
    src: `${MEDIA}/screens/${key}.webp`,
    small: `${MEDIA}/screens/${key}-900.webp`,
    width: 1600,
    height: SHOT_SIZES[key],
    /** Where it sits: the agency's admin or the client's portal. */
    side: key.startsWith('portal') ? ('portal' as const) : ('admin' as const),
  };
}

/**
 * Dark-theme screens of the running ClientOS demo in its orange brand, on R2: each at 1600 and
 * 900 wide from a 1440×900 window, and a phone shot (390×844 at 3x, 780 wide) where the screen
 * reads well on a phone.
 */
const UI = 'https://media.shimanto.xyz/media/clientos/ui';
export type UiKey =
  | 'portal-home'
  | 'portal-service'
  | 'portal-order'
  | 'portal-links'
  | 'admin-dashboard'
  | 'admin-order'
  | 'admin-todo'
  | 'admin-invoices'
  | 'admin-subscriptions'
  | 'admin-tickets'
  | 'admin-payments';
export const uiShot = (key: UiKey) => ({
  src: `${UI}/${key}-dark-v2.webp`,
  small: `${UI}/${key}-dark-v2-900.webp`,
  width: 1600,
  height: 1000,
});
export const uiPhone = (key: UiKey) => ({
  src: `${UI}/${key}-dark-v2-phone.webp`,
  width: 780,
  height: 1688,
});

type Line = { icon: IconName; title: string; body: string };

/** One step of a feature's little flow: a logo (a payment gateway, Gmail) or an icon, and a word. */
export type FlowNode = { label: string; icon?: IconName; logo?: string };

/**
 * What one feature does for this buyer: the line, the mess it ends (`was`) and a small flow of
 * what goes in and what comes out (`from` → `to`), drawn on its card with logos and icons.
 */
export type Feature = Line & { was: string; flow: { from: FlowNode[]; to: FlowNode } };

/** Logos for the flows: the gateways ClientOS takes money through, and the tools it replaces. */
const BRAND = '/clientos/brands/color';
const LOGO = {
  stripe: `${BRAND}/stripe.svg`,
  paypal: `${BRAND}/paypal.svg`,
  manual: `${BRAND}/manual.svg`,
  bank: `${BRAND}/bank.svg`,
  gmail: `${BRAND}/gmail.svg`,
  sheets: `${BRAND}/googlesheets.svg`,
  drive: `${BRAND}/googledrive.svg`,
  whatsapp: `${BRAND}/whatsapp.svg`,
  messenger: `${BRAND}/messenger.svg`,
  trello: `${BRAND}/trello.svg`,
} as const;

/**
 * Money in: the client pays through your own gateways, straight to your account. "Manual" is
 * ClientOS's manual payment: a method the agency names and explains, the buyer sends the
 * transaction ID and a person confirms it.
 */
const GATEWAYS: FlowNode[] = [
  { label: 'Stripe', logo: LOGO.stripe },
  { label: 'PayPal', logo: LOGO.paypal },
  { label: 'Bank', logo: LOGO.bank },
  { label: 'Manual payment', logo: LOGO.manual },
];

export type NicheCopy = {
  slug: NicheSlug;
  /** For analytics: the view_item's category, so each niche's views read apart in GA4 and GTM. */
  track: string;
  meta: { title: string; description: string };
  og: { image: string; width: number; height: number; alt: string };
  /** The menu's order button. */
  buy: string;
  hero: {
    /** Who it's for, in the pill over the headline; `fiverr` puts Fiverr's wordmark in front. */
    badge: string;
    logo?: 'fiverr';
    title: string;
    rest: string;
    /** The tools the buyer juggles today, shown greyed out under the headline, flowing into ClientOS. */
    tools?: Array<{ label: string; logo: string; fix: string }>;
    /** The line beside ClientOS's mark at the end of the tools row. */
    toolsCaption?: string;
    intro: string;
    buy: string;
    /**
     * `buy` leads with Buy now (orange) and opens the live demo itself beside it, instead of
     * booking a demo on WhatsApp. For pages with a price low enough to buy on sight.
     */
    lead?: 'buy';
    /** A real screenshot, or a drawn screen where none shows the niche's work. */
    visual:
      | { ui: UiKey; phone: UiKey; url: string }
      | { shot: ShotKey; url: string }
      | { drawn: 'links' | 'video'; url: string };
    /** Three short promises under the picture. */
    ticks: Array<{ icon: IconName; text: string }>;
  };
  /** The everyday mess, each with what ClientOS does instead. */
  pain: {
    title: string;
    rest: string;
    /** Each mess, the tools it lives in now (drawn as logos), and the fix. */
    items: Array<{ pain: string; fix: string; tools: FlowNode[] }>;
  };
  /** A marketplace against your own store, side by side. */
  compare?: {
    title: string;
    rest: string;
    us: string;
    rows: Array<{ icon: IconName; topic: string; them: string; us: string }>;
    note: string;
    /** Whose trademark the logo is. */
    legal: string;
  };
  /** The feature slider's headline, and its slides in this buyer's order. */
  tour: { title: string; rest: string; slides: SlideKey[] };
  features: { title: string; rest: string; items: Feature[] };
  /** The dream section's headline, in this buyer's words. */
  dream: { title: string; rest: string };
  /** A real agency on ClientOS, its words as it gave them. */
  proof?: {
    eyebrow: string;
    name: string;
    what: string;
    lead: string;
    quote: string;
    stats: Array<{ value: string; label: string }>;
    link: string;
    href: string;
  };
  pricing: { line: string };
  faq: Array<{ q: string; a: string }>;
  final: { title: string; rest: string; buy: string };
  sticky: string;
  footer: string;
};

/** The English page's answers, picked by their question, so a niche page asks only what it needs. */
const ask = (q: string) => {
  const found = clientOsBd.faq.list.find((item) => item.q === q);
  if (!found) throw new Error(`clientos-bd-niches: no shared question "${q}"`);
  return found;
};
const PAY = ask('How do I pay?');
/**
 * The English list has no server question, and its install answer ("You do") predates the setup
 * promise these pages make, so these two follow the Bangla page's answers.
 */
const SERVER = {
  q: 'What does the server cost?',
  a: "ClientOS runs on a small server (a VPS) in your name. 2 GB of RAM is enough, like RackNerd's 2 GB VPS, now $35.99 paid once a year (about ৳4,400), so about ৳370 a month. You pay the hosting company directly, not us. Already have a server with 2 GB or more? We set ClientOS up on it, at no extra cost.",
};
const INSTALL = {
  q: 'Who installs it?',
  a: 'We set it up for you, and we stay with you until your portal is live. If you want to do it yourself, there is a step-by-step guide with a video for every step.',
};

const OG = (key: UiKey) => {
  const { src, width, height } = uiShot(key);
  return { image: src, width, height, alt: 'ClientOS' };
};

/* ─────────────── Fiverr sellers and freelancers ─────────────── */

const freelancers: NicheCopy = {
  slug: 'freelancers',
  track: 'clientos-bd/freelancers',
  meta: {
    title: 'Your own service store, like Fiverr: ClientOS for freelancers, {price} once',
    description:
      'Your own service store under your own brand. Clients order, pay and get their work from you. Bangladesh price {price}, by bKash or Nagad. No monthly fee.',
  },
  og: OG('portal-service'),
  buy: 'Get started',
  hero: {
    badge: 'For sellers and freelancers',
    logo: 'fiverr',
    title: 'Like Fiverr,',
    rest: 'your own service store',
    intro: 'Clients order from your store, pay and get their work, all under your name',
    buy: 'Start your own store',
    visual: { ui: 'portal-service', phone: 'portal-service', url: 'yourname.com/services' },
    ticks: [
      { icon: 'layers', text: 'Sell packages and extras' },
      { icon: 'receipt', text: 'Money goes straight to your account' },
      { icon: 'globe', text: 'Your own brand and domain' },
    ],
  },
  pain: {
    title: 'Your own clients,',
    rest: 'ten jobs in ten places',
    items: [
      {
        pain: 'Orders come in on WhatsApp, Messenger and email',
        fix: 'Clients order from your store, with the brief and chat on one page',
        tools: [
          { label: 'WhatsApp', logo: LOGO.whatsapp },
          { label: 'Messenger', logo: LOGO.messenger },
          { label: 'Gmail', logo: LOGO.gmail },
        ],
      },
      {
        pain: 'Matching payment screenshots to see who paid',
        fix: 'Every payment sits on its invoice, Paid or Due at a glance',
        tools: [
          { label: 'Screenshot', icon: 'receipt' },
          { label: 'WhatsApp', logo: LOGO.whatsapp },
          { label: 'Sheets', logo: LOGO.sheets },
        ],
      },
      {
        pain: '"Any update?" The same question, again and again',
        fix: 'Clients open their own portal and check for themselves',
        tools: [
          { label: 'Messenger', logo: LOGO.messenger },
          { label: 'WhatsApp', logo: LOGO.whatsapp },
          { label: 'Update?', icon: 'chat' },
        ],
      },
      {
        pain: 'final_v7_REAL.zip, which one is the last version?',
        fix: 'Delivery sits inside the order, and the client approves or asks for a revision',
        tools: [
          { label: 'final_v7.zip', icon: 'file' },
          { label: 'Drive', logo: LOGO.drive },
          { label: 'Gmail', logo: LOGO.gmail },
        ],
      },
    ],
  },
  compare: {
    title: 'Fiverr brings new clients',
    rest: 'keep your own clients in your own store',
    us: 'Your own store',
    rows: [
      { icon: 'tag', topic: 'Commission', them: '20% of every order', us: 'No cut at all' },
      {
        icon: 'eye',
        topic: 'What clients see',
        them: 'The platform name',
        us: 'Your name and domain',
      },
      {
        icon: 'receipt',
        topic: 'When you get paid',
        them: 'Wait for clearance',
        us: 'Straight to your account',
      },
      {
        icon: 'shield',
        topic: 'Client data',
        them: 'Kept by the platform',
        us: 'On your own server',
      },
    ],
    note: 'Keep Fiverr orders on Fiverr. ClientOS is for your own clients, and you still find new buyers yourself',
    legal: 'Fiverr is a trademark of Fiverr International Ltd, which has no link with ClientOS',
  },
  tour: {
    title: 'The real ClientOS',
    rest: 'take a look inside',
    slides: [
      'store',
      'portal',
      'order',
      'invoices',
      'payments',
      'subscriptions',
      'tickets',
      'dashboard',
    ],
  },
  dream: { title: 'Beyond Fiverr', rest: 'your own shop, in your own name' },
  features: {
    title: 'What you know from Fiverr',
    rest: 'now in your own name',
    items: [
      {
        icon: 'layers',
        title: 'Let clients pick a package',
        body: 'Each service gets its own page with Basic, Standard and Premium',
        was: 'One price, then haggling in chat',
        flow: {
          from: [
            { label: 'Basic', icon: 'box' },
            { label: 'Standard', icon: 'layers' },
            { label: 'Premium', icon: 'spark' },
          ],
          to: { label: 'The client picks', icon: 'cart' },
        },
      },
      {
        icon: 'plus',
        title: 'Get paid for extras',
        body: 'Rush delivery, extra revision, source file, like gig extras',
        was: 'Asking for money for extra work feels awkward',
        flow: {
          from: [
            { label: 'Rush delivery', icon: 'bolt' },
            { label: 'Extra revision', icon: 'repeat' },
            { label: 'Source file', icon: 'file' },
          ],
          to: { label: 'Extras paid with the order', icon: 'plus' },
        },
      },
      {
        icon: 'list',
        title: 'Get the brief right after payment',
        body: 'Answers to your questions arrive with the order',
        was: 'The same questions ten times after the order',
        flow: {
          from: [
            { label: 'Payment', icon: 'receipt' },
            { label: 'Your questions', icon: 'list' },
          ],
          to: { label: 'The brief in hand at once', icon: 'inbox' },
        },
      },
      {
        icon: 'send',
        title: 'Close orders when clients go quiet',
        body: 'Deliver and handle revisions. If the client stays quiet, it approves itself after a few days',
        was: 'The client goes quiet, and finished work just hangs',
        flow: {
          from: [
            { label: 'Delivery', icon: 'send' },
            { label: 'Quiet for a few days', icon: 'clock' },
          ],
          to: { label: 'Approved by itself', icon: 'check' },
        },
      },
      {
        icon: 'chat',
        title: 'Close the deal in chat',
        body: 'Send a custom offer, and the client accepts and pays right there',
        was: 'Price agreed in chat, then a separate payment hassle',
        flow: {
          from: [
            { label: 'Offer in chat', icon: 'chat' },
            { label: 'Accept', icon: 'check' },
          ],
          to: { label: 'Payment and order together', icon: 'cart' },
        },
      },
      {
        icon: 'receipt',
        title: 'Get paid with one link',
        body: 'Clients pay without an account, and the invoice makes itself',
        was: 'A separate invoice tool, then follow-ups to get paid',
        flow: { from: GATEWAYS, to: { label: 'Money straight to your account', icon: 'receipt' } },
      },
    ],
  },
  pricing: { line: 'For freelancers and Fiverr sellers in Bangladesh' },
  faq: [
    {
      q: 'Should I bring my Fiverr clients here?',
      a: "No. Fiverr's rules do not allow taking payment from its buyers outside Fiverr, and doing it puts your account at risk. Keep Fiverr work on Fiverr. ClientOS is for your own clients: the ones who come from Facebook, referrals, your website or old contacts.",
    },
    {
      q: 'I work alone. Do I need a system this big?',
      a: 'You can switch off what you do not need, like the help desk, chat, subscriptions, coupons, referrals or forms. Start with the store, orders and invoices. Add your team later, with no seat fee.',
    },
    {
      q: 'How will clients abroad pay me?',
      a: 'By card (Stripe) or PayPal, straight into your own account. You can bill in 21 currencies, including dollars, euros, pounds and taka. If a local client sends money by bKash or bank, you record the payment on the invoice.',
    },
    PAY,
    SERVER,
    INSTALL,
  ],
  final: {
    title: 'From freelancer',
    rest: 'to your own brand',
    buy: 'Start your own store',
  },
  sticky: 'Get started',
  footer: 'Your own service store and client portal, for freelancers',
};

/* ─────────────── Agency owners ─────────────── */

const agencies: NicheCopy = {
  slug: 'agencies',
  track: 'clientos-bd/agencies',
  meta: {
    title: 'ClientOS for agencies: your whole agency in one portal, {price} once',
    description:
      'Clients, orders, team, payments and delivery in one portal with your name on it. As many team members as you like. Bangladesh price {price}, by bKash or Nagad. No monthly fee.',
  },
  og: OG('admin-dashboard'),
  buy: 'Get started',
  hero: {
    badge: 'For agency owners in Bangladesh',
    lead: 'buy',
    title: 'Run your whole agency',
    rest: 'from one portal',
    toolsCaption: 'Six tools, one portal',
    tools: [
      { label: 'WhatsApp', logo: LOGO.whatsapp, fix: 'Chat inside each order' },
      { label: 'Google Sheets', logo: LOGO.sheets, fix: 'Orders in one live list' },
      { label: 'Gmail', logo: LOGO.gmail, fix: 'Invoices send themselves' },
      { label: 'Google Drive', logo: LOGO.drive, fix: 'Files ship with the order' },
      { label: 'Trello', logo: LOGO.trello, fix: 'Tasks and team, one board' },
      { label: 'Messenger', logo: LOGO.messenger, fix: 'Questions become tickets' },
    ],
    intro: 'Clients, orders, team and payments in one portal with your name on it',
    buy: 'Build your agency portal',
    visual: { ui: 'admin-dashboard', phone: 'portal-home', url: 'admin.youragency.com' },
    ticks: [
      { icon: 'users', text: 'Unlimited team, no seat fee' },
      { icon: 'key', text: 'You decide who sees what' },
      { icon: 'alert', text: 'See what is late at a glance' },
    ],
  },
  pain: {
    title: 'Your agency grows,',
    rest: 'so does the mess',
    items: [
      {
        pain: "One client's details spread over five tools",
        fix: "Each client's orders, invoices, files and chat in one place",
        tools: [
          { label: 'Sheets', logo: LOGO.sheets },
          { label: 'Trello', logo: LOGO.trello },
          { label: 'Gmail', logo: LOGO.gmail },
          { label: 'WhatsApp', logo: LOGO.whatsapp },
          { label: 'Drive', logo: LOGO.drive },
        ],
      },
      {
        pain: 'Thirty orders, and no one knows which one is stuck',
        fix: 'Open, Late and Awaiting brief, all in one list',
        tools: [
          { label: 'Trello', logo: LOGO.trello },
          { label: 'Sheets', logo: LOGO.sheets },
          { label: 'Late', icon: 'alert' },
        ],
      },
      {
        pain: 'Who paid and who still owes, a headache every month',
        fix: 'Invoices, part payments and reminders for money due',
        tools: [
          { label: 'Sheets', logo: LOGO.sheets },
          { label: 'Due', icon: 'receipt' },
          { label: 'Gmail', logo: LOGO.gmail },
        ],
      },
      {
        pain: 'Foreign tools bill you in dollars for every team member',
        fix: 'ClientOS is {price} once, with as many team members as you like',
        tools: [
          { label: '$/seat', icon: 'users' },
          { label: 'Every month', icon: 'calendar' },
          { label: 'Dollars', icon: 'globe' },
        ],
      },
    ],
  },
  tour: {
    title: 'The real ClientOS',
    rest: 'take a look inside',
    slides: [
      'portal',
      'order',
      'todo',
      'invoices',
      'payments',
      'subscriptions',
      'tickets',
      'dashboard',
    ],
  },
  dream: { title: 'An agency in your own name', rest: 'where all the work runs in one place' },
  features: {
    title: 'Everyone sees',
    rest: 'only their own work',
    items: [
      {
        icon: 'key',
        title: 'Control who sees what',
        body: '6 roles and 122 permissions: who sees the money, who sees only their orders',
        was: 'Everyone sees everything, even the money',
        flow: {
          from: [
            { label: 'Owner', icon: 'key' },
            { label: 'Manager', icon: 'briefcase' },
            { label: 'Staff', icon: 'user' },
          ],
          to: { label: 'Each person sees only what they need', icon: 'shield' },
        },
      },
      {
        icon: 'grid',
        title: 'Tasks appear on their own',
        body: 'Orders, revisions and tickets turn into tasks on the to-do board',
        was: 'Searching Sheets and group chats for who is doing what',
        flow: {
          from: [
            { label: 'Order', icon: 'cart' },
            { label: 'Revision', icon: 'repeat' },
            { label: 'Ticket', icon: 'ticket' },
          ],
          to: { label: 'Tasks on the board, by themselves', icon: 'grid' },
        },
      },
      {
        icon: 'list',
        title: 'Never rewrite the same checklist',
        body: 'Each service has its checklist, added to every new order',
        was: 'Writing the same checklist by hand for every order',
        flow: {
          from: [{ label: 'New order', icon: 'cart' }],
          to: { label: 'Checklist already there', icon: 'list' },
        },
      },
      {
        icon: 'users',
        title: "Update the client's whole team at once",
        body: 'They join the portal as Owner, Admin, Member or Viewer',
        was: 'Updating five people at the client one by one',
        flow: {
          from: [
            { label: 'Owner', icon: 'user' },
            { label: 'Admin', icon: 'key' },
            { label: 'Viewer', icon: 'eye' },
          ],
          to: { label: 'Everyone in one portal', icon: 'home' },
        },
      },
      {
        icon: 'ticket',
        title: 'Support emails never get lost',
        body: 'A help desk inside, and support emails become tickets',
        was: 'Support emails get lost in the inbox',
        flow: {
          from: [{ label: 'Support email', logo: LOGO.gmail }],
          to: { label: 'A ticket, with a clear owner', icon: 'ticket' },
        },
      },
      {
        icon: 'chart',
        title: 'Know your real profit',
        body: 'Margin by service after costs, and clients never see it',
        was: 'Even at month end, you cannot tell if there was a profit',
        flow: {
          from: [
            { label: 'Revenue', icon: 'receipt' },
            { label: 'Costs', icon: 'archive' },
          ],
          to: { label: 'Margin by service', icon: 'chart' },
        },
      },
    ],
  },
  pricing: { line: 'For agencies and studios in Bangladesh' },
  faq: [
    {
      q: 'How many people on my team can use it?',
      a: 'As many as you like, with no seat fee. Give each person a role. There are six ready-made roles, and you can make your own.',
    },
    {
      q: 'Can I decide who sees what?',
      a: 'Yes. There are 122 separate permissions. For example, one person sees only their own orders, another never sees the money. Clients never see your costs or margins.',
    },
    {
      q: 'Is this just another CRM?',
      a: 'No. A CRM only keeps client details. In ClientOS, clients order, pay and receive their work, and your team works from the same place. There is a lead pipeline too.',
    },
    PAY,
    SERVER,
    INSTALL,
  ],
  final: {
    title: 'Your whole agency',
    rest: 'in one portal, in your name',
    buy: 'Build your agency portal',
  },
  sticky: 'Get started',
  footer: 'A client portal in your own name, for agencies',
};

/* ─────────────── SEO, link-building and guest-post agencies ─────────────── */

const seoAgencies: NicheCopy = {
  slug: 'seo-agencies',
  track: 'clientos-bd/seo-agencies',
  meta: {
    title: 'ClientOS for SEO agencies: guest post and backlink orders in one portal, {price}',
    description:
      'SEO, guest post and link building orders in your own portal. Every link has its own status, and clients approve sites and drafts. Bangladesh price {price}, by bKash or Nagad.',
  },
  og: OG('portal-links'),
  buy: 'Get started',
  hero: {
    badge: 'For SEO and guest post agencies',
    title: 'Guest posts tracked in Sheets?',
    rest: 'Every link in one portal',
    intro: 'From order to live link, clients see which step each guest post is at',
    buy: 'Start your SEO portal',
    visual: { drawn: 'links', url: 'portal.youragency.com/orders' },
    ticks: [
      { icon: 'list', text: 'Track every link on its own' },
      { icon: 'check', text: 'Clients approve sites themselves' },
      { icon: 'globe', text: 'Your name in front of resellers' },
    ],
  },
  pain: {
    title: 'Your SEO order mess,',
    rest: 'sorted out',
    items: [
      {
        pain: 'Hundreds of links tracked in one giant Sheet',
        fix: 'Every link has its own status, inside its order',
        tools: [
          { label: 'Sheets', logo: LOGO.sheets },
          { label: '500+ rows', icon: 'list' },
        ],
      },
      {
        pain: 'Digging through email for target URLs and anchors',
        fix: 'Target URLs and anchors arrive in the brief, right after payment',
        tools: [
          { label: 'Gmail', logo: LOGO.gmail },
          { label: 'URL', icon: 'globe' },
          { label: 'Anchor', icon: 'paperclip' },
        ],
      },
      {
        pain: 'Days of email about which site the post goes on',
        fix: 'The client approves a site in the portal, or asks for another',
        tools: [
          { label: 'Gmail', logo: LOGO.gmail },
          { label: 'Site list', icon: 'globe' },
          { label: 'WhatsApp', logo: LOGO.whatsapp },
        ],
      },
      {
        pain: 'Sending live link reports as Drive links',
        fix: 'Live links listed in the portal, and as a CSV',
        tools: [
          { label: 'Drive', logo: LOGO.drive },
          { label: 'Sheets', logo: LOGO.sheets },
        ],
      },
    ],
  },
  tour: {
    title: 'The real ClientOS',
    rest: 'take a look inside',
    slides: [
      'links',
      'portal',
      'store',
      'order',
      'invoices',
      'payments',
      'subscriptions',
      'dashboard',
    ],
  },
  dream: { title: 'Like a big SEO agency', rest: 'organised, in your own name' },
  features: {
    title: 'From sale to live link',
    rest: 'all in one place',
    items: [
      {
        icon: 'cart',
        title: 'Clients order on their own',
        body: 'An SEO service store: guest posts, niche edits, monthly SEO plans',
        was: 'Quoting a price for every single order',
        flow: {
          from: [
            { label: 'Guest post', icon: 'file' },
            { label: 'Niche edit', icon: 'pen' },
            { label: 'Monthly SEO', icon: 'repeat' },
          ],
          to: { label: 'The client orders by themselves', icon: 'cart' },
        },
      },
      {
        icon: 'tag',
        title: 'Bulk discounts that price themselves',
        body: 'The more links a client buys, the lower the price, automatically',
        was: 'Working out bulk discounts by hand',
        flow: {
          from: [
            { label: '10 links', icon: 'paperclip' },
            { label: '25 links', icon: 'layers' },
          ],
          to: { label: 'The price drops by itself', icon: 'tag' },
        },
      },
      {
        icon: 'check',
        title: 'Approvals in one click',
        body: 'Site and draft approvals, with a clear view of who is waiting on whom',
        was: 'Site lists and drafts going back and forth by email',
        flow: {
          from: [
            { label: 'Site list', icon: 'globe' },
            { label: 'Draft', icon: 'file' },
          ],
          to: { label: 'Approved in the portal in one click', icon: 'check' },
        },
      },
      {
        icon: 'filter',
        title: 'Stay organised at hundreds of orders',
        body: 'Search, filters, bulk actions and CSV',
        was: 'Hundreds of links tracked in one giant Sheet',
        flow: {
          from: [
            { label: 'Google Sheets', logo: LOGO.sheets },
            { label: 'CSV', icon: 'upload' },
          ],
          to: { label: 'Search, filter, bulk actions', icon: 'filter' },
        },
      },
      {
        icon: 'chart',
        title: 'Monthly reports, ready made',
        body: 'How many orders, how many delivered, how many on time, in the portal',
        was: 'A whole day to make the monthly report',
        flow: {
          from: [
            { label: 'Orders', icon: 'cart' },
            { label: 'Deliveries', icon: 'send' },
          ],
          to: { label: 'Report ready in the portal', icon: 'chart' },
        },
      },
      {
        icon: 'repeat',
        title: 'Retainers that bill themselves',
        body: 'Monthly SEO retainers: the invoice and the new order come by themselves',
        was: 'Remembering to send an invoice every month',
        flow: { from: GATEWAYS, to: { label: 'Billed every month, by itself', icon: 'repeat' } },
      },
    ],
  },
  proof: {
    eyebrow: 'A real link building agency',
    name: 'Dot Mirror',
    what: 'White-label link building and digital PR, run on ClientOS',
    lead: "Agencies resell Dot Mirror's work under their own names. All of that work now runs on ClientOS, on Dot Mirror's own server, under its own name",
    quote:
      'ClientOS put the whole operation on our own server, under our own name, and the monthly bill simply went away. Partners see Dot Mirror and nothing else, and my team finally works out of one place we own.',
    stats: [
      { value: '৳0', label: 'monthly portal bill' },
      { value: '100%', label: 'of client history moved' },
      { value: '1 day', label: 'from install to live' },
    ],
    link: 'Read the case study',
    href: 'https://getclientos.com/case-studies/dotmirror',
  },
  pricing: { line: 'For SEO, link building and guest post agencies in Bangladesh' },
  faq: [
    {
      q: 'Does ClientOS build links or find sites by itself?',
      a: "No. Your team finds sites, writes content and does outreach. ClientOS keeps every order and every link step in order, gets the client's approval and tells them when a link goes live.",
    },
    {
      q: 'How is each guest post tracked on its own?',
      a: 'When you create the service, choose per-item delivery. Then each unit of the order becomes its own link, with its own status, owner and full history. If you want to deliver the whole job at once, you can choose that too.',
    },
    {
      q: 'Where will clients find their live links?',
      a: "On the Links page in their portal, with each link's status. They can also download them as a CSV, and they get an email when a link goes live.",
    },
    {
      q: 'Will resellers see the ClientOS name?',
      a: 'No. The portal, emails and invoices show your name, logo and domain. To them, it is your own system.',
    },
    PAY,
    SERVER,
    INSTALL,
  ],
  final: {
    title: 'Sell SEO services',
    rest: 'and deliver without the mess',
    buy: 'Start your SEO portal',
  },
  sticky: 'Get started',
  footer: 'Your own client portal, for SEO and guest post agencies',
};

/* ─────────────── Video editing agencies ─────────────── */

const videoAgencies: NicheCopy = {
  slug: 'video-editing-agencies',
  track: 'clientos-bd/video-editing-agencies',
  meta: {
    title:
      'ClientOS for video editing agencies: orders, revisions and video delivery in one portal',
    description:
      'Clients order and send footage. Videos are delivered inside the order, and the client approves or asks for a revision right there. Bangladesh price {price}, by bKash or Nagad. No monthly fee.',
  },
  og: OG('admin-order'),
  buy: 'Get started',
  hero: {
    badge: 'For video editing agencies',
    title: 'v3, v4, final_FINAL?',
    rest: 'Deliver videos in one portal',
    intro: 'Footage, revisions and the final video, all inside one order',
    buy: 'Start your video portal',
    visual: { drawn: 'video', url: 'portal.youragency.com/orders' },
    ticks: [
      { icon: 'video', text: 'Files up to 1 GB each' },
      { icon: 'repeat', text: 'Every revision on record' },
      { icon: 'calendar', text: 'Monthly reel packages' },
    ],
  },
  pain: {
    title: 'The edit is done,',
    rest: 'the hassle is not',
    items: [
      {
        pain: 'WeTransfer links expire in a few days',
        fix: 'Videos stay inside the order, up to 1 GB per file',
        tools: [
          { label: 'Transfer link', icon: 'upload' },
          { label: 'Expired', icon: 'clock' },
          { label: 'Drive', logo: LOGO.drive },
        ],
      },
      {
        pain: 'v3 or v4, which one needed which change?',
        fix: 'Every delivery and revision note on one timeline',
        tools: [
          { label: 'v3', icon: 'video' },
          { label: 'v4', icon: 'video' },
          { label: 'WhatsApp', logo: LOGO.whatsapp },
        ],
      },
      {
        pain: 'Footage links get lost in chat',
        fix: 'Footage, script and references arrive in the brief, right after payment',
        tools: [
          { label: 'WhatsApp', logo: LOGO.whatsapp },
          { label: 'Messenger', logo: LOGO.messenger },
          { label: 'Drive', logo: LOGO.drive },
        ],
      },
      {
        pain: 'The client goes quiet: no approval, no revision',
        fix: 'If they stay quiet for a few days, it approves itself',
        tools: [
          { label: 'Seen', icon: 'eye' },
          { label: '5 days', icon: 'clock' },
          { label: 'WhatsApp', logo: LOGO.whatsapp },
        ],
      },
    ],
  },
  tour: {
    title: 'The real ClientOS',
    rest: 'take a look inside',
    slides: ['order', 'portal', 'store', 'todo', 'invoices', 'payments', 'tickets', 'dashboard'],
  },
  dream: { title: 'From editor to studio', rest: 'in your own name, on your own terms' },
  features: {
    title: 'Orders, revisions, delivery',
    rest: 'in one place',
    items: [
      {
        icon: 'upload',
        title: 'Send big files without the hassle',
        body: 'Up to 1 GB per file, on a secure link',
        was: 'Share link permissions and expiry dates',
        flow: {
          from: [
            { label: 'Final video', icon: 'video' },
            { label: 'Up to 1 GB', icon: 'upload' },
          ],
          to: { label: 'With the client on a secure link', icon: 'lock' },
        },
      },
      {
        icon: 'repeat',
        title: 'Know what changed in every version',
        body: 'Every version and its notes on one timeline',
        was: 'Forgetting which change they asked for in which version',
        flow: {
          from: [
            { label: 'v1', icon: 'video' },
            { label: 'v2', icon: 'video' },
            { label: 'v3', icon: 'video' },
          ],
          to: { label: 'Every note on the timeline', icon: 'list' },
        },
      },
      {
        icon: 'calendar',
        title: 'Reel packages that bill themselves',
        body: 'A new invoice and a new order every month',
        was: 'Talking price and payment again every month',
        flow: { from: GATEWAYS, to: { label: 'New order and bill every month', icon: 'calendar' } },
      },
      {
        icon: 'plus',
        title: 'Get paid for extra work',
        body: 'Add-ons like rush delivery, subtitles and thumbnails',
        was: 'Doing extra work for free',
        flow: {
          from: [
            { label: 'Rush', icon: 'bolt' },
            { label: 'Subtitles', icon: 'pen' },
            { label: 'Thumbnail', icon: 'palette' },
          ],
          to: { label: 'Extras paid with the order', icon: 'plus' },
        },
      },
      {
        icon: 'users',
        title: 'Editors see only their work',
        body: 'Each editor sees their own orders, not the money',
        was: 'Even editors see how much the client paid',
        flow: {
          from: [
            { label: 'Editor', icon: 'user' },
            { label: 'Their orders', icon: 'video' },
          ],
          to: { label: 'The money stays hidden', icon: 'eyeOff' },
        },
      },
      {
        icon: 'palette',
        title: 'Your brand everywhere',
        body: 'Your name on the portal, the emails and the invoices',
        was: "Clients see another tool's name",
        flow: {
          from: [
            { label: 'Your domain', icon: 'globe' },
            { label: 'Logo and colours', icon: 'palette' },
          ],
          to: { label: 'Your name everywhere', icon: 'shield' },
        },
      },
    ],
  },
  pricing: { line: 'For video editing agencies and editor teams in Bangladesh' },
  faq: [
    {
      q: 'How big can video files be?',
      a: 'Up to 1 GB per file on a delivery. Files are kept in your own storage, and the client downloads them through a secure link that expires after a while. For a bigger master file, put a link in the order.',
    },
    {
      q: 'Can the client comment at an exact second of the video?',
      a: 'No. ClientOS has no comments on the video player. When the client wants a revision, they write a note, like "make the logo bigger at 0:42". That note stays with the delivery.',
    },
    {
      q: 'How do monthly reel packages work?',
      a: 'Make the service monthly. At every renewal, an invoice and a new order are created by themselves. If a card is saved, it is charged by itself too.',
    },
    PAY,
    SERVER,
    INSTALL,
  ],
  final: {
    title: 'Stop sending links that expire',
    rest: 'move to your own video portal',
    buy: 'Start your video portal',
  },
  sticky: 'Get started',
  footer: 'Your own client portal, for video editing agencies',
};

/* ─────────────── Digital marketing agencies ─────────────── */

const marketingAgencies: NicheCopy = {
  slug: 'digital-marketing-agencies',
  track: 'clientos-bd/digital-marketing-agencies',
  meta: {
    title:
      'ClientOS for digital marketing agencies: clients, retainers, team and payments in one portal',
    description:
      'Monthly clients, services, team work and payments in one portal with your name on it. Retainers bill themselves. Bangladesh price {price}, by bKash or Nagad. No monthly fee.',
  },
  og: OG('admin-subscriptions'),
  buy: 'Get started',
  hero: {
    badge: 'For digital marketing agencies',
    title: 'Retainers, reports, team',
    rest: 'all in one portal',
    intro: 'Monthly clients, team work and payments in one portal with your name on it',
    buy: 'Build your agency portal',
    visual: {
      ui: 'admin-subscriptions',
      phone: 'portal-home',
      url: 'admin.youragency.com/subscriptions',
    },
    ticks: [
      { icon: 'repeat', text: 'Monthly bills go out by themselves' },
      { icon: 'chart', text: 'A monthly report for each client' },
      { icon: 'users', text: 'Unlimited team members' },
    ],
  },
  pain: {
    title: 'More clients,',
    rest: 'messier accounts',
    items: [
      {
        pain: 'Billing by hand every month, then chasing payment',
        fix: 'Retainers renew by themselves, with a reminder when a bill is due',
        tools: [
          { label: 'Bill by hand', icon: 'receipt' },
          { label: 'Sheets', logo: LOGO.sheets },
          { label: 'WhatsApp', logo: LOGO.whatsapp },
        ],
      },
      {
        pain: 'No one knows which task is with which team member',
        fix: 'Every task on the board, with who owns it and when it is due',
        tools: [
          { label: 'WhatsApp', logo: LOGO.whatsapp },
          { label: 'Sheets', logo: LOGO.sheets },
          { label: 'Trello', logo: LOGO.trello },
        ],
      },
      {
        pain: 'At month end, the client asks what happened this month',
        fix: 'Every client gets their own monthly report in the portal',
        tools: [
          { label: 'Gmail', logo: LOGO.gmail },
          { label: 'Sheets', logo: LOGO.sheets },
          { label: 'Report?', icon: 'chart' },
        ],
      },
      {
        pain: 'Approvals stuck in WhatsApp groups',
        fix: 'Delivery sits in the order, and the client approves right there',
        tools: [
          { label: 'WhatsApp', logo: LOGO.whatsapp },
          { label: 'Approve?', icon: 'check' },
        ],
      },
    ],
  },
  tour: {
    title: 'The real ClientOS',
    rest: 'take a look inside',
    slides: [
      'subscriptions',
      'portal',
      'order',
      'todo',
      'invoices',
      'payments',
      'tickets',
      'dashboard',
    ],
  },
  dream: { title: 'Monthly clients, an organised agency', rest: 'every account in one place' },
  features: {
    title: 'Clients, team, payments',
    rest: 'in one portal',
    items: [
      {
        icon: 'repeat',
        title: 'Retainers that run themselves',
        body: 'An invoice at every renewal, and a charge if a card is saved',
        was: 'Messaging every month to ask for money',
        flow: { from: GATEWAYS, to: { label: 'Billed at renewal, card charged', icon: 'repeat' } },
      },
      {
        icon: 'mail',
        title: 'Stop chasing late payments',
        body: 'Reminder emails for due invoices go out by themselves',
        was: 'Talking about money owed feels awkward',
        flow: {
          from: [{ label: 'Due invoice', icon: 'receipt' }],
          to: { label: 'Reminder email, by itself', logo: LOGO.gmail },
        },
      },
      {
        icon: 'chart',
        title: 'Monthly reports, ready made',
        body: 'How many orders, how many delivered, how many on time, in the portal',
        was: 'A whole day to make the monthly report',
        flow: {
          from: [
            { label: 'Orders', icon: 'cart' },
            { label: 'Deliveries', icon: 'send' },
          ],
          to: { label: 'Report ready in the portal', icon: 'chart' },
        },
      },
      {
        icon: 'grid',
        title: 'Everyone knows their task',
        body: 'Orders and revisions turn into tasks on the team board',
        was: 'Work gets shared in group chat, then lost',
        flow: {
          from: [
            { label: 'Order', icon: 'cart' },
            { label: 'Revision', icon: 'repeat' },
          ],
          to: { label: 'Tasks on the team board', icon: 'grid' },
        },
      },
      {
        icon: 'key',
        title: 'Control who sees what',
        body: 'Some people see only their own clients, not the money',
        was: 'Everyone sees everything, even the money',
        flow: {
          from: [{ label: 'Team member', icon: 'users' }],
          to: { label: 'Only their own clients', icon: 'shield' },
        },
      },
      {
        icon: 'funnel',
        title: 'Never lose a lead',
        body: 'Leads from your website form go into a pipeline, with follow-ups',
        was: 'Leads from your website form get lost in email',
        flow: {
          from: [{ label: 'Website form', icon: 'globe' }],
          to: { label: 'Leads in a pipeline, with follow-ups', icon: 'funnel' },
        },
      },
    ],
  },
  pricing: { line: 'For digital marketing agencies in Bangladesh' },
  faq: [
    {
      q: 'Does ClientOS run ads or make ad reports?',
      a: "No. Your team runs the client's ads. The ClientOS monthly report shows orders, deliveries and on-time work. You can attach your ad performance report to the order as a file.",
    },
    {
      q: 'How do monthly retainer bills go out?',
      a: 'Make the service monthly. At every renewal, an invoice and a new order are created by themselves. If a card is saved, it is charged. If not, an invoice goes out with a Pay now link, and a reminder follows if it becomes overdue.',
    },
    {
      q: 'How many people on my team can use it?',
      a: 'As many as you like, with no seat fee. Give each person a role, and you decide which clients and which accounts they see.',
    },
    PAY,
    SERVER,
    INSTALL,
  ],
  final: {
    title: 'Let retainers run themselves,',
    rest: 'you run the agency',
    buy: 'Build your agency portal',
  },
  sticky: 'Get started',
  footer: 'Your own client portal, for digital marketing agencies',
};

export const CLIENTOS_NICHES: Record<NicheSlug, NicheCopy> = {
  freelancers,
  agencies,
  'seo-agencies': seoAgencies,
  'video-editing-agencies': videoAgencies,
  'digital-marketing-agencies': marketingAgencies,
};

/* ─────────────── The feature slider: ClientOS, one feature at a time ─────────────── */

export type SlideKey =
  | 'portal'
  | 'store'
  | 'order'
  | 'todo'
  | 'invoices'
  | 'subscriptions'
  | 'tickets'
  | 'dashboard'
  | 'links'
  | 'payments';

export type Slide = {
  key: SlideKey;
  icon: IconName;
  name: string;
  url: string;
  pain: string;
  fix: string;
  points: string[];
  desktop: ReturnType<typeof uiShot>;
  phone?: ReturnType<typeof uiPhone>;
};

/**
 * One part of a screen the guide points at: a box in percent of the screenshot (left, top,
 * width, height), what it is, and what it does. Each box was placed on the real 1600×1000
 * screenshot, and each line says only what that part of the screen shows.
 */
export type Spot = { x: number; y: number; w: number; h: number; title: string; body: string };

/** The guided tour over each screen, in the order a person would read it. */
export const GUIDES: Record<SlideKey, Spot[]> = {
  portal: [
    {
      x: 18,
      y: 22.5,
      w: 80,
      h: 23,
      title: 'Needs your attention',
      body: 'What is waiting on the client comes first, each with an Open button',
    },
    {
      x: 18,
      y: 48,
      w: 80,
      h: 16.5,
      title: 'Fill in your requirements',
      body: 'Orders waiting on a brief, with one button to send it',
    },
    {
      x: 18,
      y: 67,
      w: 80,
      h: 14.5,
      title: 'Their numbers',
      body: 'Active orders, what is waiting on them and what they owe',
    },
    {
      x: 0.5,
      y: 13,
      w: 15.5,
      h: 42,
      title: 'Their own menu',
      body: 'Messages, orders, files, services and invoices, under your name',
    },
  ],
  store: [
    {
      x: 17.5,
      y: 12,
      w: 42,
      h: 13,
      title: 'Your service page',
      body: 'The name, the promise and the delivery time, written by you',
    },
    {
      x: 19,
      y: 79,
      w: 50,
      h: 21,
      title: 'Packages with prices',
      body: 'The client picks a package, so there is no back and forth on price',
    },
    {
      x: 75.5,
      y: 28,
      w: 23,
      h: 15.5,
      title: 'Order summary',
      body: 'One-time or monthly, and the total updates as they choose',
    },
    {
      x: 75.5,
      y: 58,
      w: 23,
      h: 19.5,
      title: 'Pay on the same page',
      body: 'Card or PayPal, right beside the order',
    },
  ],
  order: [
    {
      x: 16.5,
      y: 8,
      w: 57,
      h: 6.5,
      title: 'The order in one line',
      body: 'Status, client, service and due date at the top',
    },
    {
      x: 37.5,
      y: 18,
      w: 36,
      h: 79,
      title: 'The whole conversation',
      body: 'Every message about this order, in one place, not in WhatsApp',
    },
    {
      x: 74,
      y: 18,
      w: 24,
      h: 42,
      title: 'Time left to deliver',
      body: 'A live countdown, and how long it sat with you or with the client',
    },
    {
      x: 17,
      y: 47,
      w: 20,
      h: 38,
      title: 'Price, cost and margin',
      body: 'What the order is worth, what it cost, and what you keep',
    },
    {
      x: 74,
      y: 62.5,
      w: 24,
      h: 21,
      title: 'Team notes',
      body: 'Private notes for your team that the client never sees',
    },
  ],
  todo: [
    {
      x: 17.5,
      y: 8.5,
      w: 81,
      h: 4.5,
      title: 'Five steps',
      body: 'Awaiting, in progress, delivered, in revision and complete',
    },
    {
      x: 36,
      y: 13,
      w: 17.5,
      h: 10,
      title: 'Each order is a card',
      body: 'With the client, the service and an Order tag',
    },
    {
      x: 55.5,
      y: 20.5,
      w: 18.5,
      h: 4.5,
      title: 'Due dates and owners',
      body: 'Late, due in 3 days, and whose initials are on it',
    },
    {
      x: 43,
      y: 1,
      w: 24,
      h: 5,
      title: 'Filter by person',
      body: 'Everyone, or one teammate, with order and ticket counts',
    },
  ],
  invoices: [
    {
      x: 24.5,
      y: 10.5,
      w: 24.5,
      h: 4.5,
      title: 'Outstanding and overdue',
      body: 'What you are owed and what is late, right at the top',
    },
    {
      x: 17,
      y: 26.5,
      w: 81,
      h: 8,
      title: 'The late one, first',
      body: '24 days late, with a Chase button to remind the client',
    },
    {
      x: 85.5,
      y: 49.5,
      w: 6.5,
      h: 46,
      title: 'Paid, Sent or Draft',
      body: 'Every invoice shows where it stands',
    },
  ],
  payments: [
    {
      x: 34,
      y: 27.5,
      w: 64,
      h: 13.5,
      title: 'Stripe and PayPal',
      body: 'Cards, Apple Pay, Google Pay and PayPal, both taking payments',
    },
    {
      x: 34,
      y: 57.5,
      w: 64,
      h: 16,
      title: 'Ways without a gateway',
      body: 'Credits, and bank transfer or invoice for approved accounts',
    },
  ],
  subscriptions: [
    {
      x: 29,
      y: 10.5,
      w: 9.5,
      h: 4.5,
      title: 'Monthly revenue',
      body: 'Your MRR, at the top of the page',
    },
    {
      x: 17,
      y: 33.5,
      w: 81,
      h: 11,
      title: 'Each retainer',
      body: 'The plan, the amount, and when it charges next',
    },
    {
      x: 63,
      y: 30,
      w: 21,
      h: 15,
      title: 'Card or invoice',
      body: 'A saved card is charged; otherwise an invoice goes out',
    },
  ],
  tickets: [
    {
      x: 28.5,
      y: 32,
      w: 20,
      h: 13,
      title: 'Every question, a ticket',
      body: 'The subject, the client and the order it is about',
    },
    {
      x: 69,
      y: 32,
      w: 15,
      h: 13,
      title: 'Priority and owner',
      body: 'How urgent it is, and who on the team has it',
    },
    {
      x: 85.5,
      y: 39.5,
      w: 7,
      h: 5,
      title: 'Response clock',
      body: '1h over: you see which reply is late',
    },
    {
      x: 76,
      y: 10.5,
      w: 22.5,
      h: 5,
      title: 'Table or board',
      body: 'Two views of the same tickets',
    },
  ],
  dashboard: [
    {
      x: 17,
      y: 19.5,
      w: 81,
      h: 14.5,
      title: 'The month in five numbers',
      body: 'Revenue, orders, average order, new clients and tickets',
    },
    { x: 17, y: 36.5, w: 81, h: 48.5, title: 'Daily revenue', body: 'Money in, day by day' },
    {
      x: 66,
      y: 10.5,
      w: 22.5,
      h: 4.5,
      title: 'Any date range',
      body: 'This month, or any range you pick',
    },
  ],
  links: [
    {
      x: 18,
      y: 19.5,
      w: 80,
      h: 14.5,
      title: 'Every link, counted',
      body: 'Live, in progress, waiting on you, and the average DR',
    },
    {
      x: 19.5,
      y: 48.5,
      w: 10,
      h: 27,
      title: 'Status per link',
      body: 'Needs your brief, being written, draft needs review, live',
    },
    {
      x: 31.5,
      y: 59.5,
      w: 16,
      h: 16,
      title: 'Publication and DR',
      body: 'Where each link lands, and its DR',
    },
    { x: 88.5, y: 10.5, w: 9.5, h: 4.5, title: 'Export CSV', body: 'Take the whole list with you' },
  ],
};

/** Every slide; each claim is on the screen it shows. */
export const SLIDES: Record<SlideKey, Slide> = {
  portal: {
    key: 'portal',
    icon: 'home',
    name: 'Clients check progress themselves',
    url: 'portal.yourname.com',
    pain: 'Clients ask five times a day, "how is it going?"',
    fix: 'Clients open their own portal and see what is moving and what is waiting on them',
    points: [
      'Which orders are running, which are pending',
      'What you need from the client',
      'Money due and invoices',
    ],
    desktop: uiShot('portal-home'),
    phone: uiPhone('portal-home'),
  },
  store: {
    key: 'store',
    icon: 'cart',
    name: 'Sell without explaining prices',
    url: 'portal.yourname.com/services',
    pain: 'Explaining prices and packages in message after message',
    fix: 'Clients pick a package, order and pay on their own',
    points: [
      'Packages, prices and delivery times',
      'Extras and monthly plans',
      'Bulk discounts shown automatically',
    ],
    desktop: uiShot('portal-service'),
    phone: uiPhone('portal-service'),
  },
  order: {
    key: 'order',
    icon: 'clock',
    name: 'Never miss a deadline',
    url: 'admin.yourname.com/orders',
    pain: 'You lose track of which job is due when',
    fix: 'Each order has the brief, the chat, a timer and team notes on one page',
    points: [
      'Time left in days, hours and minutes',
      "Your time and the client's wait kept apart",
      'Price, cost and profit right beside it',
    ],
    desktop: uiShot('admin-order'),
    phone: uiPhone('portal-order'),
  },
  todo: {
    key: 'todo',
    icon: 'list',
    name: 'Know who is doing what',
    url: 'admin.yourname.com/todo',
    pain: 'No one knows who on the team is doing what',
    fix: 'All the work on one board, with who has it and when it is due',
    points: [
      'Orders land on the board by themselves',
      'Five steps, from waiting to complete',
      'Add your own tasks too',
    ],
    desktop: uiShot('admin-todo'),
  },
  invoices: {
    key: 'invoices',
    icon: 'receipt',
    name: 'Get paid on time',
    url: 'admin.yourname.com/invoices',
    pain: 'Searching the books to find who has not paid',
    fix: 'Money due and overdue at a glance, and a reminder in one click',
    points: [
      'How much is due and late, right at the top',
      'Remind clients with the Chase button',
      'Paid, Sent and Overdue status',
    ],
    desktop: uiShot('admin-invoices'),
    phone: uiPhone('admin-invoices'),
  },
  payments: {
    key: 'payments',
    icon: 'lock',
    name: 'Money straight to your account',
    url: 'admin.yourname.com/settings/payments',
    pain: 'A separate link to take money, then checking it by hand',
    fix: 'Connect your own Stripe and PayPal, and money goes straight to your account',
    points: [
      'Stripe: cards, Apple Pay and Google Pay',
      'PayPal: balance or card, no account needed',
      'Manual payment by any method, confirmed by hand',
    ],
    desktop: uiShot('admin-payments'),
    phone: uiPhone('admin-payments'),
  },
  subscriptions: {
    key: 'subscriptions',
    icon: 'repeat',
    name: 'Retainers bill themselves',
    url: 'admin.yourname.com/subscriptions',
    pain: 'Sending every monthly client a bill by hand',
    fix: 'Monthly plans bill themselves, on time',
    points: [
      'Charged by itself if a card is saved',
      'If not, the invoice goes out',
      'Monthly revenue (MRR) at the top',
    ],
    desktop: uiShot('admin-subscriptions'),
    phone: uiPhone('admin-subscriptions'),
  },
  tickets: {
    key: 'tickets',
    icon: 'ticket',
    name: 'No client question gets lost',
    url: 'admin.yourname.com/tickets',
    pain: 'Client questions get lost in busy chats',
    fix: 'Every question becomes a ticket, with a reply timer running',
    points: [
      'Urgent or normal, clear at a glance',
      'See who is responsible',
      'Turns red when time runs out',
    ],
    desktop: uiShot('admin-tickets'),
    phone: uiPhone('admin-tickets'),
  },
  dashboard: {
    key: 'dashboard',
    icon: 'chart',
    name: 'Your business at a glance',
    url: 'admin.yourname.com',
    pain: 'At month end, no one knows how much came in',
    fix: 'Revenue, orders and new clients on one screen',
    points: ['A chart of revenue by day', 'Average order value', 'Which services sell most'],
    desktop: uiShot('admin-dashboard'),
    phone: uiPhone('admin-dashboard'),
  },
  links: {
    key: 'links',
    icon: 'target',
    name: 'Clients track every link',
    url: 'portal.yourname.com/links',
    pain: 'Digging through a sheet to say which links are live',
    fix: 'Clients see the status of every link themselves',
    points: [
      'Live, in progress, waiting on the client',
      'Average DR at the top',
      'CSV export in one click',
    ],
    desktop: uiShot('portal-links'),
    phone: uiPhone('portal-links'),
  },
};

/** The other pages, for each page's footer. */
export const NICHE_LINKS: Array<{ slug: NicheSlug; label: string }> = [
  { slug: 'freelancers', label: 'Freelancers' },
  { slug: 'agencies', label: 'Agencies' },
  { slug: 'seo-agencies', label: 'SEO agencies' },
  { slug: 'video-editing-agencies', label: 'Video agencies' },
  { slug: 'digital-marketing-agencies', label: 'Marketing agencies' },
];

/**
 * What every niche page shares with `/clientos/bd`: the film, setup, price, server and payment.
 * Taken from the English page's copy where it says the same thing; the rest (the setup promise,
 * the server's cost, the film's words, how to pay by hand) is the Bangla page's, in English.
 */
export const nicheShared = {
  /**
   * The live demo, booked on WhatsApp: the page's main ask, since most buyers want to see it
   * working before they pay. Buying straight away stays one tap away for those who have decided.
   */
  book: {
    cta: 'Book a free live demo',
    short: 'Book a demo',
    buyNow: 'Buy now',
    /** Beside Buy now on pages that lead with it: the demo itself, no booking. */
    tryDemo: 'Try the live demo',
    fullSetup: 'Full set-up included',
    priceNote: 'one-time, full set-up included',
    note: 'Free video call, no payment needed',
    /** The WhatsApp message, written for them; `{audience}` is the niche's own word. */
    message: "Hi, I'd like a free ClientOS live demo for my {audience}.",
    audience: {
      freelancers: 'freelance business',
      agencies: 'agency',
      'seo-agencies': 'SEO agency',
      'video-editing-agencies': 'video editing agency',
      'digital-marketing-agencies': 'digital marketing agency',
    } satisfies Record<NicheSlug, string>,
    eyebrow: 'Free live demo',
    title: 'See it working',
    rest: 'before you pay',
    steps: [
      { icon: 'chat', title: 'Message us on WhatsApp', body: 'Pick a time that suits you' },
      {
        icon: 'video',
        title: 'We show you everything',
        body: 'Live, on a short video call',
      },
      {
        icon: 'info',
        title: 'Ask anything',
        body: 'Set-up, server or payment',
      },
      {
        icon: 'rocket',
        title: 'Decide, and we set it up',
        body: '{price} once, set-up included',
      },
    ] satisfies Array<{ icon: IconName; title: string; body: string }>,
    call: 'ClientOS live demo',
    presenting: 'Shimanto is presenting',
    orCall: 'or call',
    selfDemo: 'Rather look around alone? Open the demo',
    notSure: 'Not sure yet? Book a free live demo',
  },
  /**
   * ClientOS beside the rented portals agencies look at, Wayfront first. The prices are the
   * starting plans on each tool's public pricing page (the `/clientos/bd` maths, October 2026);
   * ClientOS's first year counts the server too, so the sum is honest.
   */
  rivals: {
    eyebrow: 'Compare',
    title: 'Wayfront and the rest',
    rest: 'bill you every month',
    chart: 'What you pay in the first year',
    ours: 'ClientOS',
    oursNote: '{price} once, no monthly fee',
    month: 'a month',
    rented: 'Rented portals',
    rows: [
      { label: 'How you pay', ours: 'Once', them: 'Every month' },
      { label: 'Paid in', ours: 'Taka, bKash or Nagad', them: 'Dollars' },
      { label: 'Your data', ours: 'On your own server', them: 'On their servers' },
      {
        label: 'Change how it works',
        ours: 'Anything, even with Claude',
        them: 'Only their settings',
      },
      {
        label: 'Price when the team grows',
        ours: 'Stays the same',
        them: 'Costs more',
      },
    ],
    source:
      "Starting plans billed yearly, from each tool's public pricing page, October 2026, at ৳122 to the dollar.",
  },
  /**
   * The person behind the demo, at the foot of the main sections: Shimanto's photo, a line in
   * his own voice that fits the section above it, and the way to book the call.
   */
  host: {
    name: 'Shimanto',
    role: 'Runs his agency on ClientOS',
    site: 'dotmirror.com',
    siteHref: 'https://dotmirror.com',
    swap: 'Replaced Wayfront',
    book: 'Book a free demo',
    call: 'Call',
    lines: {
      pain: 'Sounds like your week? Let me show you how ClientOS fixes it, on a short call.',
      dream: 'Want this running for your agency? I set it up for you.',
      tour: 'Want to see these screens live? I will walk you through them.',
      features: 'Need something for your own workflow? Ask me on the call.',
      compare: 'Still comparing tools? Ask me anything, I will answer honestly.',
      pricing: 'Questions about paying, the server or set-up? Ask me first.',
      faq: 'Did not find your answer? Message me on WhatsApp.',
    },
  },
  /**
   * ClientOS is yours to change: the owner's own words. Buyers edit it themselves or with
   * Claude, keep their changes, and still take every new version. dotmirror.com, Shimanto's
   * own agency, runs on it and left Wayfront for it.
   */
  own: {
    eyebrow: 'Yours to change',
    title: 'Make it yours,',
    rest: 'even with Claude',
    body: 'ClientOS is not rented, so nothing is locked. Change any part yourself, or tell Claude what you need in plain words',
    points: [
      {
        icon: 'pen',
        title: 'Edit anything',
        body: 'Pages, forms, emails and how orders flow, all yours to change',
      },
      {
        icon: 'spark',
        title: 'Change it with Claude',
        body: 'Say what you need in plain words and Claude makes the change',
      },
      {
        icon: 'layers',
        title: 'Your version, and ours',
        body: 'Keep your changes and still take every new version we ship',
      },
    ],
    prompt: 'Add a Rush delivery option to the order form, for ৳2,000 more',
    done: ['Order form: Rush delivery added', 'Checkout adds ৳2,000 when it is picked'],
    yours: 'Your changes',
    ours: 'New ClientOS version',
    both: 'Your portal, with both',
    proof: 'I run my own agency, dotmirror.com, on ClientOS. It replaced Wayfront for us.',
    proofName: 'Shimanto, dotmirror.com',
  },
  /**
   * "I could build this myself." Yes, and the owner wants that said plainly, beside what it
   * costs: the months, the parts nobody sees, the fixing, and the updates ClientOS gets almost
   * every day.
   */
  diy: {
    eyebrow: 'Build it yourself?',
    title: 'You can.',
    rest: 'Here is what it takes',
    them: 'Building your own',
    us: 'ClientOS',
    speed: 'Time to your first order',
    themTime: 'Months',
    usTime: 'Days, set up for you',
    rows: [
      { them: 'Months of building before the first order', us: '28 features, built and tested' },
      {
        them: 'Payments, emails, files and security, from scratch',
        us: 'All of it works on day one',
      },
      { them: 'Every bug and server problem is yours', us: 'We fix it, and help on WhatsApp' },
      { them: 'Nothing new unless you build it', us: 'Updates almost every day, free for life' },
    ],
    note: 'And it stays yours to change, so you lose nothing',
  },
  /** The 3D mess over the pain section: its red notes, and the words before and after. */
  mess: {
    notes: ['Late', 'Unpaid', 'Where is the file?', 'Who is on it?'],
    before: 'Before: many tools, nothing connected',
    after: 'After: one portal, everything in order',
  },
  /** The worldwide price, struck beside the taka one on the niche pages. */
  worldPrice: '$99',
  /** The line over every hero's headline: what ClientOS is, in four words. */
  kicker: { before: 'Smart', ai: 'AI', after: 'client portal' },
  /**
   * What is live and what is on the way. The AI assistant and the MCP server are milestone M8 in
   * ClientOS's own plan (not built yet); the phone apps are the owner's plan. No dates: none are
   * set, so none are promised.
   */
  roadmap: {
    eyebrow: 'Roadmap',
    title: 'Bought once,',
    rest: 'and it keeps growing',
    stages: [
      {
        label: 'Live now',
        live: true,
        items: [
          {
            icon: 'home',
            title: 'The full portal',
            body: 'Store, orders, invoices, tickets and team',
          },
          { icon: 'repeat', title: 'Updates almost every day', body: 'Free for every buyer' },
        ],
      },
      {
        label: 'Coming next',
        live: false,
        items: [
          {
            icon: 'spark',
            title: 'AI assistant inside',
            body: 'Help with your work, right in the portal',
          },
          {
            icon: 'cpu',
            title: 'Run it from Claude or ChatGPT',
            body: 'Your agency, connected through MCP',
          },
        ],
      },
      {
        label: 'Coming soon',
        live: false,
        items: [
          { icon: 'ios', title: 'iOS app', body: 'Orders, chat and alerts on iPhone' },
          { icon: 'android', title: 'Android app', body: 'The same, on Android' },
        ],
      },
    ],
    note: 'Each one comes free to buyers as it ships',
  },
  /** The guided tour, on the page and full screen. */
  guide: {
    open: 'Full-screen guide',
    hint: 'Click the screen for a guided tour',
    meeting: 'Book a meeting',
    step: 'Step',
    of: 'of',
    next: 'Next',
    back: 'Back',
    close: 'Close the guide',
    endTitle: 'That is the tour',
    endBody: 'Want to see it with your own services and team? I will show you on a short call.',
    restart: 'Start again',
  },
  /** Every screen of the running demo, in a gallery: the walkthrough shows eight, this shows all. */
  gallery: {
    open: 'See all {n} screens',
    hint: 'Every page of the real demo, nothing mocked up',
    title: 'Every screen in ClientOS',
    all: 'All',
    close: 'Close the screens',
    back: 'Back to all screens',
    prev: 'Previous screen',
    next: 'Next screen',
    base: 'https://media.shimanto.xyz/clientos/demo-screens/2026-12-13/light',
    groups: [
      {
        name: 'Daily work',
        screens: [
          ['admin-home', 'Dashboard'],
          ['admin-orders', 'Orders'],
          ['admin-orders-ORD-0000-9001', 'One order'],
          ['admin-orders-new', 'New order'],
          ['admin-todo', 'To-do board'],
          ['admin-messages', 'Messages'],
          ['admin-tickets', 'Tickets'],
          ['admin-tickets-T-0001', 'One ticket'],
          ['admin-team', 'Team'],
        ],
      },
      {
        name: 'Clients',
        screens: [
          ['admin-clients', 'Clients'],
          ['admin-clients-per-demo-acme', 'One client'],
          ['admin-clients-companies', 'Companies'],
          ['admin-clients-new', 'Add a client'],
          ['portal-login', 'Client sign-in'],
        ],
      },
      {
        name: 'Money',
        screens: [
          ['admin-invoices', 'Invoices'],
          ['admin-invoices-INV-2026-9002', 'One invoice'],
          ['admin-invoices-add', 'New invoice'],
          ['admin-subscriptions', 'Subscriptions'],
          ['admin-subscriptions-SUB-9001', 'One subscription'],
          ['admin-payments-manual', 'Manual payments'],
          ['admin-finance', 'Finance'],
          ['admin-finance-calendar', 'Money calendar'],
          ['admin-expenses', 'Expenses'],
          ['admin-expenses-exp-demo-contractor', 'One expense'],
          ['admin-reports', 'Reports'],
          ['admin-reports-team', 'Team report'],
        ],
      },
      {
        name: 'Selling',
        screens: [
          ['admin-catalog', 'Services'],
          ['admin-catalog-overview', 'Catalog overview'],
          ['admin-catalog-guest-posts', 'One service'],
          ['admin-coupons', 'Coupons'],
          ['admin-forms', 'Order forms'],
          ['admin-referrals', 'Referrals'],
          ['admin-referrals-rfp-demo-partner', 'One partner'],
          ['admin-sales', 'Sales'],
          ['admin-sales-leads', 'Leads'],
          ['admin-sales-ads', 'Ads'],
          ['admin-sales-website', 'Website traffic'],
          ['admin-tracking', 'Tracking links'],
          ['admin-tracking-tlk-demo-partner', 'One tracking link'],
        ],
      },
      {
        name: 'Settings',
        screens: [
          ['admin-settings', 'Settings'],
          ['admin-settings-profile', 'Profile'],
          ['admin-settings-team', 'Team and roles'],
          ['admin-settings-security', 'Security'],
          ['admin-settings-modules', 'Modules'],
          ['admin-settings-payments', 'Payments'],
          ['admin-settings-integrations', 'Integrations'],
          ['admin-settings-storage', 'File storage'],
          ['admin-settings-emails', 'Emails'],
          ['admin-settings-email-templates', 'Email templates'],
          ['admin-settings-messaging', 'Messaging'],
          ['admin-settings-saved-replies', 'Saved replies'],
          ['admin-settings-orders', 'Orders'],
          ['admin-settings-templates', 'Templates'],
          ['admin-settings-tags', 'Tags'],
          ['admin-settings-clients', 'Clients'],
          ['admin-settings-portal-dashboard', 'Portal dashboard'],
          ['admin-settings-portal-menu', 'Portal menu'],
          ['admin-settings-tickets', 'Tickets'],
          ['admin-settings-tickets-replies', 'Ticket replies'],
        ],
      },
    ] as Array<{ name: string; screens: Array<[file: string, label: string]> }>,
  },
  /** Where buyers get new versions, tips and help: the WhatsApp group. */
  community: {
    title: 'Updates and support on WhatsApp',
    body: 'Join the group for new versions, tips and help',
    cta: 'Join the WhatsApp group',
    href: community.links.find((link) => link.label === 'WhatsApp')!.href,
  },
  /** The promise under the words: we set it up, and stay until the portal is live. */
  setup: {
    title: 'We set it up for you',
    body: 'We stay with you until your portal is live',
    steps: ['You pay', 'We set it up', 'Your portal is live'],
  },
  /** The server's cost, said up front: RackNerd's 2 GB VPS, $35.99 paid once a year, at ৳122 a dollar. */
  server: 'Server is separate, about ৳4,400 a year. Already have one? Use it',
  oneTime: clientOsBd.hero.oneTime,
  /** ClientOS keeps shipping; every new version is the buyer's for life (the offer's lifetime updates). */
  updates: 'New updates keep coming, free for life',
  /** The same, short, for the closing price card. */
  updatesShort: 'Free updates for life',
  world: clientOsBd.hero.world,
  /** The 90-second film is in Bangla (`clientOsBdV2.hero.film`), so the caption says so. */
  film: {
    kicker: 'Watch before you buy',
    title: 'All of ClientOS in 90 seconds',
    cta: 'Watch the video',
    length: '1:30',
    label: 'The ClientOS film, 90 seconds, in Bangla',
    caption: 'In Bangla, with sound, from order to invoice',
    watch: 'Watch the 90-second video first',
    hero: 'See how it runs your agency',
    heroNote: '90-second film, in Bangla',
    close: 'Close the film',
    demo: 'See the live demo',
    demoNote: 'Sign in with your email, no card needed, open for 7 days',
  },
  pricing: {
    eyebrow: 'Bangladesh price',
    title: 'Buy once,',
    rest: 'keep it forever',
    plan: 'ClientOS, the full package',
    line: 'For agencies, studios and freelancers in Bangladesh',
    saving: 'Save {pct}%',
    once: 'One payment, no monthly fee',
    promises: [
      { icon: 'tag', title: 'Pay once', body: 'No subscription' },
      { icon: 'repeat', title: 'Lifetime updates', body: 'Every new version, free' },
      { icon: 'rocket', title: 'We set it up', body: 'With you until it is live' },
      { icon: 'users', title: 'No seat fees', body: 'Unlimited team members' },
    ] satisfies Array<{ icon: IconName; title: string; body: string }>,
    next: {
      title: 'What happens after you buy',
      steps: [
        { icon: 'lock', text: 'You pay by bKash or Nagad' },
        { icon: 'wrench', text: 'We set it up on your server, on your domain' },
        { icon: 'rocket', text: 'Your portal goes live, and we are still with you' },
      ] satisfies Array<{ icon: IconName; text: string }>,
    },
    /** The server's cost, in the open beside the price, not at the end of the questions. */
    server: {
      title: 'Know the server cost up front',
      value: 'About ৳4,400 a year',
      body: 'A 2 GB server is enough, about ৳370 a month, paid to your host. Already have one? Use it, at no extra cost',
    },
    /** How to pay by hand; the number itself comes from the store's checkout. */
    pay: {
      title: 'How to pay by bKash or Nagad',
      steps: [
        'Press the buy button, enter your name and email, and choose bKash or Nagad',
        'Send Money from the app to the number shown, exactly {price}',
        'Write your order number as the reference',
        'On the order page, enter the Transaction ID and the number you sent from',
        'We check the payment, then email your license key and the next setup steps',
      ],
    },
    secure: 'Secure payment',
  },
  included: [
    { icon: 'chat', text: 'We set it up for you, until it is live' },
    { icon: 'users', text: 'WhatsApp group for updates and support' },
    ...clientOsBd.pricing.included,
  ] satisfies Array<{ icon: IconName; text: string }>,
  refund: clientOsBd.pricing.refund,
  comingSoon: clientOsBd.pricing.comingSoon,
  close: clientOsBd.close,
  newTab: '(opens in a new tab)',
  /** The refund, terms and privacy links. */
  legal: clientOsBd.footer.links,
  /**
   * The dream, as four cards of what running your own shop on ClientOS looks like. Each big
   * figure is a fact about the product, never an income: the bars and the gauge are the demo
   * workspace's, and the card says so.
   */
  dream: {
    eyebrow: 'The dream',
    demoNote: 'Pictures from the ClientOS demo workspace',
    store: {
      big: '24/7',
      label: 'STORE',
      title: 'Your store never closes',
      body: 'Clients pick a service, order and pay on their own, even while you sleep',
      chart: 'Orders, last 12 days',
    },
    timer: {
      big: '2 days',
      label: 'DELIVERY TIMER',
      title: 'See the time left on every job',
      body: 'A delivery timer on every order, so you spot a delay before it happens',
      left: 'left',
    },
    portal: {
      big: '1 link',
      label: 'CLIENT PORTAL',
      title: 'Clients see where their work is',
      body: 'No more "any update?" messages',
      done: 'Delivered',
    },
    own: {
      big: '100%',
      label: 'YOUR BRAND',
      title: 'Everything in your name',
      body: 'It runs on your own server, and the data and clients are all yours',
      tags: ['Your domain', 'Your logo', 'Your colours', 'No commission'],
    },
  },
  /** Every part of ClientOS, in four groups, each with its icon: the "it does all of it" list. */
  suite: {
    eyebrow: 'Everything inside',
    title: 'From the first order',
    rest: 'to the next one',
    count: ' features, all in the price',
    swipe: 'Swipe to see the rest',
    groups: [
      {
        icon: 'cart',
        step: 'A client orders',
        title: 'Sell and get paid',
        items: [
          { icon: 'grid', text: 'Service packages' },
          { icon: 'lock', text: 'Online checkout' },
          { icon: 'receipt', text: 'Invoice reminders' },
          { icon: 'repeat', text: 'Subscriptions' },
          { icon: 'tag', text: 'Coupons' },
          { icon: 'heart', text: 'Referrals' },
          { icon: 'file', text: 'Quotes' },
        ],
      },
      {
        icon: 'box',
        step: 'You deliver',
        title: 'Orders and delivery',
        items: [
          { icon: 'list', text: 'Order briefs' },
          { icon: 'clock', text: 'Delivery timers' },
          { icon: 'layers', text: 'Milestones' },
          { icon: 'check', text: 'Client approvals' },
          { icon: 'paperclip', text: 'File delivery' },
          { icon: 'grid', text: 'To-do boards' },
          { icon: 'pen', text: 'Team notes' },
        ],
      },
      {
        icon: 'users',
        step: 'They come back',
        title: 'Clients',
        items: [
          { icon: 'home', text: 'Your own portal' },
          { icon: 'chat', text: 'Chat' },
          { icon: 'ticket', text: 'Support tickets' },
          { icon: 'funnel', text: 'Leads and forms' },
          { icon: 'briefcase', text: 'Client teams' },
          { icon: 'spark', text: 'Reviews' },
          { icon: 'mail', text: 'Email updates' },
        ],
      },
      {
        icon: 'chart',
        step: 'You see the profit',
        title: 'Accounts and growth',
        items: [
          { icon: 'chart', text: 'Revenue reports' },
          { icon: 'calendar', text: 'Revenue calendar' },
          { icon: 'receipt', text: 'Expenses' },
          { icon: 'target', text: 'Traffic and links' },
          { icon: 'key', text: 'Roles and permissions' },
          { icon: 'upload', text: 'CSV import' },
          { icon: 'code', text: 'Edit with Claude' },
        ],
      },
    ] as Array<{
      icon: IconName;
      step: string;
      title: string;
      items: Array<{ icon: IconName; text: string }>;
    }>,
  },
  /**
   * What it connects to, with logos where the site has them: ClientOS's own gateways (Stripe,
   * PayPal), bank transfer and manual payment (any method the agency names, confirmed by a
   * person), email by Resend or any SMTP (Gmail too), Cloudflare R2 for files, Google sign-in,
   * Ahrefs, and MCP for AI agents. Crypto gateways are left off on purpose for Bangladesh.
   */
  brands: {
    eyebrow: 'Works with',
    note: 'Payments, email and files, all connected to your own accounts',
    items: [
      { name: 'Stripe', logo: LOGO.stripe },
      { name: 'PayPal', logo: LOGO.paypal },
      { name: 'Manual payment', logo: LOGO.manual },
      { name: 'Bank transfer', logo: LOGO.bank },
      { name: 'Gmail', logo: LOGO.gmail },
      { name: 'Resend', color: '#111111' },
      { name: 'Cloudflare R2', color: '#F38020' },
      { name: 'Google sign-in', color: '#4285F4' },
      { name: 'Ahrefs', color: '#FF8800' },
      { name: 'SMTP', color: '#52525b' },
    ] as Array<{ name: string; logo?: string; color?: string }>,
  },
  /** The dark band: four plain facts about buying it. */
  banner: {
    eyebrow: 'Buy once, run it forever',
    stats: [
      { big: '1', label: 'payment, then it is yours' },
      { big: '৳0', label: 'monthly fee' },
      { big: '28+', label: 'features in one place' },
      { big: '100%', label: 'of your data on your server' },
    ],
  },
  labels: {
    /** The menu and the order bar: short, and how these buyers name software. */
    nav: {
      features: 'Features',
      pricing: 'Pricing',
      demo: 'Live demo',
      start: 'Get started',
      book: 'Book a demo',
    },
    launch: 'Launch offer',
    endsIn: 'Ends in',
    /** The once-a-visit card: shown as they leave, or after a while on the page. */
    popup: {
      eyebrow: 'Before you go',
      title: 'Want to see it first?',
      rest: 'Book a free live demo',
      body: 'We show you everything on a video call and answer every question. No payment needed.',
      book: 'Book on WhatsApp',
      later: 'Not now',
      close: 'Close',
    },
    callUs: 'Questions? Call',
    demo: 'Live demo',
    noMonthly: 'No monthly fee',
    pain: 'Sound familiar?',
    before: 'The old way',
    after: 'With ClientOS',
    compare: 'Fiverr vs your own store',
    compareTopic: 'What',
    tour: 'Feature by feature',
    prev: 'Previous feature',
    next: 'Next feature',
    viewDesktop: 'Desktop',
    viewPhone: 'Mobile',
    slidePain: 'The old way',
    slideFix: 'With ClientOS',
    swipe: 'Swipe sideways',
    features: 'What you get',
    portal: "Your client's portal",
    admin: 'Your admin',
    proofOriginal: 'In their own words',
    included: 'Included',
    howToPay: 'How to pay by bKash or Nagad',
    faq: 'FAQ',
    faqTitle: 'Before you buy',
    faqRest: 'your questions, answered',
    final: 'Your turn',
    more: 'See more',
    base: 'ClientOS Bangladesh',
  },
};
