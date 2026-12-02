import { useEffect, useState } from 'react';
import { LoginPage } from './adminportal/LoginPage';
import { ADMIN_SESSION_KEY, getDemoAccounts, saveDemoAccountProfile, type DemoAccount } from './adminportal/demoAccounts';
import { AdminShell } from './shared/AdminShell';
import type { AdminSession } from './shared/adminTypes';
import { ROLE_LABELS } from './shared/adminTypes';
import { getWorkspaceHomeId, getWorkspacePage, getWorkspacePages } from './shared/workspaces';
import { recordAdvisorActivity, recordAdvisorLogin, recordAdvisorLogout } from './shared/advisorActivityStore';

function readSession(): AdminSession | null {
  try {
    const saved = sessionStorage.getItem(ADMIN_SESSION_KEY);
    if (!saved) return null;
    const session = JSON.parse(saved) as AdminSession;
    if (!session.email || !session.name || !(session.role in ROLE_LABELS)) return null;
    const accounts = getDemoAccounts();
    const account = accounts.find((item) => item.id === session.accountId)
      ?? accounts.find((item) => item.email.toLowerCase() === session.email.toLowerCase() && item.role === session.role);
    if (!account || account.role !== session.role) return null;
    return {
      ...session,
      accountId: account.id,
      phone: session.phone ?? account?.phone ?? '',
      address: session.address ?? account?.address ?? '',
      storeName: account.storeName,
    };
  } catch {
    return null;
  }
}

export function AdminPortal() {
  const [session, setSession] = useState<AdminSession | null>(() => readSession());
  const [activePage, setActivePage] = useState('');

  useEffect(() => {
    if (!session) {
      if (window.location.pathname !== '/admin' && window.location.pathname !== '/admin/') {
        window.history.replaceState(null, '', '/admin');
      }
      return;
    }

    const pathParts = window.location.pathname.split('/').filter(Boolean);
    const requestedPage = pathParts[2];
    const nextPage = requestedPage && getWorkspacePage(session.role, requestedPage)
      ? requestedPage
      : getWorkspaceHomeId(session.role);
    const canonicalPath = `/admin/${session.role}/${nextPage}`;

    if (window.location.pathname !== canonicalPath) {
      window.history.replaceState(null, '', canonicalPath);
    }
    setActivePage(nextPage);
  }, [session]);

  useEffect(() => {
    if (session?.role === 'advisor') {
      recordAdvisorLogin(session.name, session.signedInAt);
    }
  }, [session?.role, session?.signedInAt]);

  useEffect(() => {
    if (session?.role !== 'advisor') return;
    const page = getWorkspacePage(session.role, activePage);
    if (page) recordAdvisorActivity('Ouverture du module', page.label);
  }, [activePage, session?.role]);

  useEffect(() => {
    const onPopState = () => {
      if (!session) return;
      const pathParts = window.location.pathname.split('/').filter(Boolean);
      const pageId = pathParts[2];
      if (pageId && getWorkspacePage(session.role, pageId)) {
        setActivePage(pageId);
        window.history.replaceState(null, '', `/admin/${session.role}/${pageId}`);
      } else {
        const homeId = getWorkspaceHomeId(session.role);
        setActivePage(homeId);
        window.history.replaceState(null, '', `/admin/${session.role}/${homeId}`);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [session]);

  const signIn = (account: DemoAccount) => {
    const nextSession: AdminSession = {
      accountId: account.id,
      email: account.email,
      name: account.name,
      role: account.role,
      phone: account.phone,
      address: account.address,
      storeName: account.storeName,
      signedInAt: new Date().toISOString(),
    };
    try {
      sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(nextSession));
    } catch {
      // This prototype can still be used in the current tab without storage.
    }
    const homeId = getWorkspaceHomeId(account.role);
    window.history.pushState(null, '', `/admin/${account.role}/${homeId}`);
    setActivePage(homeId);
    setSession(nextSession);
  };

  const signOut = () => {
    if (session?.role === 'advisor') {
      recordAdvisorLogout(session.name, session.signedInAt);
    }
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // Continue to the login screen even if storage is unavailable.
    }
    window.history.replaceState(null, '', '/admin');
    setSession(null);
  };

  const saveProfile = (
    profile: Pick<AdminSession, 'name' | 'email' | 'phone' | 'address'>,
    currentPassword: string,
    newPassword: string,
  ) => {
    if (!session) return { ok: false, message: 'Aucune session active.' };
    const updatedProfile = {
      name: profile.name.trim(),
      email: profile.email.trim(),
      phone: profile.phone?.trim() ?? '',
      address: profile.address?.trim() ?? '',
    };
    if (!session.accountId) return { ok: false, message: 'Identifiant du compte introuvable.' };
    const result = saveDemoAccountProfile(session.accountId, updatedProfile, currentPassword, newPassword);
    if (!result.ok) return result;

    const updatedSession = { ...session, ...updatedProfile };
    try {
      sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(updatedSession));
    } catch {
      return { ok: false, message: 'Le profil a été modifié, mais la session n’a pas pu être actualisée.' };
    }
    setSession(updatedSession);
    return { ok: true };
  };

  if (!session) return <LoginPage onSignIn={signIn} />;

  const navigation = getWorkspacePages(session.role);
  const currentPage = getWorkspacePage(session.role, activePage) ?? getWorkspacePage(session.role, getWorkspaceHomeId(session.role));
  const navigate = (pageId: string) => {
    if (!getWorkspacePage(session.role, pageId)) return;
    setActivePage(pageId);
    window.history.pushState(null, '', `/admin/${session.role}/${pageId}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AdminShell
      role={session.role}
      name={session.name}
      email={session.email}
      phone={session.phone ?? ''}
      address={session.address ?? ''}
      navigation={navigation}
      activePage={currentPage?.id ?? getWorkspaceHomeId(session.role)}
      onNavigate={navigate}
      onLogout={signOut}
      onProfileSave={saveProfile}
    >
      {currentPage?.render(navigate, session)}
    </AdminShell>
  );
}
