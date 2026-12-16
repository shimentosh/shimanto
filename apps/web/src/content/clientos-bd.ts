import type { IconName } from '@shimanto/ui';

/**
 * The first ClientOS sales page for Bangladesh (unpublished, in `app/clientos/bd/_v1`): an ad landing in English for
 * agencies, studios and freelancers in Bangladesh, at a local one-time price in taka, paid by
 * bKash or Nagad. One package only: Standard's terms with updates for life (the whole portal, lifetime updates,
 * priority support, one business), sold far below the worldwide $297.
 *
 * Every feature claim here matches getclientos.com (`f:\getclientos\src\content\features.ts`),
 * which was checked against the ClientOS repo. The videos are ClientOS's own tutorials and
 * showreel on Vibemonk's media domain.
 */

/** Where the page lives, and the taka product its buttons check out. */
export const CLIENTOS_BD = {
  base: '/clientos/bd',
  slug: 'clientos-bd',
  /** ৳3,500 with full set-up, shown until the store answers (minor units). Set the same price in the admin. */
  fallback: { amount: 350000, currency: 'BDT' },
  /** The worldwide Standard package, for comparison. */
  worldPrice: '$297',
  /** Outside Bangladesh, the taka checkout sends visitors here (see src/proxy.ts). */
  worldUrl: 'https://app.vibemonk.com/services/clientos?package=standard',
  demoUrl: 'https://demo.getclientos.com',
  /** Sales and support line, for anyone who'd rather ask before they pay. */
  phone: { display: '01636-503035', tel: '+8801636503035' },
  /** The same number on WhatsApp, where the live demo is booked (international form, no plus). */
  whatsapp: '8801636503035',
  docsUrl: 'https://getclientos.com/docs',
  siteUrl: 'https://getclientos.com',
} as const;

const MEDIA = 'https://assets.vibemonk.com/clientos';

/** The 42-second showreel, with sound. */
export const showreel = {
  full: `${MEDIA}/showreel/reel-v1-1080.mp4`,
  small: `${MEDIA}/showreel/reel-v1-720.mp4`,
  poster: `${MEDIA}/showreel/reel-v1-poster.webp`,
  length: '0:42',
};

/** One of the tutorials (16:9 screen recordings with a voice): a light preview and the full cut. */
export function tutorial(name: string) {
  return {
    video: `${MEDIA}/docs/${name}-v1-720.mp4`,
    full: `${MEDIA}/docs/${name}-v1-1080.mp4`,
    poster: `${MEDIA}/docs/${name}-v1-poster.webp`,
  };
}

type Tone = 'build' | 'create' | 'spark' | 'signal' | 'idea';

