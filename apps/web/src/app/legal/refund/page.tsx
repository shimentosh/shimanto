import { LegalPage } from '@/components/page/legal-page';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Refund policy',
  description:
    'Digital products on shimanto.xyz are final sale. What that means, and when money is returned.',
  path: '/legal/refund',
});

export default function RefundPage() {
  return (
    <LegalPage
      title="Refund policy"
      path="/legal/refund"
      updated={{ iso: '2026-11', label: 'November 2026' }}
      intro="Digital products are delivered at once and can’t be returned, so they are final sale. Here is what that means."
      sections={[
        {
          heading: 'Digital products',
          paragraphs: [
            'All sales of digital products are final. Once you have access (a download, a licence or a private repository), the purchase can’t be refunded or exchanged.',
            'Please look before you buy: every product page shows what is included, what it needs and real examples. If anything is unclear, ask first.',
            'If something doesn’t work for you, write to support and I’ll help you get it running.',
          ],
        },
        {
          heading: 'When money is returned',
          paragraphs: [
            'If you were charged twice for the same order, or paid and never received access, the extra or undelivered payment is returned in full.',
          ],
        },
        {
          heading: 'Subscriptions',
          paragraphs: [
            'You can cancel any time and keep access until the end of the period you paid for. Unused time isn’t refunded unless the service failed on my side.',
          ],
        },
        {
          heading: 'Services',
          paragraphs: [
            'Refund terms for custom work are agreed in writing before the project starts.',
          ],
        },
        {
          heading: 'How to ask',
          paragraphs: [
            'Get in touch with your order email and what went wrong. Returned payments go back to the original payment method, in the currency you paid (USD or BDT). Timing depends on your bank or payment provider.',
          ],
        },
      ]}
    />
  );
}
