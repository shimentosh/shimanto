'use client';

import { errorMessage } from '@shimanto/sdk';
import type { DeliveryView, LicenseInstaller, LicenseView } from '@shimanto/types';
import {
  ActionButton,
  CopyButton,
  Icon,
  type IconName,
  Notice,
  StatusBadge,
  formatBytes,
  formatRelative,
} from '@shimanto/ui';
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { analytics } from '@/lib/analytics';
import { api } from '@/lib/api';
import { API_URL } from '@/lib/config';
import { useSession } from '@/lib/session';

/** Fetches a fresh 5-minute signed link and starts the download. */
export function useDownload() {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const download = async (
    deliveryId: string,
    fileId: string,
    meta: { productName: string; fileName: string } = { productName: '', fileName: '' },
  ) => {
    setBusy(fileId);
    setError(null);
    try {
      const { url } = await api.post<{ url: string }>(
        `/v1/account/downloads/${deliveryId}/${fileId}`,
      );
      analytics.trackDownload(meta);
      window.location.assign(url);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  };
  return { download, busy, error };
}

const githubCopy: Record<DeliveryView['status'], string> = {
  PENDING: 'We’re preparing your repository access.',
  ACTION_REQUIRED:
    'Connect your GitHub account and we’ll send the repository invitation automatically.',
  READY: 'Ready.',
  INVITATION_SENT:
    'An invitation is waiting on GitHub. Accept it to get access (it expires after 7 days).',
  ACCEPTED: 'Your GitHub account has access to the repository.',
  EXPIRED: 'The invitation expired or was declined. Send a new one whenever you’re ready.',
  FAILED:
    'We couldn’t send the invitation yet. Check your connected GitHub account and try again, or contact support.',
  REVOKED: 'Access to this repository was removed.',
};

/** A command to copy, in a dark block: the install line, or the steps after a download. */
function CommandBlock({ code, label }: { code: string; label: string }) {
  return (
    <div className="bg-ink text-canvas flex items-start justify-between gap-3 rounded-[14px] px-4 py-3">
      <code
        className="font-mono text-[13px] leading-relaxed break-all whitespace-pre-wrap"
        aria-label={label}
      >
        {code}
      </code>
      <span className="[&_button]:text-canvas/70 [&_button:hover]:text-canvas shrink-0">
        <CopyButton value={code} label={`Copy ${label.toLowerCase()}`} />
      </span>
    </div>
  );
}

/**
 * The two ways to install a licensed product, as Vibemonk's own portal shows them: one command
 * that fetches the kit and runs it, or the kit downloaded here and run by hand. Both install the
 * newest release the key's updates include.
 */
function LicenseInstall({ deliveryId, license }: { deliveryId: string; license: LicenseView }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const slug = license.productSlug ?? 'clientos';

  const download = async () => {
    setBusy(true);
    setError(null);
    try {
      // A signed link that lives 30 minutes: the browser saves the file.
      const kit = await api.post<LicenseInstaller>(
        `/v1/account/deliveries/${deliveryId}/installer`,
      );
      window.location.assign(kit.url);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="border-ink/[0.07] grid gap-4 border-t pt-4">
      {license.installCommand && (
        <div className="grid gap-2">
          <div>
            <p className="text-sm font-medium">Install with one command</p>
            <p className="text-ink-soft text-xs">On a fresh Ubuntu or Debian server, as root:</p>
          </div>
          <CommandBlock code={license.installCommand} label="Install command" />
        </div>
      )}
      {license.installer && (
        <div className="grid gap-2">
          <div>
            <p className="text-sm font-medium">
              {license.installCommand ? 'Or download the installer' : 'Download the installer'}
            </p>
            <p className="text-ink-soft text-xs">
              Upload it to the server, then unpack it and run the installer with your key:
            </p>
          </div>
          <CommandBlock
            code={`tar xzf ${slug}-kit-*.tar.gz
cd ${slug}
sudo ./install.sh --license-key ${license.key}`}
            label="Install from the download"
          />
          <div>
            <ActionButton
              size="sm"
              variant="secondary"
              icon="download"
              loading={busy}
              onClick={() => void download()}
            >
              {busy ? 'Preparing…' : 'Download installer'}
            </ActionButton>
          </div>
          {error && <Notice tone="danger">{error}</Notice>}
        </div>
      )}
    </div>
  );
}

/** A delivery's title line: what it is on the left, where it stands on the right. */
function DeliveryHead({ icon, title, badge }: { icon: IconName; title: string; badge: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <span className="bg-ink/[0.06] grid size-9 shrink-0 place-items-center rounded-xl">
          <Icon name={icon} className="text-ink-soft size-[18px]" />
        </span>
        <span className="font-medium">{title}</span>
      </div>
      {badge}
    </div>
  );
}

/** One delivery (files or repository) with the right next step for its status. */
export function DeliveryBlock({
  delivery,
  onChange,
}: {
  delivery: DeliveryView;
  onChange?: (next: DeliveryView) => void;
}) {
  const { me } = useSession();
  const { download, busy, error } = useDownload();
  const [acting, setActing] = useState<'retry' | 'refresh' | 'release' | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Counted once per delivery, the first time the customer sees access granted.
  useEffect(() => {
    if (delivery.type === 'GITHUB' && delivery.status === 'ACCEPTED') {
      analytics.trackGithubAccessGranted(delivery.id, delivery.productName);
    }
  }, [delivery.id, delivery.type, delivery.status, delivery.productName]);

  const act = async (kind: 'retry' | 'refresh' | 'release') => {
    setActing(kind);
    setActionError(null);
    try {
      const next = await api.post<DeliveryView>(`/v1/account/deliveries/${delivery.id}/${kind}`);
      onChange?.(next);
    } catch (e) {
      setActionError(errorMessage(e));
    } finally {
      setActing(null);
    }
  };

  if (delivery.type === 'R2') {
    return (
      <div>
        <DeliveryHead
          icon="download"
          title="Files"
          badge={
            <StatusBadge
              status={delivery.status}
              label={delivery.status === 'READY' ? 'Ready to download' : undefined}
            />
          }
        />
        {delivery.files.length > 0 ? (
          <ul className="divide-ink/[0.07] ring-ink/10 mt-4 divide-y rounded-2xl px-4 ring-1">
            {delivery.files.map((file) => (
              <li key={file.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="font-medium break-words">{file.label}</p>
                  <p className="text-ink-soft text-sm">
                    {file.filename} · {formatBytes(file.size)}
                    {file.version && ` · v${file.version}`}
                  </p>
                </div>
                <ActionButton
                  size="sm"
                  variant="secondary"
                  icon="download"
                  loading={busy === file.id}
                  onClick={() =>
                    void download(delivery.id, file.id, {
                      productName: delivery.productName,
                      fileName: file.filename,
                    })
                  }
                  aria-label={`Download ${file.label}`}
                >
                  Download
                </ActionButton>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-ink-soft mt-3 text-[15px] md:pl-12">
            {delivery.status === 'REVOKED'
              ? 'Downloads are no longer available for this order.'
              : 'Your files are being prepared.'}
          </p>
        )}
        {error && (
          <Notice tone="danger" className="mt-3">
            {error}
          </Notice>
        )}
      </div>
    );
  }

  if (delivery.type === 'LICENSE') {
    const license = delivery.license;
    const active = license?.status === 'active';
    const where = license?.activation;
    return (
      <div>
        <DeliveryHead
          icon="key"
          title="License key"
          badge={
            <StatusBadge
              status={license && !active ? 'REVOKED' : delivery.status}
              label={
                delivery.status === 'READY' && active
                  ? 'Active'
                  : delivery.status === 'PENDING' || delivery.status === 'FAILED'
                    ? 'Being issued'
                    : undefined
              }
            />
          }
        />
        {license ? (
          <div className="mt-4 grid gap-4 md:pl-12">
            <div className="bg-ink/[0.04] flex flex-wrap items-center justify-between gap-3 rounded-[14px] px-4 py-3">
              <code className="font-mono text-[15px] font-semibold tracking-wide break-all">
                {license.key}
              </code>
              <CopyButton value={license.key} label="Copy key" />
            </div>
            {!active ? (
              <Notice tone="danger">This key was revoked and no longer activates.</Notice>
            ) : (
              <>
                <dl className="text-ink-soft grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="inline">Active on: </dt>
                    <dd className="text-ink inline">
                      {where?.domain ?? (license.live ? 'Not activated yet' : '—')}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline">Updates: </dt>
                    <dd className="text-ink inline">
                      {!license.live
                        ? '—'
                        : license.updatesUntil
                          ? `Until ${new Date(license.updatesUntil).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`
                          : 'For life'}
                    </dd>
                  </div>
                  {where && (
                    <div>
                      <dt className="inline">Last check-in: </dt>
                      <dd className="text-ink inline">
                        {where.lastCheckAt ? formatRelative(where.lastCheckAt) : '—'}
                      </dd>
                    </div>
                  )}
                  {where?.version && (
                    <div>
                      <dt className="inline">Version: </dt>
                      <dd className="text-ink inline">{where.version}</dd>
                    </div>
                  )}
                  {license.domainChanges && (
                    <div>
                      <dt className="inline">Domain changes left: </dt>
                      <dd className="text-ink inline">
                        {Math.max(0, license.domainChanges.allowed - license.domainChanges.used)} of{' '}
                        {license.domainChanges.allowed}
                      </dd>
                    </div>
                  )}
                </dl>
                {(license.installCommand || license.installer) && (
                  <LicenseInstall deliveryId={delivery.id} license={license} />
                )}
                {!license.live && (
                  <p className="text-ink-soft text-sm">
                    We couldn’t check where the key is active right now. Your key works as usual.
                  </p>
                )}
                {where && (
                  <div className="flex flex-wrap items-center gap-3">
                    <ActionButton
                      size="sm"
                      variant="secondary"
                      icon="repeat"
                      loading={acting === 'release'}
                      onClick={() => {
                        if (
                          window.confirm(
                            `Release the key from ${where.domain ?? 'this server'}? ClientOS there stops being licensed, and you can activate the key on another domain. Moving to a new domain uses one of your domain changes.`,
                          )
                        ) {
                          void act('release');
                        }
                      }}
                    >
                      Move to another server
                    </ActionButton>
                  </div>
                )}
              </>
            )}
          </div>
        ) : (
          <p className="text-ink-soft mt-3 text-[15px] md:pl-12">
            {delivery.status === 'REVOKED'
              ? 'This license was revoked with the order.'
              : delivery.status === 'FAILED'
                ? 'Your key is taking longer than usual. We’ve been told and will send it to your email shortly.'
                : 'Your license key is being issued. It appears here and in your email in a moment.'}
          </p>
        )}
        {actionError && (
          <Notice tone="danger" className="mt-3">
            {actionError}
          </Notice>
        )}
      </div>
    );
  }

  if (delivery.type === 'MANUAL') {
    const sent = delivery.status === 'READY';
    return (
      <div>
        <DeliveryHead
          icon="send"
          title="Sent to you by hand"
          badge={
            <StatusBadge
              status={delivery.status}
              label={sent ? 'Delivered' : delivery.status === 'PENDING' ? 'On its way' : undefined}
            />
          }
        />
        <p className="text-ink-soft mt-3 text-[15px] md:pl-12">
          {delivery.status === 'REVOKED'
            ? 'This delivery was cancelled.'
            : sent
              ? 'We’ve sent it. Check your email, and contact support if anything is missing.'
              : (delivery.note ??
                'We send this to you by hand and email you when it’s on its way.')}
        </p>
      </div>
    );
  }

  const gh = delivery.github;
  return (
    <div>
      <DeliveryHead
        icon="github"
        title="GitHub repository"
        badge={<StatusBadge status={delivery.status} />}
      />
      <p className="text-ink-soft mt-3 text-[15px] md:pl-12">
        {githubCopy[delivery.status]}
        {delivery.status === 'INVITATION_SENT' && gh?.login && (
          <>
            {' '}
            Invited: <strong className="text-ink">@{gh.login}</strong>.
          </>
        )}
      </p>
      {gh?.repository && <p className="mt-1 font-mono text-sm md:pl-12">{gh.repository}</p>}
      <div className="mt-4 flex flex-wrap gap-2 md:pl-12">
        {delivery.status === 'ACTION_REQUIRED' &&
          (me?.github.available ? (
            <ActionButton
              size="sm"
              icon="github"
              href={`${API_URL}/v1/account/github/connect`}
              external={false}
            >
              Connect GitHub
            </ActionButton>
          ) : (
            <ActionButton size="sm" variant="secondary" href="/support/new">
              Contact support
            </ActionButton>
          ))}
        {delivery.status === 'INVITATION_SENT' && gh?.url && (
          <>
            <ActionButton size="sm" icon="external" href={gh.url} external>
              Accept on GitHub
            </ActionButton>
            <ActionButton
              size="sm"
              variant="secondary"
              icon="repeat"
              loading={acting === 'refresh'}
              onClick={() => void act('refresh')}
            >
              I’ve accepted it
            </ActionButton>
          </>
        )}
        {delivery.status === 'ACCEPTED' && gh?.url && (
          <ActionButton size="sm" variant="secondary" icon="external" href={gh.url} external>
            Open repository
          </ActionButton>
        )}
        {gh?.canRetry && (
          <ActionButton
            size="sm"
            icon="repeat"
            loading={acting === 'retry'}
            onClick={() => void act('retry')}
          >
            {delivery.status === 'EXPIRED' ? 'Send a new invitation' : 'Try again'}
          </ActionButton>
        )}
      </div>
      {actionError && (
        <Notice tone="danger" className="mt-3">
          {actionError}
        </Notice>
      )}
    </div>
  );
}
