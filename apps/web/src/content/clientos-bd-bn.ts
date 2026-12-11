import { type ClientOsBdCopy, clientOsBd } from './clientos-bd';
import { type ClientOsBdV2Copy, clientOsBdV2 } from './clientos-bd-v2';

/**
 * The ClientOS Bangladesh sales page in Bangla (`/clientos/bd/bn`): the same page, product and
 * price as `/clientos/bd`, every word in Bangla, with plain white headlines (no gradients, no
 * coloured highlights). Media, links, logos and numbers come from the English copy, so the two
 * pages never disagree; only the words are here.
 *
 * Bangla copy rules: no daari anywhere, short headlines, the English words Bangladeshi agency
 * owners actually use (portal, order, invoice, domain) kept in English. The written reviews stay
 * in the buyers' own words, in English.
 */

const v2 = clientOsBdV2;

export const clientOsBdV2Bn: ClientOsBdV2Copy = {
  ...v2,
  bar: 'বাংলাদেশের দাম: ClientOS মাত্র {price}, একবারই পেমেন্ট, কোনো মাসিক ফি নেই',
  nav: {
    links: [
      { href: '#how', label: 'কীভাবে কাজ করে' },
      { href: '#maths', label: 'হিসাব' },
      { href: '#pricing', label: 'দাম' },
      { href: '#faq', label: 'প্রশ্ন' },
    ],
    tag: 'BD দাম',
    demo: 'লাইভ ডেমো',
    buy: 'ClientOS নিন',
  },

  hero: {
    ...v2.hero,
    badges: [
      { icon: 'layers', strong: '৭৮টা', text: 'ফিচার' },
      { icon: 'users', strong: 'আনলিমিটেড', text: 'ক্লায়েন্ট আর টিম' },
      { icon: 'shield', strong: 'নিজের সার্ভারে', text: 'ডেটা থাকে আপনার কাছে' },
    ],
    title: 'সব ক্লায়েন্ট, সব অর্ডার',
    rest: 'এক পোর্টালে, নিজের নামে',
    intro: [
      'সার্ভিস বিক্রি, ',
      { mark: 'পেমেন্ট নেওয়া আর ডেলিভারি' },
      ' সব এক পোর্টালে, ',
      { mark: 'আপনার নিজের ডোমেইনে' },
      ', একবার কিনলেই হলো, মাসে মাসে কিছু না',
    ],
    buy: 'ClientOS নিন',
    demo: 'লাইভ ডেমো দেখুন',
    watch: 'ভিডিওতে দেখুন',
    ticks: [
      { icon: 'bolt', text: 'পেমেন্টের পরেই লাইসেন্স' },
      { icon: 'repeat', text: 'আজীবন আপডেট' },
      { icon: 'lock', text: 'bKash বা Nagad-এ পেমেন্ট' },
    ],
    proof: {
      label: 'Dot Mirror',
      text: 'মাসিক বিলটাই আর নেই',
      stat: '৳0',
      statLabel: 'মাসিক পোর্টাল বিল',
    },
    toast: { title: 'Invoice INV-0142 পেইড', body: 'Northwind Trading · $1,200' },
  },

  replaces: {
    ...v2.replaces,
    label: 'এগুলোর বদলে একটাই পোর্টাল',
    apps: [
      { name: 'WhatsApp গ্রুপ', color: '#25D366', icon: 'chat', logo: 'whatsapp' },
      { name: 'Messenger', color: '#0866FF', icon: 'send', logo: 'messenger' },
      {
        name: 'Google Drive',
        color: '#ffffff',
        icon: 'cloud',
        image: '/clientos/brands/googledrive-color.svg',
      },
      { name: 'Google Sheets-এ ইনভয়েস', color: '#34A853', icon: 'grid', logo: 'googlesheets' },
      { name: 'Gmail থ্রেড', color: '#EA4335', icon: 'mail', logo: 'gmail' },
      { name: 'Google Forms', color: '#7248B9', icon: 'list', logo: 'googleforms' },
      { name: 'Trello বোর্ড', color: '#0052CC', icon: 'layers', logo: 'trello' },
      { name: 'পেমেন্টের স্ক্রিনশট', color: '#6b7280', icon: 'receipt' },
    ],
    payLabel: 'ক্লায়েন্ট আপনাকে পে করবে:',
    pay: [
      { icon: 'receipt', text: 'কার্ড (Stripe)', logo: 'stripe', color: '#8B85FF' },
      { icon: 'send', text: 'PayPal', logo: 'paypal', color: '#169BD7' },
      { icon: 'key', text: 'Crypto', logo: 'bitcoin', color: '#F7931A' },
      { icon: 'briefcase', text: 'ব্যাংক ট্রান্সফার', logo: 'bank', color: '#7FD9B0' },
    ],
  },

  stats: [
    { icon: 'layers', label: 'ফিচার', value: '78', note: 'স্টোর, ডেলিভারি, বিলিং, সেলস' },
    { icon: 'globe', label: 'কারেন্সি', value: '21', note: 'BDT আর USD-সহ' },
    { icon: 'key', label: 'পারমিশন', value: '122', note: '৬টা রেডি রোল, চাইলে নিজেরটাও' },
    { icon: 'inbox', label: 'নোটিফিকেশন', value: '76', note: 'অ্যাপে আর ইমেইলে' },
  ],

  case: {
    ...v2.case,
    tag: 'সত্যিকারের এজেন্সি',
    photo: 'কেস স্টাডি',
    what: 'ClientOS-এ চলা এজেন্সি',
    statLabel: 'মাসিক পোর্টাল বিল, ClientOS-এ আসার পর থেকে',
    quote:
      'ClientOS আমাদের পুরো কাজটা নিজেদের সার্ভারে, নিজেদের নামে এনে দিয়েছে, আর মাসিক বিলটাই উধাও',
    facts: [
      { value: '100%', label: 'ক্লায়েন্টের পুরনো সব ডেটা এসেছে' },
      { value: '১ দিন', label: 'ইনস্টল থেকে লাইভ' },
      { value: 'নিজের', label: 'নাম আর ডোমেইন' },
    ],
    link: 'কেস স্টাডিটা পড়ুন',
  },

  reviews: {
    ...v2.reviews,
    nav: 'রিভিউ',
    kicker: 'ClientOS ব্যবহারকারী এজেন্সিরা বলছে',
    title: 'তাদের নিজের কথায়',
    camera: { kicker: 'ক্যামেরায় এজেন্সিরা', title: 'এজেন্সিদের মুখেই শুনুন' },
    verified: 'ভেরিফায়েড ক্রেতা',
  },

  how: {
    kicker: 'কীভাবে কাজ করে',
    title: 'WhatsApp-এর জট থেকে এক পোর্টালে',
    intro: 'বিক্রি, পেমেন্ট, ডেলিভারি, আবার বিল, প্রতিটা ক্লায়েন্টের জন্য একই পথ',
    steps: (
      [
        {
          title: 'সার্ভিসগুলো বিক্রিতে তুলুন',
          body: 'আপনার ডোমেইনে আপনার নিজের স্টোর, প্রতিটা সার্ভিসের আলাদা পেজ',
          points: [
            'প্যাকেজ, টিয়ার, ঘণ্টা হিসেবে, কোটেশন বা ফ্রি',
            'অ্যাড-অন আর বেশি নিলে ডিসকাউন্ট',
            'ড্রাফট, প্রাইভেট বা পাবলিক, লাইভ প্রিভিউ-সহ',
          ],
        },
        {
          title: 'ক্লায়েন্ট পে করে, তারপর ব্রিফ দেয়',
          body: 'পেমেন্ট হলেই অর্ডার, ঠিক তারপরেই আপনার প্রশ্নগুলো',
          points: [
            'কার্ড, PayPal বা crypto, টাকা সোজা আপনার অ্যাকাউন্টে',
            'ইমেইল দিয়েই অ্যাকাউন্ট, পাসওয়ার্ড লাগে না',
            'পে করার পরেই আপনার ব্রিফের প্রশ্নের উত্তর',
          ],
        },
        {
          title: 'ডেলিভারি দিন, ক্লায়েন্ট সব দেখুক',
          body: 'ফাইল, চ্যাট আর অ্যাপ্রুভাল সব অর্ডারের ভেতরেই, পাঁচটা অ্যাপে না',
          points: [
            'ব্রিফ, কাজ চলছে, ডেলিভার্ড, অ্যাপ্রুভড',
            'কাজের পাশেই চ্যাট, ফাইল-সহ',
            'রিভিশন আর অটো-অ্যাপ্রুভ আগে থেকেই আছে',
          ],
        },
        {
          title: 'বারবার পেমেন্ট পান',
          body: 'ইনভয়েস, মাসিক রিটেইনার আর পেছনের সব হিসাব',
          points: [
            'ধারাবাহিক নম্বরের ইনভয়েস, পে লিংক, ক্রেডিট নোট',
            'মাসিক রিটেইনার, বিল নিজে থেকেই হয়',
            'লাভ-ক্ষতি, কোন সার্ভিসে কত মার্জিন',
          ],
        },
      ] as const
    ).map((words, i) => {
      const step = v2.how.steps[i]!;
      return {
        ...step,
        title: words.title,
        body: words.body,
        points: step.points.map((point, j) => ({ ...point, text: words.points[j]! })),
      };
    }) as ClientOsBdV2Copy['how']['steps'],
  },

  maths: {
    ...v2.maths,
    kicker: 'হিসাবটা দেখুন',
    title: 'পোর্টাল ভাড়া নেওয়া বন্ধ করুন',
    rentedLabel: 'ভাড়ার পোর্টাল, প্রতি মাসে',
    rented: v2.maths.rented.map((row) => ({
      ...row,
      note: 'শুরুর প্ল্যান',
      // "from ৳12,078/mo" → "মাসে ৳12,078 থেকে"
      price: `মাসে ${row.price.replace('from ', '').replace('/mo', '')} থেকে`,
    })),
    yearLabel: '১০ জনের টিমে Wayfront Pro, প্রতি বছর',
    source:
      'বছরে একবার বিল ধরে শুরুর প্ল্যানের দাম, প্রতিটা টুলের নিজের pricing পেজ থেকে, অক্টোবর ২০২৬, ১ ডলার = ৳১২২ ধরে',
    oursLabel: 'ClientOS · বাংলাদেশ',
    once: 'একবারই',
    points: [
      { icon: 'users', text: 'আনলিমিটেড ক্লায়েন্ট আর টিম মেম্বার' },
      { icon: 'palette', text: 'আপনার নাম, লোগো আর ডোমেইন' },
      { icon: 'repeat', text: 'আজীবন আপডেট' },
    ],
    buy: '{price}-এ নিজের করে নিন',
  },

  pricing: {
    kicker: 'বাংলাদেশের দাম',
    title: 'একবার কিনুন, চিরকাল রাখুন',
    intro: 'একটাই প্যাকেজ, ভেতরে সব আছে, বাইরের দেশে এই একই সফটওয়্যারের দাম {world}',
    card: {
      ...v2.pricing.card,
      tag: 'সবকিছু',
      chip: 'একটাই প্যাকেজ',
      panel: {
        label: 'আপনার পোর্টাল',
        value: 'আনলিমিটেড',
        note: 'ক্লায়েন্ট আর টিম',
        chips: ['আপনার লোগো', 'আপনার ডোমেইন', 'আপনার রং'],
      },
      line: 'বাংলাদেশের এজেন্সি, স্টুডিও আর ফ্রিল্যান্সারদের জন্য',
      saving: 'একবারই পেমেন্ট · সাশ্রয় {pct}%',
    },
    promises: [
      { icon: 'tag', title: 'একবারই পেমেন্ট', body: 'কোনো সাবস্ক্রিপশন নেই' },
      { icon: 'repeat', title: 'আজীবন আপডেট', body: 'প্রতিটা নতুন ভার্সন ফ্রি' },
      { icon: 'cloud', title: 'নিজের সার্ভার', body: 'ডেটা থাকে আপনার কাছেই' },
      { icon: 'users', title: 'সিট ফি নেই', body: 'যত খুশি টিম মেম্বার' },
    ],
    secure: 'নিরাপদ পেমেন্ট',
    after: 'পেমেন্ট কনফার্ম হলেই লাইসেন্স আর ইনস্টল গাইড',
  },

  faq: { kicker: 'প্রশ্ন', title: 'যা জানতে চান' },

  final: {
    kicker: 'বাংলাদেশের দাম',
    title: 'আপনার ক্লায়েন্ট পোর্টাল',
    rest: 'একবারই পেমেন্ট',
    buy: 'ClientOS নিন {price}-এ',
    note: 'bKash বা Nagad-এ পেমেন্ট · কোনো মাসিক ফি নেই',
  },

  footer: {
    ...v2.footer,
    line: 'এজেন্সির জন্য নিজের সার্ভারে চলা ক্লায়েন্ট পোর্টাল: অর্ডার, পেমেন্ট, মেসেজ আর ইনভয়েস এক জায়গায়',
    columns: [
      {
        title: 'ClientOS',
        links: [
          { href: 'https://getclientos.com/features', label: 'সব ফিচার' },
          { href: 'https://getclientos.com/docs', label: 'ডকুমেন্টেশন' },
          { href: 'https://demo.getclientos.com', label: 'লাইভ ডেমো' },
        ],
      },
      {
        title: 'নীতিমালা',
        links: [
          { href: '/legal/refund', label: 'রিফান্ড' },
          { href: '/legal/terms', label: 'শর্তাবলি' },
          { href: '/legal/privacy', label: 'প্রাইভেসি' },
        ],
      },
    ],
  },

  ui: { newTab: '(নতুন ট্যাবে খুলবে)', numbers: 'সংখ্যায় ClientOS' },
};

