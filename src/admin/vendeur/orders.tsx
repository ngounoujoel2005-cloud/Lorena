import { useMemo, useState } from 'react';
import { ArrowRight, Barcode, PackageCheck, Printer, Search } from 'lucide-react';
import { MetricCards, PageHeading } from '../shared/adminPages';
import { updateMarketplaceDemo, useMarketplaceDemo, type SharedOrder } from '../shared/marketplaceDemoStore';
import { updateSellerPortal, useSellerPortal, type SellerSubOrderStatus } from './sellerPortalStore';
import { downloadLorenaDocument } from '../shared/documentPdf';

const stages: SellerSubOrderStatus[] = ['Nouvelle', 'Confirmée / En préparation', 'Prête pour collecte / remise au hub'];
const filterStages: SellerSubOrderStatus[] = [...stages, 'Expédiée', 'Livrée', 'Annulée / Rupture'];
const money = (value: number) => `${new Intl.NumberFormat('fr-FR').format(value)} FCFA`;

function subOrderValue(order: SharedOrder, seller: string, prices: Map<string, number>) {
  return order.lines.filter((line) => line.seller === seller).reduce((total, line) => total + (prices.get(line.sku) ?? 0) * line.quantity, 0);
}

export function SellerOrdersPage() {
  const { orders, products, deliveries } = useMarketplaceDemo();
  const { store, subOrderStatuses } = useSellerPortal();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('Toutes les sous-commandes');
  const [notice, setNotice] = useState('');
  const [printOrder, setPrintOrder] = useState<SharedOrder | null>(null);
  const productPrices = new Map(products.map((product) => [product.sku, product.price]));
  const rows = orders.flatMap((order) => {
    const ownLines = order.lines.filter((line) => line.seller === store.name);
    if (!ownLines.length) return [];
    return [{ order, lines: ownLines, status: subOrderStatuses[order.id] ?? (order.status === 'Livrée' ? 'Livrée' : order.status === 'Expédiée' ? 'Expédiée' : order.status === 'En préparation' ? 'Confirmée / En préparation' : 'Nouvelle') as SellerSubOrderStatus }];
  });
  const filtered = useMemo(() => rows.filter(({ order, status, lines }) => {
    const matchesText = `${order.id} ${order.customer} ${order.zone} ${lines.map((line) => `${line.product} ${line.sku}`).join(' ')}`.toLocaleLowerCase('fr').includes(query.trim().toLocaleLowerCase('fr'));
    return matchesText && (filter === 'Toutes les sous-commandes' || status === filter);
  }), [filter, query, rows]);

  const changeStage = (orderId: string, nextStatus: SellerSubOrderStatus) => {
    const order = orders.find((item) => item.id === orderId);
    if (!order) return;
    updateSellerPortal((current) => ({ ...current, subOrderStatuses: { ...current.subOrderStatuses, [orderId]: nextStatus } }));
    updateMarketplaceDemo((current) => ({
      ...current,
      orders: current.orders.map((item) => item.id === orderId ? { ...item, sellerFulfillment: { ...item.sellerFulfillment, [store.name]: nextStatus } } : item),
      deliveries: current.deliveries.map((delivery) => delivery.orderId === orderId ? {
        ...delivery,
        timeline: [...delivery.timeline, `${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} · Sous-commande ${store.name} : ${nextStatus}`],
      } : delivery),
    }));
    setNotice(`${orderId} · ${store.name} : statut vendeur « ${nextStatus} » enregistré. Le suivi de livraison reste contrôlé par le livreur.`);
  };

  const downloadPackingSlip = (order: SharedOrder) => {
    const ownLines = order.lines.filter((line) => line.seller === store.name);
    void downloadLorenaDocument({
      documentType: 'Bon de commande',
      reference: `BC-${order.id.replace(/^LM-/, '')}-${store.slug.slice(0, 2).toUpperCase()}`,
      orderId: order.id,
      createdAt: new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date()),
      customer: order.customer,
      address: `${order.zone}${deliveries.find((delivery) => delivery.orderId === order.id)?.address ? ` · ${deliveries.find((delivery) => delivery.orderId === order.id)?.address}` : ''}`,
      status: subOrderStatuses[order.id] ?? 'Nouvelle',
      lines: ownLines.map((line) => ({ name: line.product, sku: line.sku, variant: line.variant, seller: line.seller, quantity: line.quantity, unitPrice: productPrices.get(line.sku) ?? 0 })),
      subtotal: subOrderValue(order, store.name, productPrices),
      total: subOrderValue(order, store.name, productPrices),
    });
  };

  return <>
    <PageHeading title="Mes sous-commandes" subtitle={`Vous voyez uniquement les articles vendus par ${store.name}. Les statuts vendeur sont conservés par sous-commande, sans modifier ceux des autres vendeurs.`} />
    <MetricCards items={[
      { label: 'Sous-commandes visibles', value: String(rows.length), note: 'Filtrées par vendeur' },
      { label: 'À traiter', value: String(rows.filter((row) => ['Nouvelle', 'Confirmée / En préparation'].includes(row.status)).length), note: 'À préparer aujourd’hui', tone: 'text-amber-700' },
      { label: 'Multi-vendeurs', value: String(rows.filter((row) => row.order.multiVendor).length), note: 'Dépôt rapide au hub', tone: 'text-indigo-700' },
      { label: 'Valeur vendeur', value: money(rows.reduce((sum, row) => sum + subOrderValue(row.order, store.name, productPrices), 0)), note: 'Montant brut des lignes' },
    ]} />
    {notice && <p role="status" className="mb-4 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">{notice}</p>}
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between"><div><h3 className="text-sm font-extrabold">File de préparation</h3><p className="mt-1 text-[10px] text-slate-500">Une commande globale peut générer plusieurs sous-commandes distinctes.</p></div><div className="grid gap-2 sm:grid-cols-2"><label className="relative"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><span className="sr-only">Rechercher une commande</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Commande, client, SKU..." className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-xs" /></label><label><span className="sr-only">Filtrer les sous-commandes</span><select value={filter} onChange={(event) => setFilter(event.target.value)} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs"><option>Toutes les sous-commandes</option>{filterStages.map((stage) => <option key={stage}>{stage}</option>)}</select></label></div></div>
      <div className="divide-y divide-slate-100">
        {filtered.map(({ order, lines, status }) => {
          const value = subOrderValue(order, store.name, productPrices);
          const delivery = deliveries.find((item) => item.orderId === order.id);
          const currentStageIndex = stages.indexOf(status);
          const nextStage = currentStageIndex >= 0 ? stages[currentStageIndex + 1] : undefined;
          const deliveryControlled = status === 'Expédiée' || status === 'Livrée';
          return <article key={order.id} className="p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3"><div><div className="flex flex-wrap items-center gap-2"><h4 className="text-sm font-extrabold">SC-{order.id.replace(/^LM-/, '')}-{store.slug.slice(0, 2).toUpperCase()}</h4><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-bold text-slate-700">{status}</span>{order.multiVendor && <span className="rounded-full bg-violet-50 px-2.5 py-1 text-[9px] font-bold text-violet-800">Colis consolidé multi-vendeurs</span>}</div><p className="mt-1 text-[10px] text-slate-500">Commande parente {order.id} · {order.customer} · {order.zone} · {order.payment}</p></div><strong className="text-sm">{money(value)}</strong></div>
            <div className="mt-4 grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(220px,.55fr)]">
              <div className="space-y-2">{lines.map((line) => <div key={`${order.id}-${line.sku}`} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3"><span className="min-w-0"><span className="block truncate text-xs font-bold">{line.product} × {line.quantity}</span><span className="mt-1 block text-[9px] text-slate-500">SKU {line.sku} · collecte : {line.collectionStatus}</span></span><span className="shrink-0 text-[10px] font-bold">{money((productPrices.get(line.sku) ?? 0) * line.quantity)}</span></div>)}</div>
              <div className="rounded-xl border border-slate-100 p-3"><p className="text-[10px] font-extrabold">Préparation & collecte</p><p className="mt-2 text-[9px] leading-4 text-slate-500">{order.multiVendor ? 'Remettre au hub pour consolidation avec les autres vendeurs.' : `Envoi direct · ${delivery?.courier ?? 'Livreur à assigner'}`}</p><p className="mt-1 text-[9px] text-slate-500">Livraison estimée : {delivery?.eta ?? 'À planifier'}</p><div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={() => setPrintOrder(order)} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-[9px] font-bold"><Barcode size={13} /> Bon / étiquette</button>{nextStage && <button type="button" onClick={() => changeStage(order.id, nextStage)} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-[9px] font-bold text-white"><PackageCheck size={13} /> {nextStage === 'Prête pour collecte / remise au hub' ? 'Prête pour collecte' : nextStage === 'Confirmée / En préparation' ? 'Confirmer & préparer' : `Passer à ${nextStage}`}<ArrowRight size={12} /></button>}{status !== 'Annulée / Rupture' && !deliveryControlled && <button type="button" onClick={() => changeStage(order.id, 'Annulée / Rupture')} className="min-h-10 rounded-lg border border-rose-100 px-3 text-[9px] font-bold text-rose-700">Annuler / rupture</button>}{deliveryControlled && <span className="self-center text-[9px] font-semibold text-slate-500">Statut de livraison mis à jour par le livreur.</span>}</div></div>
            </div>
          </article>;
        })}
        {filtered.length === 0 && <p className="p-10 text-center text-xs text-slate-500">Aucune sous-commande de cette boutique pour ces filtres.</p>}
      </div>
    </section>
    {printOrder && <div role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) setPrintOrder(null); }} className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4 print:hidden"><section role="dialog" aria-modal="true" aria-labelledby="packing-slip-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"><div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">Bordereau de préparation</p><h2 id="packing-slip-title" className="mt-1 text-lg font-black">SC-{printOrder.id.replace(/^LM-/, '')}-{store.slug.slice(0, 2).toUpperCase()}</h2></div><Barcode size={28} /></div><div className="my-4 border-y border-dashed border-slate-300 py-4 text-xs"><p><strong>Commande parente :</strong> {printOrder.id}</p><p className="mt-2"><strong>Client :</strong> {printOrder.customer} · {printOrder.zone}</p><p className="mt-2"><strong>Vendeur :</strong> {store.name}</p>{printOrder.lines.filter((line) => line.seller === store.name).map((line) => <p key={line.sku} className="mt-3">{line.product} × {line.quantity} · {line.sku}</p>)}</div><p className="text-center font-mono text-lg font-black tracking-[.25em]">{printOrder.id.replace('LM-', 'LM')}</p><div className="mt-5 flex gap-2">    <button type="button" onClick={() => downloadPackingSlip(printOrder)} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white"><Printer size={15} /> Télécharger le bon PDF</button><button type="button" onClick={() => setPrintOrder(null)} className="min-h-11 rounded-xl border border-slate-200 px-4 text-xs font-bold">Fermer</button></div><p className="mt-3 text-center text-[9px] text-slate-400">Code de tri de démonstration · aucune étiquette transport réelle</p></section></div>}
  </>;
}
