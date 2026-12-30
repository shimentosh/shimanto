import { type EmailContent, type LayoutContext, renderEmail } from './layout.js';

/**
 * Every transactional email the store sends, as data → content. Business logic never builds
 * HTML: it picks a template key and passes data; EmailService renders, records and queues it.
 */

export function formatMoney(amount: number, currency: string): string {
  if (amount === 0) return 'Free';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount / 100);
}

const hello = (name?: string | null) => (name ? `Hi ${name.split(' ')[0]},` : 'Hi there,');

export interface OrderMailData {
  name: string | null;
  orderNumber: number;
  items: Array<{ name: string; quantity: number; total: number }>;
  subtotal: number;
  discount: number;
  total: number;
  currency: string;
  couponCode?: string | null;
  orderUrl: string;
  /** Products sent by hand: "Name: what arrives and when", one line each. */
  deliveryNotes?: string[];
  /** Community invites from the order's products (buyers only), each URL once. */
  community?: CommunityLink[];
  /** Step-by-step setup guides of the order's products, each URL once. */
  guides?: SetupGuide[];
}

export interface SetupGuide {
  /** The product it's for. */
  product: string;
  url: string;
}

/** The "Set it up, step by step" box: one button per product guide, or nothing when there are none. */
function guideBlock(guides?: SetupGuide[]): Pick<EmailContent, 'guide'> {
  if (!guides?.length) return {};
  return {
    guide: {
      heading: 'Set it up, step by step',
      text: 'A short guide with pictures takes you from the download to your first result. No coding needed.',
      items: guides.map((g) => ({
        label: guides.length === 1 ? 'Open the setup guide' : `${g.product}: setup guide`,
        url: g.url,
      })),
    },
  };
}

export interface CommunityLink {
  label: string;
  url: string;
}

/** The "Join the community" box: one button per invite, or nothing when there are none. */
function communityBlock(links?: CommunityLink[]): Pick<EmailContent, 'links'> {
  if (!links?.length) return {};
  return {
    links: {
      heading: 'Join the community',
      text: 'Ask questions, get help and meet everyone else building with it. Invite friends too.',
      items: links.map((l) => ({ label: l.label, url: l.url })),
    },
  };
}

function orderLines(d: OrderMailData): Pick<EmailContent, 'items' | 'details'> {
  return {
    items: d.items.map((i) => ({
      name: i.quantity > 1 ? `${i.name} × ${i.quantity}` : i.name,
      amount: formatMoney(i.total, d.currency),
    })),
    details: [
      ...(d.discount > 0
        ? ([
            ['Subtotal', formatMoney(d.subtotal, d.currency)],
            [
              `Discount${d.couponCode ? ` (${d.couponCode})` : ''}`,
              `−${formatMoney(d.discount, d.currency)}`,
            ],
          ] as Array<[string, string]>)
        : []),
      ['Total', formatMoney(d.total, d.currency)],
    ],
  };
}

type Template<D> = (data: D) => { subject: string; content: EmailContent };