/** What the page takes from the first page's copy: the questions, the price list, the popup. */
export const clientOsBdBn: ClientOsBdCopy = {
  ...clientOsBd,
  meta: {
    title: 'বাংলাদেশে ClientOS: নিজের ক্লায়েন্ট পোর্টাল {price}-এ, একবারই পেমেন্ট',
    description:
      'অর্ডার, পেমেন্ট, মেসেজ, ফাইল আর ইনভয়েস এক পোর্টালে, আপনার এজেন্সির নামে, বাংলাদেশের দাম {price}, একবারই, bKash বা Nagad-এ, কোনো মাসিক ফি নেই',
  },
  hero: {
    ...clientOsBd.hero,
    world: 'বাইরের দেশে দাম',
    buy: 'ClientOS নিন {price}-এ',
    film: { ...clientOsBd.hero.film, label: 'ClientOS দেখুন' },
  },
  pricing: {
    ...clientOsBd.pricing,
    once: 'একবারই পেমেন্ট',
    buy: 'ClientOS নিন {price}-এ',
    includedTitle: 'যা যা পাচ্ছেন',
    included: [
      { icon: 'layers', text: 'পুরো পোর্টাল, সব ফিচার-সহ' },
      { icon: 'users', text: 'আনলিমিটেড ক্লায়েন্ট আর টিম মেম্বার' },
      { icon: 'palette', text: 'সবখানে আপনার নাম, লোগো, রং আর ডোমেইন' },
      { icon: 'repeat', text: 'আজীবন আপডেট' },
      { icon: 'chat', text: 'প্রায়োরিটি সাপোর্ট' },
      { icon: 'book', text: 'ধাপে ধাপে গাইড, ভিডিও টিউটোরিয়াল আর এক কমান্ডের ইনস্টলার' },
      { icon: 'key', text: 'একটা ব্যবসার জন্য লাইসেন্স' },
    ],
    refund: { before: 'কেনার আগে ', link: 'রিফান্ড পলিসি', after: ' পড়ে নিন' },
    comingSoon: 'শিগগিরই আসছে',
  },
  faq: {
    ...clientOsBd.faq,
    list: [
      {
        q: 'বাংলাদেশে দাম এত কম কেন?',
        a: 'আমরা চাই বাংলাদেশের এজেন্সিগুলো ডলারে টুল ভাড়া না নিয়ে নিজের টুলের মালিক হোক, সফটওয়্যারটা {world} প্যাকেজের একদম একই, শুধু দামটা এখানকার জন্য, তাই এই দাম শুধু বাংলাদেশের ক্রেতাদের জন্য',
      },
      {
        q: 'পেমেন্ট করব কীভাবে?',
        a: 'টাকায়, bKash বা Nagad দিয়ে, এই পেজ থেকেই, পেমেন্ট কনফার্ম হলে লাইসেন্স কী আর ইনস্টল গাইড আপনার ইমেইলে চলে যাবে',
      },
      {
        q: 'সত্যিই কোনো মাসিক ফি নেই?',
        a: 'আমাদের কোনো মাসিক ফি দিতে হবে না, {price} একবারই, টিম মেম্বার প্রতি কোনো ফি নেই, আপনার পেমেন্ট থেকেও কোনো ভাগ নেই, খরচ শুধু আপনার নিজের সার্ভারের, যেটা সরাসরি হোস্টিং কোম্পানিকে দেবেন',
      },
      {
        q: 'ইনস্টল কে করবে?',
        a: 'আপনি নিজেই, আমাদের ধাপে ধাপে গাইড আর প্রতিটা ধাপের ভিডিও দেখে, এক কমান্ডে সার্ভারে সব ইনস্টল হয়ে যায়, বাকি সেটআপ ব্রাউজারে, কোথাও আটকে গেলে প্রায়োরিটি সাপোর্ট আছে',
      },
      {
        q: 'আমার ক্লায়েন্টরা আমাকে পে করবে কীভাবে?',
        a: 'আপনি যে গেটওয়ে চালু করবেন তা দিয়ে: কার্ড (Stripe), PayPal বা crypto, টাকা সোজা আপনার অ্যাকাউন্টে, bKash, ব্যাংক ট্রান্সফার বা ক্যাশের পেমেন্ট আপনি নিজে ইনভয়েসে লিখে রাখবেন, বিল করা যায় BDT, USD বা আরও ১৯টা কারেন্সিতে',
      },
      {
        q: 'ক্লায়েন্টরা কি ClientOS নামটা দেখবে?',
        a: 'না, তারা দেখবে আপনার নাম, লোগো, রং আর ওয়েব অ্যাড্রেস, পোর্টালে, ইমেইলে, ইনভয়েসে সবখানে',
      },
      {
        q: 'ভবিষ্যতের আপডেট পাব?',
        a: 'হ্যাঁ, আজীবন, ClientOS-এর প্রতিটা নতুন ভার্সন বাড়তি টাকা ছাড়াই আপনার, সার্ভার থেকে এক কমান্ডেই আপডেট, কিছুই এক্সপায়ার হয় না',
      },
      {
        q: 'পুরনো ক্লায়েন্টদের আনতে পারব?',
        a: 'হ্যাঁ, স্প্রেডশিট (CSV) থেকে ইমপোর্ট করুন, তারপর ইনভাইট পাঠালেই হলো',
      },
      {
        q: 'কেনার আগে ঘুরে দেখা যায়?',
        a: 'হ্যাঁ, লাইভ ডেমোতে নমুনা ডেটা সাজানো আছে, ইমেইল দিয়ে ঢুকুন, কার্ড লাগবে না, ৭ দিন খোলা থাকে',
      },
      {
        q: '“Self-hosted” মানে কী?',
        a: 'ClientOS চলে আপনার নিজের প্রাইভেট সার্ভারে, আমাদেরটায় না, ধরুন অন্যের বাজারে একটা স্টল না, নিজের একটা দোকান, ক্লায়েন্টদের তথ্য থাকে আপনার কাছে, আমরা কখনো দেখি না',
      },
    ],
  },
  exit: {
    label: 'যাওয়ার আগে',
    title: 'আপনার নিজের ক্লায়েন্ট পোর্টাল',
    rest: 'একবার কিনুন, চিরকাল রাখুন',
    body: 'অর্ডার, পেমেন্ট, চ্যাট আর ইনভয়েস আপনার নিজের ডোমেইনে, প্রতিটা স্ক্রিনে আপনার ব্র্যান্ড, কোনো মাসিক ফি নেই, আনলিমিটেড ক্লায়েন্ট আর টিম',
    watch: 'ছোট্ট ভিডিওতে দেখুন',
    close: 'বন্ধ করুন',
  },
  close: 'বন্ধ করুন',
  rail: { prev: 'আগেরটা', next: 'আরও' },
};
