'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  type ReactNode,
  Suspense,
  lazy,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { cn } from '../lib/cn';
import { usePrefersReducedMotion } from '../lib/hooks';
import { Icon, type IconName } from './art/icon';
import { openCommandPalette, preloadCommandPalette } from './command-palette';
import { LocaleSwitch } from './locale-switch';
import { type NavGroup, type NavLink, isActivePath } from './nav-types';
import { ThemeToggle } from './theme';

// Radix Dialog + the sheet only load when the menu is first wanted.
const loadMenuSheet = () => import('./menu-sheet');
const MenuSheet = lazy(() => loadMenuSheet().then((m) => ({ default: m.MenuSheet })));

const noop = () => () => {};
/** "⌘" on Apple devices, "Ctrl" elsewhere (and on the server, until hydration). */
function useModKey(): string {
  return useSyncExternalStore(
    noop,
    () => (/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl'),
    () => 'Ctrl',
  );
}

export interface FloatingNavProps {
  /** Wordmark / home link content. */
  logo: ReactNode;
  homeHref?: string;
  links: NavLink[];
  groups: NavGroup[];
  cta: { href: string; label: string };
  /** Sign-in link (e.g. the customer portal), shown as an icon + label before the CTA. */
  account?: { href: string; label: string };
  /** Show `account` in the bar. When false it only appears in the menu. */
  showAccount?: boolean;
  /**
   * Swaps the sign-in link for the account once signed in. `url` answers
   * `{ signedIn, name, email }` (sent with credentials); `href` is where the signed-in button goes.
   */
  session?: { url: string; href: string; label?: string };
  /** Hide on scroll-down, return on scroll-up. Off by default: the nav stays in view. */
  autoHide?: boolean;
  /**
   * Phone tab bar: up to four destinations, plus a fifth "More" tab that opens the menu. When set,
   * the header's own menu button is hidden below md (the tab bar replaces it).
   */
  tabs?: Array<{ href: string; label: string; icon: IconName }>;
  /** Show the EN / বাংলা switch in the menu. Turn off until the /bn pages exist. */
  showLocaleSwitch?: boolean;
}

export type SignedIn = { name: string | null; email: string | null };
const SESSION_KEY = 'sx:session';

// The last known sign-in, kept in localStorage so a reload shows the right button straight away.
// A small store so components read it with useSyncExternalStore (no setState inside effects).
let sessionSnapshot: string | null | undefined;
const sessionListeners = new Set<() => void>();
function readSession(): string | null {
  if (sessionSnapshot === undefined) {
    try {
      sessionSnapshot = localStorage.getItem(SESSION_KEY);
    } catch {
      sessionSnapshot = null;
    }
  }
  return sessionSnapshot;
}
function writeSession(value: string | null) {
  if (value === readSession()) return;
  sessionSnapshot = value;
  try {
    if (value) localStorage.setItem(SESSION_KEY, value);
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    // Storage blocked: the in-memory copy still works for this visit.
  }
  sessionListeners.forEach((fn) => fn());
}
function subscribeSession(fn: () => void) {
  sessionListeners.add(fn);
  return () => {
    sessionListeners.delete(fn);
  };
}

/**
 * Who is signed in (the header's answer, shared with the rest of the page): the cached answer at
 * once, then the API's. Null if nobody. `url` is the API's customer session endpoint.
 */
export function useSignedIn(url: string | undefined): SignedIn | null {
  const raw = useSyncExternalStore(subscribeSession, readSession, () => null);
  useEffect(() => {
    if (!url) return;
    const ctrl = new AbortController();
    fetch(url, { credentials: 'include', signal: ctrl.signal, cache: 'no-store' })
      .then((r) => (r.ok ? (r.json() as Promise<{ signedIn?: boolean } & SignedIn>) : null))
      .then((data) => {
        // An older API without this endpoint, or a hiccup: keep what we had.
        if (!data || typeof data.signedIn !== 'boolean') return;
        writeSession(
          data.signedIn
            ? JSON.stringify({ name: data.name ?? null, email: data.email ?? null })
            : null,
        );
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, [url]);
  if (!url || !raw) return null;
  try {
    return JSON.parse(raw) as SignedIn;
  } catch {
    return null;
  }
}

function initialOf(who: SignedIn): string {
  const source = who.name?.trim() || who.email?.trim() || '';
  return (source[0] ?? '·').toUpperCase();
}

export type NavVisibility = { hidden: boolean; compact: boolean };

/**
 * Pure scroll → nav state. Compact past 24px. Hides when scrolling down past 160px and shows
 * again on any scroll up. Moves under 6px are ignored as jitter.
 */
export function nextNavState(prevY: number, y: number, prev: NavVisibility): NavVisibility {
  const compact = y > 24;
  const delta = y - prevY;
  if (Math.abs(delta) < 6) return { ...prev, compact };
  return { compact, hidden: delta > 0 && y > 160 };
}

/**
 * Site header: a full-width bar with the logo, primary links, search, theme, the menu button and a
 * small CTA. It gains a hairline and a translucent background once the page scrolls, and always
 * stays in view. With `autoHide` it hides on scroll-down and returns on scroll-up (never under
 * reduced motion or while it has focus).
 */
export function FloatingNav({
  logo,
  homeHref = '/',
  links,
  groups,
  cta,
  account,
  showAccount = true,
  session,
  autoHide = false,
  tabs,
  showLocaleSwitch = true,
}: FloatingNavProps) {
  const pathname = usePathname() ?? '/';
  const reduced = usePrefersReducedMotion();
  const [state, setState] = useState<NavVisibility>({ hidden: false, compact: false });
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const lastY = useRef(0);
  const menuButton = useRef<HTMLButtonElement>(null);
  const moreButton = useRef<HTMLButtonElement>(null);
  const [openedFromTabs, setOpenedFromTabs] = useState(false);
  const modKey = useModKey();
  const who = useSignedIn(session?.url);
  const accountLink =
    who && session ? { href: session.href, label: session.label ?? 'My account' } : account;

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = window.scrollY;
        setState((prev) => nextNavState(lastY.current, y, prev));
        lastY.current = y;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const hidden = autoHide && state.hidden && !reduced && !focusWithin && !menuOpen;

  return (
    <>
      <header
        onFocus={() => setFocusWithin(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusWithin(false);
        }}
        className={cn(
          // Frosted glass: the page shows through, blurred. A touch more solid once scrolled.
          'fixed inset-x-0 top-0 z-50 border-b backdrop-blur-xl backdrop-saturate-150 transition-[transform,background-color,border-color,box-shadow] duration-300',
          state.compact
            ? 'bg-canvas/70 border-ink/10 shadow-[0_10px_30px_-18px_rgb(0_0_0/0.45)]'
            : 'bg-canvas/40 border-transparent',
          hidden && '-translate-y-full',
        )}
      >
        <div className="max-w-site mx-auto flex h-16 items-center justify-between gap-6 px-5 md:px-8">
          <Link
            href={homeHref}
            className="group flex items-center text-lg font-semibold tracking-tight"
          >
            {logo}
          </Link>

          <nav aria-label="Primary" className="hidden md:block">
            <ul className="flex items-center gap-4 lg:gap-7">
              {links.map((link) => {
                const active = isActivePath(pathname, link.href);
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'text-[15px] font-medium underline-offset-[6px] transition-colors',
                        active ? 'text-ink underline decoration-2' : 'text-ink-soft hover:text-ink',
                      )}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={openCommandPalette}
              onPointerEnter={preloadCommandPalette}
              onFocus={preloadCommandPalette}
              title={`Search (${modKey}K)`}
              className="hover:bg-ink/5 grid size-10 place-items-center rounded-full"
            >
              <span className="sr-only">Search (Ctrl or Command + K)</span>
              <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden="true">
                <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
                <path
                  d="m16 16 4 4"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </button>
            <ThemeToggle className="hover:bg-ink/5 hidden sm:grid" />
            <button
              ref={menuButton}
              type="button"
              onClick={() => {
                setOpenedFromTabs(false);
                setMenuMounted(true);
                setMenuOpen(true);
              }}
              onPointerEnter={() => void loadMenuSheet()}
              onFocus={() => void loadMenuSheet()}
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              className={cn(
                'hover:bg-ink/5 size-10 place-items-center rounded-full',
                tabs ? 'hidden md:grid' : 'grid',
              )}
            >
              <span className="sr-only">Open menu</span>
              <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
                <path
                  d="M4 8h16M4 16h16"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </button>
            {accountLink && showAccount && (
              <a
                href={accountLink.href}
                title={who ? (who.name ?? who.email ?? accountLink.label) : undefined}
                className="hover:bg-ink/5 rounded-pill ml-1 inline-flex h-10 items-center gap-2 px-2.5 text-[15px] font-medium lg:px-3.5"
              >
                {who ? (
                  <span
                    aria-hidden="true"
                    className="bg-ink text-paper grid size-7 place-items-center rounded-full text-[13px] font-semibold"
                  >
                    {initialOf(who)}
                  </span>
                ) : (
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden="true">
                    <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.8" />
                    <path
                      d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
                <span className="sr-only lg:not-sr-only">{accountLink.label}</span>
              </a>
            )}
            <Link
              href={cta.href}
              className="press-ink rounded-pill ml-2 hidden px-4 py-2 text-sm font-medium sm:inline-flex"
            >
              {cta.label}
            </Link>
          </div>
        </div>

        {menuMounted && (
          <Suspense fallback={null}>
            <MenuSheet
              open={menuOpen}
              onOpenChange={setMenuOpen}
              returnFocusRef={openedFromTabs ? moreButton : menuButton}
              primary={[
                ...links,
                { href: cta.href, label: cta.label },
                ...(accountLink ? [accountLink] : []),
              ]}
              groups={groups}
              footer={
                <>
                  {showLocaleSwitch && <LocaleSwitch />}
                  <ThemeToggle className="border-ink/15 border" />
                </>
              }
            />
          </Suspense>
        )}
      </header>

      {/* Outside the header: its backdrop-filter would otherwise trap position:fixed. */}
      {tabs && tabs.length > 0 && (
        <nav
          aria-label="Quick links"
          className="fixed inset-x-0 bottom-0 z-50 md:hidden print:hidden"
        >
          <div className="bg-canvas/85 border-ink/10 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur-xl">
            <ul className="mx-auto grid max-w-md grid-cols-5 px-2">
              {tabs.slice(0, 4).map((tab) => {
                const active = isActivePath(pathname, tab.href);
                return (
                  <li key={tab.href}>
                    <Link
                      href={tab.href}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex flex-col items-center gap-1 py-2 text-[11px] font-medium transition-[color,transform] duration-200 active:scale-95',
                        active ? 'text-ink' : 'text-ink-soft',
                      )}
                    >
                      <span
                        className={cn(
                          'rounded-pill grid h-7 w-12 place-items-center transition-colors duration-200',
                          active && 'bg-ink/10',
                        )}
                      >
                        <Icon name={tab.icon} className="size-5" />
                      </span>
                      {tab.label}
                    </Link>
                  </li>
                );
              })}
              <li>
                <button
                  ref={moreButton}
                  type="button"
                  onClick={() => {
                    setOpenedFromTabs(true);
                    setMenuMounted(true);
                    setMenuOpen(true);
                  }}
                  onPointerDown={() => void loadMenuSheet()}
                  aria-haspopup="dialog"
                  aria-expanded={menuOpen}
                  className={cn(
                    'flex w-full flex-col items-center gap-1 py-2 text-[11px] font-medium transition-[color,transform] duration-200 active:scale-95',
                    menuOpen ? 'text-ink' : 'text-ink-soft',
                  )}
                >
                  <span
                    className={cn(
                      'rounded-pill grid h-7 w-12 place-items-center transition-colors duration-200',
                      menuOpen && 'bg-ink/10',
                    )}
                  >
                    <Icon name="menu" className="size-5" />
                  </span>
                  More
                </button>
              </li>
            </ul>
          </div>
        </nav>
      )}
    </>
  );
}
