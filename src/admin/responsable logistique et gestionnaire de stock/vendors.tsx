import { useMemo, useState } from 'react';
import { ArrowLeft, BadgeCheck, Ban, FileCheck2, Plus, Search, Store, Trash2, X } from 'lucide-react';
import { PageHeading } from '../shared/adminPages';
import { updateMarketplaceDemo, useMarketplaceDemo } from '../shared/marketplaceDemoStore';
import { updateAdminDemo, useAdminDemo, type StoreApplication, type StoreApplicationStatus } from '../comptable et administration/adminDemoStore';
import { updateSellerPortalForStore } from '../vendeur/sellerPortalStore';

type StoreDraft = Pick<StoreApplication, 'owner' | 'email' | 'storeName' | 'phone' | 'pickupAddress' | 'description'>;
const emptyDraft: StoreDraft = { owner: '', email: '', storeName: '', phone: '', pickupAddress: '', description: '' };
const input = 'mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-indigo-400';
const statusClass = (status: StoreApplicationStatus, accessStatus: StoreApplication['vendorStatus']) => accessStatus === 'Suspendu' || accessStatus === 'Désactivé'
  ? 'bg-rose-50 text-rose-700'
  : status === 'Approuvée' ? 'bg-emerald-50 text-emerald-700' : status === 'Rejetée' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-800';

