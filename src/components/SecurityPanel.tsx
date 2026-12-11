import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { ActiveSession, ApiError, updateAccountPassword } from '../lib/api';
import {
  evaluatePasswordStrength,
  validatePasswordUpdateInput,
} from '../shared/validation';

interface SecurityPanelProps {
  token: string;
  session: ActiveSession;
  onSignOut: () => void;
}

export function SecurityPanel({ token, session, onSignOut }: SecurityPanelProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    currentPassword?: string;
    newPassword?: string;
    confirmNewPassword?: string;
  }>({});

  const strength = evaluatePasswordStrength(newPassword);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setSuccessMessage(null);

    const validation = validatePasswordUpdateInput({
      currentPassword,
      newPassword,
      confirmNewPassword,
    });

    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      await updateAccountPassword(token, {
        currentPassword,
        newPassword,
        confirmNewPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setSuccessMessage('Your password hash has been updated in the database.');
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        setFormError(error.message);
        if (error.fieldErrors) {
          setFieldErrors(error.fieldErrors);
        }
      } else {
        setFormError('Unable to update password right now. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
          Security Settings
        </h1>
        <p className="text-sm text-slate-600">
          Rotate your account password or terminate your active authentication session.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7">
          <h2 className="text-lg font-semibold text-slate-900">Change password</h2>
          <p className="mt-1 text-sm text-slate-600">
            Verify your current password before saving a new salted scrypt credential.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                  aria-hidden="true"
                />
                <span>{formError}</span>
              </div>
            )}

            {successMessage && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-900"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
                <span>{successMessage}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="current-password"
                className="block text-sm font-medium text-slate-800"
              >
                Current password
              </label>
              <input
                id="current-password"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => {
                  setCurrentPassword(e.target.value);
                  if (fieldErrors.currentPassword) {
                    setFieldErrors((prev) => ({ ...prev, currentPassword: undefined }));
                  }
                }}
                aria-invalid={Boolean(fieldErrors.currentPassword)}
                className={`mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-offset-1 ${
                  fieldErrors.currentPassword
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                    : 'border-slate-300 focus:border-blue-700 focus:ring-blue-100'
                }`}
              />
              {fieldErrors.currentPassword && (
                <p className="mt-1.5 text-xs font-medium text-red-700">
                  {fieldErrors.currentPassword}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="new-password"
                className="block text-sm font-medium text-slate-800"
              >
                New password
              </label>
              <input
                id="new-password"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (fieldErrors.newPassword) {
                    setFieldErrors((prev) => ({ ...prev, newPassword: undefined }));
                  }
                }}
                placeholder="Minimum 8 characters"
                aria-invalid={Boolean(fieldErrors.newPassword)}
                className={`mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-offset-1 ${
                  fieldErrors.newPassword
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                    : 'border-slate-300 focus:border-blue-700 focus:ring-blue-100'
                }`}
              />
              {newPassword.length > 0 && (
                <p className="mt-1.5 text-xs text-slate-600">
                  Password strength: <span className="font-medium">{strength.label}</span>
                </p>
              )}
              {fieldErrors.newPassword && (
                <p className="mt-1.5 text-xs font-medium text-red-700">
                  {fieldErrors.newPassword}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="confirm-new-password"
                className="block text-sm font-medium text-slate-800"
              >
                Confirm new password
              </label>
              <input
                id="confirm-new-password"
                type="password"
                autoComplete="new-password"
                value={confirmNewPassword}
                onChange={(e) => {
                  setConfirmNewPassword(e.target.value);
                  if (fieldErrors.confirmNewPassword) {
                    setFieldErrors((prev) => ({ ...prev, confirmNewPassword: undefined }));
                  }
                }}
                aria-invalid={Boolean(fieldErrors.confirmNewPassword)}
                className={`mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-offset-1 ${
                  fieldErrors.confirmNewPassword
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                    : 'border-slate-300 focus:border-blue-700 focus:ring-blue-100'
                }`}
              />
              {fieldErrors.confirmNewPassword && (
                <p className="mt-1.5 text-xs font-medium text-red-700">
                  {fieldErrors.confirmNewPassword}
                </p>
              )}
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 disabled:opacity-65 whitespace-nowrap"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Saving…</span>
                  </>
                ) : (
                  <span>Update Password</span>
                )}
              </button>
            </div>
          </form>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-5 flex flex-col justify-between gap-6">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Active session</h2>
            <p className="mt-1 text-sm text-slate-600">
              Bearer token is held strictly in browser memory and validated against the
              server sessions table on every request.
            </p>

            <dl className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Session ID</dt>
                <dd className="font-mono tabular-nums text-slate-900">
                  #{session.session_id}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Issued</dt>
                <dd className="font-mono text-xs tabular-nums text-slate-900">
                  {new Date(session.created_at).toLocaleString()}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Expires</dt>
                <dd className="font-mono text-xs tabular-nums text-slate-900">
                  {new Date(session.expires_at).toLocaleString()}
                </dd>
              </div>
            </dl>
          </div>

          <div className="border-t border-slate-200 pt-5">
            <button
              type="button"
              onClick={onSignOut}
              className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 whitespace-nowrap"
            >
              Sign Out & Revoke Session
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
