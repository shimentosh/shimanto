import { type Accent, Icon, accentBg, cn } from '@shimanto/ui';
import { LeadIntentSchema } from '@shimanto/types';
import { FeedBar, FeedHeading, FeedIntro } from '@/components/feed/feed';
import { FeedPage } from '@/components/feed/feed-page';
import { BreadcrumbSchema } from '@/components/page/feed-bits';
import { CollaborateForm, type PublicIntent } from '@/components/page/collaborate-form';
import { Avatar, Verified } from '@/components/timeline/meta';
import { site } from '@/lib/site';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Collaborate',
  description:
    'Work with Shimanto: build something, consulting, business or product collaboration, partnerships and speaking.',
  path: '/collaborate',
});

const nextSteps: Array<{ text: string; tone: Accent }> = [
  { text: 'You get a confirmation email right away.', tone: 'build' },
  { text: 'I read every message myself.', tone: 'spark' },
  { text: 'If it fits, we set up a call.', tone: 'signal' },
];

type Props = { searchParams: Promise<{ intent?: string | string[] }> };

export default async function CollaboratePage({ searchParams }: Props) {
  const raw = (await searchParams).intent;
  const parsed = LeadIntentSchema.exclude(['SUPPORT', 'UNPAID_ORDER']).safeParse(
    Array.isArray(raw) ? raw[0] : raw,
  );
  const initialIntent: PublicIntent | undefined = parsed.success ? parsed.data : undefined;
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;

  return (
    <FeedPage
      source="collaborate-rail"
      bar={<FeedBar title="Let’s build something" subtitle="Build · Consult · Partner" />}
    >
      <BreadcrumbSchema items={[{ label: 'Collaborate', href: '/collaborate' }]} />
      {/* Who you're writing to, like the top of a DM */}
      <FeedIntro className="flex gap-3">
        <Avatar size={40} />
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-x-1 font-bold">
            {site.name}
            <Verified className="size-4" />
            <span className="text-ink-soft font-normal">· You talk to me, not a sales team.</span>
          </p>
          <p className="mt-1">
            Got a business, a product or a messy process that needs a system? Pick what fits and
            tell me what you&apos;re building.
          </p>
        </div>
      </FeedIntro>

      <div className="border-ink/10 border-b">
        <CollaborateForm initialIntent={initialIntent} />
      </div>

      <section aria-labelledby="next-title">
        <FeedHeading id="next-title">What happens next</FeedHeading>
        <ol className="border-ink/10 border-b px-4 py-3">
          {nextSteps.map((step, i) => (
            <li key={step.text} className="flex items-center gap-3 py-1.5 text-[15px]">
              <span
                aria-hidden="true"
                className={cn(
                  'on-world grid size-7 shrink-0 place-items-center rounded-full text-[13px] font-bold',
                  accentBg[step.tone],
                )}
              >
                {i + 1}
              </span>
              {step.text}
            </li>
          ))}
        </ol>
      </section>

      {email && (
        <a
          href={`mailto:${email}`}
          className="group border-ink/10 hover:bg-ink/[0.02] flex items-center gap-3 border-b px-4 py-3 transition-colors"
        >
          <span
            aria-hidden="true"
            className="bg-signal on-world grid size-10 shrink-0 place-items-center rounded-full"
          >
            <Icon name="mail" className="size-[18px]" />
          </span>
          <span className="min-w-0 text-[15px]">
            <span className="text-ink-soft block text-[14px]">Prefer email?</span>
            <span className="block font-bold break-all group-hover:underline">{email}</span>
          </span>
        </a>
      )}
    </FeedPage>
  );
}
