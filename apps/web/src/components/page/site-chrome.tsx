'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

/** Pages that bring their own header and footer: ad landings (Content OS, ClientOS) and the bio
 * link page. */
const STANDALONE = ['/content-os', '/clientos', '/links'];

export function isStandalone(pathname: string | null): boolean {
  return (
    pathname !== null && STANDALONE.some((p) => pathname === p || pathname.startsWith(`${p}/`))
  );
}

/** Pages that keep only what finishes the task on phones: no header, no tab bar. */
const FOCUSED = ['/checkout'];

/**
 * The site's header, footer and backdrop, left out on standalone landing pages. With `focus`,
 * also hidden below md on focused pages (checkout), so the pay button owns the bottom of the screen.
 */
export function SiteChrome({ children, focus }: { children: ReactNode; focus?: boolean }) {
  const pathname = usePathname();
  if (isStandalone(pathname)) return null;
  if (focus && pathname !== null && FOCUSED.includes(pathname)) {
    return <div className="contents max-md:hidden">{children}</div>;
  }
  return children;
}
