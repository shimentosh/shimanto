'use client';

import { ActionButton, Field, FileDrop, Input } from '@shimanto/ui';
import { useState } from 'react';
import { api } from '@/lib/api';

export interface SkillImage {
  id: string;
  url: string;
  alt: string | null;
}

type Run = <T>(
  action: () => Promise<T>,
  opts?: { key?: string; success?: string },
) => Promise<T | undefined>;

const IMAGE_TYPES = 'image/png,image/jpeg,image/webp,image/avif';

/** Uploads a public image to the media library (the same one products use). */
async function uploadImage(file: File, alt: string) {
  const data = new FormData();
  data.set('file', file);
  data.set('alt', alt);
  data.set('visibility', 'public');
  return api.upload<{ id: string; url: string }>('/v1/admin/media', data);
}

/**
 * The skill page's pictures: one cover (the library card and the top of the page) and up to 12
 * screenshots, in order. Uploads go straight to the media library; saving the skill keeps them.
 */
export function SkillMedia({
  cover,
  onCover,
  gallery,
  onGallery,
  run,
  busy,
  fallbackAlt,
}: {
  cover: SkillImage | null;
  onCover: (image: SkillImage | null) => void;
  gallery: SkillImage[];
  onGallery: (images: SkillImage[]) => void;
  run: Run;
  busy: (key: string) => boolean;
  /** Used when no alt text is typed: the skill's name. */
  fallbackAlt: string;
}) {
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverAlt, setCoverAlt] = useState('');
  const [shotFile, setShotFile] = useState<File | null>(null);
  const [shotAlt, setShotAlt] = useState('');

  const addCover = async () => {
    if (!coverFile) return;
    const alt = coverAlt.trim() || fallbackAlt || 'Skill cover';
    const res = await run(() => uploadImage(coverFile, alt), {
      key: 'cover',
      success: 'Cover uploaded. Save the skill to keep it.',
    });
    if (res) {
      onCover({ id: res.id, url: res.url, alt });
      setCoverFile(null);
      setCoverAlt('');
    }
  };

  const addShot = async () => {
    if (!shotFile) return;
    const alt = shotAlt.trim() || `${fallbackAlt || 'Skill'} screenshot ${gallery.length + 1}`;
    const res = await run(() => uploadImage(shotFile, alt), {
      key: 'shot',
      success: 'Screenshot added. Save the skill to keep it.',
    });
    if (res) {
      onGallery([...gallery, { id: res.id, url: res.url, alt }]);
      setShotFile(null);
      setShotAlt('');
    }
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= gallery.length) return;
    const next = [...gallery];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item!);
    onGallery(next);
  };

  return (
    <div className="grid gap-8">
      <div className="grid gap-3">
        <p className="text-[15px] font-medium">
          Cover image <span className="text-ink-soft font-normal">(optional)</span>
        </p>
        <p className="text-ink-soft -mt-2 text-sm">
          On the library card and at the top of the page. 16:9 looks best, e.g. 1600 × 900.
        </p>
        {cover ? (
          <div className="ring-ink/10 flex items-center gap-4 rounded-2xl p-3 ring-1">
            {/* eslint-disable-next-line @next/next/no-img-element -- a small admin preview */}
            <img src={cover.url} alt="" className="aspect-video w-40 rounded-xl object-cover" />
            <p className="text-ink-soft min-w-0 flex-1 truncate text-sm">{cover.alt}</p>
            <ActionButton size="sm" variant="ghost" icon="x" onClick={() => onCover(null)}>
              Remove
            </ActionButton>
          </div>
        ) : (
          <div className="grid gap-3">
            <FileDrop
              file={coverFile}
              onFile={setCoverFile}
              accept={IMAGE_TYPES}
              hint="PNG, JPEG, WebP or AVIF"
              disabled={busy('cover')}
            />
            {coverFile && (
              <div className="flex flex-wrap items-end gap-3">
                <Field label="What it shows" optional className="min-w-60 flex-1">
                  {(p) => (
                    <Input
                      {...p}
                      value={coverAlt}
                      placeholder="For screen readers"
                      onChange={(e) => setCoverAlt(e.target.value)}
                    />
                  )}
                </Field>
                <ActionButton icon="upload" loading={busy('cover')} onClick={() => void addCover()}>
                  Upload cover
                </ActionButton>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="grid gap-3">
        <p className="text-[15px] font-medium">
          Screenshots <span className="text-ink-soft font-normal">(optional, up to 12)</span>
        </p>
        <p className="text-ink-soft -mt-2 text-sm">
          What it makes, step by step. Shown as a slider on the page, with the demo video first.
        </p>
        {gallery.length > 0 && (
          <ol className="grid gap-3 sm:grid-cols-2">
            {gallery.map((image, i) => (
              <li key={image.id} className="ring-ink/10 grid gap-2 rounded-2xl p-3 ring-1">
                {/* eslint-disable-next-line @next/next/no-img-element -- a small admin preview */}
                <img
                  src={image.url}
                  alt=""
                  className="aspect-video w-full rounded-xl object-cover"
                />
                <p className="text-ink-soft truncate text-sm">
                  {i + 1}. {image.alt}
                </p>
                <div className="flex flex-wrap gap-1">
                  <ActionButton
                    size="sm"
                    variant="ghost"
                    icon="arrowLeft"
                    disabled={i === 0}
                    onClick={() => move(i, i - 1)}
                  >
                    Earlier
                  </ActionButton>
                  <ActionButton
                    size="sm"
                    variant="ghost"
                    icon="arrowRight"
                    disabled={i === gallery.length - 1}
                    onClick={() => move(i, i + 1)}
                  >
                    Later
                  </ActionButton>
                  <ActionButton
                    size="sm"
                    variant="ghost"
                    icon="x"
                    onClick={() => onGallery(gallery.filter((g) => g.id !== image.id))}
                  >
                    Remove
                  </ActionButton>
                </div>
              </li>
            ))}
          </ol>
        )}
        {gallery.length < 12 && (
          <div className="grid gap-3">
            <FileDrop
              file={shotFile}
              onFile={setShotFile}
              accept={IMAGE_TYPES}
              label="Add a screenshot"
              hint="PNG, JPEG, WebP or AVIF"
              disabled={busy('shot')}
            />
            {shotFile && (
              <div className="flex flex-wrap items-end gap-3">
                <Field label="What it shows" optional className="min-w-60 flex-1">
                  {(p) => (
                    <Input
                      {...p}
                      value={shotAlt}
                      placeholder="For screen readers"
                      onChange={(e) => setShotAlt(e.target.value)}
                    />
                  )}
                </Field>
                <ActionButton icon="upload" loading={busy('shot')} onClick={() => void addShot()}>
                  Add screenshot
                </ActionButton>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
