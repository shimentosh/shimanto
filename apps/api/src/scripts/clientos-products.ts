/**
 * Creates the ClientOS product for Bangladesh if it doesn't exist yet: `clientos-bd` (taka,
 * unlisted; the web proxy keeps its checkout to Bangladesh and sends everyone else to the
 * worldwide packages in Vibemonk's store). It is sold from `/clientos/bd`, paid by bKash or Nagad,
 * and delivered by hand: the license key and the install guide are sent once payment is
 * confirmed, and an admin marks the delivery done. It starts as a draft with its sales copy, cover
 * and gallery; an admin checks it and publishes it. A product that already exists is left
 * untouched, so admin edits are never overwritten.
 *
 * Images are ClientOS's own tutorial posters on Vibemonk's media domain and go through
 * MediaService like an admin upload. Runs after the seed on every production start (see
 * infra/docker/api.Dockerfile); locally: `pnpm build && node dist/scripts/clientos-products.js`.
 */
import 'reflect-metadata';
import { existsSync } from 'node:fs';
import { NestFactory } from '@nestjs/core';
import { ProductInputSchema } from '@shimanto/types';
import { AppModule } from '../app.module.js';
import { ProductsService } from '../commerce/products.js';
import { loadEnv } from '../config/env.js';
import { MediaService } from '../media/media.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

if (existsSync('.env')) process.loadEnvFile('.env');

const MEDIA = 'https://assets.vibemonk.com/clientos';

type Image = { path: string; alt: string };

const poster = (name: string, alt: string): Image => ({
  path: `docs/${name}-v1-poster.webp`,
  alt,
});

const product = {
  cover: { path: 'showreel/reel-v1-poster.webp', alt: 'ClientOS: your own client portal' },
  gallery: [
    poster('22-client-portal', 'The client portal, with your brand on it'),
    poster('17-orders', 'An order moving from brief to delivery'),
    poster('12-checkout', 'Checkout that turns into an order'),
    poster('19-messages', 'Client and team messages next to the work'),
    poster('23-invoices', 'Invoices with pay links and credit notes'),
    poster('25-branding', 'Logos, colours and your own domain'),
  ],
  input: {
    slug: 'clientos-bd',
    name: 'ClientOS (Bangladesh)',
    type: 'SOFTWARE',
    version: '1.0',
    // ৳2,590 once: the Bangladesh price of the Standard package ($297 worldwide).
    price: 259000,
    currency: 'BDT',
    visibility: 'UNLISTED',
    featured: false,
    badge: 'Bangladesh price',
    tagline: 'Your own client portal: orders, payments, messages and invoices, paid once.',
    summary:
      'A self-hosted client portal with your name on it: a store for your services, orders clients can follow, chat, invoices, subscriptions and a help desk, on your own server.',
    description: [
      'ClientOS puts your whole client operation in one portal on your own domain: your services for sale, orders that move from brief to delivery, messages next to the work, invoices, subscriptions and a help desk.',
      'Your clients see your name, logo and colours everywhere, in the portal, the emails and the invoices. There is no limit on clients or team members, and no monthly fee.',
      'It runs on your own server. One command installs it, then you finish the setup in your browser, with a video tutorial for every step.',
      'This is the Bangladesh price, paid once in taka by bKash or Nagad, with updates for life. Your license key arrives by email and in your account as soon as your payment is confirmed.',
    ].join('\n\n'),
    highlights: [
      'One-time payment, no monthly fee',
      'Unlimited clients and team members',
      'Your brand and your domain',
      'Pay by bKash or Nagad',
    ],
    features: [
      'The whole portal, with every feature',
      'Unlimited clients and team members',
      'Your name, logo, colours and domain throughout',
      'Lifetime updates',
      'Priority support',
      'Step-by-step guide, video tutorials and a one-command installer',
      'License for one business',
    ],
    requirements: [
      'A Linux VPS with 2–4 GB of RAM (from about $10 a month)',
      'A domain you can add DNS records to',
      'A Resend account for the portal’s emails',
    ],
    benefits: [
      {
        title: 'Everything in one place',
        body: 'Orders, briefs, files, messages and invoices on one page per client, instead of five apps.',
      },
      {
        title: 'Your brand, not ours',
        body: 'Your logo, colours and domain in the portal, the emails and the invoices.',
      },
      {
        title: 'Paid once',
        body: 'No monthly fee, no fee per team member and no cut of your payments.',
      },
      {
        title: 'Your data stays with you',
        body: 'Clients, orders and files stay on your server. We never see them.',
      },
    ],
    faq: [
      {
        q: 'How do I get it after paying?',
        a: 'As soon as your bKash or Nagad payment is confirmed, your license key arrives by email and in your account at my.shimanto.xyz, with the install guide. No other account is needed.',
      },
      {
        q: 'Who installs it?',
        a: 'You do, with our step-by-step guide and a video for every step. One command installs everything on your server.',
      },
      {
        q: 'Is there a monthly fee?',
        a: 'No. You pay once. Your only running cost is your own server, paid to your hosting company.',
      },
      {
        q: 'Do I get future updates?',
        a: 'Yes, for life. Every new version of ClientOS is yours at no extra cost.',
      },
    ],
    demoUrl: 'https://getclientos.com/demo',
    // The key comes from Vibemonk's license server the moment the order is paid (updates for life).
    deliverLicense: true,
    licenseProduct: 'clientos',
    licenseUpdateMonths: null,
    setupGuideUrl: 'https://getclientos.com/docs/installation',
  },
} as const;

async function main() {
  const env = loadEnv();
  const app = await NestFactory.createApplicationContext(AppModule.forRoot(env), {
    logger: ['error', 'warn'],
  });
  try {
    const prisma = app.get(PrismaService);
    const media = app.get(MediaService);
    const productsService = app.get(ProductsService);
    const { slug } = product.input;
    if (await prisma.product.findUnique({ where: { slug } })) {
      console.log(`ClientOS products: ${slug} exists, left unchanged.`);
      return;
    }
    // Uploads and the product are recorded against the first super admin, like an admin action.
    const admin = await prisma.user.findFirst({
      where: { role: 'SUPER_ADMIN' },
      orderBy: { createdAt: 'asc' },
    });
    if (!admin) {
      console.log('ClientOS products: no admin account yet, skipped.');
      return;
    }
    const actor = { type: 'user' as const, id: admin.id };

    const upload = async (image: Image) => {
      const res = await fetch(`${MEDIA}/${image.path}`);
      if (!res.ok) throw new Error(`${image.path}: ${res.status}`);
      const buffer = Buffer.from(await res.arrayBuffer());
      const saved = await media.upload(
        { buffer, originalname: `clientos-${image.path.split('/').join('-')}` },
        { alt: image.alt, visibility: 'public' },
        actor,
      );
      return saved.id;
    };

    const coverId = await upload(product.cover);
    const galleryIds: string[] = [];
    for (const image of product.gallery) galleryIds.push(await upload(image));
    const input = ProductInputSchema.parse({ ...product.input, coverId, galleryIds });
    await productsService.create(input, actor);
    console.log(`ClientOS products: created ${slug} as a draft.`);
  } finally {
    await app.close();
  }
}

// Never block the API from starting: give up after two minutes (an unreachable database or
// media domain), and always exit when done, even if a queue connection is still open.
setTimeout(() => {
  console.error('ClientOS products: timed out, skipped.');
  process.exit(1);
}, 120_000).unref();

main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error('ClientOS products:', error);
    process.exit(1);
  });
