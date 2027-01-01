'use client';

import { type AdminArticle, BLOG_CATEGORIES } from '@shimanto/types';
import {
  ActionButton,
  Checkbox,
  EmptyState,
  ErrorState,
  Field,
  FileDrop,
  Input,
  LoadingState,
  Notice,
  PageHeader,
  Select,
  StatusBadge,
  Textarea,
  formatDate,
} from '@shimanto/ui';
import { type FormEvent, useState } from 'react';
import { api } from '@/lib/api';
import { SITE_URL } from '@/lib/config';
import { useAction } from '@/lib/use-action';
import { useApi } from '@/lib/use-api';

const IMAGE_TYPES = 'image/png,image/jpeg,image/webp,image/avif';

interface Draft {
  id?: string;
  title: string;
  slug: string;
  summary: string;
  category: (typeof BLOG_CATEGORIES)[number];
  tags: string;
  body: string;
  featured: boolean;
  when: string;
}

const blank: Draft = {
  title: '',
  slug: '',
  summary: '',
  category: 'Founder notes',
  tags: '',
  body: '',
  featured: false,
  when: '',
};

/** "my-first-post" from "My first post!". */
const slugify = (title: string) =>
  title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);

/** "2026-10-09T12:00" for the date box, in this browser's time. */
const toLocal = (iso: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};

/**
 * Articles: blog posts written here (or by a bot through the MCP), in light markdown. Published
 * ones appear on /blog, in the RSS feed and on the home timeline.
 */
