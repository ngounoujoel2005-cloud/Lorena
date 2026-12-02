import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock3, MapPin, PackageCheck } from 'lucide-react';
import { PageHeading } from '../shared/adminPages';
import { useMarketplaceDemo } from '../shared/marketplaceDemoStore';

export function CourierHistoryPage() {
  const { deliveries, orders, couriers } = useMarketplaceDemo();
  const [courierId, setCourierId] = useState('LIV-014');
  const [filter, setFilter] = useState('Toutes');
  const courier = couriers.find((item) => item.id === courierId) ?? couriers[0];
  const history = useMemo(() => deliveries
    .filter((delivery) => delivery.courier === courier?.name && ['Livrée', 'Échec / reportée'].includes(delivery.status))
    .filter((delivery) => filter === 'Toutes' || (filter === 'Livrées' ? delivery.status === 'Livrée' : delivery.status === 'Échec / reportée'))
    .sort((left, right) => right.timeline.length - left.timeline.length), [courier?.name, deliveries, filter]);
  return <>
    <PageHeading eyebrow="Tournée terrain" title="Historique" subtitle="Retrouvez les remises confirmées et les tentatives échouées, avec les notes et horodatages partagés au service client." />
    <label className="mb-4 block max-w-sm text-[10px] font-bold text-slate-600">Profil livreur de démonstration<select value={courier?.id ?? ''} onChange={(event) => setCourierId(event.target.value)} className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs"><option value="">Choisir un profil...</option>{couriers.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.status}</option>)}</select></label>
    <div className="mb-4 grid grid-cols-2 gap-3"><article className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4"><p className="text-[10px] font-bold text-emerald-900">Remises confirmées</p><p className="mt-1 text-2xl font-black text-emerald-950">{deliveries.filter((item) => item.courier === courier?.name && item.status === 'Livrée').length}</p></article><article className="rounded-2xl border border-rose-200 bg-rose-50 p-4"><p className="text-[10px] font-bold text-rose-900">Échecs / reports</p><p className="mt-1 text-2xl font-black text-rose-950">{deliveries.filter((item) => item.courier === courier?.name && item.status === 'Échec / reportée').length}</p></article></div>
    <div className="mb-4 flex gap-2">{['Toutes', 'Livrées', 'Échecs'].map((value) => <button key={value} type="button" onClick={() => setFilter(value)} className={`min-h-12 rounded-xl px-5 text-xs font-extrabold ${filter === value ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-600'}`}>{value}</button>)}</div>
    <div className="space-y-3">{history.map((delivery) => {
      const order = orders.find((item) => item.id === delivery.orderId);
      const success = delivery.status === 'Livrée';
      return <article key={delivery.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"><div className="flex items-start gap-3"><span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${success ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>{success ? <CheckCircle2 size={19} /> : <AlertTriangle size={19} />}</span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="text-sm font-black">{delivery.orderId} · {delivery.customer}</h2><span className={`rounded-full px-2.5 py-1 text-[9px] font-extrabold ${success ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'}`}>{success ? 'Livrée' : 'Échec / reportée'}</span></div><p className="mt-1 text-[10px] text-slate-500">{delivery.id} · {order ? `${new Intl.NumberFormat('fr-FR').format(order.amount)} FCFA` : 'Montant indisponible'}</p><p className="mt-2 flex items-center gap-1 text-[10px] text-slate-600"><MapPin size={12} />{delivery.address}</p></div></div>{delivery.incident && <p className="mt-3 rounded-xl bg-rose-50 p-3 text-[10px] font-semibold leading-5 text-rose-900">{delivery.incident}</p>}{delivery.proofData && <figure className="mt-3"><img src={delivery.proofData} alt={delivery.proofName ?? `Justificatif ${delivery.id}`} className="max-h-48 rounded-xl object-contain" /><figcaption className="mt-1 text-[9px] text-slate-500">{delivery.proofName}</figcaption></figure>}<div className="mt-3 space-y-2 border-t border-slate-100 pt-3">{delivery.timeline.slice(-3).map((event, index) => <p key={`${delivery.id}-${index}`} className="flex gap-2 text-[9px] text-slate-600"><Clock3 size={11} className="shrink-0" />{event}</p>)}</div>{delivery.multiVendor && <p className="mt-3 inline-flex items-center gap-1 rounded-full bg-violet-100 px-2.5 py-1 text-[9px] font-bold text-violet-900"><PackageCheck size={11} />Colis consolidé multi-vendeurs</p>}</article>;
    })}{history.length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">Aucune livraison dans cet historique.</div>}</div>
  </>;
}
