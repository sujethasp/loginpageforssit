import React, { useCallback, useState } from 'react';
import { AuthResponse, logoutAccount } from './lib/api';
import { AuthMode, AuthSplitView } from './components/AuthSplitView';
import { PresentationDeckView } from './components/PresentationDeckView';
import { WorkspaceShell } from './components/WorkspaceShell';

function getInitialPresentationView(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('view') === 'presentation' || window.location.hash === '#presentation';
}

export default function App() {
  const [authState, setAuthState] = useState<AuthResponse | null>(null);
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [justRegistered, setJustRegistered] = useState(false);
  const [showPresentation, setShowPresentation] = useState<boolean>(
    getInitialPresentationView
  );

  const handleAuthenticated = useCallback(
    (auth: AuthResponse, isNewRegistration: boolean) => {
      setAuthState(auth);
      setJustRegistered(isNewRegistration);
      setShowPresentation(false);
    },
    []
  );

  const handleSignOut = useCallback(async () => {
    const token = authState?.token;
    setAuthState(null);
    setJustRegistered(false);
    setAuthMode('login');
    setShowPresentation(false);
    if (token) {
      try {
        await logoutAccount(token);
      } catch {
        // Session cleared locally; server session expires automatically if unreachable.
      }
    }
  }, [authState?.token]);

  const handleSessionExpired = useCallback(() => {
    setAuthState(null);
    setJustRegistered(false);
    setAuthMode('login');
    setShowPresentation(false);
  }, []);

  if (showPresentation) {
    return (
      <PresentationDeckView
        onBack={() => setShowPresentation(false)}
        backLabel={authState ? 'Back to Workspace' : 'Back to Login'}
      />
    );
  }

  if (!authState) {
    return (
      <AuthSplitView
        mode={authMode}
        onModeChange={setAuthMode}
        onAuthenticated={handleAuthenticated}
        onOpenPresentation={() => setShowPresentation(true)}
      />
    );
  }

  return (
    <WorkspaceShell
      token={authState.token}
      user={authState.user}
      session={authState.session}
      justRegistered={justRegistered}
      onDismissRegisteredBanner={() => setJustRegistered(false)}
      onSignOut={handleSignOut}
      onSessionExpired={handleSessionExpired}
      onOpenPresentation={() => setShowPresentation(true)}
    />
  );
}
