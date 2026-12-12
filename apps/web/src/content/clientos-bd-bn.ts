import type { IconName } from '@shimanto/ui';
import { type ClientOsBdCopy, clientOsBd } from './clientos-bd';
import { clientOsBdV2 } from './clientos-bd-v2';
import type { ExitPopupCopy } from '@/components/clientos/bn/exit-popup';

/**
 * The ClientOS Bangladesh sales page in Bangla (`/clientos/bd`), written for a visitor from a
 * Facebook ad, to earn a cold visitor's trust before a manual bKash/Nagad payment: the promise
 * and the setup we do for them, the film and the live demo, the everyday mess, three plain
 * reasons, the maths, the price with the server's cost and how to pay, ad tracking as an extra.
 * No reviews or ratings until there are real Bangladeshi buyers to quote; "self-hosted" is said
 * only in the questions. Same product, price and checkout as
 * the English page at `/clientos/bd/en`. Media, logos, links and numbers come from the English copy, so the two pages
 * never disagree; only the words are here.
 *
 * Bangla copy rules: no daari anywhere, short headlines, the English words Bangladeshi agency
 * owners actually use (portal, order, invoice, domain) kept in English. The pictures show screens the way the agency's clients
 * (mostly abroad) see them: in English, amounts in dollars. Every claim is one the English page or ClientOS's own
 * feature list already makes.
 */

const v2 = clientOsBdV2;

