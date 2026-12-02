import { useMemo, useState } from 'react';
import { Check, Pencil, Plus, Search, Trash2, Truck, UserRound, X } from 'lucide-react';
import { MetricCards, PageHeading } from '../shared/adminPages';
import { updateMarketplaceDemo, useMarketplaceDemo, type SharedCourier } from '../shared/marketplaceDemoStore';

type CourierStatus = 'Disponible' | 'En tournée' | 'En pause' | 'Hors ligne' | 'Suspendu';
type VehicleType = SharedCourier['vehicle'];
type Courier = SharedCourier & { routes: string[] };
type CourierDraft = Omit<Courier, 'id' | 'delivered' | 'successRate' | 'late' | 'routes'>;

const emptyDraft: CourierDraft = { name: '', phone: '', idNumber: '', vehicle: 'Moto', zones: ['Douala'], capacity: 8, status: 'Disponible' };
const zoneOptions = ['Douala', 'Yaoundé', 'Bafoussam', 'Garoua', 'Bonabéri'];
const inputClass = 'mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-indigo-400';

export function CouriersPage() {
  const { couriers: sharedCouriers, deliveries } = useMarketplaceDemo();
  const couriers: Courier[] = sharedCouriers.map((courier) => ({
    ...courier,
    routes: deliveries.filter((delivery) => delivery.courier === courier.name && !['Livrée', 'Échec / reportée'].includes(delivery.status)).map((delivery) => `${delivery.id} · ${delivery.address}`),
  }));
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('Tous');
  const [zoneFilter, setZoneFilter] = useState('Toutes');
  const [draft, setDraft] = useState<(CourierDraft & { id?: string }) | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const filtered = useMemo(() => couriers.filter((courier) => `${courier.name} ${courier.phone} ${courier.idNumber} ${courier.vehicle}`.toLocaleLowerCase('fr').includes(query.trim().toLocaleLowerCase('fr'))
    && (statusFilter === 'Tous' || courier.status === statusFilter)
    && (zoneFilter === 'Toutes' || courier.zones.includes(zoneFilter))), [couriers, query, statusFilter, zoneFilter]);
  const selected = couriers.find((courier) => courier.id === selectedId);

  const save = () => {
    if (!draft || !draft.name.trim() || !draft.phone.trim() || !draft.idNumber.trim() || draft.capacity < 1) {
      setNotice('Renseignez le nom, le téléphone, le matricule et une capacité valide.');
      return;
    }
    if (draft.id) {
      updateMarketplaceDemo((current) => ({ ...current, couriers: current.couriers.map((courier) => courier.id === draft.id ? { ...courier, ...draft, id: courier.id } : courier) }));
      setNotice('Profil livreur modifié localement.');
    } else {
      const newCourier: SharedCourier = { ...draft, id: `LIV-${String(Date.now()).slice(-3)}`, delivered: 0, successRate: 0, late: 0 };
      updateMarketplaceDemo((current) => ({ ...current, couriers: [newCourier, ...current.couriers] }));
      setNotice('Livreur ajouté à la démonstration.');
    }
    setDraft(null);
  };
  const remove = (courier: Courier) => {
    if (!window.confirm(`Supprimer le profil de ${courier.name} ?`)) return;
    updateMarketplaceDemo((current) => ({
      ...current,
      couriers: current.couriers.filter((item) => item.id !== courier.id),
      deliveries: current.deliveries.map((delivery) => delivery.courier === courier.name && delivery.status !== 'Livrée' ? { ...delivery, courier: 'Non assigné', status: 'À préparer', courierResponse: undefined, timeline: [...delivery.timeline, `À l’instant · ${courier.name} supprimé du parc, réassignation requise`] } : delivery),
      orders: current.orders.map((order) => order.courier === courier.name && order.status !== 'Livrée' ? { ...order, courier: 'Non assigné', status: 'À assigner' } : order),
    }));
    if (selectedId === courier.id) setSelectedId(null);
    setNotice(`${courier.name} supprimé; ses affectations actives ont été réinitialisées.`);
  };

  return <>
    <PageHeading title="Gestion des livreurs" subtitle="Administrez les profils, les zones et la capacité de tournée. Les fiches et statistiques sont fictives." action={<button type="button" onClick={() => setDraft({ ...emptyDraft, zones: ['Douala'] })} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white"><Plus size={15} />Ajouter un livreur</button>} />
    <MetricCards items={[
      { label: 'Livreurs actifs', value: String(couriers.filter((courier) => ['Disponible', 'En tournée'].includes(courier.status)).length), note: `${couriers.filter((courier) => courier.status === 'En tournée').length} en tournée`, tone: 'text-indigo-700' },
      { label: 'Disponibles', value: String(couriers.filter((courier) => courier.status === 'Disponible').length), note: 'Prêts pour assignation', tone: 'text-emerald-700' },
      { label: 'Capacité tournée totale', value: String(couriers.filter((courier) => courier.status !== 'Suspendu').reduce((sum, courier) => sum + courier.capacity, 0)), note: 'Colis maximum' },
      { label: 'En pause / suspendus', value: String(couriers.filter((courier) => ['En pause', 'Suspendu'].includes(courier.status)).length), note: 'Affectation bloquée', tone: 'text-rose-700' },
    ]} />
    {notice && <p role="status" className="mb-4 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-xs font-semibold text-indigo-800">{notice}</p>}
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="grid gap-3 border-b border-slate-100 p-4 md:grid-cols-[1fr_auto_auto] md:items-center"><div><h3 className="text-sm font-extrabold">Équipe de livraison</h3><p className="mt-1 text-[10px] text-slate-400">{filtered.length} profil(s)</p></div><label className="relative"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><span className="sr-only">Rechercher un livreur</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nom, téléphone, matricule" className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs md:w-56" /></label><div className="flex gap-2"><select aria-label="Filtrer par statut" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[10px]"><option>Tous</option>{(['Disponible', 'En tournée', 'En pause', 'Hors ligne', 'Suspendu'] as CourierStatus[]).map((status) => <option key={status}>{status}</option>)}</select><select aria-label="Filtrer par zone" value={zoneFilter} onChange={(event) => setZoneFilter(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[10px]"><option>Toutes</option>{zoneOptions.map((zone) => <option key={zone}>{zone}</option>)}</select></div></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-xs"><thead className="bg-slate-50 text-[10px] uppercase text-slate-400"><tr><th className="px-5 py-3">Livreur</th><th className="px-4 py-3">Zones couvertes</th><th className="px-4 py-3">Véhicule</th><th className="px-4 py-3">Charge / capacité</th><th className="px-4 py-3">Statut</th><th className="px-4 py-3">Réussite</th><th className="px-4 py-3"></th></tr></thead><tbody className="divide-y divide-slate-100">{filtered.map((courier) => <tr key={courier.id} className="hover:bg-slate-50/60"><td className="px-5 py-4"><button type="button" onClick={() => setSelectedId(selectedId === courier.id ? null : courier.id)} className="text-left"><span className="font-bold">{courier.name}</span><span className="mt-1 block text-[9px] text-slate-500">{courier.id} · {courier.phone}</span></button></td><td className="px-4 py-4">{courier.zones.join(', ')}</td><td className="px-4 py-4">{courier.vehicle}</td><td className="px-4 py-4">{courier.routes.length} / {courier.capacity} colis</td><td className="px-4 py-4"><span className={`rounded-full px-2.5 py-1 text-[9px] font-bold ${courier.status === 'Disponible' ? 'bg-emerald-50 text-emerald-700' : courier.status === 'En tournée' ? 'bg-indigo-50 text-indigo-700' : courier.status === 'Suspendu' ? 'bg-rose-50 text-rose-700' : courier.status === 'En pause' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>{courier.status}</span></td><td className="px-4 py-4">{courier.successRate}% · {courier.late} retards</td><td className="px-4 py-4"><div className="flex gap-1"><button type="button" onClick={() => setDraft({ ...courier })} aria-label={`Modifier ${courier.name}`} className="rounded-lg border border-slate-200 p-2"><Pencil size={13} /></button><button type="button" onClick={() => remove(courier)} aria-label={`Supprimer ${courier.name}`} className="rounded-lg border border-slate-200 p-2 text-rose-600"><Trash2 size={13} /></button></div></td></tr>)}</tbody></table>{filtered.length === 0 && <p className="p-8 text-center text-xs text-slate-500">Aucun livreur correspondant.</p>}</div>
    </section>
    {selected && <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-start gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-700"><UserRound size={18} /></span><div className="flex-1"><h3 className="text-sm font-extrabold">Fiche livreur · {selected.name}</h3><p className="mt-1 text-[10px] text-slate-500">{selected.idNumber} · {selected.vehicle} · {selected.phone}</p></div><button type="button" onClick={() => setSelectedId(null)} aria-label="Fermer la fiche" className="text-slate-400"><X size={16} /></button></div><div className="mt-4 grid gap-3 sm:grid-cols-3"><p className="rounded-xl bg-slate-50 p-3 text-xs"><strong>{selected.delivered}</strong><span className="mt-1 block text-[9px] text-slate-500">Livraisons terminées</span></p><p className="rounded-xl bg-slate-50 p-3 text-xs"><strong>{selected.successRate}%</strong><span className="mt-1 block text-[9px] text-slate-500">Taux de réussite</span></p><p className="rounded-xl bg-slate-50 p-3 text-xs"><strong>{selected.late}</strong><span className="mt-1 block text-[9px] text-slate-500">Retards historiques</span></p></div><div className="mt-4 flex flex-wrap gap-2"><span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5 text-[9px]"><Truck size={12} />Tournées actives</span>{selected.routes.length ? selected.routes.map((route) => <span key={route} className="rounded-full bg-indigo-50 px-3 py-1.5 text-[9px] text-indigo-700">{route}</span>) : <span className="self-center text-[10px] text-slate-400">Aucune tournée en cours</span>}</div></section>}
    {draft && <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setDraft(null); }} className="fixed inset-0 z-[70] flex justify-end bg-slate-950/45"><aside role="dialog" aria-modal="true" aria-labelledby="courier-form-title" className="h-full w-full max-w-lg overflow-y-auto bg-white p-5 shadow-2xl sm:p-7"><div className="flex justify-between"><div><p className="text-[10px] font-bold uppercase text-indigo-600">Équipe livraison</p><h2 id="courier-form-title" className="mt-1 text-xl font-black">{draft.id ? 'Modifier le profil' : 'Nouveau livreur'}</h2></div><button type="button" onClick={() => setDraft(null)} aria-label="Fermer" className="text-slate-400"><X size={18} /></button></div><div className="mt-6 space-y-3"><label className="block text-xs font-bold">Nom complet<input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} className={inputClass} /></label><label className="block text-xs font-bold">Téléphone<input value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} className={inputClass} /></label><label className="block text-xs font-bold">Pièce d’identité / matricule<input value={draft.idNumber} onChange={(event) => setDraft({ ...draft, idNumber: event.target.value })} className={inputClass} /></label><label className="block text-xs font-bold">Type de véhicule<select value={draft.vehicle} onChange={(event) => setDraft({ ...draft, vehicle: event.target.value as VehicleType })} className={inputClass}>{(['Moto', 'Voiture', 'Utilitaire'] as VehicleType[]).map((vehicle) => <option key={vehicle}>{vehicle}</option>)}</select></label><div><p className="text-xs font-bold">Zones couvertes</p><div className="mt-2 flex flex-wrap gap-2">{zoneOptions.map((zone) => <label key={zone} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-2 text-[10px]"><input type="checkbox" checked={draft.zones.includes(zone)} onChange={(event) => setDraft({ ...draft, zones: event.target.checked ? [...draft.zones, zone] : draft.zones.filter((value) => value !== zone) })} className="accent-indigo-600" />{zone}</label>)}</div></div><label className="block text-xs font-bold">Capacité maximale de colis<input type="number" min="1" value={draft.capacity} onChange={(event) => setDraft({ ...draft, capacity: Number(event.target.value) })} className={inputClass} /></label><label className="block text-xs font-bold">Statut<select value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value as CourierStatus })} className={inputClass}>{(['Disponible', 'En tournée', 'En pause', 'Hors ligne', 'Suspendu'] as CourierStatus[]).map((status) => <option key={status}>{status}</option>)}</select></label></div><button type="button" onClick={save} className="mt-6 w-full rounded-xl bg-indigo-600 px-4 py-3 text-xs font-extrabold text-white"><Check size={14} className="mr-2 inline" />Enregistrer localement</button><button type="button" onClick={() => setDraft(null)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-xs font-bold">Annuler</button></aside></div>}
  </>;
}
