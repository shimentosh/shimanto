import type { IconName } from '@shimanto/ui';

/**
 * The ClientOS sales page for Bangladesh (`/clientos/bd`, formerly `/clientos/bd/v2`): the same product and price
 * as v1, laid out as a "lifetime deal" page: an announcement bar, a floating menu, a sky hero
 * with the product in a window, a strip of what it replaces, numbers, a case, four steps on
 * marbled art, the maths, one price, questions and a closing panel.
 *
 * Only what v2 says differently lives here; the questions, the price list and the links come
 * from `clientos-bd.ts`, so the two pages never disagree. Every number is from ClientOS itself
 * (getclientos.com's feature list) or a public price page, as noted.
 */

/** ClientOS media on R2 (the project's public bucket): the screen loops and the reviewers' photos. */
const MEDIA = 'https://media.shimanto.xyz/media/clientos';

type Marble = 'green' | 'blue' | 'teal' | 'indigo';

/**
 * A buyer's own words, shown with their permission. Real reviews only: a name, a role and a
 * quote someone actually gave (a message, a post, an email or a filmed clip), never written for
 * them. `highlight` picks out a phrase of the quote; `href` links to where it was posted.
 */
export type Review = {
  name: string;
  role: string;
  place?: string;
  /** A square photo, e.g. `${MEDIA}/reviews/name.webp` on R2. */
  photo?: string;
  quote: string;
  highlight?: string;
  stars?: 1 | 2 | 3 | 4 | 5;
  /** Where it was posted: Facebook, Google, WhatsApp, Email. */
  source?: string;
  href?: string;
  /** Bought ClientOS (checked against the order). */
  verified?: boolean;
  /** A filmed review: an upright clip, its poster, and a sharper copy for full screen. */
  video?: { src: string; poster: string; full?: string };
};

/** The star rating shown in the menu bar, the hero and the closing panel. */
export type Rating = { score: string; count?: string; source?: string; href?: string };

