import { useMemo, useState } from 'react';
import { Check, MapPin, Search, Truck, Users } from 'lucide-react';
import { MetricCards, PageHeading } from '../shared/adminPages';
import { updateMarketplaceDemo, useMarketplaceDemo } from '../shared/marketplaceDemoStore';

const money = (value: number) => `${new Intl.NumberFormat('fr-FR').format(value)} FCFA`;

export function DispatchPage() {
  const { orders, deliveries, couriers } = useMarketplaceDemo();
  const courierProfiles = couriers.map((courier) => ({ name: courier.name, zones: courier.zones, vehicle: courier.vehicle, capacity: courier.capacity, availability: courier.status }));
  const [query, setQuery] = useState('');
  const [zoneFilter, setZoneFilter] = useState('Toutes');
  const [typeFilter, setTypeFilter] = useState('Toutes');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [batchCourier, setBatchCourier] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const queue = useMemo(() => orders.filter((order) => order.status === 'À assigner' || order.status === 'En préparation')
    .filter((order) => `${order.id} ${order.customer} ${order.zone} ${order.courier}`.toLocaleLowerCase('fr').includes(query.trim().toLocaleLowerCase('fr')))
    .filter((order) => zoneFilter === 'Toutes' || order.zone === zoneFilter)
    .filter((order) => typeFilter === 'Toutes' || (typeFilter === 'Multi-vendeurs' ? order.multiVendor : !order.multiVendor)), [orders, query, typeFilter, zoneFilter]);
  const selectedOrder = orders.find((order) => order.id === selectedOrderId);
  const compatibleCouriers = selectedOrder ? courierProfiles.filter((courier) => courier.zones.includes(selectedOrder.zone) && courier.availability === 'Disponible') : [];

  const assignOrders = (orderIds: string[], courierName: string) => {
    if (!orderIds.length) return;
    const courier = courierProfiles.find((profile) => profile.name === courierName);
    const selectedOrders = orders.filter((order) => orderIds.includes(order.id));
    const zones = new Set(selectedOrders.map((order) => order.zone));
    if (!courier || courier.availability !== 'Disponible' || selectedOrders.some((order) => !courier.zones.includes(order.zone))) {
      setNotice('Ce livreur est indisponible ou ne couvre pas la zone sélectionnée.');
      return;
    }
    if (zones.size > 1) {
      setNotice('Pour une tournée groupée, sélectionnez des commandes d’une seule zone.');
      return;
    }
    const currentLoad = orders.filter((order) => order.courier === courierName && ['En attente livreur', 'Assignée', 'En préparation', 'Expédiée'].includes(order.status) && !orderIds.includes(order.id)).length;
    if (currentLoad + orderIds.length > courier.capacity) {
      setNotice(`Capacité insuffisante : ${courier.name} peut transporter ${courier.capacity} colis.`);
      return;
    }
    const now = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date());
    updateMarketplaceDemo((current) => ({
      ...current,
      orders: current.orders.map((order) => orderIds.includes(order.id) ? { ...order, courier: courierName, status: 'En attente livreur' } : order),
      deliveries: current.deliveries.map((delivery) => orderIds.includes(delivery.orderId)
        ? { ...delivery, courier: courierName, status: 'En attente d’acceptation', courierResponse: 'En attente', timeline: [...delivery.timeline, `${now} · Mission proposée à ${courierName} · attente d’acceptation`] }
        : delivery),
    }));
    setNotice(`${orderIds.length} commande(s) proposées à ${courierName}; le livreur doit les accepter.`);
    setSelectedIds([]);
    setBatchCourier('');
  };
  const toggleOrder = (id: string) => setSelectedIds((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);

  return <>
    <PageHeading title="Assignation des commandes" subtitle="Comparez les livreurs compatibles, leur charge et leur disponibilité. L’assignation est partagée avec le tableau Livraisons du Conseiller." />
    <MetricCards items={[
      { label: 'Commandes prêtes à assigner', value: String(queue.length), note: 'État commun avec le service client', tone: 'text-indigo-700' },
      { label: 'Multi-vendeurs', value: String(queue.filter((order) => order.multiVendor).length), note: 'Consolidation requise', tone: 'text-amber-700' },
      { label: 'Livreurs disponibles', value: String(courierProfiles.filter((courier) => courier.availability === 'Disponible').length), note: 'Profils partagés · CRUD livreurs' },
      { label: 'Tournées actives', value: String(deliveries.filter((delivery) => delivery.status === 'En cours de livraison').length), note: 'Suivi des colis' },
    ]} />
    {notice && <p role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">{notice}</p>}
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(320px,.9fr)]">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="space-y-3 border-b border-slate-100 p-4"><div><h3 className="text-sm font-extrabold">File des commandes</h3><p className="mt-1 text-[10px] text-slate-400">Cochez plusieurs commandes d’une même zone pour assigner une tournée.</p></div><div className="grid gap-2 sm:grid-cols-3"><label className="relative sm:col-span-1"><Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><span className="sr-only">Rechercher une commande</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Commande ou client" className="w-full rounded-lg border border-slate-200 py-2 pl-8 pr-2 text-[10px]" /></label><select aria-label="Filtrer par zone" value={zoneFilter} onChange={(event) => setZoneFilter(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-[10px]"><option>Toutes</option>{[...new Set(orders.map((order) => order.zone))].map((zone) => <option key={zone}>{zone}</option>)}</select><select aria-label="Filtrer par type de vendeur" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-[10px]"><option>Toutes</option><option>Multi-vendeurs</option><option>Mono-vendeur</option></select></div></div>
        <div className="divide-y divide-slate-100">{queue.map((order) => <article key={order.id} className={`p-4 ${selectedOrderId === order.id ? 'bg-indigo-50/60' : ''}`}><div className="flex items-start gap-3"><input type="checkbox" checked={selectedIds.includes(order.id)} onChange={() => toggleOrder(order.id)} aria-label={`Sélectionner ${order.id}`} className="mt-1 accent-indigo-600" /><button type="button" onClick={() => setSelectedOrderId(order.id)} className="min-w-0 flex-1 text-left"><div className="flex flex-wrap items-center gap-2"><span className="text-xs font-extrabold">{order.id} · {order.customer}</span><span className={`rounded-full px-2 py-1 text-[8px] font-bold ${order.urgency === 'Urgente' ? 'bg-rose-100 text-rose-700' : order.urgency === 'Prioritaire' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'}`}>{order.urgency}</span>{order.multiVendor && <span className="rounded-full bg-violet-100 px-2 py-1 text-[8px] font-bold text-violet-800">Multi-vendeurs · {new Set(order.lines.map((line) => line.seller)).size} vendeurs</span>}</div><p className="mt-1 text-[10px] text-slate-500">{order.zone} · {order.lines.length} article(s) · {money(order.amount)} · {order.payment}</p></button><span className="shrink-0 rounded-full bg-slate-100 px-2 py-1 text-[9px] font-bold">{order.status}</span></div></article>)}
          {queue.length === 0 && <p className="p-8 text-center text-xs text-slate-500">Aucune commande ne correspond aux filtres.</p>}
        </div>
        {selectedIds.length > 0 && <div className="flex flex-col gap-2 border-t border-slate-100 bg-slate-50 p-4 sm:flex-row sm:items-center"><span className="mr-auto text-[10px] font-bold">{selectedIds.length} commande(s) sélectionnée(s)</span><select aria-label="Livreur pour l’assignation groupée" value={batchCourier} onChange={(event) => setBatchCourier(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px]"><option value="">Choisir un livreur disponible...</option>{courierProfiles.filter((courier) => courier.availability === 'Disponible').map((courier) => <option key={courier.name} value={courier.name}>{courier.name}</option>)}</select><button type="button" onClick={() => batchCourier ? assignOrders(selectedIds, batchCourier) : setNotice('Choisissez un livreur avant l’assignation groupée.')} className="rounded-lg bg-indigo-600 px-3 py-2 text-[10px] font-bold text-white">Assigner le lot</button></div>}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2"><Users size={16} className="text-indigo-600" /><h3 className="text-sm font-extrabold">{selectedOrder ? `Livreurs compatibles · ${selectedOrder.zone}` : 'Comparatif livreurs'}</h3></div>
        <p className="mt-1 text-[10px] text-slate-500">{selectedOrder ? `${selectedOrder.id} · ${selectedOrder.multiVendor ? 'Commande multi-vendeurs' : 'Commande mono-vendeur'}` : 'Sélectionnez une commande pour filtrer les disponibilités par zone.'}</p>
        <div className="mt-4 space-y-3">{(selectedOrder ? compatibleCouriers : courierProfiles).map((courier) => {
          const currentLoad = orders.filter((order) => order.courier === courier.name && ['En attente livreur', 'Assignée', 'En préparation', 'Expédiée'].includes(order.status)).length;
          const eligible = currentLoad < courier.capacity && courier.availability === 'Disponible' && (!selectedOrder || courier.zones.includes(selectedOrder.zone));
          return <article key={courier.name} className="rounded-xl border border-slate-100 p-4"><div className="flex items-start justify-between gap-2"><div className="flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-lg bg-indigo-50 text-indigo-700"><Truck size={16} /></span><div><h4 className="text-xs font-extrabold">{courier.name}</h4><p className="mt-1 text-[9px] text-slate-500">{courier.vehicle} · zones : {courier.zones.join(', ')}</p></div></div><span className={`rounded-full px-2 py-1 text-[8px] font-bold ${courier.availability === 'Disponible' ? 'bg-emerald-50 text-emerald-700' : courier.availability === 'En tournée' ? 'bg-amber-50 text-amber-800' : 'bg-slate-100 text-slate-600'}`}>{courier.availability}</span></div><div className="mt-3 flex items-center justify-between text-[10px]"><span className="text-slate-500">Charge active</span><strong>{currentLoad} / {courier.capacity} colis</strong></div><div className="mt-2 h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-500" style={{ width: `${Math.min(100, currentLoad / courier.capacity * 100)}%` }} /></div><button type="button" disabled={!eligible || !selectedOrder} onClick={() => selectedOrder && assignOrders([selectedOrder.id], courier.name)} className="mt-3 w-full rounded-lg border border-indigo-200 px-3 py-2 text-[10px] font-bold text-indigo-700 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40"><Check size={12} className="mr-1 inline" />{eligible ? 'Assigner / réassigner' : 'Capacité indisponible'}</button></article>;
        })}{selectedOrder && compatibleCouriers.length === 0 && <div className="rounded-xl bg-amber-50 p-4 text-[10px] text-amber-900"><MapPin size={14} className="mr-1 inline" />Aucun livreur disponible pour la zone {selectedOrder.zone}.</div>}</div>
      </section>
    </div>
  </>;
}
