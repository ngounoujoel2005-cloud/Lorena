import { FormEvent, useState } from 'react';
import { ArrowRight, Eye, EyeOff, KeyRound, LockKeyhole, ShieldCheck, Store } from 'lucide-react';
import { getDemoAccounts, type DemoAccount } from './demoAccounts';
import { ROLE_LABELS } from '../shared/adminTypes';

interface LoginPageProps {
  onSignIn: (account: DemoAccount) => void;
}

export function LoginPage({ onSignIn }: LoginPageProps) {
  const demoAccounts = getDemoAccounts();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [error, setError] = useState('');
  const [showDemoAccounts, setShowDemoAccounts] = useState(true);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const account = demoAccounts.find(
      (candidate) =>
        candidate.email.toLowerCase() === email.trim().toLowerCase() &&
        candidate.password === password
    );
    if (!account) {
      setError('Adresse ou mot de passe incorrect. Utilisez un compte de démonstration ci-dessous.');
      return;
    }
    setError('');
    onSignIn(account);
  };

  const fillDemoAccount = (account: DemoAccount) => {
    setEmail(account.email);
    setPassword(account.password);
    setError('');
  };

  return (
    <main className="min-h-screen bg-[#f4f6fb] px-4 py-8 text-slate-900 sm:px-6 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(420px,560px)] lg:items-stretch lg:gap-8 lg:p-8">
      <section className="relative hidden min-h-[calc(100vh-4rem)] overflow-hidden rounded-[32px] bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div className="absolute -right-32 -top-32 h-[480px] w-[480px] rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-20 h-[420px] w-[420px] rounded-full bg-[#f4be38]/15 blur-3xl" />
        <a href="/" className="relative inline-flex w-fit items-center gap-3" aria-label="Retour à la boutique Lorena">
          <img src="/assets/aistudio/lorena-logo-noir-transparent.png" alt="Lorena Market" className="h-12 w-auto object-contain" />
          <span><strong className="block text-sm tracking-[.2em]">Lorena Market</strong><small className="text-xs text-white/55">Cameroun</small></span>
        </a>

        <div className="relative max-w-2xl py-12">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[.14em] text-[#f4be38]"><ShieldCheck size={14} /> Espace de connexion · prototype local</span>
          <h1 className="mt-7 text-4xl font-black leading-[1.08] tracking-tight xl:text-6xl">Le pilotage de Lorena, <span className="text-[#f4be38]">un rôle à la fois.</span></h1>
          <p className="mt-6 max-w-xl text-sm leading-7 text-slate-300 xl:text-base">Connectez-vous à l’espace correspondant à votre mission : administration, comptabilité, catalogue, logistique, livraison ou vente.</p>
          <div className="mt-10 grid max-w-xl grid-cols-2 gap-3 xl:grid-cols-3">
            {['Comptabilité', 'Catalogue', 'Logistique', 'Livraison', 'Vendeurs', 'Administration'].map((item) => <div key={item} className="rounded-xl border border-white/10 bg-white/[.04] px-3 py-3 text-xs font-semibold text-white/75">{item}</div>)}
          </div>
        </div>
        <p className="relative text-xs text-white/40">Prototype de l’interface administrative · connexion de démonstration</p>
      </section>

      <section className="mx-auto flex w-full max-w-[560px] flex-col justify-center py-3 lg:max-w-none lg:px-8 xl:px-14">
        <a href="/" className="mb-8 inline-flex w-fit items-center gap-2 text-xs font-bold text-slate-500 transition hover:text-slate-900 lg:hidden"><Store size={15} /> Boutique Lorena</a>
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_28px_80px_-42px_rgba(15,23,42,.3)] sm:p-9 xl:p-11">
          <div className="mb-8">
            <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-700"><LockKeyhole size={21} /></div>
            <p className="text-xs font-extrabold uppercase tracking-[.16em] text-indigo-600">Back-office Lorena</p>
            <h2 className="mt-2 text-3xl font-black tracking-tight">Connexion</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">Saisissez votre adresse professionnelle et votre mot de passe pour ouvrir votre tableau de bord.</p>
          </div>

          <form onSubmit={submit} className="space-y-5">
            <div>
              <label htmlFor="admin-email" className="mb-2 block text-xs font-bold text-slate-700">Adresse e-mail</label>
              <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="nom@lorena.cm" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100" />
            </div>
            <div>
              <label htmlFor="admin-password" className="mb-2 block text-xs font-bold text-slate-700">Mot de passe</label>
              <div className="relative">
                <input id="admin-password" type={passwordVisible ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Votre mot de passe" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 pr-12 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100" />
                <button type="button" onClick={() => setPasswordVisible((current) => !current)} aria-label={passwordVisible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-slate-400 hover:text-slate-700">{passwordVisible ? <EyeOff size={17} /> : <Eye size={17} />}</button>
              </div>
            </div>
            {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold leading-5 text-rose-700">{error}</p>}
            <button type="submit" className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-extrabold text-white shadow-lg shadow-slate-900/10 transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200">Se connecter <ArrowRight size={16} /></button>
          </form>

          <div className="mt-7 border-t border-slate-100 pt-5">
            <button type="button" onClick={() => setShowDemoAccounts((open) => !open)} className="flex w-full items-center justify-between gap-2 text-left text-xs font-extrabold text-slate-700">
              <span className="inline-flex items-center gap-2"><KeyRound size={15} className="text-indigo-600" /> Comptes de démonstration</span>
              <span className="text-[10px] font-semibold text-slate-400">{showDemoAccounts ? 'Masquer' : 'Afficher'}</span>
            </button>
            {showDemoAccounts && (
              <div className="mt-4 space-y-2">
                {demoAccounts.map((account) => (
                  <button key={account.id} type="button" onClick={() => fillDemoAccount(account)} className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 text-left transition hover:border-indigo-200 hover:bg-indigo-50">
                    <span className="min-w-0"><span className="block truncate text-[11px] font-bold text-slate-800">{account.name} · {ROLE_LABELS[account.role]}</span><span className="mt-0.5 block truncate text-[10px] text-slate-500">{account.storeName ? `${account.storeName} · ` : ''}{account.email}</span></span>
                    <span className="shrink-0 rounded-lg bg-white px-2 py-1 text-[9px] font-bold text-indigo-700 ring-1 ring-slate-200">Utiliser</span>
                  </button>
                ))}
                <p className="pt-1 text-[10px] leading-5 text-slate-400">Cliquez sur un profil pour préremplir l’e-mail et le mot de passe. Ces comptes sont visibles dans le code et ne sécurisent pas un site de production.</p>
              </div>
            )}
          </div>
        </div>
        <p className="mt-5 text-center text-[10px] leading-5 text-slate-400">Accès de démonstration uniquement. Une authentification serveur sera nécessaire avant mise en ligne.</p>
      </section>
    </main>
  );
}
