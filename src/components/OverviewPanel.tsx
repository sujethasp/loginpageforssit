import React from 'react';
import { ArrowRight, CheckCircle2, X } from 'lucide-react';
import { ActiveSession, PublicUser } from '../lib/api';

interface OverviewPanelProps {
  user: PublicUser;
  session: ActiveSession;
  totalUsers: number | null;
  justRegistered: boolean;
  onDismissBanner: () => void;
  onNavigate: (tab: 'overview' | 'directory' | 'security') => void;
}

function formatUtcTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(date);
}

export function OverviewPanel({
  user,
  session,
  totalUsers,
  justRegistered,
  onDismissBanner,
  onNavigate,
}: OverviewPanelProps) {
  return (
    <div className="space-y-8">
      {justRegistered && (
        <div
          role="status"
          className="flex items-start justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-900"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold">Account registered and verified</p>
              <p className="mt-0.5 text-emerald-800">
                Your record has been inserted into the relational users table with User ID{' '}
                <span className="font-mono font-semibold tabular-nums">#{user.user_id}</span>.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onDismissBanner}
            aria-label="Dismiss confirmation message"
            className="rounded-md p-1 text-emerald-700 hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="space-y-2">
        <p className="text-sm text-slate-500">
          Signed in as <span className="font-medium text-slate-700">{user.email}</span>
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900 [text-wrap:balance]">
          Welcome, {user.username}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
          Your credentials have been verified against the internal directory and an active
          session has been issued.
        </p>
      </div>

      {/* Single-elevation metrics strip */}
      <section
        aria-label="Account summary"
        className="grid grid-cols-1 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0"
      >
        <div className="p-6">
          <p className="text-xs font-medium text-slate-500">Assigned User ID</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            #{user.user_id}
          </p>
          <p className="mt-1 text-xs text-slate-500">Primary key in users table</p>
        </div>

        <div className="p-6">
          <p className="text-xs font-medium text-slate-500">Registered Accounts</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {totalUsers !== null ? totalUsers : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500">Total unique team identities</p>
        </div>

        <div className="p-6">
          <p className="text-xs font-medium text-slate-500">Session Expires</p>
          <p className="mt-2 font-mono text-base font-medium tabular-nums text-slate-900">
            {formatUtcTimestamp(session.expires_at)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Session ID <span className="font-mono tabular-nums">#{session.session_id}</span>
          </p>
        </div>
      </section>

      {/* Account Record Details */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Identity Record</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Non-sensitive profile fields stored for your authenticated account
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => onNavigate('directory')}
              className="inline-flex min-h-[40px] flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 whitespace-nowrap shrink-0"
            >
              <span>Account Directory</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('security')}
              className="inline-flex min-h-[40px] flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 whitespace-nowrap shrink-0"
            >
              <span>Update Password</span>
            </button>
          </div>
        </div>

        <dl className="divide-y divide-slate-100 text-sm">
          <div className="grid grid-cols-1 gap-1 px-6 py-4 sm:grid-cols-3">
            <dt className="font-medium text-slate-500">user_id</dt>
            <dd className="font-mono tabular-nums text-slate-900 sm:col-span-2">
              {user.user_id}
            </dd>
          </div>
          <div className="grid grid-cols-1 gap-1 px-6 py-4 sm:grid-cols-3">
            <dt className="font-medium text-slate-500">username</dt>
            <dd className="font-mono text-slate-900 sm:col-span-2">{user.username}</dd>
          </div>
          <div className="grid grid-cols-1 gap-1 px-6 py-4 sm:grid-cols-3">
            <dt className="font-medium text-slate-500">email</dt>
            <dd className="text-slate-900 sm:col-span-2">{user.email}</dd>
          </div>
          <div className="grid grid-cols-1 gap-1 px-6 py-4 sm:grid-cols-3">
            <dt className="font-medium text-slate-500">created_at</dt>
            <dd className="font-mono tabular-nums text-slate-900 sm:col-span-2">
              {formatUtcTimestamp(user.created_at)}
            </dd>
          </div>
          <div className="grid grid-cols-1 gap-1 px-6 py-4 sm:grid-cols-3">
            <dt className="font-medium text-slate-500">password</dt>
            <dd className="text-slate-600 sm:col-span-2">
              Protected with salted scrypt hash (never returned by API)
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
