import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SkillView } from './view';

export const metadata: Metadata = { title: 'Skill' };

export default function Page() {
  return (
    <Suspense>
      <SkillView />
    </Suspense>
  );
}