export function ArticlesView() {
  const { data, error, loading, reload } = useApi<AdminArticle[]>('/v1/admin/articles');
  const action = useAction();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [cover, setCover] = useState<File | null>(null);
  const f = action.fields;

  const open = (a?: AdminArticle) => {
    setCover(null);
    setDraft(
      a
        ? {
            id: a.id,
            title: a.title,
            slug: a.slug,
            summary: a.summary,
            category: a.category,
            tags: a.tags.join(', '),
            body: a.body,
            featured: a.featured,
            when: toLocal(a.publishedAt),
          }
        : blank,
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const save = async (event: FormEvent<HTMLFormElement>, status: 'DRAFT' | 'PUBLISHED') => {
    event.preventDefault();
    if (!draft) return;
    const saved = await action.run(
      async () => {
        let coverId: string | undefined;
        if (cover) {
          const media = new FormData();
          media.set('file', cover);
          media.set('alt', draft.title);
          media.set('visibility', 'public');
          coverId = (await api.upload<{ id: string }>('/v1/admin/media', media)).id;
        }
        const body = {
          title: draft.title,
          slug: draft.slug || slugify(draft.title),
          summary: draft.summary,
          category: draft.category,
          tags: draft.tags
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
          body: draft.body,
          featured: draft.featured,
          status,
          publishedAt: draft.when ? new Date(draft.when).toISOString() : undefined,
          ...(coverId && { coverId }),
        };
        return draft.id
          ? api.patch<AdminArticle>(`/v1/admin/articles/${draft.id}`, body)
          : api.post<AdminArticle>('/v1/admin/articles', body);
      },
      { key: 'save', success: status === 'PUBLISHED' ? 'Published on the blog.' : 'Saved.' },
    );
    if (saved) {
      setDraft(null);
      setCover(null);
      reload();
    }
  };

  const remove = async (a: AdminArticle) => {
    if (!window.confirm(`Delete “${a.title}” for good?`)) return;
    if (
      await action.run(() => api.delete(`/v1/admin/articles/${a.id}`), {
        key: a.id,
        success: 'Deleted.',
      })
    ) {
      reload();
    }
  };

  return (
    <>
      <PageHeader
        title="Articles"
        description="Blog posts in markdown. Published ones show on /blog, the RSS feed and the home timeline."
        actions={
          <>
            <ActionButton variant="secondary" icon="external" href={`${SITE_URL}/blog`} external>
              View blog
            </ActionButton>
            {!draft && (
              <ActionButton icon="plus" onClick={() => open()}>
                New article
              </ActionButton>
            )}
          </>
        }
      />

      <Notice tone="info" className="mb-6">
        Your bot can write them too: through the store MCP, ask it to write an article (tool
        write_article). Headings are “## ”, lists “- ”, quotes “&gt; ”, links [text](https://…).
      </Notice>

      {action.error && (
        <Notice tone="danger" className="mb-6">
          {action.error}
        </Notice>
      )}
      {action.success && (
        <Notice tone="success" className="mb-6">
          {action.success}
        </Notice>
      )}

      {draft && (
        <form
          onSubmit={(e) => save(e, 'PUBLISHED')}
          className="border-ink/10 rounded-card mb-10 grid gap-4 border p-5"
          aria-label={draft.id ? 'Edit article' : 'New article'}
        >
          <Field label="Title" error={f.title}>
            {(p) => (
              <Input
                {...p}
                required
                maxLength={160}
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              />
            )}
          </Field>
          <div className="grid gap-4 md:grid-cols-2">
            <Field
              label="Address"
              hint={`${SITE_URL}/blog/${draft.slug || slugify(draft.title) || '…'}`}
              error={f.slug}
            >
              {(p) => (
                <Input
                  {...p}
                  value={draft.slug}
                  placeholder={slugify(draft.title) || 'my-article'}
                  onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                />
              )}
            </Field>
            <Field label="Category" error={f.category}>
              {(p) => (
                <Select
                  {...p}
                  value={draft.category}
                  onChange={(e) =>
                    setDraft({ ...draft, category: e.target.value as Draft['category'] })
                  }
                >
                  {BLOG_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
          </div>
          <Field label="Summary" hint="One or two lines under the title." error={f.summary}>
            {(p) => (
              <Textarea
                {...p}
                rows={2}
                required
                maxLength={320}
                value={draft.summary}
                onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
              />
            )}
          </Field>
          <Field label="Article (markdown)" error={f.body} hint={`${draft.body.length} characters`}>
            {(p) => (
              <Textarea
                {...p}
                rows={18}
                required
                value={draft.body}
                onChange={(e) => setDraft({ ...draft, body: e.target.value })}
                className="font-mono text-sm"
              />
            )}
          </Field>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Tags" hint="Separated by commas." error={f.tags}>
              {(p) => (
                <Input
                  {...p}
                  value={draft.tags}
                  onChange={(e) => setDraft({ ...draft, tags: e.target.value })}
                />
              )}
            </Field>
            <Field
              label="Date (optional)"
              hint="Empty is now. A past date places it there."
              error={f.publishedAt}
            >
              {(p) => (
                <Input
                  {...p}
                  type="datetime-local"
                  value={draft.when}
                  onChange={(e) => setDraft({ ...draft, when: e.target.value })}
                />
              )}
            </Field>
          </div>
          <div>
            <p className="mb-1.5 text-[15px] font-medium">Cover picture (optional)</p>
            <FileDrop
              accept={IMAGE_TYPES}
              file={cover}
              onFile={setCover}
              hint="1600×900 works best. PNG, JPEG, WebP or AVIF"
            />
          </div>
          <Checkbox
            label="Feature it at the top of the blog"
            checked={draft.featured}
            onChange={(e) => setDraft({ ...draft, featured: e.target.checked })}
          />
          <div className="flex flex-wrap gap-3">
            <ActionButton type="submit" icon="send" loading={action.isBusy('save')}>
              Publish
            </ActionButton>
            <ActionButton
              type="button"
              variant="secondary"
              disabled={action.isBusy('save')}
              onClick={(e) => save(e as unknown as FormEvent<HTMLFormElement>, 'DRAFT')}
            >
              Save as draft
            </ActionButton>
            <ActionButton type="button" variant="ghost" onClick={() => setDraft(null)}>
              Cancel
            </ActionButton>
          </div>
        </form>
      )}

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading && !data ? (
        <LoadingState rows={4} />
      ) : !data?.length ? (
        <EmptyState
          spot="toolbox"
          title="No articles yet"
          description="Write the first one, or ask your bot to write it through the MCP."
        />
      ) : (
        <ul className="grid gap-3">
          {data.map((a) => (
            <li key={a.id} className="border-ink/10 rounded-card border p-4">
              <div className="text-ink-soft flex flex-wrap items-center gap-2 text-sm">
                <StatusBadge status={a.status} />
                {a.featured && <span className="font-medium">Featured</span>}
                <span>{a.category}</span>
                <span>· {a.publishedAt ? formatDate(a.publishedAt) : 'Not published'}</span>
              </div>
              <p className="mt-2 font-medium">{a.title}</p>
              <p className="text-ink-soft mt-1 text-sm">{a.summary}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <ActionButton size="sm" variant="secondary" onClick={() => open(a)}>
                  Edit
                </ActionButton>
                {a.status === 'PUBLISHED' && (
                  <ActionButton
                    size="sm"
                    variant="secondary"
                    icon="external"
                    href={`${SITE_URL}/blog/${a.slug}`}
                    external
                  >
                    View
                  </ActionButton>
                )}
                <ActionButton size="sm" variant="danger" onClick={() => remove(a)}>
                  Delete
                </ActionButton>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
