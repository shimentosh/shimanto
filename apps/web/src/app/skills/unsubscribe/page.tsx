import type { Metadata } from 'next';
import Link from 'next/link';
import { FeedBar } from '@/components/feed/feed';
import { FeedPage } from '@/components/feed/feed-page';
import { Unsubscribe } from '@/components/skills/unsubscribe';

export const metadata: Metadata = {
  title: 'Unsubscribe',
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ token?: string }> };

/** Where the unsubscribe link in every skills email lands. */
export default async function UnsubscribePage({ searchParams }: Props) {
  const { token } = await searchParams;
  const valid = typeof token === 'string' && token.length >= 20 && token.length <= 200;
  return (
    <FeedPage
      rail={false}
      bar={<FeedBar title="Unsubscribe" subtitle="Skills library emails" back="/skills" />}
    >
      <div className="border-ink/10 border-b px-4 py-5">
        {valid ? (
          <Unsubscribe token={token} />
        ) : (
          <p className="text-ink-soft text-[15px] leading-[1.5]">
            This link is missing a part. Open the unsubscribe link from the email again, or write to
            us from the{' '}
            <Link
              href="/collaborate"
              className="text-ink decoration-build underline underline-offset-4"
            >
              contact page
            </Link>
            .
          </p>
        )}
      </div>
    </FeedPage>
  );
}
