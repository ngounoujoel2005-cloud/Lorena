import { useEffect, useState } from 'react';
import { Check, ImagePlus, MapPin, Store, Sun, Trash2 } from 'lucide-react';
import { PageHeading } from '../shared/adminPages';
import { updateMarketplaceDemo, useMarketplaceDemo } from '../shared/marketplaceDemoStore';
import { updateSellerPortal, useSellerPortal, type SellerStoreProfile } from './sellerPortalStore';

const fieldClass = 'mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-normal outline-none focus:border-indigo-400';

export function SellerStoreProfilePage() {
  const { store, subOrderStatuses } = useSellerPortal();
  const { orders } = useMarketplaceDemo();
  const [draft, setDraft] = useState<SellerStoreProfile>(store);
  const [notice, setNotice] = useState('');
  const [closeDialog, setCloseDialog] = useState(false);
  const [confirmation, setConfirmation] = useState('');
  const activeOrders = orders.filter((order) => order.lines.some((line) => line.seller === store.name) && !['Livrée', 'Annulée / Rupture'].includes(subOrderStatuses[order.id] ?? order.status));
  useEffect(() => setDraft(store), [store]);

  const save = () => {
    if (!draft.name.trim() || !draft.slug.trim() || !draft.phone.trim() || !draft.pickupAddress.trim()) {
      setNotice('Renseignez le nom, l’URL, le téléphone et le point de collecte.');
      return;
    }
    updateSellerPortal((current) => ({ ...current, store: { ...draft, slug: draft.slug.trim().toLocaleLowerCase().replaceAll(/[^a-z0-9-]/g, '-'), configured: true } }));
    if (draft.name.trim() !== store.name) {
      updateMarketplaceDemo((current) => ({
        ...current,
        products: current.products.map((product) => product.seller === store.name ? { ...product, seller: draft.name.trim() } : product),
        orders: current.orders.map((order) => {
          const { [store.name]: fulfillment, ...otherFulfillment } = order.sellerFulfillment ?? {};
          return {
            ...order,
            lines: order.lines.map((line) => line.seller === store.name ? { ...line, seller: draft.name.trim() } : line),
            sellerFulfillment: fulfillment ? { ...otherFulfillment, [draft.name.trim()]: fulfillment } : order.sellerFulfillment,
          };
        }),
      }));
    }
    setNotice('Profil de boutique enregistré et conservé dans ce navigateur.');
  };
  const set = <K extends keyof SellerStoreProfile>(key: K, value: SellerStoreProfile[K]) => setDraft((current) => ({ ...current, [key]: value }));

  const closeStore = () => {
    if (activeOrders.length > 0) {
      setNotice(`Fermeture impossible : ${activeOrders.length} commande(s) sont encore actives.`);
      setCloseDialog(false);
      return;
    }
    if (confirmation !== 'FERMER') {
      setNotice('Saisissez exactement FERMER pour confirmer.');
      return;
    }
    updateSellerPortal((current) => ({ ...current, store: { ...current.store, status: 'Suspendue', configured: false } }));
    setDraft((current) => ({ ...current, status: 'Suspendue', configured: false }));
    setConfirmation('');
    setCloseDialog(false);
    setNotice('La boutique de démonstration a été fermée.');
  };

  return <>
    <PageHeading title="Ma boutique" subtitle="Configurez la vitrine publique, le point de collecte et les modalités de versement." action={<span className={`rounded-full px-3 py-2 text-[10px] font-extrabold ${draft.status === 'Active' ? 'bg-emerald-50 text-emerald-800' : draft.status === 'Suspendue' ? 'bg-rose-50 text-rose-800' : 'bg-amber-50 text-amber-800'}`}>{draft.status}</span>} />
    {notice && <p role="status" className="mb-4 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-xs font-semibold text-indigo-800">{notice}</p>}
    <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-4"><div className="grid gap-2 sm:grid-cols-4">{[{ label: '1 · Identité de la boutique', done: Boolean(draft.name && draft.slug) }, { label: '2 · Point de collecte', done: Boolean(draft.pickupAddress) }, { label: '3 · Reversements', done: Boolean(draft.payoutDetails) }, { label: '4 · Soumettre à validation', done: draft.status === 'Active' }].map((step) => <div key={step.label} className={`rounded-xl px-3 py-3 text-[10px] font-bold ${step.done ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-50 text-slate-500'}`}>{step.done ? '✓ ' : ''}{step.label}</div>)}</div></section>
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(280px,.85fr)]">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <h3 className="text-sm font-extrabold">Identité & informations commerciales</h3>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-bold text-slate-700 sm:col-span-2">Nom de la boutique<input value={draft.name} onChange={(event) => set('name', event.target.value)} className={fieldClass} /></label>
          <label className="text-xs font-bold text-slate-700 sm:col-span-2">URL publique · lorena.example/boutique/<input value={draft.slug} onChange={(event) => set('slug', event.target.value)} className={fieldClass} /></label>
          <label className="text-xs font-bold text-slate-700">Catégorie principale<select value={draft.category} onChange={(event) => set('category', event.target.value)} className={fieldClass}><option>Électronique</option><option>Mode & accessoires</option><option>Maison & confort</option><option>Beauté & soins</option><option>Alimentation</option></select></label>
          <label className="text-xs font-bold text-slate-700">Téléphone / WhatsApp<input value={draft.phone} onChange={(event) => set('phone', event.target.value)} className={fieldClass} /></label>
          <label className="text-xs font-bold text-slate-700">E-mail professionnel<input type="email" value={draft.email} onChange={(event) => set('email', event.target.value)} className={fieldClass} /></label>
          <label className="text-xs font-bold text-slate-700">Horaires d’ouverture<input value={draft.openingHours} onChange={(event) => set('openingHours', event.target.value)} className={fieldClass} /></label>
          <label className="text-xs font-bold text-slate-700 sm:col-span-2">Description publique<textarea rows={3} value={draft.description} onChange={(event) => set('description', event.target.value)} className={fieldClass} /></label>
          <label className="text-xs font-bold text-slate-700 sm:col-span-2">Adresse / point de collecte pour les livreurs<input value={draft.pickupAddress} onChange={(event) => set('pickupAddress', event.target.value)} className={fieldClass} /></label>
          <label className="text-xs font-bold text-slate-700">Mode de reversement<select value={draft.payoutMethod} onChange={(event) => set('payoutMethod', event.target.value)} className={fieldClass}><option>Mobile Money</option><option>Compte bancaire</option></select></label>
          <label className="text-xs font-bold text-slate-700">Coordonnées de versement<input value={draft.payoutDetails} onChange={(event) => set('payoutDetails', event.target.value)} className={fieldClass} /></label>
          <label className="text-xs font-bold text-slate-700 sm:col-span-2">Politique de retour affichée aux clients<textarea rows={3} value={draft.returnPolicy} onChange={(event) => set('returnPolicy', event.target.value)} className={fieldClass} /></label>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {(['logoName', 'bannerName'] as const).map((field) => <label key={field} className="flex min-h-24 cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 p-4"><ImagePlus className="shrink-0 text-indigo-600" size={20} /><span className="min-w-0"><span className="block text-xs font-bold">{field === 'logoName' ? 'Logo' : 'Bannière'}</span><span className="mt-1 block truncate text-[9px] text-slate-500">{draft[field] || 'Choisir un fichier · aperçu local'}</span></span><input type="file" accept="image/*" className="sr-only" onChange={(event) => { const file = event.target.files?.[0]; if (file) set(field, file.name); }} /></label>)}
        </div>
        <div className="mt-5 flex flex-wrap gap-3"><button type="button" onClick={save} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-xs font-extrabold text-white"><Check size={15} /> Enregistrer la boutique</button><button type="button" onClick={() => { updateSellerPortal((current) => ({ ...current, store: { ...current.store, vacationMode: !current.store.vacationMode } })); setDraft((current) => ({ ...current, vacationMode: !current.vacationMode })); setNotice(draft.vacationMode ? 'Mode vacances désactivé.' : 'Mode vacances activé : les ventes sont en pause.'); }} className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 py-3 text-xs font-bold ${draft.vacationMode ? 'border-amber-300 bg-amber-50 text-amber-900' : 'border-slate-200 text-slate-700'}`}><Sun size={15} />{draft.vacationMode ? 'Désactiver le mode vacances' : 'Activer le mode vacances'}</button></div>
      </section>
      <aside className="space-y-5">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="bg-gradient-to-br from-indigo-700 to-slate-950 p-6 text-white"><div className="flex items-center gap-4"><span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/15"><Store size={25} /></span><div><h3 className="text-lg font-black">{draft.name || 'Votre boutique'}</h3><p className="mt-1 inline-flex items-center gap-1 text-[10px] text-indigo-100"><MapPin size={12} />{draft.pickupAddress}</p></div></div><p className="mt-4 text-xs leading-5 text-indigo-100">{draft.description}</p><p className="mt-3 text-[10px] text-indigo-100">{draft.openingHours} · {draft.category}</p></div><div className="p-5"><p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-400">Coordonnées visibles</p><p className="mt-2 text-xs font-bold">{draft.phone}</p><p className="mt-1 text-xs text-slate-500">{draft.email}</p><p className="mt-3 text-[10px] leading-5 text-slate-500">Versements · {draft.payoutMethod} · {draft.payoutDetails}</p></div></section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="text-sm font-extrabold">État de la boutique</h3><label className="mt-3 block text-[10px] font-bold text-slate-600">Statut de démonstration<select value={draft.status} onChange={(event) => set('status', event.target.value as SellerStoreProfile['status'])} className={fieldClass}><option>Active</option><option>En attente de validation</option><option>Suspendue</option></select></label><p className="mt-2 text-[9px] leading-4 text-slate-500">La suspension ou l’activation réelle relève de l’administration. Ce sélecteur ne modifie que la maquette locale.</p><button type="button" onClick={() => setCloseDialog(true)} className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg border border-rose-200 px-3 text-[10px] font-bold text-rose-700"><Trash2 size={13} /> Fermer la boutique</button><p className="mt-2 text-[9px] text-slate-500">{activeOrders.length} commande(s) active(s) bloquent la fermeture.</p></section>
      </aside>
    </div>
    {closeDialog && <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setCloseDialog(false); }} className="fixed inset-0 z-[70] grid place-items-center bg-slate-950/50 p-4"><section role="dialog" aria-modal="true" aria-labelledby="close-store-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"><h2 id="close-store-title" className="text-lg font-black">Fermer la boutique ?</h2><p className="mt-2 text-xs leading-5 text-slate-600">La fermeture sera bloquée tant que des commandes sont actives. Cette action est locale à la démonstration.</p><label className="mt-4 block text-xs font-bold">Saisissez FERMER pour confirmer<input value={confirmation} onChange={(event) => setConfirmation(event.target.value)} className={fieldClass} /></label><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setCloseDialog(false)} className="min-h-10 rounded-lg border border-slate-200 px-4 text-xs font-bold">Annuler</button><button type="button" onClick={closeStore} className="min-h-10 rounded-lg bg-rose-600 px-4 text-xs font-bold text-white">Confirmer la fermeture</button></div></section></div>}
  </>;
}
