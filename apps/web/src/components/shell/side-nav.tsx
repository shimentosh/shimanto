'use client';

import {
  Icon,
  type IconName,
  Logo,
  ThemeToggle,
  cn,
  openCommandPalette,
  useSignedIn,
} from '@shimanto/ui';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { accountNav, ctaNav, menuGroups } from '@/content/navigation';
import { PORTAL_URL, PUBLIC_API_URL } from '@/lib/public-env';
import { site } from '@/lib/site';

const MAIN: Array<{ href: string; label: string; icon: IconName }> = [
  { href: '/', label: 'Home', icon: 'home' },
  { href: '/tools', label: 'Tools', icon: 'wrench' },
  { href: '/skills', label: 'AI skills', icon: 'spark' },
  { href: '/blog', label: 'Blog', icon: 'pen' },
  { href: '/playbooks', label: 'Playbooks', icon: 'book' },
  { href: '/products', label: 'Products', icon: 'cart' },
  { href: '/work', label: 'Work', icon: 'briefcase' },
];

const isActive = (pathname: string, href: string) =>
  href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

const item =
  'flex items-center gap-4 rounded-pill p-3 text-[19px] transition-colors hover:bg-ink/[0.07] xl:pr-6';

/**
 * The left column on wide screens, as on X: the site's sections with icons (labels from xl up),
 * search, the theme, the account and the call to action. Phones and tablets keep the top bar
 * and the bottom tab bar instead.
 */
export function SideNav({ className }: { className?: string }) {
  const pathname = usePathname() ?? '/';
  const account = useSignedIn(`${PUBLIC_API_URL}/v1/customer/auth/session`);

  return (
    <header
      className={cn(
        'border-ink/10 sticky top-0 h-dvh w-[88px] shrink-0 flex-col items-center border-r px-3 py-3 xl:w-[275px] xl:items-stretch',
        className,
      )}
    >
      <Link
        href="/"
        aria-label={`${site.name}, home`}
        className="rounded-pill hover:bg-ink/[0.07] mb-2 flex h-14 items-center px-3"
      >
        <span className="hidden xl:inline">
          <Logo name={site.name} />
        </span>
        <span
          aria-hidden="true"
          className="bg-ink text-canvas grid size-10 place-items-center rounded-xl font-mono text-sm font-bold xl:hidden"
        >
          &gt;_
        </span>
      </Link>

      <nav aria-label="Main" className="flex flex-col gap-0.5">
        {MAIN.map((link) => {
          const active = isActive(pathname, link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? 'page' : undefined}
              title={link.label}
              className={cn(item, active && 'font-semibold')}
            >
              <Icon name={link.icon} className={cn('size-[26px]', active && 'stroke-[2.4]')} />
              <span className="hidden xl:inline">{link.label}</span>
            </Link>
          );
        })}
        <details className="group">
          <summary
            className={cn(item, 'cursor-pointer list-none [&::-webkit-details-marker]:hidden')}
          >
            <Icon name="menu" className="size-[26px]" />
            <span className="hidden xl:inline">More</span>
          </summary>
          <div className="bg-paper border-ink/10 absolute z-50 mt-1 ml-2 max-h-[60vh] w-64 overflow-y-auto rounded-2xl border p-2 shadow-xl">
            {menuGroups.map((group) => (
              <div key={group.title} className="py-1">
                <p className="text-ink-soft px-3 pt-2 pb-1 text-xs font-medium tracking-wide uppercase">
                  {group.title}
                </p>
                {group.links.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    className="hover:bg-ink/[0.06] block rounded-xl px-3 py-2 text-[15px]"
                  >
                    {l.label}
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </details>
        <button type="button" onClick={() => openCommandPalette()} title="Search" className={item}>
          <Icon name="search" className="size-[26px]" />
          <span className="hidden xl:inline">Search</span>
        </button>
      </nav>

      <Link
        href={ctaNav.href}
        className="press-buy rounded-pill mt-4 grid h-[52px] w-[52px] place-items-center text-[17px] font-bold xl:w-auto"
        title={ctaNav.label}
      >
        <Icon name="send" className="size-5 xl:hidden" />
        <span className="hidden xl:inline">{ctaNav.label}</span>
      </Link>

      <div className="mt-auto flex flex-col items-center gap-2 xl:items-stretch">
        <ThemeToggle className="self-center xl:self-start" />
        <a
          href={account ? PORTAL_URL : accountNav.href}
          className="rounded-pill hover:bg-ink/[0.07] flex items-center gap-3 p-2.5 transition-colors"
        >
          <span className="bg-ink/10 grid size-10 shrink-0 place-items-center rounded-full">
            <Icon name="user" className="size-5" />
          </span>
          <span className="hidden min-w-0 leading-tight xl:block">
            <span className="block truncate text-[15px] font-semibold">
              {account ? (account.name ?? 'My account') : 'Log in'}
            </span>
            <span className="text-ink-soft block truncate text-sm">
              {account ? (account.email ?? 'Dashboard') : 'Orders, downloads, skills'}
            </span>
          </span>
        </a>
      </div>
    </header>
  );
}
