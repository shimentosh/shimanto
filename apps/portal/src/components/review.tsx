'use client';

import { errorMessage, fieldErrors } from '@shimanto/sdk';
import type { CustomerReview, ReviewStatus } from '@shimanto/types';
import {
  ActionButton,
  Field,
  Icon,
  Input,
  Notice,
  StarInput,
  Stars,
  StatusBadge,
  type StatusTone,
  Textarea,
} from '@shimanto/ui';
import { type FormEvent, useState } from 'react';
import { api } from '@/lib/api';

const STATUS: Record<ReviewStatus, { label: string; tone: StatusTone; note: string }> = {
  PENDING: {
    label: 'Waiting for approval',
    tone: 'warning',
    note: 'Thanks! It goes on the site once it’s approved, usually within a day.',
  },
  APPROVED: { label: 'Published', tone: 'success', note: 'It’s live on the product page.' },
  HIDDEN: {
    label: 'Not shown',
    tone: 'neutral',
    note: 'This one isn’t on the site. Edit it and it’s reviewed again.',
  },
};

/**
 * A product's review in "My products": a button to write one, the form, and once written, the
 * review with its status. Saving an edit sends it back for approval.
 */
export function ReviewBlock({
  productId,
  productName,
  review,
  onChange,
}: {
  productId: string;
  productName: string;
  review: CustomerReview | null;
  onChange: (review: CustomerReview | null) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [rating, setRating] = useState(review?.rating ?? 0);
  const [body, setBody] = useState(review?.body ?? '');
  const [displayName, setDisplayName] = useState(review?.displayName ?? '');
  const [headline, setHeadline] = useState(review?.headline ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  const open = () => {
    setRating(review?.rating ?? 0);
    setBody(review?.body ?? '');
    setDisplayName(review?.displayName ?? '');
    setHeadline(review?.headline ?? '');
    setError(null);
    setFields({});
    setEditing(true);
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setFields({});
    try {
      const saved = await api.put<CustomerReview>(`/v1/account/reviews/${productId}`, {
        rating,
        body,
        displayName,
        headline,
      });
      onChange(saved);
      setEditing(false);
    } catch (e) {
      const byField = fieldErrors(e);
      setFields(byField);
      setError(Object.keys(byField).length ? null : errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!review) return;
    setBusy(true);
    setError(null);
    try {
      await api.delete(`/v1/account/reviews/${productId}`);
      onChange(null);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  if (editing) {
    return (
      <form onSubmit={save} noValidate className="grid gap-5">
        <div>
          <h3 className="font-medium">
            {review ? 'Edit your review' : `How is ${productName} working for you?`}
          </h3>
          <p className="text-ink-soft mt-1 text-sm">
            Your review is shown on the product page once it’s approved. Your email never is.
          </p>
        </div>
        {error && <Notice tone="danger">{error}</Notice>}
        <div className="grid gap-1.5">
          <span className="text-[15px] font-medium">Rating</span>
          <StarInput value={rating} onChange={setRating} label={`Rate ${productName}`} />
          {fields.rating && <p className="text-create text-sm font-medium">{fields.rating}</p>}
        </div>
        <Field label="Your review" error={fields.body} hint="What changed for you? 10+ characters.">
          {(f) => (
            <Textarea
              {...f}
              required
              rows={5}
              maxLength={1500}
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          )}
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Name to show" error={fields.displayName}>
            {(f) => (
              <Input
                {...f}
                required
                maxLength={60}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Nadia K."
              />
            )}
          </Field>
          <Field label="About you" optional error={fields.headline}>
            {(f) => (
              <Input
                {...f}
                maxLength={80}
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g. History channel on YouTube"
              />
            )}
          </Field>
        </div>
        <div className="flex flex-wrap gap-3">
          <ActionButton type="submit" loading={busy} icon="send">
            {review ? 'Save and send for approval' : 'Send review'}
          </ActionButton>
          <ActionButton type="button" variant="ghost" onClick={() => setEditing(false)}>
            Cancel
          </ActionButton>
        </div>
      </form>
    );
  }

  if (!review) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="bg-ink/[0.06] grid size-9 shrink-0 place-items-center rounded-xl">
            <Icon name="heart" className="text-ink-soft size-[18px]" />
          </span>
          <div>
            <p className="font-medium">How is it working for you?</p>
            <p className="text-ink-soft text-sm">A short review helps others decide.</p>
          </div>
        </div>
        <ActionButton variant="secondary" size="sm" icon="pen" onClick={open}>
          Write a review
        </ActionButton>
      </div>
    );
  }

  const status = STATUS[review.status];
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Stars rating={review.rating} />
        <StatusBadge status={review.status} label={status.label} tone={status.tone} />
      </div>
      <p className="text-[15px] leading-relaxed whitespace-pre-line">{review.body}</p>
      <p className="text-ink-soft text-sm">
        {review.displayName}
        {review.headline && ` · ${review.headline}`}
      </p>
      {error && <Notice tone="danger">{error}</Notice>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-ink-soft text-sm">{status.note}</p>
        <div className="flex gap-2">
          <ActionButton variant="secondary" size="sm" icon="pen" onClick={open}>
            Edit
          </ActionButton>
          <ActionButton variant="ghost" size="sm" icon="trash" loading={busy} onClick={remove}>
            Delete
          </ActionButton>
        </div>
      </div>
    </div>
  );
}
