import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LeadView } from './view';

export const metadata: Metadata = { title: 'Lead' };

export default function Page() {
  return (
    <Suspense>
      <LeadView />
    </Suspense>
  );
}
