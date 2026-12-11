import React, { useCallback, useEffect, useState } from 'react';
import {
  ActiveSession,
  ApiError,
  fetchUsersDirectory,
  PublicUser,
} from '../lib/api';
import { OverviewPanel } from './OverviewPanel';
import { SecurityPanel } from './SecurityPanel';
import { UserDirectoryPanel } from './UserDirectoryPanel';

type WorkspaceTab = 'overview' | 'directory' | 'security';

interface WorkspaceShellProps {
  token: string;
  user: PublicUser;
  session: ActiveSession;
  justRegistered: boolean;
  onDismissRegisteredBanner: () => void;
  onSignOut: () => void;
  onSessionExpired: () => void;
  onOpenPresentation: () => void;
}

const NAV_ITEMS: Array<{ id: WorkspaceTab; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'directory', label: 'Account Directory' },
  { id: 'security', label: 'Security' },
];

export function WorkspaceShell({
  token,
  user,
  session,
  justRegistered,
  onDismissRegisteredBanner,
  onSignOut,
  onSessionExpired,
  onOpenPresentation,
}: WorkspaceShellProps) {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const [users, setUsers] = useState<PublicUser[]>([]);
  const [totalUsers, setTotalUsers] = useState<number | null>(null);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [usersError, setUsersError] = useState<string | null>(null);

  const loadDirectory = useCallback(async () => {
    setLoadingUsers(true);
    setUsersError(null);
    try {
      const response = await fetchUsersDirectory(token);
      setUsers(response.users);
      setTotalUsers(response.total);
    } catch (error: unknown) {
      if (error instanceof ApiError && error.status === 401) {
        onSessionExpired();
        return;
      }
      setUsersError(
        error instanceof Error
          ? error.message
          : 'Unable to load the account directory.'
      );
    } finally {
      setLoadingUsers(false);
    }
  }, [token, onSessionExpired]);

  useEffect(() => {
    loadDirectory();
  }, [loadDirectory]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-5 py-3.5 sm:px-8">
          <div className="flex items-center gap-2.5 shrink-0">
            <img
              src="/assets/aistudio/images_9fbfbdae.png"
              alt="SSIT logo"
              referrerPolicy="no-referrer"
              className="h-8 w-8 object-contain shrink-0"
            />
            <span className="font-display text-lg font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
              SSIT Login Page
            </span>
          </div>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded ${
                    isActive
                      ? 'text-slate-950 font-semibold'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[15px] h-0.5 bg-blue-700"
                    />
                  )}
                </button>
              );
            })}
            <button
              type="button"
              onClick={onOpenPresentation}
              className="py-1 text-slate-600 transition-colors hover:text-slate-950 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded"
            >
              Project PPT
            </button>
          </nav>

          <button
            type="button"
            onClick={onSignOut}
            className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-4 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 whitespace-nowrap shrink-0"
          >
            Sign Out
          </button>
        </div>

        {/* Compact Mobile Navigation Row */}
        <nav
          aria-label="Mobile navigation"
          className="flex items-center gap-6 overflow-x-auto border-t border-slate-100 px-5 py-2.5 text-sm font-medium md:hidden"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'font-semibold text-blue-700'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onOpenPresentation}
            className="text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
          >
            Project PPT
          </button>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
        {activeTab === 'overview' && (
          <OverviewPanel
            user={user}
            session={session}
            totalUsers={totalUsers}
            justRegistered={justRegistered}
            onDismissBanner={onDismissRegisteredBanner}
            onNavigate={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === 'directory' && (
          <UserDirectoryPanel
            currentUserId={user.user_id}
            users={users}
            loading={loadingUsers}
            error={usersError}
            onRefresh={loadDirectory}
          />
        )}

        {activeTab === 'security' && (
          <SecurityPanel token={token} session={session} onSignOut={onSignOut} />
        )}
      </main>
    </div>
  );
}
