import { useMemo, useState } from 'react';
import { MapPin, TriangleAlert, Truck, UserRound } from 'lucide-react';
import { MetricCards, PageHeading } from '../shared/adminPages';
import { recordAdvisorActivity } from '../shared/advisorActivityStore';
import { updateMarketplaceDemo, useMarketplaceDemo, type SharedDeliveryStatus } from '../shared/marketplaceDemoStore';
import { downloadLorenaDocument } from '../shared/documentPdf';

const statuses: SharedDeliveryStatus[] = ['À préparer', 'À consolider', 'En attente d’acceptation', 'Assignée', 'Prête à expédier', 'En cours de livraison', 'Livrée', 'Échec / reportée'];

export function DeliveriesPage() {
  const { deliveries, couriers, orders, products } = useMarketplaceDemo();
  const courierProfiles = couriers.map((courier) => ({
    ...courier,
    load: deliveries.filter((delivery) => delivery.courier === courier.name && !['Livrée', 'Échec / reportée'].includes(delivery.status)).length,
  }));
  const [filter, setFilter] = useState('Tous les statuts');
  const [selectedId, setSelectedId] = useState(deliveries[0]?.id ?? '');
  const [notice, setNotice] = useState('');
  const filtered = useMemo(() => deliveries.filter((delivery) => filter === 'Tous les statuts' || delivery.status === filter), [deliveries, filter]);
  const selected = deliveries.find((delivery) => delivery.id === selectedId);

  const assignCourier = (courierName: string) => {
    if (!selected) return;
    const courier = couriers.find((item) => item.name === courierName);
    if (!courier || courier.status !== 'Disponible') {
      setNotice(`${courierName} n’est pas disponible pour une nouvelle assignation.`);
      return;
    }
    const activeLoad = deliveries.filter((delivery) => delivery.id !== selected.id && delivery.courier === courierName && !['Livrée', 'Échec / reportée'].includes(delivery.status)).length;
    if (activeLoad >= courier.capacity) {
      setNotice(`${courierName} a atteint sa capacité de tournée.`);
      return;
    }
    if (['Livrée', 'En cours de livraison'].includes(selected.status)) {
      setNotice('Une livraison en cours ou terminée ne peut pas être réassignée depuis cet espace.');
      return;
    }
    const time = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date());
    updateMarketplaceDemo((current) => ({
      ...current,
      deliveries: current.deliveries.map((delivery) => delivery.id === selected.id
        ? { ...delivery, courier: courierName, status: 'En attente d’acceptation', courierResponse: 'En attente', timeline: [...delivery.timeline, `${time} · Mission proposée à ${courierName} · attente d’acceptation`] }
        : delivery),
      orders: current.orders.map((order) => order.id === selected.orderId
        ? { ...order, courier: courierName, status: 'En attente livreur' }
        : order),
    }));
    setNotice(`${courierName} a reçu la mission ${selected.id}. Le statut reste en attente jusqu’à son acceptation.`);
    recordAdvisorActivity('Livreur assigné', `${selected.id} · ${courierName} · en attente d’acceptation`);
  };

  const downloadDeliverySlip = () => {
    if (!selected) return;
    const order = orders.find((item) => item.id === selected.orderId);
    const prices = new Map(products.map((product) => [product.sku, product.price]));
    const lines = order?.lines.map((line) => ({
      name: line.product,
      sku: line.sku,
      variant: line.variant,
      seller: line.seller,
      quantity: line.quantity,
      unitPrice: prices.get(line.sku) ?? 0,
    })) ?? [];
    const subtotal = lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);
    void downloadLorenaDocument({
      documentType: 'Bon de livraison',
      reference: selected.id,
      orderId: selected.orderId,
      createdAt: new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date()),
      customer: selected.customer,
      phone: selected.phone,
      address: selected.address,
      method: order?.payment,
      status: selected.status,
      courier: selected.courier,
      lines,
      subtotal,
      shipping: 1500,
      total: order?.amount ?? subtotal,
      deliveryRequested: true,
    });
  };

  return <>
    <PageHeading title="Livraisons & suivi" subtitle="Assignez un colis à un livreur disponible. Seul le livreur peut accepter/refuser la mission et faire avancer ses statuts jusqu’à la preuve de livraison." />
    <MetricCards items={[
      { label: 'À préparer / consolider', value: String(deliveries.filter((item) => item.status === 'À préparer' || item.status === 'À consolider').length), note: 'Bons créés après paiement', tone: 'text-amber-700' },
      { label: 'En attente d’acceptation', value: String(deliveries.filter((item) => item.status === 'En attente d’acceptation').length), note: 'Réponse du livreur attendue', tone: 'text-indigo-700' },
      { label: 'En livraison', value: String(deliveries.filter((item) => item.status === 'En cours de livraison').length), note: 'Suivi actif', tone: 'text-indigo-700' },
      { label: 'Livrées / incidents', value: `${deliveries.filter((item) => item.status === 'Livrée').length} / ${deliveries.filter((item) => item.status === 'Échec / reportée').length}`, note: 'Statuts communs', tone: 'text-emerald-700' },
    ]} />
    {notice && <p role="status" className="mb-4 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-xs font-semibold text-indigo-800">{notice}</p>}
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between"><div><h3 className="text-sm font-extrabold">Bons de livraison</h3><p className="mt-1 text-[10px] text-slate-400">Le bon est créé après validation du paiement, si le client demande une livraison.</p></div><label><span className="sr-only">Filtrer les livraisons par statut</span><select value={filter} onChange={(event) => setFilter(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"><option>Tous les statuts</option>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-xs"><thead className="bg-slate-50 text-[10px] uppercase text-slate-400"><tr><th className="px-5 py-3">Colis / commande</th><th className="px-4 py-3">Client / zone</th><th className="px-4 py-3">Livreur</th><th className="px-4 py-3">Statut</th><th className="px-4 py-3">Estimation</th><th className="px-4 py-3"></th></tr></thead><tbody className="divide-y divide-slate-100">{filtered.map((delivery) => <tr key={delivery.id} className={selectedId === delivery.id ? 'bg-indigo-50/60' : ''}><td className="px-5 py-4 font-bold">{delivery.id}<span className="mt-1 block text-[10px] font-normal text-slate-500">{delivery.orderId}{delivery.multiVendor ? ' · multi-vendeurs' : ''}</span></td><td className="px-4 py-4">{delivery.customer}<span className="mt-1 block text-[10px] text-slate-500">{delivery.zone} · {delivery.address}</span></td><td className="px-4 py-4">{delivery.courier}</td><td className="px-4 py-4"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-bold">{delivery.status}</span>{delivery.courierResponse && <span className="mt-1 block text-[9px] text-slate-500">Réponse : {delivery.courierResponse}</span>}</td><td className="px-4 py-4">{delivery.eta}</td><td className="px-4 py-4"><button type="button" onClick={() => { setSelectedId(delivery.id); setNotice(''); }} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold hover:border-indigo-200">Suivi</button></td></tr>)}</tbody></table>{filtered.length === 0 && <p className="p-8 text-center text-xs text-slate-500">Aucune livraison pour ce statut.</p>}</div>
    </section>
    {selected && <div className="mt-5 grid gap-5 xl:grid-cols-2">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-start justify-between gap-3"><div><h3 className="text-sm font-extrabold">Suivi · {selected.id}</h3><p className="mt-1 inline-flex items-center gap-1 text-[10px] text-slate-500"><MapPin size={12} />{selected.address} · {selected.phone}</p></div><div className="flex items-center gap-2"><button type="button" onClick={downloadDeliverySlip} className="rounded-lg border border-indigo-200 px-3 py-2 text-[10px] font-bold text-indigo-700">Télécharger le bon PDF</button><span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-bold text-indigo-700">{selected.status}</span></div></div><div className="mt-5 space-y-3">{selected.timeline.map((event, index) => <div key={`${selected.id}-${index}`} className="flex gap-3 text-[10px]"><span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${index === selected.timeline.length - 1 ? 'bg-indigo-600' : 'bg-emerald-500'}`} /><p className="text-slate-600">{event}</p></div>)}</div>{selected.proofData && <figure className="mt-4"><img src={selected.proofData} alt={selected.proofName ?? `Preuve du colis ${selected.id}`} className="max-h-64 rounded-xl object-contain" /><figcaption className="mt-1 text-[9px] text-slate-500">{selected.proofName}</figcaption></figure>}{selected.incident && <p className="mt-4 rounded-xl bg-rose-50 p-3 text-[10px] text-rose-800"><TriangleAlert size={13} className="mr-1 inline" />{selected.incident}</p>}<p className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-[10px] leading-5 text-slate-600">Statut contrôlé par le profil livreur. Cette page ne permet que l’assignation; l’acceptation, la préparation, l’expédition et le résultat sont saisis depuis « Mes missions ».</p></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h3 className="inline-flex items-center gap-2 text-sm font-extrabold"><Truck size={16} />Assigner un livreur disponible</h3><p className="mt-1 text-[10px] text-slate-500">Le profil recevra la mission et devra l’accepter ou la refuser.</p>{selected.courier !== 'Non assigné' && <div className="mt-4 rounded-xl bg-indigo-50 p-3 text-xs"><strong>{selected.courier}</strong><p className="mt-1 text-[10px] text-indigo-800">{selected.courierResponse === 'En attente' ? 'En attente de réponse du livreur.' : selected.courierResponse === 'Acceptée' ? 'Mission acceptée.' : 'Ancienne affectation · sélectionner un profil disponible pour réassigner.'}</p></div>}<div className="mt-4 space-y-3">{courierProfiles.filter((courier) => courier.status === 'Disponible').map((courier) => {
        const zoneEligible = courier.zones.includes(selected.zone);
        const capacityAvailable = courier.load < courier.capacity;
        const canAssign = zoneEligible && capacityAvailable && !['Livrée', 'En cours de livraison'].includes(selected.status);
        return <article key={courier.id} className="rounded-xl border border-slate-100 p-4"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-slate-100"><UserRound size={15} /></span><span className="min-w-0 flex-1"><strong className="block text-xs">{courier.name}</strong><span className="mt-1 block text-[9px] text-slate-500">{courier.vehicle} · {courier.zones.join(', ')}</span></span><span className="rounded-full bg-emerald-50 px-2 py-1 text-[8px] font-bold text-emerald-700">Disponible</span></div><p className="mt-3 text-[10px] text-slate-500">Charge active : {courier.load} / {courier.capacity} · {zoneEligible ? `Zone ${selected.zone} couverte` : `Zone ${selected.zone} non couverte`}</p><button type="button" disabled={!canAssign} onClick={() => assignCourier(courier.name)} className="mt-3 min-h-10 w-full rounded-lg border border-indigo-200 px-3 py-2 text-[10px] font-bold text-indigo-700 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40">{canAssign ? 'Assigner et notifier' : !zoneEligible ? 'Zone non couverte' : !capacityAvailable ? 'Capacité atteinte' : 'Non réassignable'}</button></article>;
      })}{courierProfiles.filter((courier) => courier.status === 'Disponible').length === 0 && <p className="rounded-xl bg-amber-50 p-4 text-[10px] text-amber-900">Aucun livreur n’est actuellement disponible.</p>}</div></section>
    </div>}
  </>;
}
