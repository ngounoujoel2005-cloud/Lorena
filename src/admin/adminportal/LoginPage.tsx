import { FormEvent, useState } from 'react';
import { ArrowRight, Eye, EyeOff, LockKeyhole, ShieldCheck, Store } from 'lucide-react';
import type { DemoAccount } from './demoAccounts';

interface LoginPageProps { onSignIn: (account: DemoAccount) => void; }

export function LoginPage({ onSignIn }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [otpRequired, setOtpRequired] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const completeLogin = async () => {
    const response = await fetch('/api/auth/me', { credentials: 'same-origin' });
    const payload = await response.json().catch(() => ({}));
    const user = payload.user;
    if (!response.ok || !user) throw new Error('Session serveur introuvable.');
    const roles: Record<string, DemoAccount['role'] | undefined> = { ADMIN: 'admin', SUPPORT_CATALOG: 'advisor', LOGISTICS_STOCK: 'logistics', COURIER: 'courier', VENDOR: 'seller' };
    const role = roles[user.role];
    if (!role) throw new Error('Ce compte client doit se connecter depuis la boutique.');
    if (role === 'seller' && payload.vendorApplication?.store?.status !== 'APPROVED') throw new Error('Votre boutique attend encore la validation administrative.');
    onSignIn({ id: user.id, name: user.name, email: user.email, password: '', role, phone: user.phone ?? '', address: '', storeName: payload.vendorApplication?.store?.name });
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setBusy(true); setError('');
    try {
      if (otpRequired) {
        const response = await fetch('/api/auth/two-factor/verify-otp', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: otp, trustDevice: false }) });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || result.error) throw new Error(result.message || result.error?.message || 'Code de sécurité invalide.');
      } else {
        const response = await fetch('/api/auth/sign-in/email', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: email.trim(), password, rememberMe: true }) });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || result.error) throw new Error(result.message || result.error?.message || 'Adresse ou mot de passe incorrect.');
        if (result.twoFactorRedirect) {
          const sent = await fetch('/api/auth/two-factor/send-otp', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ trustDevice: false }) });
          const sendResult = await sent.json().catch(() => ({}));
          if (!sent.ok || sendResult.error) throw new Error(sendResult.message || sendResult.error?.message || 'Envoi du code impossible.');
          setOtpRequired(true); return;
        }
      }
      await completeLogin();
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Connexion impossible. Réessayez.'); }
    finally { setBusy(false); }
  };

  const forgotPassword = async () => {
    if (!email.includes('@')) { setError('Saisissez votre adresse e-mail.'); return; }
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/auth/request-password-reset', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: email.trim(), redirectTo: `${window.location.origin}/admin` }) });
      if (!response.ok) throw new Error('La demande de réinitialisation a échoué.');
      setError('Si cette adresse est enregistrée, un lien de réinitialisation sera envoyé.');
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Demande impossible.'); }
    finally { setBusy(false); }
  };

  return (
    <main className="min-h-screen bg-[#f4f6fb] px-4 py-8 text-slate-900 sm:px-6 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(420px,560px)] lg:items-stretch lg:gap-8 lg:p-8">
      <section className="relative hidden min-h-[calc(100vh-4rem)] overflow-hidden rounded-[32px] bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div className="absolute -right-32 -top-32 h-[480px] w-[480px] rounded-full bg-indigo-500/20 blur-3xl" /><div className="absolute -bottom-40 -left-20 h-[420px] w-[420px] rounded-full bg-[#f4be38]/15 blur-3xl" />
        <a href="/" className="relative inline-flex w-fit items-center gap-3"><img src="/assets/aistudio/lorena-logo-noir-transparent.png" alt="Lorena Market" className="h-12 w-auto object-contain" /><strong className="text-sm tracking-[.2em]">Lorena Market</strong></a>
        <div className="relative max-w-2xl py-12"><span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[.14em] text-[#f4be38]"><ShieldCheck size={14} /> Session sécurisée</span><h1 className="mt-7 text-4xl font-black leading-[1.08] tracking-tight xl:text-6xl">Le pilotage de Lorena, <span className="text-[#f4be38]">un rôle à la fois.</span></h1><p className="mt-6 max-w-xl text-sm leading-7 text-slate-300 xl:text-base">Administration, comptabilité, catalogue, logistique, livraison et boutiques partenaires.</p></div>
        <p className="relative text-xs text-white/40">Accès réservé aux comptes administratifs autorisés.</p>
      </section>
      <section className="mx-auto flex w-full max-w-[560px] flex-col justify-center py-3 lg:max-w-none lg:px-8 xl:px-14">
        <a href="/" className="mb-8 inline-flex w-fit items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900 lg:hidden"><Store size={15} /> Boutique Lorena</a>
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_28px_80px_-42px_rgba(15,23,42,.3)] sm:p-9 xl:p-11">
          <div className="mb-8"><div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-700"><LockKeyhole size={21} /></div><p className="text-xs font-extrabold uppercase tracking-[.16em] text-indigo-600">Back-office Lorena</p><h2 className="mt-2 text-3xl font-black tracking-tight">{otpRequired ? 'Vérification 2FA' : 'Connexion'}</h2><p className="mt-2 text-sm leading-6 text-slate-500">{otpRequired ? 'Saisissez le code à usage unique envoyé à votre adresse de sécurité.' : 'Connectez-vous avec le compte autorisé par l’administrateur.'}</p></div>
          <form onSubmit={submit} className="space-y-5">
            {!otpRequired && <><div><label htmlFor="admin-email" className="mb-2 block text-xs font-bold text-slate-700">Adresse e-mail</label><input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="nom@lorena.cm" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm outline-none placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100" /></div>
              <div><label htmlFor="admin-password" className="mb-2 block text-xs font-bold text-slate-700">Mot de passe</label><div className="relative"><input id="admin-password" type={passwordVisible ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Votre mot de passe" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 pr-12 text-sm outline-none placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100" /><button type="button" onClick={() => setPasswordVisible((current) => !current)} aria-label={passwordVisible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-slate-400 hover:text-slate-700">{passwordVisible ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></div></>}
            {otpRequired && <div><label htmlFor="admin-otp" className="mb-2 block text-xs font-bold text-slate-700">Code de sécurité à 6 chiffres</label><input id="admin-otp" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} className="w-full rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3.5 text-center font-mono text-lg tracking-[.5em] outline-none focus:ring-4 focus:ring-indigo-100" /></div>}
            {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold leading-5 text-rose-700">{error}</p>}
            <button type="submit" disabled={busy} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-extrabold text-white shadow-lg transition hover:bg-indigo-700 disabled:opacity-60">{busy ? 'Vérification…' : otpRequired ? 'Vérifier le code' : 'Se connecter'} <ArrowRight size={16} /></button>
          </form>
          {!otpRequired && <div className="mt-5 text-center"><button type="button" disabled={busy} onClick={() => void forgotPassword()} className="text-xs font-bold text-indigo-700 hover:text-indigo-900 disabled:opacity-50">Mot de passe oublié ?</button></div>}
        </div>
        <p className="mt-5 text-center text-[10px] leading-5 text-slate-400">Les droits sont contrôlés par les services serveur Lorena.</p>
      </section>
    </main>
  );
}
