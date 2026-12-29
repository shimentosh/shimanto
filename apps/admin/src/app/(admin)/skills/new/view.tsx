'use client';

import { PageHeader } from '@shimanto/ui';
import { useRouter } from 'next/navigation';
import { SkillForm } from '@/components/skill-form';

export function NewSkillView() {
  const router = useRouter();
  return (
    <>
      <PageHeader
        back={{ href: '/skills', label: 'Skills' }}
        title="New skill"
        description="Starts as a draft. Check its page, then publish it to the library."
      />
      <div className="max-w-3xl">
        <SkillForm onSaved={(s) => router.replace(`/skills/${s.id}?created=1`)} />
      </div>
    </>
  );
}
