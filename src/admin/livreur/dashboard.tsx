import { useMemo, useState } from 'react';
import { ArrowUpRight, Clock3, MapPin, Navigation, PackageCheck, Phone, X } from 'lucide-react';
import { PageHeading } from '../shared/adminPages';
import { updateMarketplaceDemo, useMarketplaceDemo, type SharedDelivery, type SharedDeliveryStatus } from '../shared/marketplaceDemoStore';
import { DeliveryProofForm } from './deliveryProof';

type MissionFilter = 'À livrer' | 'En cours' | 'Terminées';
const money = (amount: number) => `${new Intl.NumberFormat('fr-FR').format(amount)} FCFA`;
const isCod = (payment: string) => payment.toLocaleLowerCase('fr').includes('livraison');

export function CourierDashboard() {
  const { deliveries, orders, couriers } = useMarketplaceDemo();
  const [courierId, setCourierId] = useState('LIV-014');
  const courier = couriers.find((item) => item.id === courierId) ?? couriers[0];
  const [filter, setFilter] = useState<MissionFilter>('À livrer');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [refusalReason, setRefusalReason] = useState('');
  const myDeliveries = useMemo(() => deliveries.filter((delivery) => delivery.courier === courier?.name), [courier?.name, deliveries]);
  const selected = deliveries.find((delivery) => delivery.id === selectedId);
  const selectedOrder = selected ? orders.find((order) => order.id === selected.orderId) : undefined;
  const active = myDeliveries.filter((delivery) => !['Livrée', 'Échec / reportée'].includes(delivery.status));
  const completed = myDeliveries.filter((delivery) => delivery.status === 'Livrée');
  const failed = myDeliveries.filter((delivery) => delivery.status === 'Échec / reportée');
  const cashTarget = myDeliveries.reduce((sum, delivery) => {
    const order = orders.find((item) => item.id === delivery.orderId);
    return order && isCod(order.payment) && !['Livrée', 'Échec / reportée'].includes(delivery.status) ? sum + order.amount : sum;
  }, 0);
  const filtered = myDeliveries.filter((delivery) => filter === 'À livrer'
    ? ['En attente d’acceptation', 'Assignée', 'À préparer', 'À consolider', 'Prête à expédier'].includes(delivery.status)
    : filter === 'En cours' ? delivery.status === 'En cours de livraison'
      : ['Livrée', 'Échec / reportée'].includes(delivery.status));
  const patchMission = (mission: SharedDelivery, status: SharedDeliveryStatus, detail: string, extra: Partial<SharedDelivery> = {}) => {
    const now = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date());
    const orderStatus = status === 'Livrée' ? 'Livrée'
      : status === 'En cours de livraison' ? 'Expédiée'
        : status === 'En attente d’acceptation' ? 'En attente livreur'
          : status === 'Prête à expédier' || status === 'À préparer' || status === 'À consolider' ? 'En préparation'
            : status === 'Échec / reportée' ? 'À assigner' : 'Assignée';
    updateMarketplaceDemo((current) => ({
      ...current,
      deliveries: current.deliveries.map((delivery) => delivery.id === mission.id
        ? { ...delivery, ...extra, status, timeline: [...delivery.timeline, `${now} · ${detail}`] }
        : delivery),
      orders: current.orders.map((order) => order.id === mission.orderId
        ? { ...order, status: orderStatus }
        : order),
      couriers: current.couriers.map((item) => {
        if (item.name === mission.courier && status === 'Assignée' && item.status === 'Disponible') return { ...item, status: 'En tournée' };
        if (item.name === mission.courier && ['Livrée', 'Échec / reportée'].includes(status) && !current.deliveries.some((delivery) => delivery.id !== mission.id && delivery.courier === mission.courier && !['Livrée', 'Échec / reportée'].includes(delivery.status))) return { ...item, status: 'Disponible' };
        return item;
      }),
    }));
  };
  const acceptMission = (mission: SharedDelivery) => {
    patchMission(mission, 'Assignée', 'Mission acceptée par le livreur', { courierResponse: 'Acceptée', incident: undefined });
    setNotice(`${mission.id} acceptée. Préparez le colis avant de le marquer prêt à expédier.`);
    setRefusalReason('');
  };
  const rejectMission = (mission: SharedDelivery) => {
    if (!refusalReason.trim()) {
      setNotice('Saisissez un motif pour refuser cette mission.');
      return;
    }
    const now = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date());
    const reason = refusalReason.trim();
    updateMarketplaceDemo((current) => ({
      ...current,
      deliveries: current.deliveries.map((delivery) => delivery.id === mission.id
        ? { ...delivery, courier: 'Non assigné', status: mission.multiVendor ? 'À consolider' : 'À préparer', courierResponse: 'Refusée', incident: `Refus du livreur · ${reason}`, timeline: [...delivery.timeline, `${now} · Mission refusée · ${reason}`] }
        : delivery),
      orders: current.orders.map((order) => order.id === mission.orderId ? { ...order, courier: 'Non assigné', status: 'À assigner' } : order),
    }));
    setNotice(`${mission.id} refusée et rendue disponible pour une nouvelle assignation.`);
    setRefusalReason('');
  };
  const readyMission = (mission: SharedDelivery) => {
    patchMission(mission, 'Prête à expédier', 'Colis préparé et prêt à expédier');
    setNotice(`${mission.id} est prêt. Vous pouvez démarrer la livraison.`);
  };
  const startMission = (mission: SharedDelivery) => {
    patchMission(mission, 'En cours de livraison', 'Livreur en route vers le client');
    setNotice(`${mission.id} démarrée · itinéraire et coordonnées accessibles.`);
  };
  const openMission = (mission: SharedDelivery) => {
    setSelectedId(mission.id);
    setNotice('');
  };

  return <>
    <PageHeading eyebrow="Tournée terrain" title="Mes missions" subtitle="Votre tournée du jour, les coordonnées utiles et les actions de livraison en un geste." />
    <label className="mb-4 block max-w-sm text-[10px] font-bold text-slate-600">Profil livreur de démonstration<select value={courier?.id ?? ''} onChange={(event) => { setCourierId(event.target.value); setSelectedId(null); setNotice(''); }} className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs"><option value="">Choisir un profil...</option>{couriers.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.status}</option>)}</select></label>
    <section className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
      {[
        ['À livrer', String(active.length), 'text-indigo-700'],
        ['Livrés', String(completed.length), 'text-emerald-700'],
        ['Échecs', String(failed.length), 'text-rose-700'],
        ['COD à encaisser', money(cashTarget), 'text-amber-800'],
      ].map(([label, value, tone]) => <article key={label} className="min-h-24 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4"><p className="text-[10px] font-bold text-slate-500">{label}</p><p className={`mt-2 text-lg font-black leading-tight ${tone}`}>{value}</p>{label === 'COD à encaisser' && <p className="mt-1 text-[9px] text-slate-400">sur votre tournée</p>}</article>)}
    </section>
    <section className="mb-4 flex gap-2 overflow-x-auto pb-1" aria-label="Filtrer les missions">{(['À livrer', 'En cours', 'Terminées'] as MissionFilter[]).map((tab) => <button key={tab} type="button" onClick={() => setFilter(tab)} className={`min-h-12 shrink-0 rounded-xl px-5 text-xs font-extrabold ${filter === tab ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-600'}`}>{tab}{tab === 'À livrer' ? ` · ${active.length}` : tab === 'Terminées' ? ` · ${completed.length + failed.length}` : ''}</button>)}</section>
    {notice && <p role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold leading-5 text-emerald-900">{notice}</p>}
    <div className="space-y-3">{filtered.map((mission) => {
      const order = orders.find((item) => item.id === mission.orderId);
      const cod = Boolean(order && isCod(order.payment));
      const mapUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mission.address)}`;
      return <article key={mission.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-start gap-3 p-4 sm:p-5"><div className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${mission.urgency === 'Urgente' ? 'bg-rose-100 text-rose-700' : mission.urgency === 'Prioritaire' ? 'bg-amber-100 text-amber-800' : 'bg-indigo-50 text-indigo-700'}`}><PackageCheck size={20} /></div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="text-sm font-black">{mission.orderId}</h3><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-extrabold">{mission.id}</span><span className={`rounded-full px-2.5 py-1 text-[9px] font-extrabold ${mission.urgency === 'Urgente' ? 'bg-rose-100 text-rose-800' : mission.urgency === 'Prioritaire' ? 'bg-amber-100 text-amber-900' : 'bg-slate-100 text-slate-600'}`}>{mission.urgency}</span>{mission.multiVendor && <span className="rounded-full bg-violet-100 px-2.5 py-1 text-[9px] font-extrabold text-violet-800">Multi-vendeurs</span>}{mission.courierResponse === 'En attente' && <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[9px] font-extrabold text-amber-900">Nouvelle mission</span>}</div><p className="mt-2 text-xs font-bold">{mission.customer} · {mission.zone}</p><p className="mt-1 text-[11px] leading-5 text-slate-600">{mission.address}</p><p className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-slate-500"><Clock3 size={12} />{mission.eta}</p></div></div>
        <div className={`mx-4 rounded-xl p-3 sm:mx-5 ${cod ? 'bg-amber-100 text-amber-950' : 'bg-emerald-100 text-emerald-950'}`}><p className="text-[10px] font-black uppercase tracking-wide">{cod ? `À encaisser en espèces · ${money(order?.amount ?? 0)}` : `Déjà payé · ${order?.payment ?? 'Paiement confirmé'}`}</p></div>
        <div className="grid grid-cols-2 gap-2 p-4 sm:px-5 sm:pb-5"><a href={`tel:${mission.phone.replace(/[^\d+]/g, '')}`} className="flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-slate-200 text-xs font-extrabold text-slate-800"><Phone size={16} />Appeler</a><a href={mapUrl} target="_blank" rel="noreferrer" className="flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-indigo-200 bg-indigo-50 text-xs font-extrabold text-indigo-900"><Navigation size={16} />Itinéraire</a><button type="button" onClick={() => openMission(mission)} className="col-span-2 flex min-h-14 items-center justify-center gap-2 rounded-xl bg-indigo-700 text-sm font-black text-white shadow-sm active:bg-indigo-900"><ArrowUpRight size={18} />Ouvrir la mission</button></div>
      </article>;
    })}{filtered.length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs font-semibold text-slate-500">{filter === 'À livrer' ? 'Aucune mission en attente. Bonne tournée !' : filter === 'En cours' ? 'Aucune livraison en cours.' : 'Aucune mission terminée pour le moment.'}</div>}</div>
    {selected && selectedOrder && <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedId(null); }} className="fixed inset-0 z-[80] flex items-end justify-center bg-slate-950/60 sm:items-center sm:p-5"><section role="dialog" aria-modal="true" aria-labelledby="mission-detail-title" className="max-h-[94dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl sm:p-6"><div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700">{selected.id} · {selected.urgency}</p><h2 id="mission-detail-title" className="mt-1 text-lg font-black">{selected.customer} · {selected.orderId}</h2><p className="mt-1 text-[11px] leading-5 text-slate-600">{selected.address}</p></div><button type="button" onClick={() => setSelectedId(null)} aria-label="Fermer la mission" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-slate-100"><X size={18} /></button></div>
      <div className="mt-4 rounded-xl bg-slate-50 p-3"><p className="text-[10px] font-extrabold uppercase text-slate-500">Colis à remettre {selected.multiVendor && <span className="ml-1 rounded-full bg-violet-100 px-2 py-1 text-[8px] text-violet-800">Consolidé multi-vendeurs</span>}</p><ul className="mt-2 space-y-2">{selectedOrder.lines.map((line, index) => <li key={`${line.sku}-${index}`} className="flex justify-between gap-3 text-[11px]"><span className="font-semibold">{line.product} × {line.quantity}{line.variant && <span className="ml-1 block text-[9px] font-normal text-slate-500">Variante : {line.variant}</span>}<span className="ml-1 block text-[9px] font-normal text-slate-500">Vendeur : {line.seller}</span></span><span className="text-[9px] text-slate-500">{line.collectionStatus}</span></li>)}</ul></div>
      <p className="mt-3 rounded-xl border border-indigo-100 bg-indigo-50 p-3 text-[10px] leading-5 text-indigo-950"><strong>Consignes :</strong> Appeler à l’arrivée · vérifier le nombre de colis · ne pas ouvrir le colis scellé sans autorisation.</p>
      {selected.courierResponse === 'En attente' && selected.status === 'En attente d’acceptation' && <div className="mt-4 space-y-3"><p className="rounded-xl bg-amber-50 p-3 text-[10px] leading-5 text-amber-900">Acceptez la mission pour la prendre en charge, ou refusez-la avec un motif afin qu’elle soit réassignée.</p><div className="grid grid-cols-2 gap-2"><button type="button" onClick={() => acceptMission(selected)} className="min-h-12 rounded-xl bg-emerald-700 text-xs font-extrabold text-white">Accepter la mission</button><button type="button" onClick={() => rejectMission(selected)} className="min-h-12 rounded-xl bg-rose-700 text-xs font-extrabold text-white">Refuser la mission</button></div><label className="block text-[10px] font-bold">Motif de refus<textarea value={refusalReason} onChange={(event) => setRefusalReason(event.target.value)} rows={2} placeholder="Indisponible, zone non couverte..." className="mt-1.5 w-full rounded-lg border border-slate-200 p-3 text-xs" /></label></div>}
      {selected.courierResponse !== 'En attente' && ['Assignée', 'À préparer', 'À consolider'].includes(selected.status) && <button type="button" onClick={() => readyMission(selected)} className="mt-3 min-h-12 w-full rounded-xl border-2 border-indigo-700 text-xs font-extrabold text-indigo-800">Colis prêt à expédier</button>}
      {selected.status === 'Prête à expédier' && <button type="button" onClick={() => startMission(selected)} className="mt-3 min-h-12 w-full rounded-xl border-2 border-indigo-700 text-xs font-extrabold text-indigo-800">Démarrer la livraison</button>}
      {selected.status === 'En cours de livraison' && <DeliveryProofForm mission={selected} order={selectedOrder} onComplete={(message) => { setNotice(message); setSelectedId(null); }} />}
      {['Livrée', 'Échec / reportée'].includes(selected.status) && <p className="mt-4 rounded-xl bg-slate-100 p-3 text-xs font-bold text-slate-700">Mission terminée · {selected.status}{selected.incident ? ` · ${selected.incident}` : ''}</p>}
    </section></div>}
  </>;
}
