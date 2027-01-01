import { accentBg, cn } from '@shimanto/ui';
import Image from 'next/image';
import {
  FeedBar,
  FeedButton,
  FeedEmpty,
  FeedHeading,
  FeedIntro,
  FeedPicture,
  FeedRow,
} from '@/components/feed/feed';
import { FeedPage } from '@/components/feed/feed-page';
import { BreadcrumbSchema } from '@/components/page/feed-bits';
import { Avatar } from '@/components/timeline/meta';
import { interests, musicChannel, signatureWin, youtubeChannel } from '@/content/catalog';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Personal side',
  description: 'The person behind the builds: interests, stories and random things Shimanto loves.',
  path: '/personal',
});

export default function PersonalPage() {
  return (
    <FeedPage
      source="personal-rail"
      bar={<FeedBar title="Personal side" subtitle="Interests · Stories" back="/about" />}
    >
      <BreadcrumbSchema items={[{ label: 'Personal side', href: '/personal' }]} />
      <FeedIntro>
        <p className="font-bold">Off the clock.</p>
        <p className="text-ink-soft">
          Not everything has to be a business. The interests, stories and random things that keep me
          curious.
        </p>
      </FeedIntro>

      <section aria-labelledby="interests-title">
        <FeedHeading id="interests-title">What fills the gaps</FeedHeading>
        <ul className="border-ink/10 flex flex-wrap gap-1.5 border-b px-4 py-4">
          {interests.map((interest) => (
            <li
              key={interest.name}
              className="border-ink/15 rounded-pill inline-flex items-center gap-2 border py-1 pr-3 pl-2.5 text-[14px]"
            >
              <span
                aria-hidden="true"
                className={cn('size-2.5 rounded-full', accentBg[interest.tone])}
              />
              {interest.name}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="making-title">
        <FeedHeading id="making-title">Off the clock, I make things</FeedHeading>
        <FeedRow
          href="/creative"
          lead={<Avatar size={40} />}
          title="I write and release songs"
          meta="Music"
        >
          <FeedPicture src={`/music/${musicChannel.videos[0].id}.jpg`} />
        </FeedRow>
        <FeedRow
          href="/work/mentosuncle"
          lead={
            <Image
              src={youtubeChannel.avatar}
              alt=""
              width={40}
              height={40}
              className="size-10 shrink-0 rounded-full"
            />
          }
          title={youtubeChannel.name}
          meta="Comedy · YouTube"
          text={`Bangla parody songs about exams, Eid and the summer heat. One of them passed ${signatureWin.value} views.`}
        >
          <p className="mt-1.5 text-[15px] font-semibold">Read the story →</p>
        </FeedRow>
      </section>

      <FeedEmpty
        title="Stories coming soon."
        body="Behind-the-scenes moments, favourite things and the occasional completely random post."
      >
        <FeedButton href="/about" variant="outline">
          Read the about page
        </FeedButton>
      </FeedEmpty>
    </FeedPage>
  );
}
