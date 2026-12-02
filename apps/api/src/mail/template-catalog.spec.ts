import { isTemplateKey, templateCatalog } from './template-catalog.js';
import { type TemplateKey, renderTemplate, templates } from './transactional.js';

const urls = { portal: 'https://portal.example.com', admin: 'https://admin.example.com' };
const ctx = {
  storeName: 'Shimanto',
  siteUrl: 'https://example.com',
  supportUrl: 'https://portal.example.com/support',
};

describe('templateCatalog', () => {
  it('has an entry for every template', () => {
    expect(Object.keys(templateCatalog).sort()).toEqual(Object.keys(templates).sort());
  });

  it.each(Object.keys(templateCatalog) as TemplateKey[])('%s renders its sample', (key) => {
    const { subject, html, text } = renderTemplate(
      key,
      templateCatalog[key].sample(urls) as never,
      ctx,
    );
    for (const out of [subject, html, text]) {
      expect(out).not.toMatch(/undefined|NaN|\[object Object\]/);
    }
    expect(html).toContain('<html');
    expect(text.length).toBeGreaterThan(20);
  });

  it.each([
    'paymentSuccessful',
    'freeOrderConfirmation',
    'orderConfirmation',
    'downloadAvailable',
  ] as const)('%s shows the setup guide above the community invites', (key) => {
    const { html, text } = renderTemplate(key, templateCatalog[key].sample(urls) as never, ctx);
    expect(html).toContain('Set it up, step by step');
    expect(html).toContain('href="https://example.com/content-os/start"');
    expect(html.indexOf('Set it up, step by step')).toBeLessThan(
      html.indexOf('Join the community'),
    );
    expect(text).toContain('- Open the setup guide: https://example.com/content-os/start');
  });

  it.each([
    'paymentSuccessful',
    'freeOrderConfirmation',
    'orderConfirmation',
    'downloadAvailable',
  ] as const)('%s shows the community invites when the order has them', (key) => {
    const { html, text } = renderTemplate(key, templateCatalog[key].sample(urls) as never, ctx);
    expect(html).toContain('Join the community');
    expect(html).toContain('href="https://chat.whatsapp.com/sample"');
    expect(html).toContain('href="https://discord.gg/sample"');
    expect(text).toContain('- WhatsApp group: https://chat.whatsapp.com/sample');
  });

  it('leaves the community box out when there are no invites', () => {
    const data = { ...templateCatalog.paymentSuccessful.sample(urls), community: [] };
    const { html, text } = renderTemplate('paymentSuccessful', data, ctx);
    expect(html).not.toContain('Join the community');
    expect(text).not.toContain('Join the community');
  });

  it('never shows community invites in unpaid-order emails', () => {
    const { html } = renderTemplate(
      'manualPaymentInstructions',
      templateCatalog.manualPaymentInstructions.sample(urls),
      ctx,
    );
    expect(html).not.toContain('Join the community');
  });

  it('escapes invite labels and links', () => {
    const data = {
      ...templateCatalog.paymentSuccessful.sample(urls),
      community: [{ label: '<b>Group</b>', url: 'https://example.com/?a=1&b="2"' }],
    };
    const { html } = renderTemplate('paymentSuccessful', data, ctx);
    expect(html).toContain('&lt;b&gt;Group&lt;/b&gt;');
    expect(html).toContain('href="https://example.com/?a=1&amp;b=&quot;2&quot;"');
  });

  it('knows its keys', () => {
    expect(isTemplateKey('orderConfirmation')).toBe(true);
    expect(isTemplateKey('toString')).toBe(false);
  });
});

describe('orderCancelled for an unpaid order', () => {
  it('offers to order again, from the page they came from', () => {
    const { html, text } = renderTemplate(
      'orderCancelled',
      {
        name: 'Ayesha Rahman',
        orderNumber: 13,
        refunded: false,
        unpaid: true,
        orderAgainUrl: 'https://example.com/content-os/bn',
        supportUrl: 'https://portal.example.com/support',
      },
      ctx,
    );
    expect(html).toContain('href="https://example.com/content-os/bn"');
    expect(text).toContain('Order again: https://example.com/content-os/bn');
    expect(html).not.toContain('Contact support &rarr;');
  });
});