export function PartnerVendorsPage() {
  const { storeApplications, users } = useAdminDemo();
  const { products } = useMarketplaceDemo();
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [draft, setDraft] = useState<StoreDraft>(emptyDraft);
  const [reason, setReason] = useState('');
  const [notice, setNotice] = useState('');

  const filtered = useMemo(() => storeApplications.filter((application) =>
    `${application.storeName} ${application.owner} ${application.email} ${application.id}`.toLocaleLowerCase('fr').includes(query.trim().toLocaleLowerCase('fr'))),
  [storeApplications, query]);
  const selected = storeApplications.find((application) => application.id === selectedId);
  const selectedProducts = products.filter((product) => product.seller === selected?.storeName);
  const pendingCount = storeApplications.filter((application) => application.status === 'En attente de vérification').length;
  const activeCount = storeApplications.filter((application) => application.status === 'Approuvée' && (application.vendorStatus ?? 'Actif') === 'Actif').length;

  const addAudit = (action: string, application: StoreApplication, before: string, after: string) => ({
    id: `AUD-${Date.now()}`,
    actor: 'Patrick Biloa',
    role: 'Responsable logistique',
    action,
    target: `${application.storeName} · ${application.id}`,
    before,
    after,
    timestamp: new Date().toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'medium' }),
    status: 'Journalisé' as const,
  });

  const decideApplication = (status: StoreApplicationStatus) => {
    if (!selected) return;
    if (status === 'Approuvée' && !selected.contractAccepted) {
      setNotice('Impossible d’activer la boutique : le contrat vendeur doit être accepté.');
      return;
    }
    if ((status === 'Rejetée' || status === 'Informations complémentaires requises') && !reason.trim()) {
      setNotice('Saisissez un motif détaillé pour le refus ou la demande de complément.');
      return;
    }
    const decisionNote = status === 'Approuvée' ? 'Dossier vérifié · accès vendeur activé.' : reason.trim();
    updateAdminDemo((current) => ({
      ...current,
      users: status === 'Approuvée'
        ? current.users.some((user) => user.email.toLocaleLowerCase('fr') === selected.email.toLocaleLowerCase('fr'))
          ? current.users.map((user) => user.email.toLocaleLowerCase('fr') === selected.email.toLocaleLowerCase('fr') ? { ...user, role: 'seller', status: 'Actif', lastActive: 'Boutique validée · accès vendeur activé' } : user)
          : [{ id: selected.id, name: selected.owner, email: selected.email, role: 'seller', status: 'Actif', lastActive: 'Boutique validée · accès vendeur activé' }, ...current.users]
        : current.users,
      storeApplications: current.storeApplications.map((application) => application.id === selected.id
        ? { ...application, status, vendorStatus: status === 'Approuvée' ? 'Actif' : application.vendorStatus, decisionNote }
        : application),
      auditEvents: [addAudit(status === 'Approuvée' ? 'Boutique validée' : status === 'Rejetée' ? 'Dossier vendeur rejeté' : 'Complément demandé', selected, selected.status, `${status} · ${decisionNote}`), ...current.auditEvents],
    }));
    if (status === 'Approuvée' || status === 'Rejetée') {
      updateSellerPortalForStore(selected.storeName, (current) => ({
        ...current,
        store: {
          ...current.store,
          status: status === 'Approuvée' ? 'Active' : 'Suspendue',
          statusReason: status === 'Rejetée' ? decisionNote : undefined,
          configured: status === 'Approuvée',
        },
      }));
    }
    setNotice(`${selected.storeName} : ${status.toLocaleLowerCase('fr')} · notification vendeur simulée.`);
    setReason('');
  };

  const setVendorAccess = (accessStatus: 'Actif' | 'Suspendu') => {
    if (!selected || selected.status !== 'Approuvée') return;
    if (accessStatus === 'Suspendu' && !reason.trim()) {
      setNotice('Saisissez le motif de suspension pour le notifier au vendeur.');
      return;
    }
    const note = accessStatus === 'Suspendu' ? reason.trim() : '';
    const previous = selected.vendorStatus ?? 'Actif';
    updateAdminDemo((current) => ({
      ...current,
      storeApplications: current.storeApplications.map((application) => application.id === selected.id ? { ...application, vendorStatus: accessStatus, decisionNote: accessStatus === 'Suspendu' ? note : 'Accès vendeur réactivé.' } : application),
      users: current.users.map((user) => user.email.toLocaleLowerCase('fr') === selected.email.toLocaleLowerCase('fr')
        ? { ...user, status: accessStatus === 'Actif' ? 'Actif' : 'Suspendu', lastActive: accessStatus === 'Actif' ? 'Accès vendeur réactivé' : 'Accès vendeur suspendu' }
        : user),
      auditEvents: [addAudit(accessStatus === 'Actif' ? 'Boutique réactivée' : 'Boutique suspendue', selected, previous, accessStatus === 'Suspendu' ? `${accessStatus} · ${note}` : accessStatus), ...current.auditEvents],
    }));
    updateSellerPortalForStore(selected.storeName, (current) => ({ ...current, store: { ...current.store, status: accessStatus === 'Actif' ? 'Active' : 'Suspendue', statusReason: note || undefined, configured: accessStatus === 'Actif' } }));
    setNotice(`${selected.storeName} : accès ${accessStatus.toLocaleLowerCase('fr')}${note ? ` · motif transmis au vendeur : ${note}` : ''}.`);
    setReason('');
  };

  const rejectVendor = () => {
    if (!selected || !reason.trim()) {
      setNotice('Saisissez un motif détaillé avant de rejeter la boutique.');
      return;
    }
    const note = reason.trim();
    updateMarketplaceDemo((current) => ({
      ...current,
      products: current.products.map((product) => product.seller === selected.storeName
        ? { ...product, status: 'Masqué' }
        : product),
    }));
    updateAdminDemo((current) => ({
      ...current,
      storeApplications: current.storeApplications.map((application) => application.id === selected.id
        ? { ...application, status: 'Rejetée', vendorStatus: 'Désactivé', decisionNote: note }
        : application),
      users: current.users.map((user) => user.email.toLocaleLowerCase('fr') === selected.email.toLocaleLowerCase('fr')
        ? { ...user, status: 'Suspendu', lastActive: 'Boutique rejetée · accès désactivé' }
        : user),
      auditEvents: [addAudit('Boutique rejetée', selected, selected.status, `Rejetée · ${note}`), ...current.auditEvents],
    }));
    updateSellerPortalForStore(selected.storeName, (current) => ({ ...current, store: { ...current.store, status: 'Suspendue', statusReason: note, configured: false } }));
    setNotice(`${selected.storeName} rejetée. Ses produits ont été masqués et son accès désactivé.`);
    setReason('');
  };

  const deleteVendor = () => {
    if (!selected || !window.confirm(`Supprimer la boutique ${selected.storeName} et retirer ses produits du catalogue de démonstration ?`)) return;
    updateMarketplaceDemo((current) => ({ ...current, products: current.products.filter((product) => product.seller !== selected.storeName) }));
    updateAdminDemo((current) => ({
      ...current,
      users: current.users.filter((user) => user.email.toLocaleLowerCase('fr') !== selected.email.toLocaleLowerCase('fr')),
      storeApplications: current.storeApplications.filter((application) => application.id !== selected.id),
      auditEvents: [addAudit('Boutique supprimée', selected, selected.status, 'Supprimée · produits associés retirés'), ...current.auditEvents],
    }));
    updateSellerPortalForStore(selected.storeName, (current) => ({ ...current, store: { ...current.store, status: 'Suspendue', configured: false } }));
    setSelectedId('');
    setNotice(`Boutique ${selected.storeName} supprimée.`);
  };

  const createStore = () => {
    if (!draft.owner.trim() || !draft.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email) || !draft.storeName.trim() || !draft.phone.trim() || !draft.pickupAddress.trim()) {
      setNotice('Le propriétaire, l’e-mail valide, la boutique, le téléphone et l’adresse de collecte sont requis.');
      return;
    }
    if (storeApplications.some((application) => application.email.toLocaleLowerCase('fr') === draft.email.trim().toLocaleLowerCase('fr') || application.storeName.toLocaleLowerCase('fr') === draft.storeName.trim().toLocaleLowerCase('fr'))) {
      setNotice('Une boutique ou un compte vendeur utilise déjà ce nom ou cette adresse e-mail.');
      return;
    }
    const id = `APP-${String(Date.now()).slice(-6)}`;
    const created: StoreApplication = {
      ...draft,
      id,
      niu: 'À compléter',
      rccm: 'À compléter',
      payoutAccount: 'À configurer',
      documents: ['Boutique créée par l’administration · pièces à compléter'],
      contractAccepted: true,
      status: 'Approuvée',
      vendorStatus: 'Actif',
      decisionNote: 'Boutique créée et activée par l’administration.',
      submittedAt: new Date().toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }),
    };
    updateAdminDemo((current) => ({
      ...current,
      storeApplications: [created, ...current.storeApplications],
      users: [{ id, name: created.owner, email: created.email, role: 'seller', status: 'Actif', lastActive: 'Boutique créée · accès vendeur activé' }, ...current.users],
      auditEvents: [addAudit('Boutique créée par l’administration', created, 'Aucun dossier', 'Approuvée · accès vendeur actif'), ...current.auditEvents],
    }));
    setSelectedId(id);
    setCreateOpen(false);
    setDraft(emptyDraft);
    setNotice(`${created.storeName} créée et activée. Les pièces légales et le moyen de reversement restent à compléter.`);
  };

  return <>
    <PageHeading title="Vendeurs partenaires" subtitle="Inspectez les boutiques, examinez les demandes d’adhésion, consultez leurs produits et leur contrat, puis gérez leur accès." action={<button type="button" onClick={() => { setDraft(emptyDraft); setCreateOpen(true); setNotice(''); }} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white"><Plus size={14} />Créer une boutique</button>} />
    <div className="mb-4 grid gap-3 sm:grid-cols-3"><div className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-[9px] font-bold uppercase text-slate-400">Boutiques enregistrées</p><p className="mt-1 text-xl font-black">{storeApplications.length}</p></div><div className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-[9px] font-bold uppercase text-amber-700">Demandes à examiner</p><p className="mt-1 text-xl font-black">{pendingCount}</p></div><div className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-[9px] font-bold uppercase text-emerald-700">Accès actifs</p><p className="mt-1 text-xl font-black">{activeCount}</p></div></div>
    {notice && <p role="status" className="mb-4 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-xs font-semibold text-indigo-800">{notice}</p>}
    {selected ? <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <button type="button" onClick={() => { setSelectedId(''); setReason(''); }} className="mb-5 inline-flex items-center gap-1.5 text-[10px] font-bold text-indigo-700"><ArrowLeft size={13} />Retour à la liste des vendeurs</button>
      <div className="flex flex-wrap items-start justify-between gap-3"><div className="flex items-start gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-50 text-indigo-700"><Store size={20} /></span><div><p className="text-[9px] font-bold uppercase tracking-wider text-indigo-600">Fiche boutique · {selected.id}</p><h2 className="mt-1 text-xl font-black">{selected.storeName}</h2><p className="mt-1 text-[10px] text-slate-500">{selected.description || 'Aucune description renseignée.'}</p></div></div><span className={`rounded-full px-3 py-1.5 text-[9px] font-bold ${statusClass(selected.status, selected.vendorStatus)} `}>{selected.vendorStatus ?? (selected.status === 'Approuvée' ? 'Actif' : selected.status)}</span></div>
      <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4"><div className="rounded-xl bg-slate-50 p-4"><p className="text-[9px] font-bold uppercase text-slate-400">Propriétaire</p><p className="mt-1 text-xs font-extrabold">{selected.owner}</p><p className="mt-1 text-[10px] text-slate-600">{selected.email}</p></div><div className="rounded-xl bg-slate-50 p-4"><p className="text-[9px] font-bold uppercase text-slate-400">Coordonnées</p><p className="mt-1 text-[10px]">{selected.phone}</p><p className="mt-1 text-[10px]">{selected.pickupAddress}</p></div><div className="rounded-xl bg-slate-50 p-4"><p className="text-[9px] font-bold uppercase text-slate-400">Identifiants légaux</p><p className="mt-1 text-[10px]"><strong>NIU :</strong> {selected.niu}</p><p className="mt-1 text-[10px]"><strong>RCCM :</strong> {selected.rccm}</p></div><div className="rounded-xl bg-slate-50 p-4"><p className="text-[9px] font-bold uppercase text-slate-400">Reversement</p><p className="mt-1 text-[10px]">{selected.payoutAccount}</p></div></div>
      <div className="mt-4 grid gap-4 xl:grid-cols-2"><section className="rounded-xl border border-slate-100 p-4"><div className="flex items-center justify-between gap-2"><h3 className="text-xs font-extrabold">Produits de la boutique</h3><span className="rounded-full bg-slate-100 px-2 py-1 text-[8px] font-bold">{selectedProducts.length} produit(s)</span></div><div className="mt-3 divide-y divide-slate-100">{selectedProducts.map((product) => <div key={product.id} className="flex items-center gap-3 py-2.5">{(product.images?.[0] ?? product.image) ? <img src={product.images?.[0] ?? product.image} alt="" className="h-10 w-10 rounded-lg bg-slate-50 object-contain p-1" /> : <span className="grid h-10 w-10 place-items-center rounded-lg bg-slate-50"><Store size={15} /></span>}<div className="min-w-0 flex-1"><p className="truncate text-[10px] font-bold">{product.name}</p><p className="text-[9px] text-slate-500">{product.sku} · stock {product.stock}</p></div><span className="text-[9px] font-semibold">{new Intl.NumberFormat('fr-FR').format(product.price)} FCFA</span></div>)}{selectedProducts.length === 0 && <p className="py-4 text-[10px] text-slate-400">Aucun produit publié pour cette boutique.</p>}</div></section><section className="rounded-xl border border-slate-100 p-4"><div className="flex items-center gap-2"><FileCheck2 size={15} className="text-indigo-600" /><h3 className="text-xs font-extrabold">Documents & contrat vendeur</h3></div><div className="mt-3 space-y-2">{selected.documents.map((document) => <p key={document} className="rounded-lg bg-slate-50 px-3 py-2 text-[9px]">{document}</p>)}</div><p className={`mt-3 inline-flex items-center gap-1.5 text-[10px] font-bold ${selected.contractAccepted ? 'text-emerald-700' : 'text-amber-800'}`}><BadgeCheck size={14} />{selected.contractAccepted ? 'Contrat vendeur v2.1 accepté' : 'Contrat vendeur non accepté'}</p><p className="mt-2 text-[9px] text-slate-500">Dossier reçu le {selected.submittedAt}</p>{selected.decisionNote && <p className="mt-3 rounded-lg bg-amber-50 p-3 text-[9px] leading-4 text-amber-900"><strong>Dernière décision :</strong> {selected.decisionNote}</p>}</section></div>
      {selected.status === 'En attente de vérification' && <><label className="mt-4 block text-[10px] font-bold text-slate-700">Motif de rejet ou informations complémentaires<textarea rows={2} value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Précisez le document ou l’information manquante..." className={input} /></label><div className="mt-4 flex flex-wrap gap-2"><button type="button" disabled={!selected.contractAccepted} onClick={() => decideApplication('Approuvée')} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-emerald-600 px-4 text-[10px] font-extrabold text-white disabled:opacity-40"><BadgeCheck size={14} />Valider & activer</button><button type="button" onClick={() => decideApplication('Informations complémentaires requises')} className="min-h-10 rounded-lg border border-amber-200 px-4 text-[10px] font-bold text-amber-900">Demander un complément</button><button type="button" onClick={() => decideApplication('Rejetée')} className="min-h-10 rounded-lg border border-rose-200 px-4 text-[10px] font-bold text-rose-700">Rejeter</button></div></>}
      {selected.status === 'Informations complémentaires requises' && <button type="button" onClick={() => decideApplication('En attente de vérification')} className="mt-4 min-h-10 rounded-lg border border-indigo-200 px-4 text-[10px] font-bold text-indigo-800">Remettre dans la file après réception des pièces</button>}
      {selected.status === 'Approuvée' && <div className="mt-4 space-y-3"><div className="flex flex-wrap gap-2"><button type="button" onClick={() => setVendorAccess((selected.vendorStatus ?? 'Actif') === 'Actif' ? 'Suspendu' : 'Actif')} className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-4 text-[10px] font-bold ${(selected.vendorStatus ?? 'Actif') === 'Actif' ? 'border border-amber-200 text-amber-900' : 'bg-emerald-600 text-white'}`}><Ban size={13} />{(selected.vendorStatus ?? 'Actif') === 'Actif' ? 'Mettre en pause' : 'Réactiver la boutique'}</button></div><label className="block text-[10px] font-bold text-slate-700">Motif de suspension ou de rejet<textarea rows={2} value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Obligatoire pour une mise en pause ou un rejet..." className={input} /></label><button type="button" onClick={rejectVendor} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-rose-200 px-4 text-[10px] font-bold text-rose-700"><X size={13} />Rejeter la boutique</button></div>}
      {selected.status === 'Rejetée' && <button type="button" onClick={() => decideApplication('En attente de vérification')} className="mt-4 min-h-10 rounded-lg border border-indigo-200 px-4 text-[10px] font-bold text-indigo-800">Remettre dans la file de validation</button>}
      <button type="button" onClick={deleteVendor} className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg border border-rose-200 px-4 text-[10px] font-bold text-rose-700"><Trash2 size={13} />Supprimer la boutique</button>
    </section> : <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4"><div><h2 className="text-sm font-extrabold">Boutiques et demandes d’adhésion</h2><p className="mt-1 text-[10px] text-slate-500">Cliquez sur le statut ou la boutique pour ouvrir sa fiche détaillée.</p></div><label className="relative"><Search size={13} className="absolute left-3 top-2.5 text-slate-400" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Boutique, vendeur, e-mail..." className={`${input} w-64 pl-8`} /></label></div><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-xs"><thead className="bg-slate-50 text-[9px] uppercase text-slate-400"><tr><th className="px-4 py-3">Boutique</th><th className="px-4 py-3">Propriétaire</th><th className="px-4 py-3">Produits</th><th className="px-4 py-3">Contrat</th><th className="px-4 py-3">Statut</th><th className="px-4 py-3">Dossier</th></tr></thead><tbody className="divide-y divide-slate-100">{filtered.map((application) => <tr key={application.id} className="hover:bg-slate-50/60"><td className="px-4 py-3"><button type="button" onClick={() => { setSelectedId(application.id); setReason(''); setNotice(''); }} className="text-left"><strong className="text-[10px]">{application.storeName}</strong><span className="mt-1 block text-[9px] text-slate-500">{application.id}</span></button></td><td className="px-4 py-3"><p className="text-[10px] font-semibold">{application.owner}</p><p className="text-[9px] text-slate-500">{application.email}</p></td><td className="px-4 py-3 text-[10px]">{products.filter((product) => product.seller === application.storeName).length}</td><td className="px-4 py-3 text-[9px]">{application.contractAccepted ? 'Accepté' : 'À accepter'}</td><td className="px-4 py-3"><button type="button" onClick={() => { setSelectedId(application.id); setReason(''); setNotice(''); }} className={`rounded-full px-2.5 py-1 text-[8px] font-bold ${statusClass(application.status, application.vendorStatus)}`}>{application.vendorStatus ?? (application.status === 'Approuvée' ? 'Actif' : application.status)}</button></td><td className="px-4 py-3 text-[9px] text-slate-500">{application.submittedAt}</td></tr>)}{filtered.length === 0 && <tr><td colSpan={6} className="p-10 text-center text-xs text-slate-500">Aucune boutique ne correspond à la recherche.</td></tr>}</tbody></table></div></section>}
    {createOpen && <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setCreateOpen(false); }} className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4"><section role="dialog" aria-modal="true" aria-labelledby="create-store-title" className="w-full max-w-xl rounded-2xl bg-white p-5 shadow-2xl"><div className="flex items-start justify-between gap-3"><div><p className="text-[9px] font-extrabold uppercase tracking-wider text-indigo-600">Création administrative</p><h2 id="create-store-title" className="mt-1 text-lg font-black">Créer une boutique partenaire</h2><p className="mt-1 text-[9px] leading-4 text-slate-500">La boutique sera activée dans cette maquette; NIU, RCCM et reversements pourront être complétés ultérieurement.</p></div><button type="button" onClick={() => setCreateOpen(false)} aria-label="Fermer" className="rounded-lg p-2 text-slate-500">×</button></div><div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-[10px] font-bold">Nom du propriétaire<input value={draft.owner} onChange={(event) => setDraft({ ...draft, owner: event.target.value })} className={input} /></label><label className="text-[10px] font-bold">Nom de la boutique<input value={draft.storeName} onChange={(event) => setDraft({ ...draft, storeName: event.target.value })} className={input} /></label><label className="text-[10px] font-bold">Adresse e-mail<input type="email" value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} className={input} /></label><label className="text-[10px] font-bold">Téléphone<input value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} className={input} /></label><label className="text-[10px] font-bold sm:col-span-2">Adresse de collecte<input value={draft.pickupAddress} onChange={(event) => setDraft({ ...draft, pickupAddress: event.target.value })} className={input} /></label><label className="text-[10px] font-bold sm:col-span-2">Description de la boutique<textarea rows={2} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} className={input} /></label></div><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setCreateOpen(false)} className="rounded-lg border border-slate-200 px-4 py-2.5 text-[10px] font-bold">Annuler</button><button type="button" onClick={createStore} className="rounded-lg bg-indigo-600 px-4 py-2.5 text-[10px] font-bold text-white">Créer & activer</button></div></section></div>}
  </>;
}