export const templates = {
  // ───────────── Account ─────────────
  welcome: ((d: {
    name: string | null;
    verifyUrl?: string | null;
    setPasswordUrl?: string | null;
    portalUrl: string;
  }) => ({
    subject: 'Welcome — your account is ready',
    content: {
      preview: 'Your account is ready. Everything you buy lives in one place.',
      heading: 'Welcome aboard',
      greeting: hello(d.name),
      paragraphs: [
        'Your account is ready. Orders, downloads, repository access and support all live in your customer portal.',
        ...(d.setPasswordUrl
          ? ['Set a password to sign in any time. The link below works for 7 days.']
          : d.verifyUrl
            ? ['Please confirm your email address so we know it’s really you.']
            : []),
      ],
      cta: d.setPasswordUrl
        ? { label: 'Set your password', url: d.setPasswordUrl }
        : d.verifyUrl
          ? { label: 'Verify email', url: d.verifyUrl }
          : { label: 'Open your portal', url: d.portalUrl },
      note:
        d.verifyUrl && !d.setPasswordUrl ? 'The verification link expires in 48 hours.' : undefined,
    },
  })) satisfies Template<never>,

  // ───────────── Skills library ─────────────
  /**
   * The free skill someone asked for at /skills. The button confirms the email and unlocks the
   * whole library on that browser, then downloads the skill.
   */
  skillAccess: ((d: {
    /** What they asked to be called (null for older signups). */
    name?: string | null;
    /** The skill they asked for, or null when they joined from a general email box. */
    skill: string | null;
    /** Or the free tool they asked for (its download is behind the button). */
    tool?: string | null;
    url: string;
    libraryUrl: string;
    unsubscribeUrl: string;
  }) => {
    const tool = d.tool ?? null;
    return {
      subject: tool
        ? `Your free download: ${tool}`
        : d.skill
          ? `Your free skill: ${d.skill}`
          : 'Your free skills library',
      content: {
        preview: tool
          ? `Tap the button to get ${tool}. Every free tool and AI skill on the site unlocks too.`
          : d.skill
            ? `Tap the button to download ${d.skill}. Every other skill in the library unlocks too.`
            : 'Tap the button to unlock every skill in the library.',
        heading: tool
          ? `${tool} is ready`
          : d.skill
            ? `${d.skill} is ready`
            : 'Your skills library is open',
        greeting: hello(d.name ?? null),
        paragraphs: [
          tool
            ? 'Tap the button to get it. It also unlocks every other free tool and AI skill on the site on that browser, so the next one is one click.'
            : d.skill
              ? 'Tap the button to download it. It also unlocks every other skill in the library on that browser, so the next one is one click.'
              : 'Tap the button to unlock every skill in the library on that browser. Each one is then one click.',
          'New tools and skills are added often. I will email you when good ones land.',
        ],
        cta: {
          label: tool ? `Get ${tool}` : d.skill ? 'Download the skill' : 'Open the library',
          url: d.url,
        },
        links: {
          heading: 'More free stuff',
          text: 'AI skills for content, video, marketing, SEO, design and code, plus free apps and tools.',
          items: [
            { label: 'Browse the AI skills', url: d.libraryUrl },
            { label: 'See the free tools', url: d.libraryUrl.replace(/\/skills$/, '/tools') },
          ],
        },
        note: `You got this because this email was entered at shimanto.xyz to get something free. Didn't ask for it? Ignore this email. Unsubscribe any time: ${d.unsubscribeUrl}`,
        tone: 'spark',
      },
    };
  }) satisfies Template<never>,

  verifyEmail: ((d: { name: string | null; url: string; resend?: boolean }) => ({
    subject: d.resend ? 'Your new verification link' : 'Verify your email',
    content: {
      preview: 'Confirm your email address to finish setting up your account.',
      heading: d.resend ? 'Here’s a fresh link' : 'Confirm your email',
      greeting: hello(d.name),
      paragraphs: ['Tap the button to confirm this is your email address.'],
      cta: { label: 'Verify email', url: d.url },
      note: 'The link expires in 48 hours and works once. Didn’t create an account? Ignore this email.',
    },
  })) satisfies Template<never>,

  signInLink: ((d: {
    name: string | null;
    url: string;
    days: number;
    /** 6-digit code for the portal's sign-in form. Older emails were sent without one. */
    code?: string;
    minutes?: number;
  }) => ({
    subject: d.code ? `${d.code} is your sign-in code` : 'Your sign-in link',
    content: {
      preview: d.code
        ? `Enter ${d.code} to sign in, or tap the button.`
        : 'Use this link to sign in to your customer portal.',
      heading: 'Sign in to your account',
      greeting: hello(d.name),
      paragraphs: [
        d.code
          ? 'Type this code on the sign-in page, or tap the button below. Either one opens your orders, downloads and support. No password needed.'
          : 'Here’s the sign-in link you asked for. It opens your orders, downloads and support.',
      ],
      ...(d.code ? { code: { label: 'Your sign-in code', value: d.code } } : {}),
      cta: { label: 'Sign in', url: d.url },
      note: d.code
        ? `The code works once for ${d.minutes ?? 10} minutes, and the button for ${d.days} days. Never share the code: we will never ask you for it. Didn’t ask for this? Ignore this email.`
        : `The link works once and expires in ${d.days} days. Didn’t ask for it? Ignore this email.`,
    },
  })) satisfies Template<never>,

  passwordReset: ((d: { name: string | null; url: string; minutes: number }) => ({
    subject: 'Reset your password',
    content: {
      preview: 'Use this link to choose a new password.',
      heading: 'Reset your password',
      greeting: hello(d.name),
      paragraphs: ['We received a request to reset the password for your account.'],
      cta: { label: 'Choose a new password', url: d.url },
      note: `The link expires in ${d.minutes} minutes and works once. If you didn’t ask for this, you can ignore this email; your password stays the same.`,
      tone: 'spark',
    },
  })) satisfies Template<never>,

  passwordChanged: ((d: { name: string | null; supportUrl: string }) => ({
    subject: 'Your password was changed',
    content: {
      preview: 'Your password was just changed.',
      heading: 'Password changed',
      greeting: hello(d.name),
      paragraphs: [
        'Your account password was just changed, and other signed-in devices were signed out.',
        'If this wasn’t you, reset your password right away and contact support.',
      ],
      cta: { label: 'Contact support', url: d.supportUrl },
      tone: 'spark',
    },
  })) satisfies Template<never>,

  newLogin: ((d: { name: string | null; when: string; device: string; resetUrl: string }) => ({
    subject: 'New sign-in to your account',
    content: {
      preview: `New sign-in on ${d.device}.`,
      heading: 'New sign-in',
      greeting: hello(d.name),
      paragraphs: ['Your account was just signed in to.'],
      details: [
        ['When', d.when],
        ['Device', d.device],
      ],
      note: 'If this was you, there’s nothing to do. If not, reset your password now.',
      cta: { label: 'Reset password', url: d.resetUrl },
      tone: 'spark',
    },
  })) satisfies Template<never>,

  // ───────────── Orders & payments ─────────────
  orderConfirmation: ((d: OrderMailData) => ({
    subject: `Order #${d.orderNumber} confirmed`,
    content: {
      preview: `Your order #${d.orderNumber} is confirmed and being delivered.`,
      eyebrow: `Order #${d.orderNumber}`,
      heading: 'Your order is confirmed',
      greeting: hello(d.name),
      paragraphs: [
        'Thanks! Your order is confirmed. We’re delivering it now; you’ll get an email for each product as it becomes available.',
        ...(d.deliveryNotes ?? []),
      ],
      ...orderLines(d),
      cta: { label: 'View order', url: d.orderUrl },
      ...guideBlock(d.guides),
      ...communityBlock(d.community),
    },
  })) satisfies Template<never>,

  freeOrderConfirmation: ((d: OrderMailData) => ({
    subject: `It’s yours: order #${d.orderNumber}`,
    content: {
      preview: 'Your free order is confirmed.',
      eyebrow: `Order #${d.orderNumber}`,
      heading: 'It’s yours',
      greeting: hello(d.name),
      paragraphs: [
        'Your order is confirmed; no payment was needed. We’re delivering it to your account now.',
        ...(d.deliveryNotes ?? []),
      ],
      ...orderLines(d),
      cta: { label: 'View order', url: d.orderUrl },
      ...guideBlock(d.guides),
      ...communityBlock(d.community),
    },
  })) satisfies Template<never>,

  paymentSuccessful: ((d: OrderMailData) => ({
    subject: `Payment received for order #${d.orderNumber}`,
    content: {
      preview: `We received your payment of ${formatMoney(d.total, d.currency)}.`,
      eyebrow: `Order #${d.orderNumber}`,
      heading: 'Payment received',
      greeting: hello(d.name),
      paragraphs: [
        'Thanks for your purchase. Your payment went through and your order is being delivered.',
        ...(d.deliveryNotes ?? []),
      ],
      ...orderLines(d),
      cta: { label: 'View order', url: d.orderUrl },
      ...guideBlock(d.guides),
      ...communityBlock(d.community),
    },
  })) satisfies Template<never>,

  manualPaymentInstructions: ((
    d: OrderMailData & {
      method: string;
      fields: Array<[string, string]>;
      steps: string[];
      referenceLabel: string;
      due: string | null;
    },
  ) => ({
    subject: `How to pay for order #${d.orderNumber} (${d.method})`,
    content: {
      preview: `Pay ${formatMoney(d.total, d.currency)} by ${d.method} to complete order #${d.orderNumber}.`,
      eyebrow: `Order #${d.orderNumber}`,
      heading: 'Complete your payment',
      greeting: hello(d.name),
      paragraphs: [
        `Your order is reserved. Pay ${formatMoney(d.total, d.currency)} by ${d.method}${d.due ? ` ${d.due}` : ''}, then send us the ${d.referenceLabel} on your order page. We deliver as soon as we confirm the payment.`,
        ...d.steps,
      ],
      details: [
        ['Amount to pay', formatMoney(d.total, d.currency)],
        ...d.fields,
        ['Reference', `Order #${d.orderNumber}`],
      ],
      cta: { label: 'Send payment details', url: d.orderUrl },
      note: 'Pay the exact amount. Orders that aren’t paid in time are cancelled automatically.',
    },
  })) satisfies Template<never>,

  manualPaymentReminder: ((d: {
    name: string | null;
    orderNumber: number;
    amount: string;
    method: string;
    due: string;
    orderUrl: string;
  }) => ({
    subject: `Reminder: order #${d.orderNumber} is waiting for payment`,
    content: {
      preview: `Pay ${d.amount} ${d.due} to keep order #${d.orderNumber}.`,
      eyebrow: `Order #${d.orderNumber}`,
      heading: 'Your order is still waiting',
      greeting: hello(d.name),
      paragraphs: [
        `We haven’t received your ${d.method} payment of ${d.amount} yet. Pay ${d.due} and send us the transaction details, or the order is cancelled.`,
        'Already paid? Add the transaction details on your order page so we can confirm it.',
      ],
      cta: { label: 'Open your order', url: d.orderUrl },
      tone: 'spark',
    },
  })) satisfies Template<never>,

  manualPaymentRejected: ((d: {
    name: string | null;
    orderNumber: number;
    reason: string;
    due: string | null;
    orderUrl: string;
  }) => ({
    subject: `We couldn’t confirm your payment for order #${d.orderNumber}`,
    content: {
      preview: `Please check your payment details for order #${d.orderNumber}.`,
      eyebrow: `Order #${d.orderNumber}`,
      heading: 'We couldn’t confirm your payment',
      greeting: hello(d.name),
      paragraphs: [
        `We checked the payment details you sent and couldn’t match them: ${d.reason}`,
        `Please check them and send them again${d.due ? ` ${d.due}` : ''}. If you think we made a mistake, reply to this email.`,
      ],
      cta: { label: 'Send payment details again', url: d.orderUrl },
      tone: 'create',
    },
  })) satisfies Template<never>,

  adminManualPayment: ((d: {
    orderNumber: number;
    customer: string;
    amount: string;
    method: string;
    reference: string;
    senderAccount: string | null;
    hasProof: boolean;
    url: string;
  }) => ({
    subject: `[Order #${d.orderNumber}] Verify ${d.method} payment: ${d.reference}`,
    content: {
      preview: `${d.customer} says they paid ${d.amount} by ${d.method} (ref ${d.reference}).`,
      eyebrow: `Order #${d.orderNumber}`,
      heading: 'A payment needs verifying',
      paragraphs: [
        `${d.customer} says they paid ${d.amount} by ${d.method}.`,
        'Check that the money arrived, then confirm the payment to deliver the order, or reject it with a reason.',
      ],
      details: [
        ['Amount', d.amount],
        ['Method', d.method],
        ['Reference', d.reference],
        ...(d.senderAccount ? ([['Sent from', d.senderAccount]] as Array<[string, string]>) : []),
        ['Screenshot', d.hasProof ? 'Attached in admin' : 'None'],
      ],
      cta: { label: 'Verify in admin', url: d.url },
    },
  })) satisfies Template<never>,

  paymentFailed: ((d: { name: string | null; orderNumber: number; retryUrl: string }) => ({
    subject: `Payment didn’t go through for order #${d.orderNumber}`,
    content: {
      preview: 'Your payment didn’t complete. You can try again any time.',
      eyebrow: `Order #${d.orderNumber}`,
      heading: 'Payment didn’t go through',
      greeting: hello(d.name),
      paragraphs: [
        'Your payment wasn’t completed, so nothing was charged. You can place the order again whenever you’re ready.',
      ],
      cta: { label: 'Try again', url: d.retryUrl },
      tone: 'create',
    },
  })) satisfies Template<never>,

  orderCancelled: ((d: {
    name: string | null;
    orderNumber: number;
    refunded: boolean;
    /** Manual payment that never arrived before the deadline. */
    unpaid?: boolean;
    /** Unpaid orders: the page to order from again (where they first landed). */
    orderAgainUrl?: string;
    supportUrl: string;
  }) => ({
    subject: `Order #${d.orderNumber} ${d.refunded ? 'refunded' : 'cancelled'}`,
    content: {
      preview: `Order #${d.orderNumber} was ${d.refunded ? 'refunded' : 'cancelled'}.`,
      eyebrow: `Order #${d.orderNumber}`,
      heading: d.refunded ? 'Your order was refunded' : 'Your order was cancelled',
      greeting: hello(d.name),
      paragraphs: [
        d.refunded
          ? 'Your refund is on its way. Depending on your bank it can take 5–10 business days to appear.'
          : d.unpaid
            ? 'We didn’t receive your payment in time, so the order was cancelled. You’re welcome to order again any time. Paid already? Reply to this email with the transaction details.'
            : 'Your order was cancelled. If you think this is a mistake, just reply or contact support.',
      ],
      cta:
        d.unpaid && d.orderAgainUrl
          ? { label: 'Order again', url: d.orderAgainUrl }
          : { label: 'Contact support', url: d.supportUrl },
      ...(d.unpaid && d.orderAgainUrl
        ? { note: 'Questions before you order? Just reply to this email.' }
        : {}),
      tone: 'create',
    },
  })) satisfies Template<never>,

  // ───────────── Delivery ─────────────
  downloadAvailable: ((d: {
    name: string | null;
    productName: string;
    orderNumber: number;
    fileCount: number;
    url: string;
    /** The product's community invites (buyers only). */
    community?: CommunityLink[];
    /** How to set it up, step by step. */
    guides?: SetupGuide[];
  }) => ({
    subject: `Your download is ready: ${d.productName}`,
    content: {
      preview: `${d.productName} is ready to download.`,
      eyebrow: `Order #${d.orderNumber}`,
      heading: 'Your download is ready',
      greeting: hello(d.name),
      paragraphs: [
        `${d.productName} is ready. ${d.fileCount === 1 ? 'Your file is' : `All ${d.fileCount} files are`} waiting in your customer portal, and you can download ${d.fileCount === 1 ? 'it' : 'them'} again any time.`,
      ],
      cta: { label: 'Go to downloads', url: d.url },
      ...guideBlock(d.guides),
      ...communityBlock(d.community),
      note: 'Download links are created fresh each time you click, so they never expire in your inbox.',
    },
  })) satisfies Template<never>,

  /**
   * A license key was issued for a paid order (LICENSE delivery). The key is in the email, as the
   * sales page promises, and in the portal with the install command and where it is active.
   */
  licenseReady: ((d: {
    name: string | null;
    productName: string;
    orderNumber: number;
    licenseKey: string;
    /** The one-line install command, when the product has an installer. */
    installCommand?: string | null;
    /** Null = updates for life. */
    updatesUntil?: string | null;
    /** The order's page in the portal: the key, the install command, the domain it runs on. */
    url: string;
    /** How to install it, step by step. */
    guideUrl?: string | null;
  }) => ({
    subject: `Your ${d.productName} license key`,
    content: {
      preview: `Your ${d.productName} license key is ready.`,
      eyebrow: `Order #${d.orderNumber}`,
      heading: 'Your license key is ready',
      greeting: hello(d.name),
      paragraphs: [
        `Here is your ${d.productName} license key. Keep it safe: it activates ${d.productName} on your own domain.`,
        d.installCommand
          ? 'To install, follow the setup guide below. Your portal has the one-line install command with your key already in it, and shows which domain the key is active on.'
          : 'Your portal shows the key any time, and which domain it is active on.',
      ],
      code: { label: 'License key', value: d.licenseKey, long: true },
      details: [
        [
          'Updates',
          d.updatesUntil
            ? `Until ${new Date(d.updatesUntil).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`
            : 'For life',
        ],
      ],
      cta: { label: 'Open your license', url: d.url },
      ...guideBlock(d.guideUrl ? [{ product: d.productName, url: d.guideUrl }] : []),
      note: 'Moving to another server or domain? Release the key in your portal first, then activate it on the new one.',
      tone: 'build',
    },
  })) satisfies Template<never>,

  /**
   * A product the customer owns has a new version (sent once per update to every buyer). The
   * words come from the release note, in the product's language; the fixed lines follow `lang`.
   */
  productUpdated: ((d: {
    name: string | null;
    productName: string;
    lang: 'en' | 'bn';
    /** Shown small above the heading, e.g. "2026-12-07 · 5241a37". */
    version?: string;
    subject: string;
    heading: string;
    intro: string;
    /** What's new, one line each. */
    highlights: string[];
    /** A video of the update: its thumbnail links to it. */
    video?: { url: string; imageUrl: string; caption?: string };
    /** The portal's downloads page. */
    url: string;
    /** How to install an update, step by step. */
    guideUrl?: string;
  }) => {
    const bn = d.lang === 'bn';
    return {
      subject: d.subject,
      content: {
        lang: d.lang,
        preview: d.intro,
        eyebrow: [bn ? 'নতুন আপডেট' : 'New update', d.version].filter(Boolean).join(' · '),
        heading: d.heading,
        greeting: bn ? (d.name ? `হ্যালো ${d.name},` : 'হ্যালো,') : hello(d.name),
        paragraphs: [d.intro],
        bullets: d.highlights,
        ...(d.video
          ? {
              media: {
                imageUrl: d.video.imageUrl,
                url: d.video.url,
                alt: bn ? 'ভিডিওটা দেখুন' : 'Watch the video',
                caption: d.video.caption,
              },
            }
          : {}),
        cta: { label: bn ? 'নতুন ভার্সন ডাউনলোড করুন' : 'Download the new version', url: d.url },
        guide: {
          heading: bn ? 'কীভাবে আপডেট করবেন' : 'How to update',
          text: bn
            ? 'Studio তে উপরের Update বাটনে ক্লিক করুন, প্রথমবার শুধু একবার Connect চাপতে হবে, আপনার key আর content যেমন আছে তেমনই থাকবে, আর পুরনো ভার্সনে Update বাটন না থাকলে Downloads থেকে নতুন zip নামিয়ে আপনার AI-কে বলুন: "এই নতুন zip দিয়ে Content OS আপডেট করো, আমার .env.local আর content folder যেন না বদলায়"'
            : 'In Studio, click Update in the top bar (the first time, press Connect once). Your keys and content stay as they are. On an older version without the Update button, download the new zip and tell your AI: "Update Content OS from this new zip, and keep my .env.local and content folder as they are."',
          items: d.guideUrl
            ? [{ label: bn ? 'আপডেট গাইড খুলুন' : 'Open the update guide', url: d.guideUrl }]
            : [],
        },
        note: bn
          ? `আপনি ${d.productName} কিনেছেন বলে এই মেইল পাচ্ছেন, সব আপডেট আজীবন ফ্রি`
          : `You’re getting this because you own ${d.productName}. Every update is free, for life.`,
        tone: 'spark',
      },
    };
  }) satisfies Template<never>,

  githubAccessRequired: ((d: { name: string | null; productName: string; connectUrl: string }) => ({
    subject: `Connect GitHub to get ${d.productName}`,
    content: {
      preview: 'One step left: connect your GitHub account to receive repository access.',
      heading: 'Connect your GitHub account',
      greeting: hello(d.name),
      paragraphs: [
        `${d.productName} is delivered as access to a private GitHub repository.`,
        'Connect your GitHub account and we’ll send the repository invitation automatically.',
      ],
      cta: { label: 'Connect GitHub', url: d.connectUrl },
      tone: 'spark',
    },
  })) satisfies Template<never>,

  githubInvitationSent: ((d: {
    name: string | null;
    productName: string;
    login: string;
    invitationUrl: string;
  }) => ({
    subject: `GitHub invitation sent: ${d.productName}`,
    content: {
      preview: `Accept the GitHub invitation for @${d.login} to get the code.`,
      heading: 'Your repository invitation is on its way',
      greeting: hello(d.name),
      paragraphs: [
        `We invited your GitHub account @${d.login} to the private repository for ${d.productName}.`,
        'GitHub also emails you. Accept the invitation to get access; it expires after 7 days, and you can request a new one from your portal.',
      ],
      cta: { label: 'Open GitHub', url: d.invitationUrl },
    },
  })) satisfies Template<never>,

  githubAccessReady: ((d: { name: string | null; productName: string; repoUrl: string }) => ({
    subject: `Repository access ready: ${d.productName}`,
    content: {
      preview: 'You now have access to the repository.',
      heading: 'You have access',
      greeting: hello(d.name),
      paragraphs: [
        `Your GitHub account now has access to the repository for ${d.productName}. Clone it, star it, build with it.`,
      ],
      cta: { label: 'Open repository', url: d.repoUrl },
    },
  })) satisfies Template<never>,

  githubInvitationFailed: ((d: {
    name: string | null;
    productName: string;
    portalUrl: string;
  }) => ({
    subject: `Action needed: ${d.productName} delivery`,
    content: {
      preview: 'We couldn’t send your GitHub invitation yet.',
      heading: 'Your delivery needs attention',
      greeting: hello(d.name),
      paragraphs: [
        `We couldn’t send the GitHub repository invitation for ${d.productName} yet.`,
        'Check your connected GitHub account in the portal and try again. If it keeps failing, we’re on it too; you can also open a support ticket.',
      ],
      cta: { label: 'Open customer portal', url: d.portalUrl },
      tone: 'create',
    },
  })) satisfies Template<never>,

  // ───────────── Support ─────────────
  ticketCreated: ((d: { name: string | null; number: number; subject: string; url: string }) => ({
    subject: `[#${d.number}] We got your message: ${d.subject}`,
    content: {
      preview: 'Your support ticket is open. We’ll reply here.',
      eyebrow: `Ticket #${d.number}`,
      heading: 'We got your message',
      greeting: hello(d.name),
      paragraphs: [
        `Your ticket “${d.subject}” is open. We usually reply within one or two working days.`,
      ],
      cta: { label: 'View ticket', url: d.url },
    },
  })) satisfies Template<never>,

  ticketReply: ((d: {
    name: string | null;
    number: number;
    subject: string;
    excerpt: string;
    url: string;
  }) => ({
    subject: `[#${d.number}] New reply: ${d.subject}`,
    content: {
      preview: d.excerpt.slice(0, 120),
      eyebrow: `Ticket #${d.number}`,
      heading: 'You have a new reply',
      greeting: hello(d.name),
      paragraphs: [d.excerpt.length > 600 ? `${d.excerpt.slice(0, 600)}…` : d.excerpt],
      cta: { label: 'Read and reply', url: d.url },
    },
  })) satisfies Template<never>,

  ticketResolved: ((d: { name: string | null; number: number; subject: string; url: string }) => ({
    subject: `[#${d.number}] Resolved: ${d.subject}`,
    content: {
      preview: 'Your ticket was marked as resolved.',
      eyebrow: `Ticket #${d.number}`,
      heading: 'Ticket resolved',
      greeting: hello(d.name),
      paragraphs: [
        'We marked your ticket as resolved. If anything is still off, reply in the portal and it opens again.',
      ],
      cta: { label: 'View ticket', url: d.url },
    },
  })) satisfies Template<never>,

  adminTicketNotification: ((d: {
    number: number;
    subject: string;
    customer: string;
    excerpt: string;
    url: string;
    isReply: boolean;
  }) => ({
    subject: `[Support #${d.number}] ${d.isReply ? 'Customer replied' : 'New ticket'}: ${d.subject}`,
    content: {
      preview: `${d.customer}: ${d.excerpt.slice(0, 100)}`,
      eyebrow: `Ticket #${d.number}`,
      heading: d.isReply ? 'Customer replied' : 'New support ticket',
      paragraphs: [
        `From ${d.customer}`,
        d.excerpt.length > 600 ? `${d.excerpt.slice(0, 600)}…` : d.excerpt,
      ],
      cta: { label: 'Open in admin', url: d.url },
    },
  })) satisfies Template<never>,

  testEmail: ((d: { admin: string }) => ({
    subject: 'Test email from your store',
    content: {
      preview: 'Your email delivery works.',
      heading: 'Email delivery works',
      paragraphs: [`This test was sent by ${d.admin} from the admin settings.`],
    },
  })) satisfies Template<never>,
};

export type TemplateKey = keyof typeof templates;
export type TemplateData<K extends TemplateKey> = Parameters<(typeof templates)[K]>[0];

export function renderTemplate<K extends TemplateKey>(
  key: K,
  data: TemplateData<K>,
  ctx: LayoutContext,
): { subject: string; html: string; text: string } {
  const { subject, content } = (
    templates[key] as (d: TemplateData<K>) => { subject: string; content: EmailContent }
  )(data);
  return { subject, ...renderEmail(content, ctx) };
}
