import { useState } from 'react';
import { BadgeCheck, CircleAlert, FileCheck2, Store, X } from 'lucide-react';
import { MetricCards, PageHeading } from '../shared/adminPages';
import { updateAdminDemo, useAdminDemo, type StoreApplicationStatus } from './adminDemoStore';
import { updateSellerPortal, useSellerPortal } from '../vendeur/sellerPortalStore';

const statuses: StoreApplicationStatus[] = ['En attente de vérification', 'Approuvée', 'Rejetée', 'Informations complémentaires requises'];

export function StoreApprovalsPage() {
  const { storeApplications } = useAdminDemo();
  const portal = useSellerPortal();
  const [selectedId, setSelectedId] = useState(storeApplications.find((item) => item.status === 'En attente de vérification')?.id ?? storeApplications[0]?.id ?? '');
  const [reason, setReason] = useState('');
  const [notice, setNotice] = useState('');
  const selected = storeApplications.find((item) => item.id === selectedId);

  const decide = (status: StoreApplicationStatus) => {
    if (!selected) return;
    if ((status === 'Rejetée' || status === 'Informations complémentaires requises') && !reason.trim()) {
      setNotice('Saisissez un motif détaillé pour le refus ou la demande de complément.');
      return;
    }
    if (status === 'Approuvée' && !selected.contractAccepted) {
      setNotice('Impossible d’activer la boutique : le contrat vendeur n’est pas encore accepté.');
      return;
    }
    const note = status === 'Approuvée' ? 'Dossier vérifié · accès vendeur activé.' : status === 'En attente de vérification' ? 'Dossier remis dans la file de vérification.' : reason.trim();
    updateAdminDemo((current) => ({
      ...current,
      users: status === 'Approuvée'
        ? current.users.some((user) => user.email.toLocaleLowerCase('fr') === selected.email.toLocaleLowerCase('fr'))
          ? current.users.map((user) => user.email.toLocaleLowerCase('fr') === selected.email.toLocaleLowerCase('fr') ? { ...user, role: 'seller', status: 'Actif', lastActive: 'Boutique validée · accès vendeur activé' } : user)
          : [{ id: selected.id, name: selected.owner, email: selected.email, role: 'seller', status: 'Actif', lastActive: 'Boutique validée · accès vendeur activé' }, ...current.users]
        : current.users,
      storeApplications: current.storeApplications.map((item) => item.id === selected.id ? { ...item, status, decisionNote: note } : item),
      auditEvents: [{
        id: `AUD-${Date.now()}`,
        actor: 'Administrateur Lorena',
        role: 'Administrateur',
        action: status === 'Approuvée' ? 'Boutique validée' : status === 'Rejetée' ? 'Dossier vendeur rejeté' : 'Complément demandé',
        target: `${selected.storeName} · ${selected.id}`,
        before: selected.status,
        after: `${status} · ${note}`,
        timestamp: new Date().toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'medium' }),
        status: 'Journalisé',
      }, ...current.auditEvents],
    }));
    if (selected.storeName === portal.store.name && status === 'Approuvée') {
      updateSellerPortal((current) => ({ ...current, store: { ...current.store, status: 'Active', configured: true } }));
    }
    setNotice(`${selected.storeName} : ${status.toLocaleLowerCase('fr')} · notification vendeur simulée.`);
    setReason('');
  };

  return <>
    <PageHeading title="Validation des boutiques vendeurs" subtitle="Inspectez l’identité, les pièces, le point de collecte et le contrat avant d’activer une nouvelle boutique." />
    <MetricCards items={[
      { label: 'À vérifier', value: String(storeApplications.filter((item) => item.status === 'En attente de vérification').length), note: 'Dossiers nouvellement soumis', tone: 'text-amber-700' },
      { label: 'Approuvées', value: String(storeApplications.filter((item) => item.status === 'Approuvée').length), note: 'Accès vendeur activable', tone: 'text-emerald-700' },
      { label: 'Compléments requis', value: String(storeApplications.filter((item) => item.status === 'Informations complémentaires requises').length), note: 'Motif communiqué', tone: 'text-indigo-700' },
    ]} />
    {notice && <p role="status" className="mb-4 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-xs font-semibold text-indigo-800">{notice}</p>}
    <div className="grid gap-5 xl:grid-cols-[minmax(280px,.72fr)_minmax(0,1.28fr)]">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-4"><h3 className="text-sm font-extrabold">File des demandes</h3><p className="mt-1 text-[10px] text-slate-500">Sélectionnez un dossier pour l’inspecter.</p></div>
        <div className="divide-y divide-slate-100">{storeApplications.map((application) => <button key={application.id} type="button" onClick={() => { setSelectedId(application.id); setReason(''); setNotice(''); }} className={`w-full p-4 text-left ${selectedId === application.id ? 'bg-indigo-50' : 'hover:bg-slate-50'}`}><div className="flex items-center justify-between gap-2"><strong className="text-xs">{application.storeName}</strong><span className={`rounded-full px-2 py-1 text-[8px] font-bold ${application.status === 'Approuvée' ? 'bg-emerald-50 text-emerald-700' : application.status === 'Rejetée' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-800'}`}>{application.status}</span></div><p className="mt-1 text-[9px] text-slate-500">{application.owner} · {application.id}</p><p className="mt-1 text-[9px] text-slate-400">{application.submittedAt}</p></button>)}</div>
      </section>
      {selected ? <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3"><div className="flex items-start gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-50 text-indigo-700"><Store size={20} /></span><div><p className="text-[9px] font-bold uppercase tracking-wider text-indigo-600">Inspection dossier · {selected.id}</p><h3 className="mt-1 text-base font-black">{selected.storeName}</h3><p className="mt-1 text-[10px] text-slate-500">{selected.description}</p></div></div><span className="rounded-full bg-slate-100 px-3 py-1.5 text-[9px] font-bold">{selected.status}</span></div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2"><div className="rounded-xl bg-slate-50 p-4"><p className="text-[9px] font-bold uppercase text-slate-400">Propriétaire légal</p><p className="mt-1 text-xs font-extrabold">{selected.owner}</p><p className="mt-1 text-[10px] text-slate-600">{selected.email} · {selected.phone}</p></div><div className="rounded-xl bg-slate-50 p-4"><p className="text-[9px] font-bold uppercase text-slate-400">Identifiants entreprise</p><p className="mt-1 text-[10px]"><strong>NIU :</strong> {selected.niu}</p><p className="mt-1 text-[10px]"><strong>RCCM :</strong> {selected.rccm}</p></div><div className="rounded-xl bg-slate-50 p-4"><p className="text-[9px] font-bold uppercase text-slate-400">Point de collecte</p><p className="mt-1 text-[10px]">{selected.pickupAddress}</p></div><div className="rounded-xl bg-slate-50 p-4"><p className="text-[9px] font-bold uppercase text-slate-400">Reversement déclaré</p><p className="mt-1 text-[10px]">{selected.payoutAccount}</p></div></div>
        <div className="mt-4 rounded-xl border border-slate-100 p-4"><div className="flex items-center justify-between"><h4 className="text-xs font-extrabold">Pièces justificatives</h4><span className="text-[9px] text-slate-400">Inspection manuelle simulée</span></div><div className="mt-3 grid gap-2 sm:grid-cols-3">{selected.documents.map((document) => <div key={document} className="flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-[9px] font-semibold text-slate-700"><FileCheck2 size={14} className={document.includes('vérifiée') ? 'shrink-0 text-emerald-600' : 'shrink-0 text-amber-600'} />{document}</div>)}</div><p className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-bold">{selected.contractAccepted ? <><BadgeCheck size={14} className="text-emerald-600" />Contrat vendeur v2.1 accepté</> : <><CircleAlert size={14} className="text-amber-600" />Contrat vendeur non accepté</>}</p></div>
        {selected.decisionNote && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-[10px] leading-5 text-amber-900"><strong>Dernière décision :</strong> {selected.decisionNote}</p>}
        {selected.status === 'En attente de vérification' && <><label className="mt-4 block text-[10px] font-bold text-slate-700">Motif de refus ou d’informations complémentaires<textarea rows={2} value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Précisez le document ou l’information manquante..." className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-normal" /></label><div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={() => decide('Approuvée')} disabled={!selected.contractAccepted} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-40"><BadgeCheck size={15} /> Valider & activer la boutique</button><button type="button" onClick={() => decide('Informations complémentaires requises')} className="min-h-11 rounded-xl border border-amber-200 px-4 text-xs font-bold text-amber-900">Demander un complément</button><button type="button" onClick={() => decide('Rejetée')} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-rose-200 px-4 text-xs font-bold text-rose-700"><X size={14} /> Rejeter</button></div></>}
        {selected.status === 'Informations complémentaires requises' && <button type="button" onClick={() => decide('En attente de vérification')} className="mt-4 min-h-11 rounded-xl border border-indigo-200 px-4 text-xs font-bold text-indigo-800">Remettre dans la file après réception des pièces</button>}
      </section> : <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-xs text-slate-500">Aucune demande à afficher.</div>}
    </div>
  </>;
}