export const clientOsBd = {
  meta: {
    title: 'ClientOS for Bangladesh: your own client portal for {price}, paid once',
    description:
      'Orders, payments, messages, files and invoices in one portal with your agency’s name on it. The Bangladesh price: {price} once, by bKash or Nagad. No monthly fee.',
  },
  nav: { buy: 'Get it for {price}', order: 'Order now' },

  hero: {
    badge: 'Bangladesh price · pay by bKash or Nagad',
    title: { line1: 'Your own client portal.', line2: 'Pay once. Keep it forever.' },
    intro:
      'Orders, payments, messages, files and invoices in one place, on your own domain, with your logo on every screen. Stop running your clients from WhatsApp, Drive and Excel.',
    madeFor: 'Made for',
    audiences: ['Agencies', 'Studios', 'Freelancers', 'IT firms', 'Consultants'],
    oneTime: 'One-time payment',
    world: 'Worldwide price',
    buy: 'Get ClientOS for {price}',
    demo: 'Try the live demo',
    points: ['No monthly fee', 'Unlimited clients and team', 'Your brand, not ours'],
    film: {
      label: 'Watch ClientOS in 42 seconds',
      caption: 'The whole portal in 42 seconds: store, orders, chat, invoices, your brand',
      cta: 'Watch the tour',
    },
  },

  /** The floating cards behind the hero: what a day in the portal looks like. */
  hud: {
    status: 'CLIENTOS // PORTAL ONLINE',
    order: { label: 'New order', value: 'Logo + brand kit', amount: '$450' },
    paid: { label: 'Invoice paid', value: 'INV-0142', amount: '$1,200' },
    brief: { label: 'Brief received', value: 'Acme Ltd. · 6 answers' },
    message: { from: 'Sarah, Northwind', text: 'Approved. Ship it!' },
    delivered: { label: 'On-time delivery', value: '96%' },
  },

  pain: {
    eyebrow: 'Sound familiar?',
    title: 'Your clients are everywhere.',
    rest: 'Your business is nowhere.',
    intro:
      'Briefs in Messenger, files in Drive, payments as screenshots, invoices in Excel, and that one important message buried in a WhatsApp group. It works, until you have twenty clients.',
    scattered: [
      { app: 'WhatsApp', text: 'Can you resend the final files?', color: '#25D366' },
      { app: 'Messenger', text: 'Here is the brief (voice note)', color: '#0866ff' },
      { app: 'Gmail', text: 'Re: Re: Fwd: invoice??', color: '#EA4335' },
      { app: 'Drive', text: 'final_v7_REAL_final.zip', color: '#F4B400' },
      { app: 'Excel', text: 'invoices-2026 (3).xlsx', color: '#21A366' },
      { app: 'Screenshot', text: 'payment_proof.jpg', color: '#B9B4A7' },
    ],
    after: 'With ClientOS',
    together: [
      'Every order, brief and file on one page',
      'Clients pay, then answer your questions',
      'Invoices number themselves',
      'Your team sees what is late',
    ],
  },

  modules: {
    eyebrow: 'Everything in one portal',
    title: 'One login for your clients.',
    rest: 'One place for your team.',
    intro: 'Real screen recordings from ClientOS. Tap any card to watch it with sound.',
    items: [
      {
        media: '22-client-portal',
        title: 'A portal your clients enjoy',
        body: 'They order, pay, chat, approve and download, all in one place with your name on it.',
      },
      {
        media: '10-create-service',
        title: 'Your services, for sale',
        body: 'Packages, tiers, hourly, quotes or free. Each service gets its own sales page.',
      },
      {
        media: '12-checkout',
        title: 'Checkout that becomes an order',
        body: 'Card, PayPal or crypto gateways, and bank transfers you record by hand.',
      },
      {
        media: '17-orders',
        title: 'Orders clients can follow',
        body: 'Brief, in progress, delivered, approved. Revisions and auto-approve built in.',
      },
      {
        media: '19-messages',
        title: 'Chat next to the work',
        body: 'Client threads, team channels, file sharing and priced offers right in chat.',
      },
      {
        media: '23-invoices',
        title: 'Invoices done properly',
        body: 'Gapless numbers, pay links, part payments, refunds and credit notes. Bill in BDT, USD or 19 more.',
      },
      {
        media: '13-subscriptions',
        title: 'Monthly retainers',
        body: 'Each renewal raises its own invoice and order. MRR at a glance.',
      },
      {
        media: '20-tickets',
        title: 'A help desk, built in',
        body: 'Tickets with priority, response targets and emails that turn into tickets.',
      },
      {
        media: '15-leads',
        title: 'Leads that turn into clients',
        body: 'A pipeline, website forms, follow-up emails and ad conversion tracking.',
      },
      {
        media: '24-finance',
        title: 'Know what you really made',
        body: 'Profit and loss, expenses and margin by service, month by month.',
      },
      {
        media: '26-team',
        title: 'Your team, with the right access',
        body: 'Six built-in roles and 122 permissions. Unlimited team members.',
      },
    ],
    more: {
      title: 'See every feature',
      body: '78 features across the store, delivery, billing, sales and security.',
    },
  },

  flow: {
    eyebrow: 'How an order flows',
    title: 'From “I want this”',
    rest: 'to “thank you, approved”.',
    intro: 'The same path for every client, so nothing waits on a message you forgot to answer.',
    steps: [
      {
        icon: 'cart',
        tone: 'spark',
        title: 'They pick a service and pay',
        body: 'From your store or a pay link. An account is created from their email.',
      },
      {
        icon: 'list',
        tone: 'idea',
        title: 'They answer your brief',
        body: 'Your questions, right after paying. Missing briefs get chased for you.',
      },
      {
        icon: 'briefcase',
        tone: 'signal',
        title: 'Your team does the work',
        body: 'A todo card appears by itself, with the checklist for that service.',
      },
      {
        icon: 'send',
        tone: 'build',
        title: 'You deliver, they approve',
        body: 'Files hand over in the order. They approve or ask for a revision.',
      },
      {
        icon: 'receipt',
        tone: 'create',
        title: 'Invoice, rating, repeat',
        body: 'The invoice is already there, and they rate how you did.',
      },
    ] satisfies Array<{ icon: IconName; tone: Tone; title: string; body: string }>,
    mock: {
      url: 'portal.youragency.com/orders/1042',
      order: 'Order #1042',
      service: 'Website redesign · Premium',
      client: 'Northwind Trading',
      statuses: ['Paid', 'Brief', 'In progress', 'Delivered', 'Completed'],
      files: ['homepage-v2.fig', 'style-guide.pdf'],
      message: 'Looks great! Can we make the logo a bit bigger?',
      revision: 'Revision requested',
      total: '$1,200',
      invoice: 'INV-0142 · Paid',
    },
  },

  brand: {
    eyebrow: 'White label',
    title: 'Your name on every screen.',
    rest: 'Ours on none of them.',
    intro:
      'Clients see your logo, your colours and your web address, in the portal, the emails and the invoices. They never see “ClientOS”.',
    url: 'portal.youragency.com',
    points: [
      { icon: 'palette', text: 'Five logo slots and two brand colours, everywhere' },
      { icon: 'globe', text: 'Your own domain, like portal.youragency.com' },
      { icon: 'mail', text: 'Every email edited by you, with a live preview' },
      { icon: 'pen', text: 'Your words: “Orders” can read “Projects”' },
    ] satisfies Array<{ icon: IconName; text: string }>,
  },

  maths: {
    eyebrow: 'The maths',
    title: 'Pay once,',
    rest: 'instead of every month.',
    intro: 'Rented portals look cheap in month one. Here is what three years looks like.',
    rented: {
      label: 'A popular rented portal, 3 years',
      value: '৳10,93,608',
      note: 'Wayfront Pro at ৳30,378 a month for ten team members, billed yearly.',
    },
    ours: {
      label: 'ClientOS in Bangladesh',
      note: 'Paid once, unlimited team members, on your own server.',
    },
    source:
      'Wayfront Pro is $249 a month on its public pricing page (October 2026), shown in taka at ৳122 to the dollar. The server is paid to your hosting company, not to us.',
    reasons: [
      { icon: 'tag', title: 'One payment', body: 'Not a bill that grows each time you hire.' },
      { icon: 'shield', title: 'Yours to keep', body: 'Every new version, free, for life.' },
      {
        icon: 'lock',
        title: 'Your data',
        body: 'Clients and files stay on your server. We never see them.',
      },
    ] satisfies Array<{ icon: IconName; title: string; body: string }>,
  },

  proof: {
    eyebrow: 'A real agency, a real move',
    quote:
      'ClientOS put the whole operation on our own server, under our own name, and the monthly bill simply went away. Partners see Dot Mirror and nothing else, and my team finally works out of one place we own.',
    results: [
      { n: '৳0', label: 'monthly portal bill' },
      { n: '100%', label: 'of client history moved' },
      { n: '1 day', label: 'from install to live' },
    ],
    link: 'Read the case study',
    href: 'https://getclientos.com/case-studies/dotmirror',
  },

  setup: {
    eyebrow: 'After you pay',
    title: 'From bKash',
    rest: 'to your own portal.',
    intro: 'Every step has a video tutorial, and support is a message away.',
    who: { you: 'You', us: 'We do this' },
    steps: [
      {
        who: 'you',
        icon: 'cart',
        tone: 'spark',
        title: 'Pay with bKash or Nagad',
        body: 'Order on this page and pay in taka. No card needed.',
        video: null,
      },
      {
        who: 'us',
        icon: 'key',
        tone: 'signal',
        title: 'Get your license and kit',
        body: 'Once your payment is confirmed, we send your license key and the install guide.',
        video: null,
      },
      {
        who: 'you',
        icon: 'cpu',
        tone: 'idea',
        title: 'Run one command',
        body: 'On your server. Docker, passwords, HTTPS and the download are done for you.',
        video: '02-install-command',
      },
      {
        who: 'you',
        icon: 'rocket',
        tone: 'build',
        title: 'Set it up in the browser',
        body: 'Your license, business name, colours and owner account. Then invite clients.',
        video: '06-setup-wizard',
      },
    ] satisfies Array<{
      who: 'you' | 'us';
      icon: IconName;
      tone: Tone;
      title: string;
      body: string;
      video: string | null;
    }>,
    watch: 'Watch',
    art: { email: 'Your ClientOS license', guide: 'Install guide + video tutorials' },
  },

  pricing: {
    eyebrow: 'One price',
    title: 'Everything in ClientOS.',
    rest: 'One payment, in taka.',
    plan: 'ClientOS · Bangladesh',
    badge: 'Bangladesh only',
    once: 'paid once',
    worldNote: 'The same package sells for {world} everywhere else.',
    note: 'No monthly fee, no fee per team member, no cut of your payments.',
    buy: 'Get ClientOS for {price}',
    pay: 'Pay by bKash or Nagad. Your license and install kit follow once payment is confirmed.',
    demo: 'Sample data, sign in with your email, no card needed. Open for 7 days.',
    includedTitle: 'What you get',
    included: [
      { icon: 'layers', text: 'The whole portal, with every feature' },
      { icon: 'users', text: 'Unlimited clients and team members' },
      { icon: 'palette', text: 'Your name, logo, colours and domain throughout' },
      { icon: 'repeat', text: 'Lifetime updates' },
      { icon: 'chat', text: 'Priority support' },
      { icon: 'book', text: 'Step-by-step guide, video tutorials and a one-command installer' },
      { icon: 'key', text: 'License for one business' },
    ] satisfies Array<{ icon: IconName; text: string }>,
    refund: { before: 'Read the ', link: 'refund policy', after: ' before you buy.' },
    comingSoon: 'Coming soon',
  },

  needs: {
    eyebrow: 'What you need',
    title: 'Three things.',
    rest: 'The guide walks through each.',
    items: [
      {
        icon: 'cloud',
        tone: 'signal',
        title: 'A small server',
        body: 'A Linux VPS with 2–4 GB of RAM from any hosting company, from about ৳1,200 a month.',
      },
      {
        icon: 'globe',
        tone: 'build',
        title: 'A domain you own',
        body: 'Like youragency.com, where you can add DNS records. The portal lives on a subdomain.',
      },
      {
        icon: 'mail',
        tone: 'create',
        title: 'A Resend account',
        body: 'The service that sends your portal’s emails. Its free plan is enough to start.',
      },
    ] satisfies Array<{ icon: IconName; tone: Tone; title: string; body: string }>,
  },

  faq: {
    eyebrow: 'Questions',
    title: 'Before you',
    rest: 'order.',
    list: [
      {
        q: 'Why is it so much cheaper in Bangladesh?',
        a: 'We want agencies in Bangladesh to own their tools instead of renting them in dollars. It is the same software as the {world} package, priced for here. That is why this price is only for buyers in Bangladesh.',
      },
      {
        q: 'How do I pay?',
        a: 'In taka, by bKash or Nagad, right on this page. Once your payment is confirmed we send your license key and the install guide to your email.',
      },
      {
        q: 'Is there really no monthly fee?',
        a: 'Not to us. You pay {price} once, with no fee per team member and no cut of your payments. Your only running cost is your own server, which you pay your hosting company for directly.',
      },
      {
        q: 'Who installs it?',
        a: 'You do, with our step-by-step guide and a video for every step. One command installs everything on your server, then you finish the setup in your browser. If you get stuck, priority support helps.',
      },
      {
        q: 'How do my clients pay me?',
        a: 'Through the gateways you switch on: card (Stripe), PayPal or crypto, straight into your own accounts. For bKash, bank transfers or cash, you record the payment against the invoice yourself. You can bill in BDT, USD or 19 other currencies.',
      },
      {
        q: 'Will my clients see the ClientOS name?',
        a: 'No. They see your name, your logo, your colours and your web address, in the portal, the emails and the invoices.',
      },
      {
        q: 'Do I get future updates?',
        a: 'Yes, for life. Every new version of ClientOS is yours at no extra cost, and you update from your server with one command. Nothing expires.',
      },
      {
        q: 'Can I bring my existing clients?',
        a: 'Yes. Import them from a spreadsheet (CSV) and they are ready to invite.',
      },
      {
        q: 'Can I look around before I buy?',
        a: 'Yes. The live demo is filled with sample data. Sign in with your email, no card needed, and it works for 7 days.',
      },
      {
        q: 'What does “self-hosted” mean?',
        a: 'ClientOS runs on your own private server instead of ours. Think of it as your own shop rather than a stall in someone else’s market. Your clients’ details stay with you and we never see them.',
      },
    ],
  },

  final: {
    title: 'Stop renting the way',
    rest: 'you run your business.',
    note: 'One payment of {price}. Your portal, your brand, your clients.',
    buy: 'Get ClientOS for {price}',
  },

  footer: {
    secure: { title: 'Secure payment', note: 'Pay in taka. Confirmed by our team.' },
    links: [
      { href: '/legal/refund', label: 'Refunds' },
      { href: '/legal/terms', label: 'Terms' },
      { href: '/legal/privacy', label: 'Privacy' },
    ],
  },

  /** The popup shown once when a visitor moves to leave (see ExitOffer). */
  exit: {
    label: 'Before you go',
    title: 'Your own client portal.',
    rest: 'Paid once, kept forever.',
    body: 'Orders, payments, chat and invoices on your own domain, with your brand on every screen. No monthly fee, unlimited clients and team.',
    watch: 'Watch the 42-second tour',
    close: 'Close',
  },

  close: 'Close',
  rail: { prev: 'Previous', next: 'More' },
};

export type ClientOsBdCopy = typeof clientOsBd;
