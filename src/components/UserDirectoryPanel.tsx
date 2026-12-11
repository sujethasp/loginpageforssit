import React, { useMemo, useState } from 'react';
import { AlertCircle, RefreshCw, Search } from 'lucide-react';
import { PublicUser } from '../lib/api';

interface UserDirectoryPanelProps {
  currentUserId: number;
  users: PublicUser[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}

function formatTableDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function UserDirectoryPanel({
  currentUserId,
  users,
  loading,
  error,
  onRefresh,
}: UserDirectoryPanelProps) {
  const [query, setQuery] = useState('');

  const filteredUsers = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return users;
    return users.filter(
      (item) =>
        item.username.toLowerCase().includes(trimmed) ||
        item.email.toLowerCase().includes(trimmed) ||
        String(item.user_id).includes(trimmed)
    );
  }, [users, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
            Account Directory
          </h1>
          <p className="text-sm text-slate-600">
            Live records from the relational users table. Password hashes are never exposed.
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
          <div className="relative flex-1 sm:w-72 sm:flex-initial">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter username, email, or ID"
              aria-label="Filter registered accounts"
              className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <RefreshCw
              className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-800"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="font-semibold text-red-900 underline hover:text-red-700 whitespace-nowrap shrink-0"
          >
            Try again
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-medium text-slate-500">
              <tr>
                <th scope="col" className="px-6 py-3.5 whitespace-nowrap">
                  user_id
                </th>
                <th scope="col" className="px-6 py-3.5 whitespace-nowrap">
                  username
                </th>
                <th scope="col" className="px-6 py-3.5 whitespace-nowrap">
                  email
                </th>
                <th scope="col" className="px-6 py-3.5 whitespace-nowrap text-right">
                  created_at
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {loading && users.length === 0 ? (
                [1, 2, 3].map((row) => (
                  <tr key={row} className="animate-pulse">
                    <td className="px-6 py-4">
                      <div className="h-4 w-10 rounded bg-slate-200" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-32 rounded bg-slate-200" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-52 rounded bg-slate-200" />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="ml-auto h-4 w-36 rounded bg-slate-200" />
                    </td>
                  </tr>
                ))
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-sm text-slate-500">
                    {query.trim()
                      ? `No accounts matched "${query.trim()}".`
                      : 'No accounts have been registered yet.'}
                  </td>
                </tr>
              ) : (
                filteredUsers.map((account) => {
                  const isCurrent = account.user_id === currentUserId;
                  return (
                    <tr
                      key={account.user_id}
                      className="transition-colors hover:bg-slate-50/80"
                    >
                      <td className="px-6 py-3.5 font-mono text-xs font-medium tabular-nums text-slate-700 whitespace-nowrap">
                        #{account.user_id}
                      </td>
                      <td className="px-6 py-3.5 font-medium text-slate-900 whitespace-nowrap">
                        <span>{account.username}</span>
                        {isCurrent && (
                          <>
                            {' '}
                            <span className="ml-1.5 text-xs font-normal text-blue-700">
                              · Current session
                            </span>
                          </>
                        )}
                      </td>
                      <td className="px-6 py-3.5 text-slate-600 whitespace-nowrap">
                        {account.email}
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono text-xs tabular-nums text-slate-500 whitespace-nowrap">
                        {formatTableDate(account.created_at)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-3 text-xs text-slate-500">
          <span className="tabular-nums">
            Showing {filteredUsers.length} of {users.length} accounts
          </span>
          <span>Ordered by newest user_id</span>
        </div>
      </div>
    </div>
  );
}
