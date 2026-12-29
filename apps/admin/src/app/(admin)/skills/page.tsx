import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SkillsView } from './view';

export const metadata: Metadata = { title: 'Skills' };

export default function Page() {
  return (
    <Suspense>
      <SkillsView />
    </Suspense>
  );
}
