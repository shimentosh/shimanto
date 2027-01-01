'use client';

import { AppAccount, AppShell, type AppNavSection } from '@shimanto/ui';
import { SITE_URL } from '@/lib/config';
import { RequireCustomer, useSession } from '@/lib/session';

const nav: AppNavSection[] = [
  {
    items: [
      { label: 'Overview', href: '/', icon: 'home' },
      { label: 'Orders', href: '/orders', icon: 'receipt' },
      { label: 'My products', href: '/products', icon: 'box' },
      { label: 'Downloads', href: '/downloads', icon: 'download' },
      { label: 'Support', href: '/support', icon: 'chat' },
    ],
  },
  {
    title: 'Free for you',
    items: [
      { label: 'AI skills', href: `${SITE_URL}/skills`, icon: 'spark' },
      { label: 'Free tools', href: `${SITE_URL}/tools`, icon: 'wrench' },
      { label: 'Playbooks', href: `${SITE_URL}/playbooks`, icon: 'book' },
    ],
  },
  {
    title: 'Account',
    items: [
      { label: 'Profile', href: '/account', icon: 'user' },
      { label: 'Security', href: '/account/security', icon: 'lock' },
      { label: 'GitHub', href: '/account/github', icon: 'github' },
    ],
  },
];

/** The bar along the bottom on phones. */
const tabs = [
  { label: 'Home', href: '/', icon: 'home' },
  { label: 'Products', href: '/products', icon: 'box' },
  { label: 'Downloads', href: '/downloads', icon: 'download' },
  { label: 'Support', href: '/support', icon: 'chat' },
  { label: 'Account', href: '/account', icon: 'user' },
] satisfies AppNavSection['items'];

function Shell({ children }: { children: React.ReactNode }) {
  const { me, signOut } = useSession();
  return (
    <AppShell
      brand={{ name: 'Shimanto', area: 'My account', href: '/' }}
      nav={nav}
      tabs={tabs}
      account={
        me && (
          <AppAccount
            name={me.name}
            email={me.email}
            href="/account"
            onSignOut={() => void signOut()}
          />
        )
      }
      footer={
        <div className="grid gap-2 px-3 text-sm font-medium">
          {me?.adminUrl && (
            <>
              <a
                href={me.adminUrl}
                target="_blank"
                rel="noreferrer"
                className="text-ink-soft hover:text-ink"
              >
                Admin panel ↗
              </a>
              <a
                href={`${me.adminUrl}/settings`}
                target="_blank"
                rel="noreferrer"
                className="text-ink-soft hover:text-ink"
              >
                Store settings ↗
              </a>
            </>
          )}
          <a href={`${SITE_URL}/products`} className="text-ink-soft hover:text-ink">
            Browse the store →
          </a>
        </div>
      }
    >
      {children}
    </AppShell>
  );
}

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireCustomer>
      <Shell>{children}</Shell>
    </RequireCustomer>
  );
}
