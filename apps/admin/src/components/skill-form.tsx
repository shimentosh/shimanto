'use client';

import {
  type AdminFile,
  type AdminSkill,
  SKILL_AGENTS,
  SKILL_CATEGORIES,
  type SkillAgent,
  type SkillCategory,
} from '@shimanto/types';
import {
  ActionButton,
  Checkbox,
  Field,
  FileDrop,
  Input,
  Notice,
  Section,
  Select,
  Textarea,
  formatBytes,
} from '@shimanto/ui';
import { type FormEvent, useState } from 'react';
import { api } from '@/lib/api';
import { SITE_URL } from '@/lib/config';
import { useAction } from '@/lib/use-action';
import { type SkillImage, SkillMedia } from './skill-media';

const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);

const STARTER = `---
name: my-skill
description: One sentence on what this skill does and when the agent should use it.
---

# My skill

## When to use it

## Steps

1.
`;

/** Create or edit a skill of the library at /skills. Saving a published skill updates the site. */
export function SkillForm({
  skill,
  onSaved,
}: {
  skill?: AdminSkill;
  onSaved: (skill: AdminSkill) => void;
}) {
  const editing = Boolean(skill);
  const action = useAction();
  const [slugTouched, setSlugTouched] = useState(editing);
  const [form, setForm] = useState({
    name: skill?.name ?? '',
    slug: skill?.slug ?? '',
    summary: skill?.summary ?? '',
    category: (skill?.category ?? 'content') as SkillCategory,
    agents: (skill?.agents ?? ['claude-code']) as SkillAgent[],
    tags: skill?.tags.join(', ') ?? '',
    description: skill?.description ?? '',
    content: skill?.content ?? (editing ? '' : STARTER),
    version: skill?.version ?? '',
    featured: skill?.featured ?? false,
    videoUrl: skill?.videoUrl ?? '',
    demoUrl: skill?.demoUrl ?? '',
    requirements: skill?.requirements.join('\n') ?? '',
  });
  const [cover, setCover] = useState<SkillImage | null>(
    skill?.cover ? { id: skill.cover.id, url: skill.cover.url, alt: skill.cover.alt } : null,
  );
  const [gallery, setGallery] = useState<SkillImage[]>(
    skill?.gallery.map((g) => ({ id: g.id, url: g.url, alt: g.alt })) ?? [],
  );
  const [examples, setExamples] = useState(
    (skill?.examples ?? []).map((e) => ({
      title: e.title ?? '',
      prompt: e.prompt,
      result: e.result,
    })),
  );
  const setExample = (i: number, key: 'title' | 'prompt' | 'result', value: string) =>
    setExamples((prev) => prev.map((e, j) => (j === i ? { ...e, [key]: value } : e)));
  const [file, setFile] = useState(skill?.file ?? null);
  const [picked, setPicked] = useState<File | null>(null);
  const set =
    <K extends keyof typeof form>(key: K) =>
    (value: (typeof form)[K]) =>
      setForm((prev) => ({ ...prev, [key]: value }));

  const upload = async () => {
    if (!picked) return;
    const body = new FormData();
    body.set('file', picked);
    const res = await action.run(() => api.upload<AdminFile>('/v1/admin/files', body), {
      key: 'upload',
      success: 'Zip uploaded. Save the skill to attach it.',
    });
    if (res) {
      setFile({ id: res.id, filename: res.filename, size: res.size });
      setPicked(null);
    }
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const body = {
      name: form.name.trim(),
      slug: form.slug,
      summary: form.summary.trim(),
      category: form.category,
      agents: form.agents,
      tags: form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      description: form.description.trim() || null,
      content: form.content.trim() ? form.content : null,
      version: form.version.trim() || null,
      featured: form.featured,
      fileId: file?.id ?? null,
      coverId: cover?.id ?? null,
      galleryIds: gallery.map((g) => g.id),
      videoUrl: form.videoUrl.trim() || null,
      demoUrl: form.demoUrl.trim() || null,
      requirements: form.requirements
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
      // Rows left blank are dropped; a half-filled one is sent, so the API can say what's missing.
      examples: examples
        .filter((e) => e.prompt.trim() || e.result.trim())
        .map((e) => ({
          title: e.title.trim() || null,
          prompt: e.prompt.trim(),
          result: e.result.trim(),
        })),
    };
    const saved = await action.run(
      () =>
        skill
          ? api.patch<AdminSkill>(`/v1/admin/skills/${skill.id}`, body)
          : api.post<AdminSkill>('/v1/admin/skills', body),
      { key: 'save', success: editing ? 'Skill saved.' : undefined },
    );
    if (saved) onSaved(saved);
  };

  const f = action.fields;

  return (
    <form onSubmit={onSubmit} noValidate>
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

      <Section
        title="Card"
        description="What visitors see in the library and at the top of the skill’s page."
      >
        <div className="grid gap-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Name" error={f.name}>
              {(p) => (
                <Input
                  {...p}
                  required
                  value={form.name}
                  onChange={(e) => {
                    set('name')(e.target.value);
                    if (!slugTouched) set('slug')(slugify(e.target.value));
                  }}
                />
              )}
            </Field>
            <Field
              label="URL slug"
              error={f.slug}
              hint={`${SITE_URL}/skills/${form.slug || 'your-skill'}`}
            >
              {(p) => (
                <Input
                  {...p}
                  required
                  value={form.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    set('slug')(slugify(e.target.value));
                  }}
                />
              )}
            </Field>
          </div>
          <Field
            label="One-line summary"
            error={f.summary}
            hint="Shown on the card. Up to 280 characters."
          >
            {(p) => (
              <Input
                {...p}
                required
                maxLength={280}
                value={form.summary}
                onChange={(e) => set('summary')(e.target.value)}
              />
            )}
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Category" error={f.category}>
              {(p) => (
                <Select
                  {...p}
                  value={form.category}
                  onChange={(e) => set('category')(e.target.value as SkillCategory)}
                >
                  {SKILL_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}: {c.blurb.toLowerCase()}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field
              label="Tags"
              optional
              error={f.tags}
              hint="Comma separated, e.g. instagram, carousel"
            >
              {(p) => (
                <Input {...p} value={form.tags} onChange={(e) => set('tags')(e.target.value)} />
              )}
            </Field>
          </div>
          <fieldset>
            <legend className="text-[15px] font-medium">Works with</legend>
            <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
              {SKILL_AGENTS.map((a) => (
                <Checkbox
                  key={a.id}
                  label={a.label}
                  checked={form.agents.includes(a.id)}
                  onChange={(e) =>
                    set('agents')(
                      e.target.checked
                        ? [...form.agents, a.id]
                        : form.agents.filter((x) => x !== a.id),
                    )
                  }
                />
              ))}
            </div>
            {f.agents && <p className="text-create mt-1 text-sm font-medium">{f.agents}</p>}
          </fieldset>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Version" optional error={f.version}>
              {(p) => (
                <Input
                  {...p}
                  value={form.version}
                  onChange={(e) => set('version')(e.target.value)}
                />
              )}
            </Field>
            <div className="pt-7">
              <Checkbox
                label="Featured"
                description="Shown first in the library."
                checked={form.featured}
                onChange={(e) => set('featured')(e.target.checked)}
              />
            </div>
          </div>
        </div>
      </Section>

      <Section
        title="Pictures"
        description="A cover for the card and screenshots of what it makes. Pages with pictures get far more downloads."
      >
        <SkillMedia
          cover={cover}
          onCover={setCover}
          gallery={gallery}
          onGallery={setGallery}
          run={action.run}
          busy={action.isBusy}
          fallbackAlt={form.name}
        />
        {(f.coverId || f.galleryIds) && (
          <p className="text-create mt-3 text-sm font-medium">{f.coverId ?? f.galleryIds}</p>
        )}
      </Section>

      <Section
        title="Demo"
        description="Show it working: a video, a live example, and what you ask → what you get."
      >
        <div className="grid gap-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="Demo video"
              optional
              error={f.videoUrl}
              hint="A YouTube link. Plays first in the slider."
            >
              {(p) => (
                <Input
                  {...p}
                  type="url"
                  placeholder="https://youtu.be/…"
                  value={form.videoUrl}
                  onChange={(e) => set('videoUrl')(e.target.value)}
                />
              )}
            </Field>
            <Field
              label="Live example link"
              optional
              error={f.demoUrl}
              hint="Something the skill made, e.g. a post or a page."
            >
              {(p) => (
                <Input
                  {...p}
                  type="url"
                  placeholder="https://…"
                  value={form.demoUrl}
                  onChange={(e) => set('demoUrl')(e.target.value)}
                />
              )}
            </Field>
          </div>
          <Field
            label="What you need"
            optional
            error={f.requirements}
            hint="One per line, e.g. Claude Code, a Canva account. Shown beside the download."
          >
            {(p) => (
              <Textarea
                {...p}
                rows={3}
                value={form.requirements}
                onChange={(e) => set('requirements')(e.target.value)}
              />
            )}
          </Field>

          <div className="grid gap-3">
            <p className="text-[15px] font-medium">
              Worked examples <span className="text-ink-soft font-normal">(optional, up to 6)</span>
            </p>
            {examples.map((example, i) => (
              <div key={i} className="ring-ink/10 grid gap-3 rounded-2xl p-4 ring-1">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium">Example {i + 1}</p>
                  <ActionButton
                    size="sm"
                    variant="ghost"
                    icon="x"
                    onClick={() => setExamples((prev) => prev.filter((_, j) => j !== i))}
                  >
                    Remove
                  </ActionButton>
                </div>
                <Field label="Title" optional>
                  {(p) => (
                    <Input
                      {...p}
                      placeholder="e.g. A LinkedIn carousel"
                      value={example.title}
                      onChange={(e) => setExample(i, 'title', e.target.value)}
                    />
                  )}
                </Field>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="You ask" error={f[`examples.${i}.prompt`]}>
                    {(p) => (
                      <Textarea
                        {...p}
                        rows={5}
                        value={example.prompt}
                        onChange={(e) => setExample(i, 'prompt', e.target.value)}
                      />
                    )}
                  </Field>
                  <Field label="You get" error={f[`examples.${i}.result`]}>
                    {(p) => (
                      <Textarea
                        {...p}
                        rows={5}
                        value={example.result}
                        onChange={(e) => setExample(i, 'result', e.target.value)}
                      />
                    )}
                  </Field>
                </div>
              </div>
            ))}
            {examples.length < 6 && (
              <div>
                <ActionButton
                  size="sm"
                  variant="secondary"
                  icon="plus"
                  onClick={() =>
                    setExamples((prev) => [...prev, { title: '', prompt: '', result: '' }])
                  }
                >
                  Add an example
                </ActionButton>
              </div>
            )}
          </div>
        </div>
      </Section>

      <Section
        title="Page"
        description="What it does, when to use it and an example. Blank lines make paragraphs, “- ” makes a list, “## ” a heading, [text](url) a link."
      >
        <Field label="Description" optional error={f.description}>
          {(p) => (
            <Textarea
              {...p}
              rows={8}
              value={form.description}
              onChange={(e) => set('description')(e.target.value)}
            />
          )}
        </Field>
      </Section>

      <Section
        title="The skill"
        description="The SKILL.md text: its first lines are the preview on the page, and it’s the download unless a zip is attached. For a skill with scripts or several files, attach a zip too."
      >
        <div className="grid gap-5">
          <Field label="SKILL.md" error={f.content}>
            {(p) => (
              <Textarea
                {...p}
                rows={18}
                spellCheck={false}
                className="font-mono text-[13px]"
                value={form.content}
                onChange={(e) => set('content')(e.target.value)}
              />
            )}
          </Field>
          <div className="grid gap-3">
            <p className="text-[15px] font-medium">
              Zip download <span className="text-ink-soft font-normal">(optional)</span>
            </p>
            {file ? (
              <div className="ring-ink/10 flex items-center justify-between gap-3 rounded-2xl p-4 ring-1">
                <div className="min-w-0">
                  <p className="truncate font-medium">{file.filename}</p>
                  <p className="text-ink-soft text-sm">
                    {formatBytes(file.size)} · subscribers download this instead of SKILL.md
                  </p>
                </div>
                <ActionButton size="sm" variant="ghost" icon="x" onClick={() => setFile(null)}>
                  Remove
                </ActionButton>
              </div>
            ) : (
              <div className="grid gap-3">
                <FileDrop
                  file={picked}
                  onFile={setPicked}
                  accept=".zip,application/zip"
                  hint="A .zip with SKILL.md and its files"
                  disabled={action.isBusy('upload')}
                />
                {picked && (
                  <div>
                    <ActionButton
                      size="sm"
                      icon="upload"
                      loading={action.isBusy('upload')}
                      onClick={() => void upload()}
                    >
                      Upload zip
                    </ActionButton>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </Section>

      <div className="flex justify-end">
        <ActionButton type="submit" loading={action.isBusy('save')}>
          {editing ? 'Save skill' : 'Create draft'}
        </ActionButton>
      </div>
    </form>
  );
}