export const clientOsBn = {
  bar: 'বাংলাদেশের দাম: ClientOS মাত্র {price}, একবারই পেমেন্ট, কোনো মাসিক ফি নেই',

  nav: {
    links: [
      { href: '#film', label: 'ভিডিও' },
      { href: '#why', label: 'কেন ClientOS' },
      { href: '#how', label: 'কীভাবে কাজ করে' },
      { href: '#maths', label: 'হিসাব' },
      { href: '#pricing', label: 'দাম' },
      { href: '#ads', label: 'অ্যাড ট্র্যাকিং' },
      { href: '#faq', label: 'প্রশ্ন' },
    ],
    demo: 'লাইভ ডেমো',
    buy: 'ClientOS নিন',
  },

  hero: {
    badge: 'বাংলাদেশের এজেন্সি আর ফ্রিল্যান্সারদের জন্য',
    title: 'এলোমেলো কাজ থেকে',
    rest: 'গোছানো এজেন্সি',
    intro:
      'ক্লায়েন্ট আপনার নিজের পোর্টালে অর্ডার দেয়, পে করে আর কাজ বুঝে নেয়, WhatsApp-এর জট ছাড়াই, বড় এজেন্সির মতো',
    /** The promise under the words: we set it up, and stay until the portal is live. */
    setup: {
      title: 'আমরা নিজে আপনার জন্য সেটআপ করে দেব',
      body: 'আপনার পোর্টাল লাইভ না হওয়া পর্যন্ত পাশে আছি',
      steps: ['পেমেন্ট করুন', 'আমরা সেটআপ করি', 'আপনার পোর্টাল লাইভ'],
    },
    oneTime: 'একবারই পেমেন্ট',
    /** The server's cost, said up front: RackNerd's 2 GB VPS, $35.99 paid once a year, at ৳122 a dollar. */
    server: 'সার্ভার আলাদা: বছরে একবার $35.99 (প্রায় ৳4,400), মানে মাসে প্রায় ৳370',
    world: 'বাইরের দেশে',
    buy: 'ClientOS নিন',
    demo: 'লাইভ ডেমো দেখুন',
    /** The three benefits, and only these, up top. */
    ticks: [
      { icon: 'user', text: 'ক্লায়েন্টের নিজের পোর্টাল' },
      { icon: 'chat', text: 'WhatsApp-এর জট কমে' },
      { icon: 'layers', text: 'অর্ডার থেকে পেমেন্ট পর্যন্ত এক জায়গায়' },
    ] satisfies Array<{ icon: IconName; text: string }>,
    toast: { title: 'Invoice INV-0142 paid', body: 'Northwind Trading · $1,200' },
  },

  film: {
    kicker: 'কেনার আগে দেখে নিন',
    title: 'দেড় মিনিটে পুরো ClientOS',
    cta: 'ভিডিওটা দেখুন',
    length: '১:৩০',
    label: 'ClientOS-এর বাংলা ভিডিও, দেড় মিনিট',
    caption: 'বাংলায়, সাউন্ড-সহ, অর্ডার থেকে ইনভয়েস পর্যন্ত',
    watch: 'আগে দেড় মিনিটের ভিডিওটা দেখুন',
    demo: 'লাইভ ডেমো দেখুন',
    demoNote: 'ইমেইল দিয়ে ঢুকুন, কার্ড লাগবে না, ৭ দিন খোলা থাকে',
  },

  replaces: { label: 'এগুলোর বদলে একটাই পোর্টাল', payLabel: 'ক্লায়েন্ট আপনাকে পে করবে:' },

  pain: {
    eyebrow: 'চেনা লাগছে?',
    title: 'এজেন্সির রোজকার ঝামেলা',
    rest: 'ClientOS-এ এভাবে মেটে',
    before: 'এখন',
    after: 'ClientOS-এ',
    items: [
      {
        icon: 'chat',
        pain: 'ব্রিফ হারিয়ে যায় WhatsApp-এর শত মেসেজে',
        fix: 'প্রতিটা অর্ডারের ব্রিফ, ফাইল আর চ্যাট এক জায়গায়',
      },
      {
        icon: 'receipt',
        pain: 'পেমেন্টের স্ক্রিনশট খুঁজে হিসাব মেলাতে হয়',
        fix: 'প্রতিটা পেমেন্ট ইনভয়েসের সাথে, কে দিল কে দিল না এক নজরে',
      },
      {
        icon: 'list',
        pain: 'কার কাজ কোথায় আটকে, মনে রাখতে হয় মাথায়',
        fix: 'প্রতিটা অর্ডারের অবস্থা চোখের সামনে: ব্রিফ, কাজ চলছে, ডেলিভার্ড',
      },
      {
        icon: 'user',
        pain: 'ক্লায়েন্ট বারবার জিজ্ঞেস করে, কাজ কতদূর',
        fix: 'ক্লায়েন্ট নিজের পোর্টালে ঢুকে নিজেই দেখে নেয়',
      },
      {
        icon: 'globe',
        pain: 'বিদেশি পোর্টাল মানে মাসে হাজার হাজার টাকা, ডলারে',
        fix: 'ClientOS একবারই {price}, কোনো মাসিক বিল নেই',
      },
      {
        icon: 'palette',
        pain: 'ক্লায়েন্টের সামনে কাজটা গোছানো দেখায় না',
        fix: 'আপনার নাম, লোগো আর ডোমেইনে নিজের পোর্টাল',
      },
    ] satisfies Array<{ icon: IconName; pain: string; fix: string }>,
  },

  heart: {
    eyebrow: 'আগে আর পরে',
    title: 'ClientOS আপনার',
    rest: 'এজেন্সির হার্ট',
    intro:
      'আজ কাজ ছড়িয়ে আছে আটটা আলাদা জায়গায়, কোনোটার সাথে কোনোটা যুক্ত না, ClientOS সবকিছু এক জায়গায় আনে, লিড থেকে পেমেন্ট সব ওখান থেকেই চলে',
    before: {
      tag: 'Now',
      note: '8 separate tools',
      linked: 'Not linked',
      stats: [
        { value: '8', label: 'tools' },
        { value: '8', label: 'logins' },
        { value: '0', label: 'linked' },
      ],
    },
    after: {
      tag: 'With ClientOS',
      note: 'everything in one portal',
      core: 'Your agency',
      stats: [
        { value: '1', label: 'portal' },
        { value: '1', label: 'login' },
        { value: 'All', label: 'linked' },
      ],
      modules: [
        { icon: 'megaphone', text: 'Leads' },
        { icon: 'cart', text: 'Orders' },
        { icon: 'receipt', text: 'Invoices' },
        { icon: 'users', text: 'Clients' },
        { icon: 'chat', text: 'Chat' },
        { icon: 'ticket', text: 'Tickets' },
        { icon: 'repeat', text: 'Retainers' },
        { icon: 'chart', text: 'Reports' },
      ] satisfies Array<{ icon: IconName; text: string }>,
    },
  },

  journey: {
    eyebrow: 'একজন ক্লায়েন্টের পুরো পথ',
    title: 'অ্যাড থেকে আবার অর্ডার',
    rest: 'সব এক পোর্টালে',
    intro: 'ফেসবুক অ্যাডের ক্লিক থেকে প্রতি মাসের বিল পর্যন্ত, কোথাও কপি-পেস্ট করতে হয় না',
    stages: [
      { icon: 'megaphone', title: 'অ্যাড', body: 'ফেসবুক অ্যাডে ক্লিক' },
      { icon: 'inbox', title: 'লিড', body: 'ফর্ম পূরণ, সোজা Leads-এ' },
      { icon: 'funnel', title: 'ডিল', body: 'কথা আর প্রপোজাল' },
      { icon: 'cart', title: 'অর্ডার', body: 'পেমেন্ট আর ব্রিফ-সহ' },
      { icon: 'check', title: 'ডেলিভারি', body: 'ফাইল আর অ্যাপ্রুভাল' },
      { icon: 'repeat', title: 'আবার বিল', body: 'ইনভয়েস আর রিটেইনার' },
    ] satisfies Array<{ icon: IconName; title: string; body: string }>,
  },

  how: {
    eyebrow: 'কীভাবে কাজ করে',
    title: 'WhatsApp-এর জট থেকে',
    rest: 'এক পোর্টালে, চার ধাপে',
    intro: 'বিক্রি, পেমেন্ট, ডেলিভারি, আবার বিল, প্রতিটা ক্লায়েন্টের জন্য একই পথ',
    steps: [
      {
        title: 'সার্ভিস বিক্রিতে তুলুন',
        body: 'নিজের ডোমেইনে নিজের স্টোর, প্যাকেজ, মাসিক বা কোটেশন, যেভাবে চান',
      },
      {
        title: 'ক্লায়েন্ট পে করে, ব্রিফ দেয়',
        body: 'কার্ড বা PayPal, টাকা সোজা আপনার অ্যাকাউন্টে, তারপরেই ব্রিফ',
      },
      {
        title: 'ডেলিভারি দিন এক জায়গায়',
        body: 'ফাইল, চ্যাট আর অ্যাপ্রুভাল সব অর্ডারের ভেতরেই',
      },
      {
        title: 'প্রতি মাসে বিল নিজে থেকেই',
        body: 'ইনভয়েস আর মাসিক রিটেইনার, মনে করিয়ে দিতে হয় না',
      },
    ],
  },

  ads: {
    eyebrow: 'অ্যাড আর লিড ট্র্যাকিং',
    title: 'কোন অ্যাডে ক্লায়েন্ট আসে',
    rest: 'ClientOS বলে দেয়',
    intro: 'ফেসবুক বা গুগলে অ্যাড চালালে, কোন অ্যাড থেকে লিড এল আর কে কিনল, সব এক জায়গায়',
    cards: [
      {
        icon: 'send',
        title: 'বিক্রির খবর ফিরে যায় অ্যাডে',
        body: 'Meta Conversions API-তে প্রতিটা লিড যায় Lead হয়ে, Won বিক্রি Purchase হয়ে, দাম-সহ, Google Ads-এর জন্য আছে অফলাইন কনভার্সন ফাইল',
      },
      {
        icon: 'target',
        title: 'কোন অ্যাড থেকে এল, লেখা থাকে',
        body: 'প্রতিটা লিডের সাথে utm ট্যাগ, ল্যান্ডিং পেজ আর Google ও Meta-র ক্লিক আইডি থেকে যায়',
      },
      {
        icon: 'inbox',
        title: 'ওয়েবসাইটের ফর্ম সোজা Leads-এ',
        body: 'নিজের ওয়েবসাইটের কন্টাক্ট ফর্ম জুড়ে দিন, প্রতিটা মেসেজ লিড হয়ে আসে, যে অ্যাড এনেছে সেটা-সহ',
      },
      {
        icon: 'funnel',
        title: 'লিড থেকে Won, এক বোর্ডে',
        body: 'New, Contacted, Qualified, Proposal, Won, কোন লিড কোথায় আছে আর কত টাকা আসছে এক নজরে',
      },
      {
        icon: 'external',
        title: 'ট্র্যাকিং লিংক',
        body: 'যেকোনো জায়গায় শেয়ার করার লিংক, কত ক্লিক, কত ভিজিট আর কতজন কিনল সব হিসাব',
      },
      {
        icon: 'mail',
        title: 'লিডকে নিজে থেকেই ফলো-আপ',
        body: 'ফর্ম আসার সাথে সাথে ধন্যবাদ ইমেইল, কেউ না ধরলে ২, ৫ আর ১০ দিনে ফলো-আপ, চাইলে চালু করবেন',
      },
    ] satisfies Array<{ icon: IconName; title: string; body: string }>,
  },

  /** Three plain reasons in place of reviews: no names, no numbers. */
  why: {
    eyebrow: 'কেন ClientOS',
    title: 'তিনটা কারণ',
    rest: 'সোজা কথায়',
    items: [
      {
        icon: 'user',
        text: 'আপনার প্রতিটা ক্লায়েন্ট পায় নিজের একটা পোর্টাল, আপনার নামে, যেখানে অর্ডার, ফাইল আর ইনভয়েস সব এক জায়গায়',
      },
      {
        icon: 'tag',
        text: 'একবার কিনলেই সফটওয়্যারটা আপনার, ডলারে প্রতি মাসে ভাড়া গুনতে হয় না, আর নতুন আপডেট আসে বাড়তি টাকা ছাড়াই',
      },
      {
        icon: 'rocket',
        text: 'সেটআপ আমরা নিজে করে দিই, আপনার পোর্টাল লাইভ না হওয়া পর্যন্ত আমরা পাশে থাকি',
      },
    ] satisfies Array<{ icon: IconName; text: string }>,
  },

  maths: {
    eyebrow: 'হিসাবটা দেখুন',
    title: 'পোর্টাল ভাড়া নেওয়া',
    rest: 'আজই বন্ধ করুন',
    /** The top rented portals, each starting plan's monthly taka read off the English copy. */
    rented: v2.maths.rented.map((row) => ({
      name: row.name,
      logo: row.logo,
      logoBg: 'logoBg' in row ? row.logoBg : undefined,
      // "from ৳12,078/mo" → 12078
      monthly: Number(row.price.replace(/[^\d]/g, '')),
    })),
    /** A year of server, in taka: RackNerd's 2 GB VPS, $35.99 a year at ৳122. */
    serverYear: 4400,
    labels: {
      title: 'এক বছরে কত যায়',
      perMonth: 'শুরুর প্ল্যান, মাসে {price} থেকে',
      perYear: 'বছরে',
      oursName: 'ClientOS',
      oursNote: 'প্রথম বছর, সার্ভার-সহ',
      oursAfter: 'পরের বছর থেকে শুধু সার্ভার, বছরে প্রায় ৳4,400',
      team: '১০ জনের টিমে Wayfront Pro, প্রতি বছর',
      teamYear: v2.maths.year,
      teamOurs: 'ClientOS-এ সিট ফি নেই, যত খুশি টিম মেম্বার',
    },
    source:
      'বছরে একবার বিল ধরে শুরুর প্ল্যানের দাম, প্রতিটা টুলের নিজের pricing পেজ থেকে, অক্টোবর ২০২৬, ১ ডলার = ৳১২২ ধরে',
  },

  pricing: {
    eyebrow: 'বাংলাদেশের দাম',
    title: 'একবার কিনুন',
    rest: 'চিরকাল রাখুন',
    plan: 'ClientOS, পুরো প্যাকেজ',
    line: 'বাংলাদেশের এজেন্সি, স্টুডিও আর ফ্রিল্যান্সারদের জন্য',
    saving: 'সাশ্রয় {pct}%',
    once: 'একবারই পেমেন্ট, কোনো মাসিক ফি নেই',
    promises: [
      { icon: 'tag', title: 'একবারই পেমেন্ট', body: 'কোনো সাবস্ক্রিপশন নেই' },
      { icon: 'repeat', title: 'আজীবন আপডেট', body: 'প্রতিটা নতুন ভার্সন ফ্রি' },
      { icon: 'rocket', title: 'সেটআপ আমাদের', body: 'লাইভ না হওয়া পর্যন্ত পাশে' },
      { icon: 'users', title: 'সিট ফি নেই', body: 'যত খুশি টিম মেম্বার' },
    ] satisfies Array<{ icon: IconName; title: string; body: string }>,
    next: {
      title: 'কেনার পর যা হবে',
      steps: [
        { icon: 'lock', text: 'পেমেন্ট করুন, bKash বা Nagad-এ' },
        { icon: 'wrench', text: 'আমরা সেটআপ করি, আপনার সার্ভারে, আপনার ডোমেইনে' },
        { icon: 'rocket', text: 'আপনার পোর্টাল লাইভ, তখনও আমরা পাশে' },
      ] satisfies Array<{ icon: IconName; text: string }>,
    },
    /** The server's cost, in the open beside the price, not at the end of the questions. */
    server: {
      title: 'সার্ভারের খরচ, আগেই জেনে নিন',
      value: 'বছরে প্রায় ৳4,400',
      body: 'ClientOS চলে আপনার নামে নেওয়া একটা ছোট সার্ভারে, 2 GB RAM-এই চলে, যেমন RackNerd-এর 2 GB VPS, এখন বছরে একবার $35.99 দিতে হয়, মানে মাসে প্রায় ৳370, টাকাটা যায় সরাসরি হোস্টিং কোম্পানিকে, আমাদের না',
    },
    /** How to pay by hand; the number itself comes from the store's checkout. */
    pay: {
      title: 'bKash বা Nagad-এ কীভাবে পে করবেন',
      steps: [
        'ClientOS নিন বাটন চাপুন, নাম আর ইমেইল দিয়ে bKash বা Nagad বেছে নিন',
        'অ্যাপ থেকে নিচের নম্বরে Send Money করুন, ঠিক {price}',
        'রেফারেন্সে লিখুন আপনার অর্ডার নম্বর',
        'Transaction ID আর যে নম্বর থেকে পাঠালেন, অর্ডার পেজে দিন',
        'আমরা টাকা মিলিয়ে দেখে লাইসেন্স কী আর সেটআপের পরের ধাপ ইমেইলে পাঠাব',
      ],
    },
    secure: 'নিরাপদ পেমেন্ট',
  },

  faq: { eyebrow: 'প্রশ্ন', title: 'কেনার আগে', rest: 'যা জানতে চান' },

  final: {
    eyebrow: 'এবার আপনার পালা',
    title: 'এলোমেলো কাজ ছেড়ে',
    rest: 'নিজের পোর্টালে চলুন',
    intro: 'ক্লায়েন্টরা দেখবে আপনার নাম, আপনার ডোমেইন, আর একটা গোছানো এজেন্সি',
    points: [
      { icon: 'rocket', text: 'আমরা নিজে সেটআপ করে দেব, লাইভ না হওয়া পর্যন্ত পাশে' },
      { icon: 'bolt', text: 'একবারই পেমেন্ট, কোনো মাসিক ফি নেই' },
      { icon: 'repeat', text: 'আজীবন আপডেট, বাড়তি টাকা ছাড়াই' },
    ] satisfies Array<{ icon: IconName; text: string }>,
    buy: 'ClientOS নিন {price}-এ',
    demo: 'আগে লাইভ ডেমো দেখুন',
    note: 'bKash বা Nagad-এ পেমেন্ট',
  },

  sticky: { name: 'ClientOS', buy: 'এখনই কিনুন {price}', note: 'একবারই পেমেন্ট' },

  exit: {
    label: 'যাওয়ার আগে একবার দেখুন',
    title: 'নিজের ক্লায়েন্ট পোর্টাল,',
    rest: 'একবারই পেমেন্টে',
    points: [
      { icon: 'tag', text: 'মাসিক ফি নেই' },
      { icon: 'users', text: 'আনলিমিটেড ক্লায়েন্ট' },
      { icon: 'globe', text: 'নিজের ডোমেইন' },
    ],
    watch: 'ভিডিও দেখুন',
    demo: 'লাইভ ডেমো',
    close: 'বন্ধ করুন',
    newTab: '(নতুন ট্যাবে খুলবে)',
    art: {
      url: 'portal.youragency.com',
      rows: [
        { text: 'Invoice INV-0142 · $1,200', chip: 'Paid' },
        { text: 'Order #1042', chip: 'Delivered' },
      ],
    },
  } satisfies ExitPopupCopy,

  footer: {
    line: 'এজেন্সির জন্য নিজের নামের ক্লায়েন্ট পোর্টাল: অর্ডার, পেমেন্ট, মেসেজ আর ইনভয়েস এক জায়গায়',
    columns: [
      {
        title: 'ClientOS',
        links: [
          { href: 'https://getclientos.com/features', label: 'সব ফিচার' },
          { href: 'https://getclientos.com/docs', label: 'ডকুমেন্টেশন' },
          { href: 'https://demo.getclientos.com', label: 'লাইভ ডেমো' },
          { href: '/clientos/bd/en', label: 'In English' },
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

  ui: { newTab: '(নতুন ট্যাবে খুলবে)' },
};

export type ClientOsBnCopy = typeof clientOsBn;

/** What the page takes from the first page's copy shape: the questions, the price list, the popup. */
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
      { icon: 'chat', text: 'আমরা নিজে সেটআপ করে দিই, লাইভ না হওয়া পর্যন্ত' },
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
        a: 'টাকায়, bKash বা Nagad-এ Send Money করে, রেফারেন্সে অর্ডার নম্বর লিখে, তারপর অর্ডার পেজে Transaction ID দিন, আমরা টাকা মিলিয়ে দেখে লাইসেন্স কী আর সেটআপের পরের ধাপ আপনার ইমেইলে পাঠাব',
      },
      {
        q: 'সার্ভারের খরচ কত?',
        a: 'ClientOS চলে আপনার নামে নেওয়া একটা ছোট সার্ভারে (VPS), 2 GB RAM-এই চলে, যেমন RackNerd-এর 2 GB VPS, এখন বছরে একবার $35.99 (প্রায় ৳4,400), মানে মাসে প্রায় ৳370, টাকাটা দেবেন সরাসরি হোস্টিং কোম্পানিকে, আমাদের না',
      },
      {
        q: 'সত্যিই কোনো মাসিক ফি নেই?',
        a: 'আমাদের কোনো মাসিক ফি দিতে হবে না, {price} একবারই, টিম মেম্বার প্রতি কোনো ফি নেই, আপনার পেমেন্ট থেকেও কোনো ভাগ নেই, খরচ শুধু আপনার নিজের সার্ভারের, যেটা সরাসরি হোস্টিং কোম্পানিকে দেবেন',
      },
      {
        q: 'ইনস্টল কে করবে?',
        a: 'আমরা নিজে আপনার জন্য সেটআপ করে দেব, আপনার পোর্টাল লাইভ না হওয়া পর্যন্ত পাশে আছি, নিজে করতে চাইলে ধাপে ধাপে গাইড আর প্রতিটা ধাপের ভিডিও আছে',
      },
      {
        q: 'আমার ক্লায়েন্টরা আমাকে পে করবে কীভাবে?',
        a: 'আপনি যে গেটওয়ে চালু করবেন তা দিয়ে: কার্ড (Stripe) বা PayPal, টাকা সোজা আপনার অ্যাকাউন্টে, bKash, ব্যাংক ট্রান্সফার বা ক্যাশের পেমেন্ট আপনি নিজে ইনভয়েসে লিখে রাখবেন, বিল করা যায় BDT, USD বা আরও ১৯টা কারেন্সিতে',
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
