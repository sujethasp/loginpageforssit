import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { AuthResponse } from '../lib/api';
import { LoginForm } from './LoginForm';
import { RegisterForm } from './RegisterForm';

export type AuthMode = 'login' | 'register';

interface AuthSplitViewProps {
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
  onAuthenticated: (auth: AuthResponse, isNewRegistration: boolean) => void;
  onOpenPresentation: () => void;
}

const ARCHITECTURE_IMAGE_PATH =
  '/src/assets/images/auth_architecture_panel_1796796701069.jpg';
const SSIT_LOGO_PATH = '/assets/aistudio/images_9fbfbdae.png';

export function AuthSplitView({
  mode,
  onModeChange,
  onAuthenticated,
  onOpenPresentation,
}: AuthSplitViewProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="min-h-screen grid lg:grid-cols-12 items-stretch bg-slate-50">
      {/* Left Architectural Panel (Desktop) */}
      <aside className="relative hidden lg:flex lg:col-span-5 xl:col-span-6 flex-col justify-between overflow-hidden bg-slate-950 p-12 text-white">
        {!imageError ? (
          <img
            src={ARCHITECTURE_IMAGE_PATH}
            alt="Minimalist architectural facade of brushed anodized steel and fluted glass"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-950 to-blue-950 flex items-center justify-center"
          >
            <ShieldCheck className="h-24 w-24 text-slate-800" />
          </div>
        )}

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/60 to-slate-950/75"
        />

        <div className="relative z-10 flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white p-1 shadow-xs">
            <img
              src={SSIT_LOGO_PATH}
              alt="Sri Siddhartha Institute of Technology logo"
              referrerPolicy="no-referrer"
              className="h-full w-full object-contain"
            />
          </div>
          <span className="font-display text-lg font-semibold tracking-tight text-white whitespace-nowrap">
            SSIT Login Page
          </span>
        </div>

        <div className="relative z-10 max-w-lg space-y-6">
          <div className="space-y-3">
            <h1 className="text-4xl font-semibold leading-tight tracking-tight text-white [text-wrap:balance]">
              Internal access and identity verification
            </h1>
            <p className="text-base leading-relaxed text-slate-200">
              Onboard Sri Siddhartha Institute of Technology members and verify existing
              credentials directly against a relational account store with salted
              password hashing and revokable sessions.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 border-t border-white/15 pt-6 text-sm text-slate-200">
            <div className="flex items-baseline justify-between gap-4">
              <span className="font-medium text-white">Unique Account Identity</span>
              <span className="text-xs text-slate-300">
                Primary key IDs with unique usernames and emails
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-t border-white/10 pt-3">
              <span className="font-medium text-white">Salted Credential Hashing</span>
              <span className="text-xs text-slate-300">
                Server-side scrypt derivation prior to storage
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-t border-white/10 pt-3">
              <span className="font-medium text-white">Parameterized Queries</span>
              <span className="text-xs text-slate-300">
                Prepared SQL statements for registration and sign-in
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Right Authentication Form Panel */}
      <main className="flex flex-col justify-between lg:col-span-7 xl:col-span-6 px-5 py-8 sm:px-10 lg:px-16">
        <div className="my-auto py-4 sm:py-8">
          <div className="mx-auto w-full max-w-[460px] rounded-xl border border-slate-200 bg-white p-6 sm:p-9">
            <div className="mb-6 flex flex-col items-center text-center">
              <img
                src={SSIT_LOGO_PATH}
                alt="SSIT crest logo"
                referrerPolicy="no-referrer"
                className="h-16 w-16 object-contain"
              />
              <span className="mt-2.5 font-display text-lg font-semibold tracking-tight text-slate-900">
                SSIT Login Page
              </span>
            </div>

            {/* Mode Switcher */}
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="mb-7 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => onModeChange('login')}
                className={`min-h-[40px] rounded-md px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                  mode === 'login'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                onClick={() => onModeChange('register')}
                className={`min-h-[40px] rounded-md px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                  mode === 'register'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Create Account
              </button>
            </div>

            {mode === 'login' ? (
              <LoginForm
                onSuccess={(auth) => onAuthenticated(auth, false)}
                onSwitchToRegister={() => onModeChange('register')}
              />
            ) : (
              <RegisterForm
                onSuccess={(auth) => onAuthenticated(auth, true)}
                onSwitchToLogin={() => onModeChange('login')}
              />
            )}
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-center text-xs text-slate-500">
          <span>SSIT Login Page · Sri Siddhartha Institute of Technology</span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={onOpenPresentation}
            className="font-semibold text-blue-700 hover:text-blue-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded whitespace-nowrap"
          >
            Project Explanation PPT
          </button>
        </footer>
      </main>
    </div>
  );
}
