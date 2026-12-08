import { z } from 'zod';
import {
  DANGER,
  type ProductRow,
  READ,
  type Register,
  WRITE,
  couponId,
  findProduct,
  money,
  productDetail,
  run,
  show,
  toMinor,
} from '../helpers.js';

const productRef = z.string().describe('Product id, slug (e.g. "content-os") or name');

const PRODUCT_TYPES = [
  'SOFTWARE',
  'DIGITAL_PRODUCT',
  'SOURCE_CODE',
  'EBOOK',
  'TEMPLATE',
  'COURSE',
] as const;

/** Sales-page fields shared by create and update. Prices in normal units, converted to cents. */
const productFields = {
  name: z.string().min(1).max(120).optional(),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .optional()
    .describe('URL slug: lowercase-with-dashes. The page is /products/<slug>'),
  type: z.enum(PRODUCT_TYPES).optional(),
  summary: z.string().max(300).nullish().describe('1–2 sentences for cards, checkout, receipts'),
  description: z
    .string()
    .max(20_000)
    .nullish()
    .describe('Long description. Blank lines start new paragraphs'),
  tagline: z.string().max(160).nullish().describe('Headline under the name on the sales page'),
  badge: z.string().max(24).nullish().describe('Short label, e.g. "New" or "Bestseller"'),
  price: money('What buyers pay').optional().describe('What buyers pay, e.g. 49. 0 = free'),
  regularPrice: money('The pre-discount price, shown struck through')
    .nullish()
    .describe('Pre-discount price, shown struck through. null removes the discount'),
  currency: z.enum(['USD', 'EUR', 'GBP', 'BDT', 'INR']).optional(),
  visibility: z
    .enum(['LISTED', 'UNLISTED'])
    .optional()
    .describe('UNLISTED = only people with the link can buy'),
  featured: z.boolean().optional().describe('Shown first in the store'),
  comingSoon: z
    .boolean()
    .optional()
    .describe('Show it as coming soon: listed in the store, but nobody can buy it yet'),
  highlights: z
    .array(z.string().max(120))
    .max(4)
    .optional()
    .describe('Up to 4 points by the price'),
  features: z
    .array(z.string().max(200))
    .max(30)
    .optional()
    .describe('What’s included, one per item'),
  requirements: z.array(z.string().max(200)).max(30).optional(),
  benefits: z
    .array(z.object({ title: z.string(), body: z.string() }))
    .max(12)
    .optional()
    .describe('Feature blocks on the sales page'),
  faq: z
    .array(z.object({ q: z.string(), a: z.string() }))
    .max(20)
    .optional(),
  version: z.string().max(40).nullish(),
  demoUrl: z.string().url().nullish().describe('Adds a "Live demo" button'),
  videoUrl: z.string().url().nullish().describe('YouTube link, plays over the first gallery image'),
  deliverFiles: z.boolean().optional().describe('Buyers download private files from the portal'),
  deliverGithub: z.boolean().optional().describe('Buyers get invited to a private GitHub repo'),
  deliverManual: z
    .boolean()
    .optional()
    .describe('Sent by hand after payment (license key, install). Mark it delivered in the admin'),
  manualNote: z
    .string()
    .max(300)
    .nullish()
    .describe(
      'What a hand-sent product is and when it arrives, e.g. "License key by email within a day"',
    ),
  deliverLicense: z
    .boolean()
    .optional()
    .describe(
      'A license key issued automatically by Vibemonk’s license server once paid (e.g. ClientOS). Needs licenseProduct',
    ),
  licenseProduct: z
    .string()
    .regex(/^[a-z0-9][a-z0-9-]{1,39}$/)
    .nullish()
    .describe('The license server’s product slug, e.g. "clientos"'),
  licenseUpdateMonths: z
    .number()
    .int()
    .min(1)
    .max(600)
    .nullish()
    .describe('Months of updates each key includes. null = updates for life'),
  githubOwner: z.string().nullish(),
  githubRepo: z.string().nullish(),
  communityLinks: z
    .array(
      z.object({
        label: z.string().min(1).max(60).describe('e.g. "WhatsApp group" or "Discord server"'),
        url: z
          .string()
          .url()
          .max(500)
          .refine((v) => v.startsWith('https://'), 'must start with https://')
          .describe('The invite link (https only)'),
      }),
    )
    .max(5)
    .optional()
    .describe(
      'Community invites for buyers only (WhatsApp, Discord, Telegram…), up to 5. Shown in the customer portal and the payment and download emails, never on the public page. Replaces the whole list; [] removes them',
    ),
  setupGuideUrl: z
    .string()
    .url()
    .max(500)
    .refine((v) => v.startsWith('https://'), 'must start with https://')
    .nullish()
    .describe(
      'A step-by-step setup guide page. Buyers get it in the payment and download emails and in their portal. null removes it',
    ),
  paymentMethods: z
    .array(z.string().min(1).max(80))
    .max(30)
    .optional()
    .describe(
      'Which checkout options buyers may use: "stripe" (card), "paypal", "manual:<id>" (e.g. "manual:bkash"). [] = every method set up for the currency',
    ),
};