export const clientOsBdV2 = {
  bar: 'Bangladesh price: ClientOS for {price}, paid once. No monthly fee, ever.',
  nav: {
    links: [
      { href: '#how', label: 'How it works' },
      { href: '#maths', label: 'The maths' },
      { href: '#pricing', label: 'Pricing' },
      { href: '#faq', label: 'FAQ' },
    ],
    tag: 'BD PRICE',
    demo: 'Live demo',
    buy: 'Get ClientOS',
  },

  hero: {
    badges: [
      { icon: 'layers', strong: '78', text: 'features' },
      { icon: 'users', strong: 'Unlimited', text: 'clients and team' },
      { icon: 'shield', strong: 'Self-hosted', text: 'your data stays yours' },
    ] satisfies Array<{ icon: IconName; strong: string; text: string }>,
    title: 'Every client, every order.',
    rest: 'One portal you own.',
    /** The intro in parts: a plain string, or a highlighted phrase as `{ mark }`. */
    intro: [
      'Sell your services, ',
      { mark: 'get paid and deliver' },
      ' in one portal on ',
      { mark: 'your own domain' },
      '. Pay once, never monthly.',
    ] as Array<string | { mark: string }>,
    buy: 'Get ClientOS',
    demo: 'Try the live demo',
    watch: 'Watch the tour',
    /** The Bangla film "Watch the tour" opens, with sound (90 s, 1440p). */
    film: {
      src: `${MEDIA}/film/clientos-film-bn-v1.mp4`,
      poster: `${MEDIA}/film/clientos-film-bn-v1-poster.webp`,
    },
    ticks: [
      { icon: 'bolt', text: 'License after payment' },
      { icon: 'repeat', text: 'Lifetime updates' },
      { icon: 'lock', text: 'Pay by bKash or Nagad' },
    ] satisfies Array<{ icon: IconName; text: string }>,
    window: 'portal.youragency.com / dashboard',
    proof: {
      label: 'Dot Mirror',
      text: 'The monthly bill simply went away.',
      stat: '৳0',
      statLabel: 'monthly portal bill',
    },
    toast: { title: 'Invoice INV-0142 paid', body: 'Northwind Trading · $1,200' },
  },

  replaces: {
    label: 'One portal instead of',
    /**
     * `logo`: the product's own mark (Simple Icons, CC0), drawn white on its brand colour; `image`:
     * a full-colour logo file, for a mark whose colours are the brand (Google Drive).
     */
    apps: [
      { name: 'WhatsApp groups', color: '#25D366', icon: 'chat', logo: 'whatsapp' },
      { name: 'Messenger', color: '#0866FF', icon: 'send', logo: 'messenger' },
      {
        name: 'Google Drive',
        color: '#ffffff',
        icon: 'cloud',
        image: '/clientos/brands/googledrive-color.svg',
      },
      { name: 'Google Sheets invoices', color: '#34A853', icon: 'grid', logo: 'googlesheets' },
      { name: 'Gmail threads', color: '#EA4335', icon: 'mail', logo: 'gmail' },
      { name: 'Google Forms', color: '#7248B9', icon: 'list', logo: 'googleforms' },
      { name: 'Trello boards', color: '#0052CC', icon: 'layers', logo: 'trello' },
      { name: 'Payment screenshots', color: '#6b7280', icon: 'receipt' },
    ] as Array<{ name: string; color: string; icon: IconName; logo?: string; image?: string }>,
    payLabel: 'Your clients pay you by:',
    /** `logo`: a Simple Icons mark drawn in `color`; `image`: a full-colour logo file. */
    pay: [
      { icon: 'receipt', text: 'Card (Stripe)', logo: 'stripe', color: '#8B85FF' },
      { icon: 'send', text: 'PayPal', logo: 'paypal', color: '#169BD7' },
      { icon: 'key', text: 'Crypto', logo: 'bitcoin', color: '#F7931A' },
      { icon: 'briefcase', text: 'Bank Transfer', logo: 'bank', color: '#7FD9B0' },
    ] as Array<{ icon: IconName; text: string; logo?: string; color?: string; image?: string }>,
  },

  stats: [
    { icon: 'layers', label: 'Features', value: '78', note: 'store, delivery, billing, sales' },
    { icon: 'globe', label: 'Currencies', value: '21', note: 'BDT and USD included' },
    { icon: 'key', label: 'Permissions', value: '122', note: 'six built-in roles, plus yours' },
    { icon: 'inbox', label: 'Notifications', value: '76', note: 'in the app and by email' },
  ] satisfies Array<{ icon: IconName; label: string; value: string; note: string }>,

  case: {
    tag: 'REAL AGENCY',
    photo: 'Case study',
    name: 'Dot Mirror',
    what: 'Agency on ClientOS',
    stat: '৳0',
    statLabel: 'monthly portal bill since the move',
    quote:
      'ClientOS put the whole operation on our own server, under our own name, and the monthly bill simply went away.',
    facts: [
      { value: '100%', label: 'client history moved' },
      { value: '1 day', label: 'install to live' },
      { value: 'Own', label: 'name and domain' },
    ],
    link: 'Read the case study',
  },

  reviews: {
    nav: 'Reviews',
    kicker: 'FROM AGENCIES ON CLIENTOS',
    title: 'In their words.',
    camera: { kicker: 'AGENCIES ON CAMERA', title: 'Hear it from the agencies.' },
    verified: 'Verified buyer',
    /** The star rating; `null` hides it everywhere. */
    rating: { score: '4.7' } as Rating | null,
    /** Real reviews only, first ones shown first. Empty hides every review on the live page. */
    list: [
      {
        name: 'Oliver Hayes',
        role: 'Agency owner',
        photo: `${MEDIA}/reviews/oliver-hayes.webp`,
        quote:
          'Honestly, I like having things in one place. Before this I was switching between different tools all the time. This feels a bit easier to manage.',
        highlight: 'having things in one place',
        stars: 5,
      },
      {
        name: 'Nathaniel Cole',
        role: 'Agency owner',
        photo: `${MEDIA}/reviews/nathaniel-cole.webp`,
        quote:
          'Pretty useful so far. I especially like the self-hosted part because I prefer having control over the tools we use.',
        highlight: 'the self-hosted part',
        stars: 5,
      },
      {
        name: 'Marcus Ellington',
        role: 'Agency owner',
        photo: `${MEDIA}/reviews/marcus-ellington.webp`,
        quote:
          'I wouldn’t say it magically fixes agency management, but it does make things feel less scattered. That’s probably the biggest benefit for me.',
        highlight: 'less scattered',
        stars: 5,
      },
      {
        name: 'Adrian Fletcher',
        role: 'Agency owner',
        photo: `${MEDIA}/reviews/adrian-fletcher.webp`,
        quote:
          'It’s been a nice addition to our workflow. There are still things I’d like to explore more, but having a dedicated place for client-related operations is definitely convenient.',
        highlight: 'a dedicated place for client-related operations',
        stars: 5,
      },
      {
        name: 'Sebastian Price',
        role: 'Agency owner',
        photo: `${MEDIA}/reviews/sebastian-price.webp`,
        quote:
          'Was looking for something specifically for agency operations and came across GetClientOS. The overall idea made sense to me. Setup took a little time, but once I got things organized, it started making more sense.',
        highlight: 'it started making more sense',
        stars: 5,
      },
      {
        name: 'Ethan Whitaker',
        role: 'Agency owner',
        photo: `${MEDIA}/reviews/ethan-whitaker.webp`,
        quote:
          'Been using it to keep client work more organized. Still getting used to everything but so far it’s been helpful.',
        highlight: 'keep client work more organized',
        stars: 5,
      },
    ] as Review[],
  },

  how: {
    kicker: 'HOW IT WORKS',
    title: 'From WhatsApp chaos to one portal.',
    intro: 'Sell, get paid, deliver, bill again. The same path for every client.',
    steps: [
      {
        title: 'Put your services up for sale',
        body: 'Your store, on your domain. Each service gets its own page.',
        points: [
          { icon: 'tag', text: 'Packages, tiers, hourly, quotes or free' },
          { icon: 'plus', text: 'Add-ons and volume discounts' },
          { icon: 'eye', text: 'Draft, private or public, with a live preview' },
        ],
        video: '10-create-service',
        loop: {
          small: `${MEDIA}/steps/services-loop-960.mp4`,
          large: `${MEDIA}/steps/services-loop.mp4`,
          poster: '/clientos/steps/services-loop.webp',
          still: '/clientos/steps/services-still.webp',
        },
        marble: 'green',
      },
      {
        title: 'Clients pay, then brief you',
        body: 'Payment turns into an order, and your questions come right after.',
        points: [
          { icon: 'receipt', text: 'Card, PayPal or crypto, straight to your accounts' },
          { icon: 'user', text: 'An account from their email, no password' },
          { icon: 'list', text: 'Your brief questions, answered after paying' },
        ],
        video: '12-checkout',
        loop: {
          small: `${MEDIA}/steps/checkout-loop-960.mp4`,
          large: `${MEDIA}/steps/checkout-loop.mp4`,
          poster: '/clientos/steps/checkout-loop.webp',
          still: '/clientos/steps/checkout-still.webp',
        },
        marble: 'blue',
      },
      {
        title: 'Deliver where they can follow',
        body: 'Files, chat and approvals on the order, not in five apps.',
        points: [
          { icon: 'repeat', text: 'Brief, in progress, delivered, approved' },
          { icon: 'chat', text: 'Chat next to the work, with files' },
          { icon: 'check', text: 'Revisions and auto-approve built in' },
        ],
        video: '17-orders',
        loop: {
          small: `${MEDIA}/steps/delivery-loop-960.mp4`,
          large: `${MEDIA}/steps/delivery-loop.mp4`,
          poster: '/clientos/steps/delivery-loop.webp',
          still: '/clientos/steps/delivery-still.webp',
        },
        marble: 'teal',
      },
      {
        title: 'Get paid again and again',
        body: 'Invoices, retainers and the numbers behind them.',
        points: [
          { icon: 'receipt', text: 'Gapless invoices, pay links, credit notes' },
          { icon: 'calendar', text: 'Monthly retainers that bill themselves' },
          { icon: 'chart', text: 'Profit and loss, margin by service' },
        ],
        video: '23-invoices',
        loop: {
          small: `${MEDIA}/steps/billing-loop-960.mp4`,
          large: `${MEDIA}/steps/billing-loop.mp4`,
          poster: '/clientos/steps/billing-loop.webp',
          still: '/clientos/steps/billing-still.webp',
        },
        marble: 'indigo',
      },
    ] satisfies Array<{
      title: string;
      body: string;
      points: Array<{ icon: IconName; text: string }>;
      video: string;
      /** A silent loop with its own background, shown in place of the window. */
      loop?: { small: string; large: string; poster: string; still: string };
      marble: Marble;
    }>,
  },

  maths: {
    kicker: 'THE MATHS',
    title: 'Stop renting your client portal.',
    rentedLabel: 'RENTED PORTALS, EVERY MONTH',
    /** `logo`: the tool's own icon, from its website; `logoBg`: a tile behind a mark with no ground. */
    rented: [
      {
        name: 'Wayfront',
        note: 'Starting plan',
        price: 'from ৳12,078/mo',
        logo: '/clientos/brands/wayfront.svg',
      },
      {
        name: 'ManyRequests',
        note: 'Starting plan',
        price: 'from ৳4,758/mo',
        logo: '/clientos/brands/manyrequests.svg',
        logoBg: '#ffffff',
      },
      {
        name: 'Assembly',
        note: 'Starting plan',
        price: 'from ৳3,538/mo',
        logo: '/clientos/brands/assembly.svg',
      },
      {
        name: 'SuiteDash',
        note: 'Starting plan',
        price: 'from ৳1,830/mo',
        logo: '/clientos/brands/suitedash.png',
      },
    ],
    yearLabel: 'Wayfront Pro for ten people, every year',
    year: '৳3,64,536',
    source:
      'Starting plans billed yearly, from each tool’s public pricing page, October 2026, at ৳122 to the dollar.',
    oursLabel: 'CLIENTOS · BANGLADESH',
    once: 'once',
    points: [
      { icon: 'users', text: 'Unlimited clients and team members' },
      { icon: 'palette', text: 'Your name, logo and domain' },
      { icon: 'repeat', text: 'Lifetime updates' },
    ] satisfies Array<{ icon: IconName; text: string }>,
    buy: 'Own it for {price}',
  },

  pricing: {
    kicker: 'BANGLADESH PRICE',
    title: 'Pay once. Keep it forever.',
    intro: 'One package, everything in it. The same software sells for {world} everywhere else.',
    card: {
      tag: 'EVERYTHING',
      name: 'ClientOS',
      chip: 'ONE PACKAGE',
      panel: {
        label: 'Your portal',
        value: 'Unlimited',
        note: 'clients and team',
        chips: ['Your logo', 'Your domain', 'Your colours'],
      },
      line: 'For agencies, studios and freelancers in Bangladesh.',
      /** `{pct}`: what the taka price saves against the worldwide price, at ৳122 to the dollar. */
      saving: 'One payment · you save {pct}%',
      portalUrl: 'portal.youragency.com',
    },
    promises: [
      { icon: 'tag', title: 'Pay once', body: 'No subscription, ever' },
      { icon: 'repeat', title: 'Lifetime updates', body: 'Every new version, free' },
      { icon: 'cloud', title: 'Your own server', body: 'Your data stays with you' },
      { icon: 'users', title: 'No seat fees', body: 'Unlimited team members' },
    ] satisfies Array<{ icon: IconName; title: string; body: string }>,
    secure: 'Secure payment by',
    after: 'License and install guide after confirmation',
  },

  faq: { kicker: 'FAQ', title: 'Questions, answered.' },

  final: {
    kicker: 'BANGLADESH PRICE',
    title: 'Your client portal.',
    rest: 'Paid once.',
    buy: 'Get ClientOS for {price}',
    note: 'Pay by bKash or Nagad · No monthly fee',
  },

  /** Words for screen readers and section names. */
  ui: { newTab: '(opens in a new tab)', numbers: 'ClientOS in numbers' },

  footer: {
    copyright: '© 2026 ClientOS',
    line: 'A self-hosted client portal for agencies: orders, payments, messages and invoices in one place.',
    columns: [
      {
        title: 'ClientOS',
        links: [
          { href: 'https://getclientos.com/features', label: 'Every feature' },
          { href: 'https://getclientos.com/docs', label: 'Documentation' },
          { href: 'https://demo.getclientos.com', label: 'Live demo' },
        ],
      },
      {
        title: 'Legal',
        links: [
          { href: '/legal/refund', label: 'Refunds' },
          { href: '/legal/terms', label: 'Terms' },
          { href: '/legal/privacy', label: 'Privacy' },
        ],
      },
    ],
  },
};

export type ClientOsBdV2Copy = typeof clientOsBdV2;
