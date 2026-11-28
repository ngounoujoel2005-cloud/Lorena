import { FormEvent, useEffect, useMemo, useState } from 'react';
import { MailPlus, Search, ShieldCheck, UserRoundPlus, UserRoundX } from 'lucide-react';
import { MetricCards, PageHeading } from '../shared/adminPages';
import { ROLE_LABELS, type AdminRole } from '../shared/adminTypes';

const TEAM_KEY = 'lorena-demo-admin-team';
type TeamStatus = 'Actif' | 'Invitation envoyée' | 'Suspendu';
interface TeamMember { id: string; name: string; email: string; role: AdminRole; status: TeamStatus; }

const initialMembers: TeamMember[] = [
  { id: 'u1', name: 'Nadine E.', email: 'comptable@lorena.cm', role: 'accountant', status: 'Actif' },
  { id: 'u2', name: 'Samuel M.', email: 'conseiller@lorena.cm', role: 'advisor', status: 'Actif' },
  { id: 'u3', name: 'Patrick B.', email: 'logistique@lorena.cm', role: 'logistics', status: 'Invitation envoyée' },
  { id: 'u4', name: 'Aline T.', email: 'livreur@lorena.cm', role: 'courier', status: 'Actif' },
  { id: 'u5', name: 'Mireille N.', email: 'vendeur@lorena.cm', role: 'seller', status: 'Actif' },
];

export function TeamAccessPage() {
  const [members, setMembers] = useState<TeamMember[]>(() => {
    try {
      const saved = localStorage.getItem(TEAM_KEY);
      if (!saved) return initialMembers;
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed as TeamMember[] : initialMembers;
    } catch { return initialMembers; }
  });
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<AdminRole>('advisor');
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => { try { localStorage.setItem(TEAM_KEY, JSON.stringify(members)); } catch { /* local demonstration only */ } }, [members]);

  const filteredMembers = useMemo(() => members.filter((member) => `${member.name} ${member.email} ${ROLE_LABELS[member.role]} ${member.status}`.toLocaleLowerCase('fr').includes(query.trim().toLocaleLowerCase('fr'))), [members, query]);

  const invite = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (members.some((member) => member.email.toLowerCase() === email.trim().toLowerCase())) {
      setMessage('Cette adresse figure déjà dans la liste de démonstration.');
      return;
    }
    setMembers((current) => [{ id: `team-${Date.now()}`, name: name.trim(), email: email.trim(), role, status: 'Invitation envoyée' }, ...current]);
    setMessage('Invitation ajoutée localement. Aucun e-mail n’a été envoyé.');
    setName('');
    setEmail('');
  };

  const toggleStatus = (member: TeamMember) => setMembers((current) => current.map((item) => item.id === member.id ? { ...item, status: item.status === 'Suspendu' ? 'Actif' : 'Suspendu' } : item));

  return <>
    <PageHeading title="Collaborateurs & contrôle d’accès" subtitle="Préparez les comptes d’équipe et attribuez un rôle de démonstration à chaque collaborateur." />
    <MetricCards items={[{ label: 'Collaborateurs', value: String(members.length), note: 'Données locales' }, { label: 'Actifs', value: String(members.filter((item) => item.status === 'Actif').length), note: 'Accès de démonstration', tone: 'text-emerald-700' }, { label: 'Invitations', value: String(members.filter((item) => item.status === 'Invitation envoyée').length), note: 'Aucun e-mail envoyé', tone: 'text-amber-700' }]} />
    <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(300px,.8fr)]">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between"><div><h3 className="text-sm font-extrabold">Membres de l’équipe</h3><p className="mt-1 text-[10px] text-slate-400">Filtrez les comptes et suspendez ou réactivez un accès de maquette.</p></div><label className="relative"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><span className="sr-only">Rechercher un collaborateur</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nom, rôle ou e-mail" className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs outline-none focus:border-indigo-400 sm:w-56" /></label></div>
        <div className="divide-y divide-slate-100">{filteredMembers.map((member) => <article key={member.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-indigo-50 text-sm font-black text-indigo-700">{member.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</span><div className="min-w-0 flex-1"><p className="truncate text-xs font-extrabold">{member.name}</p><p className="mt-1 truncate text-[10px] text-slate-500">{member.email}</p></div><div className="flex flex-wrap items-center gap-2 sm:justify-end"><label><span className="sr-only">Rôle de {member.name}</span><select value={member.role} onChange={(event) => setMembers((current) => current.map((item) => item.id === member.id ? { ...item, role: event.target.value as AdminRole } : item))} className="max-w-48 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[9px] font-bold text-slate-600">{Object.entries(ROLE_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label><span className={`rounded-full px-2.5 py-1 text-[9px] font-bold ${member.status === 'Actif' ? 'bg-emerald-50 text-emerald-700' : member.status === 'Suspendu' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'}`}>{member.status}</span><button type="button" onClick={() => toggleStatus(member)} aria-label={`${member.status === 'Suspendu' ? 'Réactiver' : 'Suspendre'} ${member.name}`} className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:border-indigo-200 hover:text-indigo-700">{member.status === 'Suspendu' ? <ShieldCheck size={14} /> : <UserRoundX size={14} />}</button></div></article>)}{filteredMembers.length === 0 && <p className="px-5 py-12 text-center text-xs text-slate-500">Aucun collaborateur correspondant.</p>}</div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-700"><UserRoundPlus size={19} /></span><div><h3 className="text-sm font-extrabold">Inviter un collaborateur</h3><p className="mt-1 text-[10px] text-slate-500">Ajout local, sans création de compte réel.</p></div></div><form onSubmit={invite} className="mt-5 space-y-4"><label className="block text-xs font-bold">Nom complet<input required value={name} onChange={(event) => setName(event.target.value)} placeholder="Ex. Marie N."
          className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-normal outline-none focus:border-indigo-400" /></label><label className="block text-xs font-bold">Adresse e-mail<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="nom@lorena.cm" className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-normal outline-none focus:border-indigo-400" /></label><label className="block text-xs font-bold">Rôle<select value={role} onChange={(event) => setRole(event.target.value as AdminRole)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-normal">{Object.entries(ROLE_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label><button className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-xs font-extrabold text-white hover:bg-indigo-700"><MailPlus size={15} /> Préparer l’invitation</button>{message && <p role="status" className="rounded-xl bg-indigo-50 px-3 py-2.5 text-[10px] font-semibold leading-5 text-indigo-800">{message}</p>}</form></section>
    </div>
  </>;
}
