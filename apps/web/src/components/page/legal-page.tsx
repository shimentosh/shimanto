import Link from 'next/link';
import { FeedBar, FeedTabs } from '@/components/feed/feed';
import { FeedPage } from '@/components/feed/feed-page';
import { BreadcrumbSchema } from './feed-bits';

export interface LegalSection {
  heading: string;
  paragraphs: string[];
  list?: string[];
}

const legalLinks = [
  { href: '/legal/privacy', label: 'Privacy' },
  { href: '/legal/terms', label: 'Terms' },
  { href: '/legal/refund', label: 'Refunds' },
];

const linkClass = 'decoration-build font-semibold underline underline-offset-4';

/** A legal page in the feed column: the policies as tabs, then one plain document. */
export function LegalPage({
  title,
  path,
  updated,
  intro,
  sections,
}: {
  title: string;
  path: string;
  updated: { iso: string; label: string };
  intro: string;
  sections: LegalSection[];
}) {
  const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  return (
    <FeedPage
      rail={false}
      bar={
        <FeedBar
          title={title}
          subtitle={
            <>
              Last updated <time dateTime={updated.iso}>{updated.label}</time>
            </>
          }
        >
          <FeedTabs label="Legal" items={legalLinks} current={path} />
        </FeedBar>
      }
    >
      <BreadcrumbSchema items={[{ label: title, href: path }]} />
      <article className="px-4 py-5 text-[15px] leading-[1.6]">
        <p className="text-[17px] leading-[1.5] font-medium">{intro}</p>
        {sections.map((section, i) => (
          <section key={section.heading} className="border-ink/10 mt-6 border-t pt-5">
            <h2 className="text-[17px] leading-snug font-extrabold">
              <span className="text-ink-soft mr-2 font-mono text-[13px] font-medium">
                {String(i + 1).padStart(2, '0')}
              </span>
              {section.heading}
            </h2>
            <div className="mt-2 space-y-2.5">
              {section.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
              {section.list && (
                <ul className="list-disc space-y-1.5 pl-5">
                  {section.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        ))}
        <section className="border-ink/10 mt-6 border-t pt-5">
          <h2 className="text-[17px] leading-snug font-extrabold">Questions</h2>
          <p className="mt-2">
            {contact ? (
              <>
                Email{' '}
                <a href={`mailto:${contact}`} className={linkClass}>
                  {contact}
                </a>{' '}
                or use the{' '}
              </>
            ) : (
              'Use the '
            )}
            <Link href="/collaborate?intent=OTHER" className={linkClass}>
              contact form
            </Link>
            .
          </p>
        </section>
      </article>
    </FeedPage>
  );
}
