'use client';

import {
  type AdminSkill,
  SKILL_CATEGORIES,
  type SkillCategory,
  type SkillStatus,
} from '@shimanto/types';
import {
  ActionButton,
  DataTable,
  EmptyState,
  ErrorState,
  FilterChips,
  LoadingState,
  Notice,
  PageHeader,
  SearchInput,
  Select,
  StatusBadge,
  formatDate,
} from '@shimanto/ui';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { SITE_URL } from '@/lib/config';
import { useApi } from '@/lib/use-api';
import { useDebounced } from '@/lib/use-paged';

const categoryLabel = (id: SkillCategory) => SKILL_CATEGORIES.find((c) => c.id === id)?.label ?? id;

export function SkillsView() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const status = (params.get('status') ?? '') as SkillStatus | '';
  const category = (params.get('category') ?? '') as SkillCategory | '';
  const [q, setQ] = useState(params.get('q') ?? '');
  const query = useDebounced(q);

  const search = new URLSearchParams(
    Object.entries({ status, category, q: query }).filter(([, v]) => v),
  ).toString();
  const { data, error, loading, reload } = useApi<AdminSkill[]>(
    `/v1/admin/skills${search ? `?${search}` : ''}`,
  );

  const setParam = (name: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    router.replace(`${pathname}?${next}`);
  };

  return (
    <>
      <PageHeader
        title="Skills"
        description="The free AI skills library on the site. Visitors give their email to download one."
        actions={
          <>
            <ActionButton variant="secondary" icon="external" href={`${SITE_URL}/skills`} external>
              View library
            </ActionButton>
            <ActionButton icon="plus" href="/skills/new">
              New skill
            </ActionButton>
          </>
        }
      />

      <Notice tone="info" className="mb-6">
        AI can add skills too: through the store MCP, ask it to create a skill, attach a zip and
        publish it (tools create_skill, upload_skill_file, set_skill_status).
      </Notice>

      <div className="mb-6 grid gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <SearchInput
            className="w-full sm:w-80"
            placeholder="Search name, summary or slug"
            aria-label="Search skills"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <Select
            aria-label="Category"
            value={category}
            onChange={(e) => setParam('category', e.target.value)}
            className="h-10 py-0"
          >
            <option value="">Every category</option>
            {SKILL_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </Select>
        </div>
        <FilterChips
          label="Skill status"
          value={status}
          onChange={(v) => setParam('status', v)}
          options={[
            { value: '', label: 'All' },
            { value: 'PUBLISHED', label: 'Published' },
            { value: 'DRAFT', label: 'Drafts' },
            { value: 'ARCHIVED', label: 'Archived' },
          ]}
        />
      </div>

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading && !data ? (
        <LoadingState rows={6} />
      ) : (
        <DataTable
          caption="Skills"
          rows={data ?? []}
          rowKey={(s) => s.id}
          rowHref={(s) => `/skills/${s.id}`}
          empty={
            <EmptyState
              spot="toolbox"
              title={status || category || query ? 'No skills found' : 'No skills yet'}
              description={
                status || category || query
                  ? 'Try a different filter or search.'
                  : 'Add the first one here, or ask your AI to add it through the MCP.'
              }
            />
          }
          columns={[
            {
              key: 'skill',
              header: 'Skill',
              cell: (s) => (
                <div className="max-w-[28rem] min-w-0">
                  <p className="truncate">
                    {s.name}
                    {s.featured && <span className="text-ink-soft text-sm"> · featured</span>}
                  </p>
                  <p className="text-ink-soft truncate text-sm">{s.summary}</p>
                </div>
              ),
            },
            {
              key: 'category',
              header: 'Category',
              hideOnMobile: true,
              cell: (s) => categoryLabel(s.category),
            },
            { key: 'status', header: 'Status', cell: (s) => <StatusBadge status={s.status} /> },
            {
              key: 'downloads',
              header: 'Downloads',
              hideOnMobile: true,
              cell: (s) => <span className="tabular-nums">{s.downloads}</span>,
            },
            {
              key: 'updated',
              header: 'Updated',
              hideOnMobile: true,
              cell: (s) => formatDate(s.updatedAt),
            },
          ]}
        />
      )}
    </>
  );
}
