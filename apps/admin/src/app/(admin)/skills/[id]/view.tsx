'use client';

import type { AdminSkill } from '@shimanto/types';
import {
  ActionButton,
  ConfirmDialog,
  CopyButton,
  ErrorState,
  LoadingState,
  Notice,
  PageHeader,
  StatusBadge,
  formatDate,
} from '@shimanto/ui';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { SkillForm } from '@/components/skill-form';
import { api } from '@/lib/api';
import { SITE_URL } from '@/lib/config';
import { useAction } from '@/lib/use-action';
import { useApi } from '@/lib/use-api';

export function SkillView() {
  const { id } = useParams<{ id: string }>();
  const params = useSearchParams();
  const created = params.get('created') === '1';
  const router = useRouter();
  const {
    data: skill,
    error,
    loading,
    reload,
    setData,
  } = useApi<AdminSkill>(`/v1/admin/skills/${id}`);
  const action = useAction();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [formKey, setFormKey] = useState(0);

  if (loading && !skill) return <LoadingState rows={8} />;
  if (error || !skill)
    return <ErrorState title="Skill not found" message={error ?? undefined} onRetry={reload} />;

  const url = `${SITE_URL}/skills/${skill.slug}`;

  const setStatus = async (kind: 'publish' | 'unpublish' | 'archive') => {
    const res = await action.run(
      () => api.post<AdminSkill>(`/v1/admin/skills/${skill.id}/${kind}`),
      {
        key: kind,
        success:
          kind === 'publish'
            ? 'Published: it’s in the library now.'
            : kind === 'archive'
              ? 'Archived: off the site.'
              : 'Back to draft: off the site.',
      },
    );
    if (res) {
      setData(res);
      setFormKey((k) => k + 1);
    }
  };

  return (
    <>
      <PageHeader
        back={{ href: '/skills', label: 'Skills' }}
        eyebrow={
          <>
            <StatusBadge status={skill.status} />
            <span>
              {skill.downloads} download{skill.downloads === 1 ? '' : 's'}
              {skill.publishedAt && ` · published ${formatDate(skill.publishedAt)}`}
            </span>
          </>
        }
        title={skill.name}
        actions={
          <>
            {skill.status === 'PUBLISHED' && (
              <ActionButton size="sm" variant="secondary" icon="external" href={url} external>
                View on site
              </ActionButton>
            )}
            {skill.status !== 'PUBLISHED' && (
              <ActionButton
                size="sm"
                loading={action.isBusy('publish')}
                onClick={() => void setStatus('publish')}
              >
                Publish
              </ActionButton>
            )}
            {skill.status === 'PUBLISHED' && (
              <ActionButton
                size="sm"
                variant="secondary"
                loading={action.isBusy('unpublish')}
                onClick={() => void setStatus('unpublish')}
              >
                Unpublish
              </ActionButton>
            )}
            {skill.status !== 'ARCHIVED' && (
              <ActionButton
                size="sm"
                variant="ghost"
                loading={action.isBusy('archive')}
                onClick={() => void setStatus('archive')}
              >
                Archive
              </ActionButton>
            )}
            <ActionButton
              size="sm"
              variant="ghost"
              icon="trash"
              onClick={() => setConfirmDelete(true)}
            >
              Delete
            </ActionButton>
          </>
        }
      />
      <div className="mb-6 grid gap-3">
        {skill.status === 'PUBLISHED' && (
          <div className="ring-ink/10 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl p-4 ring-1">
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-medium">Share link</p>
              <p className="text-ink-soft text-sm">
                Visitors enter their email here to get the skill. Add utm_source to see which posts
                bring signups.
              </p>
              <code className="text-ink-soft mt-1 block truncate font-mono text-[13px]">{url}</code>
            </div>
            <CopyButton value={url} label="Copy" />
          </div>
        )}
        {created && !action.success && !action.error && (
          <Notice tone="success">Skill saved as a draft. Check it, then publish it.</Notice>
        )}
        {action.error && <Notice tone="danger">{action.error}</Notice>}
        {action.success && <Notice tone="success">{action.success}</Notice>}
      </div>
      <div className="max-w-3xl">
        <SkillForm
          key={formKey}
          skill={skill}
          onSaved={(saved) => {
            setData(saved);
            setFormKey((k) => k + 1);
          }}
        />
      </div>
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`Delete “${skill.name}”?`}
        description="This can’t be undone, and its download count goes with it. Archive it instead to keep it off the site."
        confirmLabel="Delete skill"
        tone="danger"
        onConfirm={async () => {
          const ok = await action.run(
            () => api.delete(`/v1/admin/skills/${skill.id}`).then(() => true),
            { key: 'delete' },
          );
          if (ok) router.replace('/skills');
        }}
      />
    </>
  );
}
