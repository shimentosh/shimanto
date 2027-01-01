import { SocialIcon } from '@/components/page/social-icon';
import { totalReach } from '@/components/page/social-reach';
import { community, formatAudience, socialProfiles } from '@/content/navigation';

const pill =
  'border-ink/15 hover:bg-ink/5 rounded-pill inline-flex h-9 items-center gap-2 border pr-3.5 pl-1.5 text-[14px] font-medium transition-colors';

/**
 * The end of a post, kept small: follow along on each platform, and join the community. Every
 * profile and community link is a pill.
 */
export function PostFollow() {
  return (
    <div className="border-ink/10 space-y-4 rounded-2xl border p-4">
      <section aria-labelledby="follow-title">
        <h2 id="follow-title" className="text-[17px] leading-snug font-extrabold">
          Enjoyed this note? Join {formatAudience(totalReach)}+ people who follow along.
        </h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {socialProfiles.map((profile) =>
            profile.href ? (
              <li key={profile.label}>
                <a href={profile.href} rel="me noopener" target="_blank" className={pill}>
                  <SocialIcon platform={profile.label} className="size-6 rounded-full!" />
                  {profile.label}
                  {profile.audience && (
                    <span className="text-ink-soft font-normal">
                      {formatAudience(profile.audience)}
                    </span>
                  )}
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ) : null,
          )}
        </ul>
      </section>
      <section aria-labelledby="community-title" className="border-ink/10 border-t pt-4">
        <h2 id="community-title" className="text-[17px] leading-snug font-extrabold">
          Join {community.name}
        </h2>
        <p className="text-ink-soft text-[15px]">Free to join. {community.tagline}</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {community.links.map((link) => (
            <li key={link.label}>
              <a href={link.href} rel="noopener" target="_blank" className={pill}>
                <SocialIcon platform={link.label} className="size-6 rounded-full!" />
                {link.label}
                <span className="text-ink-soft font-normal">{link.kind}</span>
                <span className="sr-only">(opens {link.label} in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
