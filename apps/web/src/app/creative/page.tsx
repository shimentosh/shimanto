import { Icon } from '@shimanto/ui';
import { FeedBar, FeedButton, FeedHeading, FeedIntro, IconTile } from '@/components/feed/feed';
import { FeedPage } from '@/components/feed/feed-page';
import { Avatar } from '@/components/timeline/meta';
import { BreadcrumbSchema, FeedCta, FeedNotes, FeedStaticRow } from '@/components/page/feed-bits';
import { YouTubeLite } from '@/components/page/youtube-lite';
import { type MusicVideo, creativeDisciplines, musicVideos, signatureWin } from '@/content/catalog';
import { socialProfiles } from '@/content/navigation';
import { postsIn } from '@/lib/blog';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Creative Archive',
  description:
    'Music videos, songwriting, guitar, video and design by Shimanto, including a song with 35M+ views.',
  path: '/creative',
});

const WAVE = [
  30, 52, 40, 72, 48, 88, 60, 44, 76, 36, 82, 58, 42, 68, 50, 90, 38, 64, 54, 80, 46, 70, 34, 62,
  56, 84, 42, 74, 48, 66,
];

const youtube = socialProfiles.find((p) => p.label === 'YouTube');

function videoTitle(video: MusicVideo) {
  return `${video.title} — ${video.credit}`;
}

/** A music video laid out like a post with a video in it: who, what, then the player. */
function VideoPost({ video, priority = false }: { video: MusicVideo; priority?: boolean }) {
  return (
    <article className="border-ink/10 flex gap-3 border-b px-4 py-3">
      <Avatar size={40} />
      <div className="min-w-0 flex-1">
        <h3 className="text-[15px] leading-snug font-bold">
          {video.title}
          {video.native && (
            <span lang="bn" className="font-bangla text-ink-soft ml-2 font-normal">
              {video.native}
            </span>
          )}
        </h3>
        <p className="text-ink-soft truncate text-[14px]">
          {video.credit} · {video.kind}
        </p>
        <YouTubeLite
          id={video.youtubeId}
          title={videoTitle(video)}
          priority={priority}
          className="mt-3"
        />
      </div>
    </article>
  );
}

export default function CreativePage() {
  const posts = postsIn(['Marketing']);

  return (
    <FeedPage
      source="creative-rail"
      bar={<FeedBar title="Creative Archive" subtitle="Music · Guitar · Video · Design" />}
    >
      <BreadcrumbSchema items={[{ label: 'Creative Archive', href: '/creative' }]} />
      <FeedIntro>
        <p className="font-bold">Before startups, there was a song.</p>
        <p className="text-ink-soft">
          Music, songwriting, guitar, video and design: the creative side that still shapes how I
          build.
        </p>
      </FeedIntro>

      <section aria-labelledby="releases-title">
        <FeedHeading
          id="releases-title"
          action={
            youtube?.href && (
              <a
                href={youtube.href}
                target="_blank"
                rel="noopener"
                className="decoration-build underline underline-offset-4"
              >
                All on YouTube
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )
          }
        >
          Recent music videos
        </FeedHeading>
        {musicVideos.map((video, i) => (
          <VideoPost key={video.youtubeId} video={video} priority={i === 0} />
        ))}
      </section>

      {/* The signature story, as one pinned card */}
      <section aria-labelledby="song-title" className="border-ink/10 border-b px-4 py-4">
        <div className="bg-create on-world rounded-2xl p-5">
          <p className="flex items-center gap-1.5 text-[13px] font-semibold">
            <Icon name="music" className="size-3.5" />
            The signature story
          </p>
          <h2
            id="song-title"
            className="mt-1.5 text-[22px] leading-tight font-extrabold tracking-[-0.02em]"
          >
            One song, {signatureWin.value} views.
          </h2>
          <p className="mt-1.5 text-[15px] leading-[1.5]">
            An older song of mine found its audience on {signatureWin.platform} and kept going. It
            is still the best lesson in distribution I have had.
          </p>
          <div aria-hidden="true" className="mt-4 flex h-10 items-end gap-0.5">
            {WAVE.map((height, i) => (
              <span
                key={i}
                className="wave-bar bg-on-world/70 flex-1 rounded-full"
                style={{ height: `${height}%`, animationDelay: `${(i % 9) * -0.13}s` }}
              />
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="disciplines-title">
        <FeedHeading id="disciplines-title">Six ways I make things</FeedHeading>
        <ul aria-label="Creative disciplines">
          {creativeDisciplines.map((d) => (
            <li key={d.name}>
              <FeedStaticRow
                lead={<IconTile icon={d.icon} tone={d.tone} />}
                title={d.name}
                text={d.note}
              />
            </li>
          ))}
        </ul>
      </section>

      <FeedCta title="More music lives on YouTube." body="Keep listening.">
        {youtube?.href && (
          <FeedButton href={youtube.href} external>
            {youtube.handle ?? 'YouTube'}
            <Icon name="external" className="size-4" />
            <span className="sr-only">(opens in a new tab)</span>
          </FeedButton>
        )}
        <FeedButton href="/personal" variant="outline">
          The personal side
        </FeedButton>
      </FeedCta>

      <FeedNotes posts={posts} title="The lesson behind the 35M+" />
    </FeedPage>
  );
}
