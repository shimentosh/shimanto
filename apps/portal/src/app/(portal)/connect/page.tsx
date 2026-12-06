import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ConnectView } from './view';

export const metadata: Metadata = { title: 'Connect an app' };

export default function Page() {
  return (
    <Suspense>
      <ConnectView />
    </Suspense>
  );
}
