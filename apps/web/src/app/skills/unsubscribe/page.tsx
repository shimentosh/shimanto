import { Container } from '@shimanto/ui';
import type { Metadata } from 'next';
import Link from 'next/link';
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
    <main id="main">
      <section className="pt-36 pb-32 md:pt-44 md:pb-40 lg:pt-14">
        <Container>
          <div className="mx-auto max-w-xl">
            <p className="text-ink-soft text-sm font-medium">Skills library emails</p>
            <h1 className="font-display mt-3 text-[clamp(34px,4.4vw,52px)] leading-[1.04] font-semibold tracking-[-0.03em]">
              Unsubscribe
            </h1>
            <div className="mt-6">
              {valid ? (
                <Unsubscribe token={token} />
              ) : (
                <p className="text-ink-soft leading-relaxed">
                  This link is missing a part. Open the unsubscribe link from the email again, or
                  write to us from the{' '}
                  <Link href="/collaborate" className="text-ink underline underline-offset-4">
                    contact page
                  </Link>
                  .
                </p>
              )}
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
