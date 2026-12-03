import { useEffect, useState } from 'react';
import { LoginPage } from './adminportal/LoginPage';
import { ADMIN_SESSION_KEY, saveDemoAccountProfile, type DemoAccount } from './adminportal/demoAccounts';
import { AdminShell } from './shared/AdminShell';
import type { AdminSession } from './shared/adminTypes';
import { getWorkspaceHomeId, getWorkspacePage, getWorkspacePages } from './shared/workspaces';
import { recordAdvisorActivity, recordAdvisorLogin, recordAdvisorLogout } from './shared/advisorActivityStore';

export function AdminPortal() {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [sessionChecked, setSessionChecked] = useState(false);
  const [activePage, setActivePage] = useState('');

  useEffect(() => {
    let cancelled = false;
    void fetch('/api/auth/me', { credentials: 'same-origin' })
      .then(async (response) => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok || !payload.user) return null;
        const roles: Record<string, AdminSession['role'] | undefined> = { ADMIN: 'admin', SUPPORT_CATALOG: 'advisor', LOGISTICS_STOCK: 'logistics', COURIER: 'courier', VENDOR: 'seller' };
        const role = roles[payload.user.role];
        if (!role || payload.user.status !== 'ACTIVE') return null;
        if (role === 'seller' && payload.vendorApplication?.store?.status !== 'APPROVED') return null;
        return { accountId: payload.user.id, email: payload.user.email, name: payload.user.name, role, phone: payload.user.phone ?? '', address: '', storeName: payload.vendorApplication?.store?.name, signedInAt: new Date().toISOString() } satisfies AdminSession;
      })
      .then((verified) => { if (!cancelled) setSession(verified); })
      .catch(() => { if (!cancelled) setSession(null); })
      .finally(() => { if (!cancelled) setSessionChecked(true); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!sessionChecked) return;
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
  }, [session, sessionChecked]);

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
    void fetch('/api/auth/sign-out', { method: 'POST', credentials: 'same-origin' }).catch(() => undefined);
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

  if (!sessionChecked) return <main className="grid min-h-screen place-items-center bg-slate-50 text-sm font-semibold text-slate-500">Vérification de la session sécurisée…</main>;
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
