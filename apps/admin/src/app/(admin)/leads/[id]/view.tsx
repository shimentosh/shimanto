'use client';

import type { LeadStatus } from '@shimanto/types';
import {
  ActionButton,
  CopyButton,
  DescriptionList,
  ErrorState,
  Field,
  LoadingState,
  Notice,
  PageHeader,
  Section,
  Select,
  StatusBadge,
  Textarea,
  formatDateTime,
  humanize,
} from '@shimanto/ui';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/lib/api';
import {
  type AdminLead,
  type AdminLeadDetail,
  LEAD_STATUSES,
  intentLabel,
  leadTone,
  orderNumberIn,
  sourceLabel,
} from '@/lib/leads';
import { useAction } from '@/lib/use-action';
import { useApi } from '@/lib/use-api';

/** The message as written, with "Order #13" linking to that order. */
function Message({ text }: { text: string }) {
  const parts = text.split(/(Order #\d+)/);
  return (
    <p className="text-[15px] leading-relaxed break-words whitespace-pre-wrap">
      {parts.map((part, i) => {
        const number = /^Order #(\d+)$/.exec(part)?.[1];
        return number ? (
          <Link key={i} href={`/orders?q=${number}`} className="font-medium underline">
            {part}
          </Link>
        ) : (
          part
        );
      })}
    </p>
  );
}

export function LeadView() {
  const { id } = useParams<{ id: string }>();
  const {
    data: lead,
    error,
    loading,
    reload,
    setData,
  } = useApi<AdminLeadDetail>(`/v1/admin/leads/${id}`);
  const action = useAction();
  const [note, setNote] = useState('');

  if (loading && !lead) return <LoadingState rows={8} />;
  if (error || !lead)
    return <ErrorState title="Lead not found" message={error ?? undefined} onRetry={reload} />;

  const orderNumber = orderNumberIn(lead.message);
  const utm = Object.entries(lead.utm ?? {}).filter(([, value]) => value);

  const setStatus = async (status: LeadStatus) => {
    const res = await action.run(
      () => api.patch<AdminLead>(`/v1/admin/leads/${lead.id}`, { status }),
      { key: 'status', success: `Marked as ${humanize(status).toLowerCase()}.` },
    );
    if (res) setData({ ...lead, status: res.status, updatedAt: res.updatedAt });
  };

  const addNote = async () => {
    const body = note.trim();
    if (!body) return;
    const res = await action.run(() => api.post(`/v1/admin/leads/${lead.id}/notes`, { body }), {
      key: 'note',
      success: 'Note added.',
    });
    if (res) {
      setNote('');
      reload();
    }
  };

  return (
    <>
      <PageHeader
        back={{ href: '/leads', label: 'Leads' }}
        eyebrow={
          <>
            <StatusBadge status={lead.status} tone={leadTone(lead.status)} />
            <span>{intentLabel(lead.intent)}</span>
            <span>· {formatDateTime(lead.createdAt)}</span>
          </>
        }
        title={lead.name}
        description={
          <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="break-all">{lead.email}</span>
            <CopyButton value={lead.email} label="Copy email" />
          </span>
        }
        actions={
          <>
            <ActionButton size="sm" icon="mail" href={`mailto:${lead.email}`}>
              Email
            </ActionButton>
            {orderNumber && (
              <ActionButton
                size="sm"
                variant="secondary"
                icon="receipt"
                href={`/orders?q=${orderNumber}`}
              >
                Order #{orderNumber}
              </ActionButton>
            )}
          </>
        }
      />

      <div className="mb-6 grid gap-3">
        {action.error && <Notice tone="danger">{action.error}</Notice>}
        {action.success && <Notice tone="success">{action.success}</Notice>}
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="min-w-0">
          <Section title="Message">
            <Message text={lead.message} />
          </Section>

          <Section title="Notes" description="Only the team sees these.">
            <div className="mb-6 grid gap-3">
              <Field label="Add a note">
                {(f) => (
                  <Textarea
                    {...f}
                    rows={3}
                    value={note}
                    placeholder="Called on WhatsApp, will pay tomorrow…"
                    onChange={(e) => setNote(e.target.value)}
                  />
                )}
              </Field>
              <div>
                <ActionButton
                  size="sm"
                  icon="plus"
                  disabled={!note.trim()}
                  loading={action.isBusy('note')}
                  onClick={() => void addNote()}
                >
                  Add note
                </ActionButton>
              </div>
            </div>
            {lead.notes.length === 0 ? (
              <p className="text-ink-soft text-[15px]">No notes yet.</p>
            ) : (
              <ul className="divide-ink/[0.07] divide-y">
                {lead.notes.map((n) => (
                  <li key={n.id} className="py-4 first:pt-0">
                    <p className="text-ink-soft mb-1 text-sm">
                      {n.author ? (n.author.name ?? n.author.email) : 'Someone'} ·{' '}
                      {formatDateTime(n.createdAt)}
                    </p>
                    <p className="text-[15px] break-words whitespace-pre-wrap">{n.body}</p>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </div>

        <aside className="lg:border-ink/10 grid content-start gap-8 lg:border-l lg:pl-8">
          <Field label="Status">
            {(f) => (
              <Select
                {...f}
                value={lead.status}
                disabled={action.isBusy('status')}
                onChange={(e) => void setStatus(e.target.value as LeadStatus)}
              >
                {LEAD_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {humanize(s)}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <DescriptionList
            columns={1}
            items={[
              { label: 'What they want', value: intentLabel(lead.intent) },
              lead.company ? { label: 'Company', value: lead.company } : null,
              lead.budgetRange ? { label: 'Budget', value: lead.budgetRange } : null,
              lead.timeline ? { label: 'Timeline', value: lead.timeline } : null,
              { label: 'Language', value: lead.locale === 'bn' ? 'Bangla' : 'English' },
              lead.assignedTo
                ? {
                    label: 'Assigned to',
                    value: lead.assignedTo.name ?? lead.assignedTo.email,
                  }
                : null,
              { label: 'Received', value: formatDateTime(lead.createdAt) },
            ]}
          />
          <div>
            <h2 className="mb-3 text-lg font-medium tracking-tight">Source</h2>
            <DescriptionList
              columns={1}
              items={[
                { label: 'Came from', value: sourceLabel(lead) },
                lead.source
                  ? {
                      label: 'Landing page',
                      value: <span className="text-sm break-all">{lead.source}</span>,
                    }
                  : null,
                ...utm.map(([key, value]) => ({
                  label: `UTM ${key}`,
                  value: <span className="break-all">{value}</span>,
                })),
              ]}
            />
          </div>
        </aside>
      </div>
    </>
  );
}
