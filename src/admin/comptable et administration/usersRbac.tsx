import { useMemo, useState, type FormEvent } from 'react';
import { KeyRound, LockKeyhole, MailPlus, Pencil, ShieldCheck, Trash2, UserRoundPlus, UserRoundX } from 'lucide-react';
import { MetricCards, PageHeading } from '../shared/adminPages';
import { ROLE_LABELS, type AdminRole } from '../shared/adminTypes';
import { updateAdminDemo, useAdminDemo, type AdminUserRole, type AdminUserStatus } from './adminDemoStore';

const roleLabels: Record<AdminUserRole, string> = { ...ROLE_LABELS, client: 'Client' };
const statuses: AdminUserStatus[] = ['Actif', 'Suspendu', 'Invitation envoyée'];

export function UsersRbacPage({ currentUserEmail = '' }: { currentUserEmail?: string }) {
  const { users } = useAdminDemo();
  const [roleFilter, setRoleFilter] = useState('Tous les rôles');
  const [statusFilter, setStatusFilter] = useState('Tous les statuts');
  const [query, setQuery] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<AdminUserRole>('advisor');
  const [message, setMessage] = useState('');
  const [editingId, setEditingId] = useState('');
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const currentEmail = currentUserEmail.trim().toLocaleLowerCase('fr');
  const filtered = useMemo(() => users.filter((user) => {
    const text = `${user.name} ${user.email} ${roleLabels[user.role]} ${user.status}`.toLocaleLowerCase('fr');
    return text.includes(query.trim().toLocaleLowerCase('fr')) && (roleFilter === 'Tous les rôles' || user.role === roleFilter) && (statusFilter === 'Tous les statuts' || user.status === statusFilter);
  }), [query, roleFilter, statusFilter, users]);

  const audit = (action: string, userName: string, before: string, after: string) => updateAdminDemo((current) => ({
    ...current,
    auditEvents: [{ id: `AUD-${Date.now()}`, actor: 'Administrateur Lorena', role: 'Administrateur', action, target: userName, before, after, timestamp: new Date().toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'medium' }), status: 'Journalisé' }, ...current.auditEvents],
  }));

  const createUser = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanEmail = email.trim().toLocaleLowerCase('fr');
    if (users.some((user) => user.email.toLocaleLowerCase('fr') === cleanEmail)) {
      setMessage('Cette adresse e-mail est déjà associée à un compte.');
      return;
    }
    const next = { id: `USR-${String(Date.now()).slice(-6)}`, name: name.trim(), email: cleanEmail, role, status: 'Invitation envoyée' as const, lastActive: 'Invitation locale · aucun e-mail envoyé' };
    updateAdminDemo((current) => ({ ...current, users: [next, ...current.users] }));
    audit('Compte créé', `${next.name} · ${next.email}`, '—', `${roleLabels[next.role]} · Invitation envoyée`);
    setName(''); setEmail('');
    setMessage('Compte de démonstration ajouté. Aucun e-mail ni accès réel n’a été créé.');
  };

  const toggleStatus = (id: string) => {
    const user = users.find((item) => item.id === id);
    if (!user || user.email.toLocaleLowerCase('fr') === currentEmail) return;
    const status: AdminUserStatus = user.status === 'Suspendu' ? 'Actif' : 'Suspendu';
    updateAdminDemo((current) => ({ ...current, users: current.users.map((item) => item.id === id ? { ...item, status } : item) }));
    audit(status === 'Suspendu' ? 'Compte suspendu' : 'Compte réactivé', user.email, user.status, status);
  };

  const updateRole = (id: string, nextRole: AdminUserRole) => {
    const user = users.find((item) => item.id === id);
    if (!user || user.email.toLocaleLowerCase('fr') === currentEmail || user.role === nextRole) return;
    updateAdminDemo((current) => ({ ...current, users: current.users.map((item) => item.id === id ? { ...item, role: nextRole } : item) }));
    audit('Rôle modifié', user.email, roleLabels[user.role], roleLabels[nextRole]);
  };

  const removeUser = (id: string) => {
    const user = users.find((item) => item.id === id);
    if (!user || user.email.toLocaleLowerCase('fr') === currentEmail || !window.confirm(`Supprimer le compte de démonstration de ${user.name} ?`)) return;
    updateAdminDemo((current) => ({ ...current, users: current.users.filter((item) => item.id !== id) }));
    audit('Compte supprimé', user.email, `${roleLabels[user.role]} · ${user.status}`, 'Supprimé');
  };

  const resetAccess = (id: string) => {
    const user = users.find((item) => item.id === id);
    if (!user || user.email.toLocaleLowerCase('fr') === currentEmail) return;
    updateAdminDemo((current) => ({ ...current, users: current.users.map((item) => item.id === id ? { ...item, status: 'Invitation envoyée', lastActive: 'Réinitialisation d’accès simulée' } : item) }));
    audit('Accès réinitialisé', user.email, user.status, 'Invitation renvoyée · démonstration');
    setMessage(`Réinitialisation d’accès simulée pour ${user.email}. Aucun courriel n’a été envoyé.`);
  };

  const beginEdit = (user: typeof users[number]) => {
    setEditingId(user.id); setEditName(user.name); setEditEmail(user.email); setMessage('');
  };
  const saveEdit = (event: FormEvent<HTMLFormElement>, id: string) => {
    event.preventDefault();
    const user = users.find((item) => item.id === id);
    const cleanEmail = editEmail.trim().toLocaleLowerCase('fr');
    if (!user || user.email.toLocaleLowerCase('fr') === currentEmail || !editName.trim() || users.some((item) => item.id !== id && item.email.toLocaleLowerCase('fr') === cleanEmail)) {
      setMessage('Nom requis et adresse e-mail unique.');
      return;
    }
    updateAdminDemo((current) => ({ ...current, users: current.users.map((item) => item.id === id ? { ...item, name: editName.trim(), email: cleanEmail } : item) }));
    audit('Profil utilisateur modifié', user.email, `${user.name} · ${user.email}`, `${editName.trim()} · ${cleanEmail}`);
    setEditingId(''); setMessage('Profil mis à jour localement.');
  };

  const activeUsers = users.filter((user) => user.status === 'Actif').length;
  return <>
    <PageHeading title="Comptes, rôles & permissions" subtitle="Administrez les comptes clients, vendeurs et équipes internes. Le compte de session actif est protégé contre la suppression, la suspension et tout changement de rôle." />
    <MetricCards items={[
      { label: 'Comptes plateforme', value: String(users.length), note: 'Clients, vendeurs et équipe' },
      { label: 'Actifs', value: String(activeUsers), note: 'Accès actif dans la maquette', tone: 'text-emerald-700' },
      { label: 'Invitations', value: String(users.filter((user) => user.status === 'Invitation envoyée').length), note: 'Aucun e-mail envoyé', tone: 'text-amber-700' },
      { label: 'Rôles représentés', value: String(new Set(users.map((user) => user.role)).size), note: 'Accès par fonction' },
    ]} />
    {message && <p role="status" className="mb-4 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-xs font-semibold text-indigo-800">{message}</p>}
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(280px,.65fr)]">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="border-b border-slate-100 p-4"><h3 className="text-sm font-extrabold">Tous les comptes</h3><div className="mt-3 grid gap-2 sm:grid-cols-[minmax(160px,1fr)_180px_170px]"><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nom, e-mail, rôle..." className="rounded-lg border border-slate-200 px-3 py-2 text-[10px]" /><select aria-label="Filtrer par rôle" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px]"><option>Tous les rôles</option>{Object.entries(roleLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select><select aria-label="Filtrer par statut" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px]"><option>Tous les statuts</option>{statuses.map((status) => <option key={status}>{status}</option>)}</select></div></div><div className="divide-y divide-slate-100">{filtered.map((user) => {
        const isCurrent = Boolean(currentEmail) && user.email.toLocaleLowerCase('fr') === currentEmail;
        return <article key={user.id} className="p-4"><div className="flex flex-col gap-3 md:flex-row md:items-center"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-indigo-50 text-xs font-black text-indigo-700">{user.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toLocaleUpperCase('fr')}</span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><strong className="truncate text-xs">{user.name}</strong>{isCurrent && <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2 py-1 text-[8px] font-extrabold text-indigo-800"><LockKeyhole size={10} /> Votre compte · session active</span>}</div><p className="mt-1 truncate text-[10px] text-slate-500">{user.email} · {user.id}</p><p className="mt-1 text-[9px] text-slate-400">{user.lastActive}</p></div><div className="flex flex-wrap items-center gap-2"><select disabled={isCurrent} aria-label={`Rôle de ${user.name}`} value={user.role} onChange={(event) => updateRole(user.id, event.target.value as AdminUserRole)} className="max-w-48 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[9px] font-bold disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400">{Object.entries(roleLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select><span className={`rounded-full px-2.5 py-1 text-[9px] font-bold ${user.status === 'Actif' ? 'bg-emerald-50 text-emerald-700' : user.status === 'Suspendu' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'}`}>{user.status}</span><button type="button" disabled={isCurrent} onClick={() => toggleStatus(user.id)} aria-label={`${user.status === 'Suspendu' ? 'Réactiver' : 'Suspendre'} ${user.name}`} title={isCurrent ? 'Votre compte actif ne peut pas être suspendu' : undefined} className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:border-amber-200 hover:text-amber-700 disabled:cursor-not-allowed disabled:opacity-40">{user.status === 'Suspendu' ? <ShieldCheck size={14} /> : <UserRoundX size={14} />}</button><button type="button" disabled={isCurrent} onClick={() => resetAccess(user.id)} aria-label={`Réinitialiser l’accès de ${user.name}`} title={isCurrent ? 'Impossible de réinitialiser votre compte actif depuis cette session' : 'Réinitialiser l’accès'} className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:border-indigo-200 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"><KeyRound size={14} /></button><button type="button" disabled={isCurrent} onClick={() => beginEdit(user)} aria-label={`Modifier ${user.name}`} className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:border-indigo-200 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"><Pencil size={14} /></button><button type="button" disabled={isCurrent} onClick={() => removeUser(user.id)} aria-label={`Supprimer ${user.name}`} title={isCurrent ? 'Votre compte actif ne peut pas être supprimé' : undefined} className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:border-rose-200 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-40"><Trash2 size={14} /></button></div></div>{editingId === user.id && <form onSubmit={(event) => saveEdit(event, user.id)} className="mt-3 grid gap-2 rounded-xl bg-slate-50 p-3 sm:grid-cols-[1fr_1fr_auto_auto]"><label className="text-[9px] font-bold">Nom<input required value={editName} onChange={(event) => setEditName(event.target.value)} className="mt-1 block w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-normal" /></label><label className="text-[9px] font-bold">E-mail<input required type="email" value={editEmail} onChange={(event) => setEditEmail(event.target.value)} className="mt-1 block w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-normal" /></label><button className="self-end rounded-lg bg-indigo-600 px-3 py-2 text-[9px] font-bold text-white">Enregistrer</button><button type="button" onClick={() => setEditingId('')} className="self-end rounded-lg border border-slate-200 px-3 py-2 text-[9px] font-bold">Annuler</button></form>}</article>;
      })}{filtered.length === 0 && <p className="p-10 text-center text-xs text-slate-500">Aucun compte correspondant.</p>}</div></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-700"><UserRoundPlus size={19} /></span><div><h3 className="text-sm font-extrabold">Créer un compte</h3><p className="mt-1 text-[10px] text-slate-500">Compte interne, partenaire ou client fictif.</p></div></div><form onSubmit={createUser} className="mt-5 space-y-3"><label className="block text-[10px] font-bold">Nom complet<input required value={name} onChange={(event) => setName(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-normal" placeholder="Nom du compte" /></label><label className="block text-[10px] font-bold">Adresse e-mail<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-normal" placeholder="nom@exemple.cm" /></label><label className="block text-[10px] font-bold">Rôle<select value={role} onChange={(event) => setRole(event.target.value as AdminUserRole)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs">{Object.entries(roleLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label><button className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 text-xs font-extrabold text-white"><MailPlus size={14} /> Préparer une invitation</button></form><p className="mt-4 rounded-xl bg-amber-50 p-3 text-[9px] leading-5 text-amber-900">La création, l’invitation, la suspension et la réinitialisation d’accès sont uniquement simulées. Aucun secret d’authentification n’est créé.</p><p className="mt-3 flex items-center gap-2 text-[9px] text-slate-500"><ShieldCheck size={13} className="text-emerald-600" />Les actions sensibles sont ajoutées au journal d’audit.</p></section>
    </div>
  </>;
}
