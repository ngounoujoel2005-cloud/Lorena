import { useState } from 'react';
import { Check, CircleAlert, PackageCheck, Truck, Upload } from 'lucide-react';
import { MetricCards, PageHeading } from '../shared/adminPages';
import { useMarketplaceDemo, type SharedDelivery, type SharedOrder } from '../shared/marketplaceDemoStore';
import { updateSellerPortal, useSellerPortal, type SellerReturn } from './sellerPortalStore';

type ReturnCardProps = {
  item: SellerReturn;
  response: string;
  evidence: string;
  onResponseChange: (value: string) => void;
  onEvidenceChange: (value: string) => void;
  onAccept: () => void;
  onContest: () => void;
  onConfirmReceipt: () => void;
};

function ReturnCard({ item, response, evidence, onResponseChange, onEvidenceChange, onAccept, onContest, onConfirmReceipt }: ReturnCardProps) {
  const tone = item.status === 'Réponse attendue' ? 'bg-amber-50 text-amber-800' : item.status === 'Contestation envoyée' ? 'bg-indigo-50 text-indigo-800' : 'bg-emerald-50 text-emerald-800';

  return <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <p className="text-[9px] font-bold uppercase tracking-wider text-indigo-600">{item.id} · commande {item.orderId}</p>
        <h3 className="mt-1 text-sm font-extrabold">{item.product}</h3>
        <p className="mt-1 text-[10px] text-slate-500">{item.customer} · {item.reason}</p>
      </div>
      <span className={`rounded-full px-3 py-1.5 text-[9px] font-bold ${tone}`}>{item.status}</span>
    </div>
    <div className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-[10px] leading-5 text-amber-900">
      <CircleAlert size={14} className="mt-0.5 shrink-0" />
      <span><strong>Inspection qualité :</strong> {item.inspection}. {item.detail}</span>
    </div>
    {item.evidence && <p className="mt-2 text-[9px] text-slate-500">Preuve inspection : {item.evidence}</p>}

    {item.status === 'Réponse attendue' && <>
      <label className="mt-3 block text-[10px] font-bold text-slate-700">Votre réponse / motif de contestation
        <textarea rows={2} value={response} onChange={(event) => onResponseChange(event.target.value)} placeholder="Décrivez les faits ou joignez vos éléments..." className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-normal" />
      </label>
      <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 px-3 text-[10px] font-bold text-slate-600">
        <Upload size={14} />{evidence || 'Ajouter des photos justificatives'}
        <input type="file" accept="image/*" multiple className="sr-only" onChange={(event) => {
          const names = Array.from(event.target.files ?? []).map((file) => file.name).join(', ');
          if (names) onEvidenceChange(names);
        }} />
      </label>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={onAccept} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-[10px] font-bold text-white"><Check size={13} /> Accepter le retour</button>
        <button type="button" onClick={onContest} className="min-h-10 rounded-lg border border-amber-200 px-3 text-[10px] font-bold text-amber-800">Contester avec preuves</button>
      </div>
    </>}
    {item.status === 'Contestation envoyée' && <p className="mt-3 rounded-xl bg-indigo-50 p-3 text-[10px] text-indigo-800">Votre dossier est transmis à l’équipe qualité. Vous serez notifié de la décision.</p>}
    {item.status === 'Retour accepté' && <button type="button" onClick={onConfirmReceipt} className="mt-3 min-h-10 rounded-lg border border-indigo-200 px-3 text-[10px] font-bold text-indigo-800">Confirmer réception de l’article</button>}
    {item.status === 'Article reçu' && <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-[10px] text-emerald-800">Réception de l’article confirmée par le vendeur.</p>}
  </article>;
}

function ShipmentCard({ order, delivery, store, priceBySku }: { order: SharedOrder; delivery?: SharedDelivery; store: { name: string; slug: string }; priceBySku: Map<string, number> }) {
  const sellerLines = order.lines.filter((line) => line.seller === store.name);
  const gross = sellerLines.reduce((sum, line) => sum + line.quantity * (priceBySku.get(line.sku) ?? 0), 0);

  return <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-700"><Truck size={19} /></span>
        <div>
          <h3 className="text-sm font-extrabold">SC-{order.id.replace(/^LM-/, '')}-{store.slug.slice(0, 2).toUpperCase()} · {order.customer}</h3>
          <p className="mt-1 text-[10px] text-slate-500">Commande {order.id} · {order.zone} · colis {delivery?.id ?? 'à créer'}</p>
        </div>
      </div>
      <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-[9px] font-bold text-indigo-800">{delivery?.status ?? order.status}</span>
    </div>
    <div className="mt-4 grid gap-4 sm:grid-cols-2">
      <div className="rounded-xl bg-slate-50 p-4">
        <p className="text-[10px] font-extrabold">Remise & preuve de dépôt</p>
        <p className="mt-2 text-[10px] leading-5 text-slate-600">{order.multiVendor ? 'Colis multivendeur · dépôt au hub de consolidation' : `Envoi direct · ${delivery?.courier ?? 'Livreur à assigner'}`}</p>
        <p className="mt-1 text-[9px] text-slate-500">Échéance estimée : {delivery?.eta ?? 'À planifier'}</p>
        {delivery?.timeline.slice(-2).map((event) => <p key={event} className="mt-2 text-[9px] text-slate-500">{event}</p>)}
      </div>
      <div className="rounded-xl border border-slate-100 p-4">
        <p className="text-[10px] font-extrabold">Suivi de la sous-commande</p>
        <p className="mt-2 text-xs font-bold">{order.sellerFulfillment?.[store.name] ?? 'Préparation vendeur'}</p>
        <p className="mt-1 text-[9px] text-slate-500">Montant articles : {new Intl.NumberFormat('fr-FR').format(gross)} FCFA</p>
        <p className="mt-2 inline-flex items-center gap-1 text-[9px] text-emerald-700"><PackageCheck size={12} /> Suivi de livraison partagé avec la Logistique</p>
      </div>
    </div>
  </article>;
}

export function SellerShipmentsReturnsPage() {
  const { orders, deliveries, products } = useMarketplaceDemo();
  const { store, returns } = useSellerPortal();
  const [tab, setTab] = useState<'Expéditions' | 'Retours & litiges'>('Expéditions');
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [evidence, setEvidence] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState('');
  const sellerOrders = orders.filter((order) => order.lines.some((line) => line.seller === store.name));
  const priceBySku = new Map(products.map((product) => [product.sku, product.price]));
  const shipments = sellerOrders.map((order) => ({ order, delivery: deliveries.find((delivery) => delivery.orderId === order.id) }));

  const updateReturn = (id: string, changes: Partial<SellerReturn>) => {
    updateSellerPortal((current) => ({ ...current, returns: current.returns.map((item) => item.id === id ? { ...item, ...changes } : item) }));
  };
  const contest = (item: SellerReturn) => {
    const detail = responses[item.id]?.trim();
    if (!detail) {
      setNotice(`Ajoutez une explication avant de contester ${item.id}.`);
      return;
    }
    updateReturn(item.id, { status: 'Contestation envoyée', detail, evidence: evidence[item.id] || item.evidence });
    setNotice(`${item.id} : contestation enregistrée avec les éléments de preuve indiqués.`);
  };

  return <>
    <PageHeading title="Expéditions & retours" subtitle={`Suivez les remises au hub, les livraisons clients et les dossiers de retour concernant ${store.name}.`} />
    <MetricCards items={[
      { label: 'Sous-commandes suivies', value: String(shipments.length), note: 'Historique partagé' },
      { label: 'Retours à traiter', value: String(returns.filter((item) => item.status === 'Réponse attendue').length), note: 'Réponse vendeur attendue', tone: 'text-amber-700' },
      { label: 'Contestations', value: String(returns.filter((item) => item.status === 'Contestation envoyée').length), note: 'Examen en cours', tone: 'text-indigo-700' },
    ]} />
    <div className="mb-4 flex gap-2 border-b border-slate-200">
      {(['Expéditions', 'Retours & litiges'] as const).map((name) => <button key={name} type="button" onClick={() => setTab(name)} className={`min-h-11 border-b-2 px-4 text-xs font-extrabold ${tab === name ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-500'}`}>{name}</button>)}
    </div>
    {notice && <p role="status" className="mb-4 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-xs font-semibold text-indigo-800">{notice}</p>}
    {tab === 'Expéditions'
      ? <section className="space-y-3">{shipments.map(({ order, delivery }) => <ShipmentCard key={order.id} order={order} delivery={delivery} store={store} priceBySku={priceBySku} />)}{shipments.length === 0 && <p className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-xs text-slate-500">Aucune expédition pour cette boutique.</p>}</section>
      : <section className="space-y-3">{returns.map((item) => <ReturnCard
        key={item.id}
        item={item}
        response={responses[item.id] ?? ''}
        evidence={evidence[item.id] ?? ''}
        onResponseChange={(value) => setResponses((current) => ({ ...current, [item.id]: value }))}
        onEvidenceChange={(value) => setEvidence((current) => ({ ...current, [item.id]: value }))}
        onAccept={() => { updateReturn(item.id, { status: 'Retour accepté' }); setNotice(`${item.id} : retour accepté. Confirmez la réception de l’article à son arrivée.`); }}
        onContest={() => contest(item)}
        onConfirmReceipt={() => { updateReturn(item.id, { status: 'Article reçu' }); setNotice(`${item.id} : réception de l’article confirmée.`); }}
      />)}{returns.length === 0 && <p className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-xs text-slate-500">Aucun retour ni litige à traiter.</p>}</section>}
  </>;
}