type ProductFields = { [K in keyof typeof productFields]?: unknown };

/** MCP fields → API body: money to cents, regularPrice → compareAtPrice, unset fields left out. */
function toApiBody(input: ProductFields) {
  const { price, regularPrice, ...rest } = input;
  const body: Record<string, unknown> = Object.fromEntries(
    Object.entries(rest).filter(([, v]) => v !== undefined),
  );
  if (typeof price === 'number') body.price = toMinor(price);
  if (regularPrice === null) body.compareAtPrice = null;
  else if (typeof regularPrice === 'number') body.compareAtPrice = toMinor(regularPrice);
  return body;
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);

export const registerCatalog: Register = (server, { api, siteUrl }) => {
  const summary = (p: ProductRow) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    status: p.status,
    visibility: p.visibility,
    featured: p.featured,
    comingSoon: p.comingSoon ?? false,
    price: show(p.price, p.currency),
    regularPrice: show(p.compareAtPrice, p.currency),
    discount:
      p.compareAtPrice && p.compareAtPrice > p.price
        ? `${Math.round((1 - p.price / p.compareAtPrice) * 100)}% off`
        : null,
    badge: p.badge,
    sales: p.sales,
    url: `${siteUrl}/products/${p.slug}`,
  });

  server.registerTool(
    'list_products',
    {
      title: 'List products',
      description:
        'Every product in the store with status (DRAFT/PUBLISHED/ARCHIVED), price, discount and sales.',
      inputSchema: {
        status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional(),
        q: z.string().optional().describe('Filter by name or slug'),
      },
      annotations: READ,
    },
    ({ status, q }) =>
      run(async () => {
        const all = await api.get<ProductRow[]>('/admin/products');
        const needle = q?.toLowerCase();
        return all
          .filter((p) => !status || p.status === status)
          .filter(
            (p) => !needle || p.name.toLowerCase().includes(needle) || p.slug.includes(needle),
          )
          .map(summary);
      }),
  );

  server.registerTool(
    'get_product',
    {
      title: 'Get a product',
      description:
        'Everything about one product: sales-page copy, prices, gallery, files, delivery.',
      inputSchema: { product: productRef },
      annotations: READ,
    },
    ({ product }) =>
      run(async () => {
        const p = await productDetail(api, product);
        return { ...p, readable: summary(p) };
      }),
  );

  server.registerTool(
    'create_product',
    {
      title: 'Create a product',
      description:
        'Creates a product as a DRAFT (not on sale yet). Then add a cover with upload_image, files with upload_product_file, and publish with set_product_status.',
      inputSchema: {
        ...productFields,
        name: z.string().min(1).max(120),
        price: money('What buyers pay'),
      },
      annotations: WRITE,
    },
    (input) =>
      run(async () => {
        // Files unless another way to deliver it is named.
        const otherwise = input.deliverLicense || input.deliverManual || input.deliverGithub;
        const body = {
          type: 'DIGITAL_PRODUCT',
          deliverFiles: !otherwise,
          ...toApiBody(input),
          slug: input.slug ?? slugify(input.name),
        };
        const created = await api.post<ProductRow>('/admin/products', body);
        return { created: summary(created), next: 'Add a cover, files, then publish it.' };
      }),
  );

  server.registerTool(
    'update_product',
    {
      title: 'Update a product',
      description:
        'Changes only the fields you pass. Lists replace the old list. Works on published products: the site updates right away.',
      inputSchema: { product: productRef, ...productFields },
      annotations: WRITE,
    },
    ({ product, ...fields }) =>
      run(async () => {
        const { id } = await findProduct(api, product);
        const body = toApiBody(fields);
        if (!Object.keys(body).length)
          throw new Error('Nothing to change: pass at least one field.');
        return summary(await api.patch<ProductRow>(`/admin/products/${id}`, body));
      }),
  );

  server.registerTool(
    'set_product_status',
    {
      title: 'Publish, unpublish or archive',
      description:
        'publish = on sale; unpublish = back to draft (off the site); archive = retired, kept for old orders.',
      inputSchema: { product: productRef, action: z.enum(['publish', 'unpublish', 'archive']) },
      annotations: WRITE,
    },
    ({ product, action }) =>
      run(async () => {
        const { id } = await findProduct(api, product);
        return summary(await api.post<ProductRow>(`/admin/products/${id}/${action}`));
      }),
  );

  server.registerTool(
    'set_discount',
    {
      title: 'Put a product on sale',
      description:
        'Starts, changes or ends a sale. Keeps the regular price and shows it struck through with "X% off". Pass percent OR salePrice, or end: true.',
      inputSchema: {
        product: productRef,
        percent: z.number().int().min(1).max(99).optional().describe('e.g. 20 for 20% off'),
        salePrice: money('The sale price').optional(),
        regularPrice: money('The regular price, if it should change').optional(),
        end: z.boolean().optional().describe('true ends the sale: price goes back to regular'),
      },
      annotations: WRITE,
    },
    ({ product, percent, salePrice, regularPrice, end }) =>
      run(async () => {
        const p = await findProduct(api, product);
        const regular =
          regularPrice !== undefined ? toMinor(regularPrice) : (p.compareAtPrice ?? p.price);
        if (!regular) throw new Error('This product is free; there is nothing to discount.');
        let body: { price: number; compareAtPrice: number | null };
        if (end) body = { price: regular, compareAtPrice: null };
        else if (percent !== undefined)
          body = { price: Math.round((regular * (100 - percent)) / 100), compareAtPrice: regular };
        else if (salePrice !== undefined) {
          if (toMinor(salePrice) >= regular)
            throw new Error(
              `The sale price must be below the regular ${show(regular, p.currency)}.`,
            );
          body = { price: toMinor(salePrice), compareAtPrice: regular };
        } else throw new Error('Pass percent, salePrice, or end: true.');
        return summary(await api.patch<ProductRow>(`/admin/products/${p.id}`, body));
      }),
  );

  server.registerTool(
    'delete_product',
    {
      title: 'Delete a product',
      description:
        'Deletes a product for good. The API refuses if it has orders: archive it instead.',
      inputSchema: { product: productRef },
      annotations: DANGER,
    },
    ({ product }) =>
      run(async () => {
        const p = await findProduct(api, product);
        await api.delete(`/admin/products/${p.id}`);
        return `Deleted ${p.name} (${p.slug}).`;
      }),
  );

  server.registerTool(
    'upload_image',
    {
      title: 'Upload an image',
      description:
        'Uploads a PNG/JPEG/WebP/AVIF from a local path or URL. With a product, sets it as the cover or adds it to the gallery.',
      inputSchema: {
        source: z.string().describe('Absolute file path, or an http(s) URL'),
        alt: z.string().min(1).max(200).describe('What the image shows, for screen readers'),
        product: productRef.optional(),
        as: z.enum(['cover', 'gallery']).optional().describe('Default: cover'),
      },
      annotations: WRITE,
    },
    ({ source, alt, product, as = 'cover' }) =>
      run(async () => {
        const media = await api.upload<{ id: string; url: string }>('/admin/media', source, {
          alt,
          visibility: 'public',
        });
        if (!product) return { media };
        const p = await productDetail(api, product);
        const body =
          as === 'cover'
            ? { coverId: media.id }
            : { galleryIds: [...(p.gallery ?? []).map((g) => g.id), media.id] };
        await api.patch(`/admin/products/${p.id}`, body);
        return { media, product: p.slug, usedAs: as };
      }),
  );

  server.registerTool(
    'upload_product_file',
    {
      title: 'Upload a file buyers download',
      description:
        'Uploads a private file (zip, pdf…) from a local path or URL and attaches it to a product. Buyers get it from their portal.',
      inputSchema: {
        source: z.string().describe('Absolute file path, or an http(s) URL'),
        product: productRef,
        label: z.string().max(120).optional().describe('Shown to buyers, e.g. "Source code"'),
        version: z.string().max(40).optional(),
      },
      annotations: WRITE,
    },
    ({ source, product, label, version }) =>
      run(async () => {
        const p = await findProduct(api, product);
        const fields: Record<string, string> = { productId: p.id };
        if (label) fields.label = label;
        if (version) fields.version = version;
        return api.upload('/admin/files', source, fields);
      }),
  );

  server.registerTool(
    'list_files',
    {
      title: 'List uploaded files',
      description: 'Private product files in storage, and which products they belong to.',
      inputSchema: {
        q: z.string().optional(),
        attached: z.enum(['yes', 'no']).optional(),
        limit: z.number().int().min(1).max(100).optional(),
        cursor: z.string().optional(),
      },
      annotations: READ,
    },
    (query) => run(() => api.get('/admin/files', query)),
  );

  // ───── Coupons ─────

  server.registerTool(
    'list_coupons',
    {
      title: 'List coupons',
      description: 'All coupons: code, type, value, uses, expiry, and which products they cover.',
      inputSchema: {},
      annotations: READ,
    },
    () => run(() => api.get('/admin/coupons')),
  );

  const couponFields = {
    description: z.string().max(200).nullish().describe('Note for yourself'),
    active: z.boolean().optional(),
    expiresAt: z.string().datetime().nullish().describe('ISO date-time, e.g. 2026-12-31T23:59:00Z'),
    usageLimit: z.number().int().min(1).nullish().describe('Total uses allowed. null = unlimited'),
    autoApply: z
      .boolean()
      .optional()
      .describe(
        'Apply at checkout without a code (an automatic offer, e.g. "first 100 buyers"). A typed code still wins',
      ),
    products: z
      .array(z.string())
      .optional()
      .describe('Only for these products (ids, slugs or names). Empty = every product'),
  };

  const productIds = async (refs?: string[]) =>
    refs ? Promise.all(refs.map(async (r) => (await findProduct(api, r)).id)) : undefined;

  server.registerTool(
    'create_coupon',
    {
      title: 'Create a coupon',
      description:
        'percent: value 1–100 (100 = free, no payment asked). fixed: value is an amount off in normal units and needs a currency.',
      inputSchema: {
        code: z
          .string()
          .regex(/^[A-Za-z0-9_-]{2,40}$/)
          .describe('e.g. LAUNCH20'),
        type: z.enum(['percent', 'fixed']),
        value: z.number().positive(),
        currency: z.enum(['USD', 'EUR', 'GBP', 'BDT', 'INR']).optional().describe('fixed only'),
        ...couponFields,
      },
      annotations: WRITE,
    },
    ({ code, type, value, currency, products, ...rest }) =>
      run(async () =>
        api.post('/admin/coupons', {
          code: code.toUpperCase(),
          type: type === 'percent' ? 'PERCENT' : 'FIXED',
          value: type === 'percent' ? Math.round(value) : toMinor(value),
          currency: type === 'fixed' ? (currency ?? 'USD') : null,
          productIds: (await productIds(products)) ?? [],
          ...rest,
        }),
      ),
  );

  server.registerTool(
    'update_coupon',
    {
      title: 'Update a coupon',
      description: 'Pause (active: false), extend, change the limit or products of a coupon.',
      inputSchema: {
        coupon: z.string().describe('Code or id'),
        value: z.number().positive().optional().describe('Percent, or amount for fixed coupons'),
        ...couponFields,
      },
      annotations: WRITE,
    },
    ({ coupon, value, products, ...rest }) =>
      run(async () => {
        const id = await couponId(api, coupon);
        const all = await api.get<Array<{ id: string; type: string }>>('/admin/coupons');
        const type = all.find((c) => c.id === id)?.type;
        const body: Record<string, unknown> = Object.fromEntries(
          Object.entries(rest).filter(([, v]) => v !== undefined),
        );
        if (value !== undefined) body.value = type === 'FIXED' ? toMinor(value) : Math.round(value);
        const ids = await productIds(products);
        if (ids) body.productIds = ids;
        return api.patch(`/admin/coupons/${id}`, body);
      }),
  );

  server.registerTool(
    'delete_coupon',
    {
      title: 'Delete a coupon',
      description:
        'Deletes a coupon. To stop it but keep its history, use update_coupon active: false.',
      inputSchema: { coupon: z.string().describe('Code or id') },
      annotations: DANGER,
    },
    ({ coupon }) =>
      run(async () => {
        await api.delete(`/admin/coupons/${await couponId(api, coupon)}`);
        return `Deleted coupon ${coupon.toUpperCase()}.`;
      }),
  );

  server.registerTool(
    'create_free_access_link',
    {
      title: 'Free access link',
      description:
        'Makes a 100%-off coupon for one product and returns a checkout link with it filled in. Whoever opens it gets the product without paying.',
      inputSchema: {
        product: productRef,
        uses: z.number().int().min(1).max(1000).optional().describe('How many people (default 1)'),
        expiresInDays: z.number().int().min(1).max(365).optional(),
        code: z
          .string()
          .regex(/^[A-Za-z0-9_-]{2,40}$/)
          .optional(),
      },
      annotations: WRITE,
    },
    ({ product, uses = 1, expiresInDays, code }) =>
      run(async () => {
        const p = await findProduct(api, product);
        const finalCode = (
          code ?? `FREE-${p.slug.slice(0, 12)}-${Math.random().toString(36).slice(2, 7)}`
        ).toUpperCase();
        await api.post('/admin/coupons', {
          code: finalCode,
          type: 'PERCENT',
          value: 100,
          currency: null,
          description: `Free access to ${p.name} (made from Claude)`,
          usageLimit: uses,
          expiresAt: expiresInDays
            ? new Date(Date.now() + expiresInDays * 86_400_000).toISOString()
            : null,
          productIds: [p.id],
        });
        return {
          code: finalCode,
          uses,
          link: `${siteUrl}/checkout?items=${encodeURIComponent(p.slug)}&coupon=${encodeURIComponent(finalCode)}`,
          note:
            p.status === 'PUBLISHED'
              ? undefined
              : 'The product is not published yet, so the link won’t work until it is.',
        };
      }),
  );
};
