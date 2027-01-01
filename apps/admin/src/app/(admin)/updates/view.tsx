'use client';

import { type AdminUpdate, UPDATE_MAX_LENGTH } from '@shimanto/types';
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
const empty = { body: '', link: '', linkLabel: '', when: '', pinned: false };

/** "2026-10-09T12:00" from the date box, as an ISO time with this browser's offset. */
const toIso = (local: string) => (local ? new Date(local).toISOString() : undefined);

/**
 * Updates: short posts on the home page's timeline, like tweets. Each carries its date, so the
 * timeline shows when every launch, push and idea happened. A bot can post them through the MCP.
 */
export function UpdatesView() {
  const { data, error, loading, reload } = useApi<AdminUpdate[]>('/v1/admin/updates');
  const action = useAction();
  const [form, setForm] = useState(empty);
  const [image, setImage] = useState<File | null>(null);
  /** The post a new update continues, as the next part of its thread. */
  const [replyTo, setReplyTo] = useState<AdminUpdate | null>(null);
  const f = action.fields;
  const heads = data?.filter((u) => !u.parentId) ?? [];
  const repliesOf = (id: string) =>
    (data ?? [])
      .filter((u) => u.parentId === id)
      .sort((a, b) => (a.publishedAt ?? a.createdAt).localeCompare(b.publishedAt ?? b.createdAt));

  const post = async (event: FormEvent<HTMLFormElement>, draft = false) => {
    event.preventDefault();
    const saved = await action.run(
      async () => {
        let imageId: string | undefined;
        if (image) {
          const data = new FormData();
          data.set('file', image);
          data.set('alt', form.linkLabel || form.body.slice(0, 120));
          data.set('visibility', 'public');
          imageId = (await api.upload<{ id: string }>('/v1/admin/media', data)).id;
        }
        return api.post<AdminUpdate>('/v1/admin/updates', {
          body: form.body,
          link: form.link || undefined,
          linkLabel: form.linkLabel || undefined,
          imageId,
          pinned: replyTo ? false : form.pinned,
          status: draft ? 'DRAFT' : 'PUBLISHED',
          publishedAt: toIso(form.when),
          parentId: replyTo?.id,
        });
      },
      {
        key: 'post',
        success: draft
          ? 'Saved as a draft.'
          : replyTo
            ? 'Added to the thread.'
            : 'Posted to the timeline.',
      },
    );
    if (saved) {
      setForm(empty);
      setImage(null);
      setReplyTo(null);
      reload();
    }
  };

  const change = async (u: AdminUpdate, body: Partial<AdminUpdate>, success: string) => {
    if (
      await action.run(() => api.patch(`/v1/admin/updates/${u.id}`, body), { key: u.id, success })
    ) {
      reload();
    }
  };
  const remove = async (u: AdminUpdate) => {
    if (!window.confirm('Delete this update for good? A thread’s later parts go with it.')) return;
    if (
      await action.run(() => api.delete(`/v1/admin/updates/${u.id}`), {
        key: u.id,
        success: 'Deleted.',
      })
    ) {
      reload();
    }
  };

  return (
    <>
      <PageHeader
        title="Updates"
        description="Short posts on the home page timeline, each with its date: launches, pushes, ideas."
        actions={
          <ActionButton variant="secondary" icon="external" href={`${SITE_URL}/`} external>
            View timeline
          </ActionButton>
        }
      />

      <Notice tone="info" className="mb-6">
        Your bot can post too: through the store MCP, ask it to post an update (tool post_update). A
        past date logs earlier work in its place on the timeline.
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

      <form
        onSubmit={(e) => post(e)}
        className="border-ink/10 rounded-card mb-10 grid gap-4 border p-5"
        aria-label="New update"
      >
        {replyTo && (
          <div className="bg-ink/[0.04] flex items-start justify-between gap-3 rounded-xl p-3 text-sm">
            <p className="min-w-0">
              <span className="font-medium">Continuing the thread:</span>{' '}
              <span className="text-ink-soft line-clamp-2">{replyTo.body}</span>
            </p>
            <ActionButton size="sm" variant="secondary" onClick={() => setReplyTo(null)}>
              Cancel
            </ActionButton>
          </div>
        )}
        <Field
          label="What’s new?"
          error={f.body}
          hint={`${form.body.length} / ${UPDATE_MAX_LENGTH}`}
        >
          {(p) => (
            <Textarea
              {...p}
              rows={4}
              required
              maxLength={UPDATE_MAX_LENGTH}
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
              placeholder="What did you ship, launch or learn today?"
            />
          )}
        </Field>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Link (optional)" error={f.link}>
            {(p) => (
              <Input
                {...p}
                type="url"
                value={form.link}
                onChange={(e) => setForm({ ...form, link: e.target.value })}
                placeholder="https://shimanto.xyz/tools/scalekit"
              />
            )}
          </Field>
          <Field label="Link title (optional)" error={f.linkLabel}>
            {(p) => (
              <Input
                {...p}
                value={form.linkLabel}
                onChange={(e) => setForm({ ...form, linkLabel: e.target.value })}
                placeholder="What the link is"
              />
            )}
          </Field>
          <Field
            label="Date (optional)"
            hint="Leave empty for now. Pick a past date to log earlier work."
            error={f.publishedAt}
          >
            {(p) => (
              <Input
                {...p}
                type="datetime-local"
                value={form.when}
                onChange={(e) => setForm({ ...form, when: e.target.value })}
              />
            )}
          </Field>
          <div>
            <p className="mb-1.5 text-[15px] font-medium">Picture (optional)</p>
            <FileDrop
              accept={IMAGE_TYPES}
              file={image}
              onFile={setImage}
              hint="PNG, JPEG, WebP or AVIF"
            />
          </div>
        </div>
        {!replyTo && (
          <Checkbox
            label="Pin to the top of the timeline"
            checked={form.pinned}
            onChange={(e) => setForm({ ...form, pinned: e.target.checked })}
          />
        )}
        <div className="flex flex-wrap gap-3">
          <ActionButton type="submit" icon="send" loading={action.isBusy('post')}>
            {replyTo ? 'Add to thread' : 'Post'}
          </ActionButton>
          <ActionButton
            type="button"
            variant="secondary"
            disabled={!form.body.trim() || action.isBusy('post')}
            onClick={(e) => post(e as unknown as FormEvent<HTMLFormElement>, true)}
          >
            Save draft
          </ActionButton>
        </div>
      </form>

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading && !data ? (
        <LoadingState rows={4} />
      ) : !heads.length ? (
        <EmptyState
          spot="toolbox"
          title="No updates yet"
          description="Post the first one above, or ask your bot to post it through the MCP."
        />
      ) : (
        <ul className="grid gap-3">
          {heads.map((u) => (
            <li key={u.id} className="border-ink/10 rounded-card border p-4">
              <div className="text-ink-soft flex flex-wrap items-center gap-2 text-sm">
                <StatusBadge status={u.status} />
                {u.pinned && <span className="font-medium">Pinned</span>}
                <span>{u.publishedAt ? formatDate(u.publishedAt) : 'Not posted'}</span>
              </div>
              <p className="mt-2 whitespace-pre-wrap">{u.body}</p>
              {u.link && (
                <a
                  href={u.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink-soft mt-1 block truncate text-sm underline"
                >
                  {u.linkLabel || u.link}
                </a>
              )}
              {u.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={u.image.url}
                  alt={u.image.alt ?? ''}
                  className="mt-3 max-h-48 rounded-xl"
                />
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <ActionButton
                  size="sm"
                  variant="secondary"
                  loading={action.isBusy(u.id)}
                  onClick={() =>
                    change(
                      u,
                      { status: u.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED' },
                      u.status === 'PUBLISHED' ? 'Hidden from the site.' : 'Posted.',
                    )
                  }
                >
                  {u.status === 'PUBLISHED' ? 'Unpublish' : 'Post now'}
                </ActionButton>
                <ActionButton
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    change(u, { pinned: !u.pinned }, u.pinned ? 'Unpinned.' : 'Pinned.')
                  }
                >
                  {u.pinned ? 'Unpin' : 'Pin'}
                </ActionButton>
                <ActionButton
                  size="sm"
                  variant="secondary"
                  icon="plus"
                  onClick={() => {
                    setReplyTo(u);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  Continue thread
                </ActionButton>
                <ActionButton size="sm" variant="danger" onClick={() => remove(u)}>
                  Delete
                </ActionButton>
              </div>
              {repliesOf(u.id).length > 0 && (
                <ol className="border-ink/15 mt-4 grid gap-3 border-l-2 pl-4">
                  {repliesOf(u.id).map((r) => (
                    <li key={r.id}>
                      <div className="text-ink-soft flex flex-wrap items-center gap-2 text-sm">
                        <StatusBadge status={r.status} />
                        <span>{r.publishedAt ? formatDate(r.publishedAt) : 'Not posted'}</span>
                      </div>
                      <p className="mt-1 whitespace-pre-wrap">{r.body}</p>
                      {r.link && (
                        <a
                          href={r.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-ink-soft mt-1 block truncate text-sm underline"
                        >
                          {r.linkLabel || r.link}
                        </a>
                      )}
                      <div className="mt-2 flex flex-wrap gap-2">
                        <ActionButton
                          size="sm"
                          variant="secondary"
                          loading={action.isBusy(r.id)}
                          onClick={() =>
                            change(
                              r,
                              { status: r.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED' },
                              r.status === 'PUBLISHED' ? 'Hidden from the site.' : 'Posted.',
                            )
                          }
                        >
                          {r.status === 'PUBLISHED' ? 'Unpublish' : 'Post now'}
                        </ActionButton>
                        <ActionButton size="sm" variant="danger" onClick={() => remove(r)}>
                          Delete
                        </ActionButton>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
