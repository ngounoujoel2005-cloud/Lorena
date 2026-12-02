import { useState } from 'react';
import { Box, Check, Printer, Split } from 'lucide-react';
import { PageHeading } from '../shared/adminPages';
import { updateMarketplaceDemo, useMarketplaceDemo, type SharedOrderLine } from '../shared/marketplaceDemoStore';
import { downloadLorenaDocument } from '../shared/documentPdf';

const collectionStatuses: SharedOrderLine['collectionStatus'][] = ['En attente vendeur', 'Reçu au hub', 'Vérifié', 'Emballé'];

export function ShipmentsPage() {
  const { orders, deliveries, products } = useMarketplaceDemo();
  const [packingModes, setPackingModes] = useState<Record<string, 'Colis unique' | 'Sous-colis vendeur'>>({});
  const [notice, setNotice] = useState('');
  const activeOrders = orders.filter((order) => !['Paiement en attente', 'Livrée', 'Expédiée'].includes(order.status));
  const updateLine = (orderId: string, lineIndex: number, status: SharedOrderLine['collectionStatus']) => {
    updateMarketplaceDemo((current) => ({ ...current, orders: current.orders.map((order) => order.id !== orderId ? order : { ...order, lines: order.lines.map((line, index) => index === lineIndex ? { ...line, collectionStatus: status } : line) }) }));
    setNotice(`Collecte mise à jour pour ${orderId}.`);
  };
  const markReady = (orderId: string) => {
    const order = orders.find((item) => item.id === orderId);
    if (!order || order.lines.some((line) => line.collectionStatus !== 'Emballé')) {
      setNotice('Tous les articles doivent être emballés avant la remise au transporteur.');
      return;
    }
    updateMarketplaceDemo((current) => ({
      ...current,
      orders: current.orders.map((item) => item.id === orderId ? { ...item, status: item.status === 'En attente livreur' ? item.status : 'En préparation' } : item),
      deliveries: current.deliveries.map((delivery) => delivery.orderId === orderId ? { ...delivery, timeline: [...delivery.timeline, 'Articles consolidés et emballés · préparation terminée'] } : delivery),
    }));
    setNotice(`${orderId} est préparée. Le statut de livraison sera mis à jour par le livreur.`);
  };
  const downloadPackingSlip = (order: typeof activeOrders[number], mode: 'Colis unique' | 'Sous-colis vendeur') => {
    const prices = new Map(products.map((product) => [product.sku, product.price]));
    const lines = order.lines.map((line) => ({ name: line.product, sku: line.sku, variant: line.variant, seller: line.seller, quantity: line.quantity, unitPrice: prices.get(line.sku) ?? 0 }));
    const subtotal = lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);
    const delivery = deliveries.find((item) => item.orderId === order.id);
    void downloadLorenaDocument({ documentType: 'Bon de commande', reference: `BC-${order.id}`, orderId: order.id, createdAt: new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date()), customer: order.customer, address: delivery?.address ?? order.zone, phone: delivery?.phone, status: mode, lines, subtotal, total: subtotal, deliveryRequested: Boolean(delivery) });
  };
  return <>
    <PageHeading title="Préparation & consolidation des colis" subtitle="Suivez le picking vendeur par vendeur, regroupez ou scindez les colis et préparez les étiquettes. Le livreur met ensuite à jour le statut de livraison." />
    {notice && <p role="status" className="mb-4 rounded-lg bg-indigo-50 px-3 py-2 text-[10px] font-semibold text-indigo-800">{notice}</p>}
    <div className="mb-4 flex flex-wrap gap-2">{[['En préparation', activeOrders.length], ['Multi-vendeurs', activeOrders.filter((order) => order.multiVendor).length], ['Articles à collecter', activeOrders.reduce((total, order) => total + order.lines.filter((line) => line.collectionStatus === 'En attente vendeur').length, 0)]].map(([label, count]) => <div key={String(label)} className="rounded-xl border border-slate-200 bg-white px-4 py-3"><p className="text-[9px] text-slate-500">{label}</p><p className="mt-1 text-base font-extrabold">{count}</p></div>)}</div>
    <div className="space-y-4">{activeOrders.map((order) => {
      const delivery = deliveries.find((item) => item.orderId === order.id);
      const mode = packingModes[order.id] ?? 'Colis unique';
      const sellers = [...new Set(order.lines.map((line) => line.seller))];
      return <section key={order.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-50 text-indigo-700"><Box size={17} /></span><div><h3 className="text-xs font-extrabold">{order.id} · {order.customer}</h3><p className="mt-1 text-[9px] text-slate-500">{order.zone} · {sellers.length} vendeur(s) · {order.lines.length} article(s) · {delivery?.status ?? order.status}</p></div></div><div className="flex flex-wrap gap-2"><button type="button" onClick={() => setPackingModes((current) => ({ ...current, [order.id]: 'Colis unique' }))} className={`rounded-lg px-3 py-2 text-[9px] font-bold ${mode === 'Colis unique' ? 'bg-indigo-600 text-white' : 'border border-slate-200'}`}>Regrouper en colis unique</button><button type="button" onClick={() => setPackingModes((current) => ({ ...current, [order.id]: 'Sous-colis vendeur' }))} className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-[9px] font-bold ${mode === 'Sous-colis vendeur' ? 'bg-indigo-600 text-white' : 'border border-slate-200'}`}><Split size={12} />Scinder par vendeur</button></div></div>
        <div className="grid gap-4 p-4 lg:grid-cols-[minmax(0,1fr)_260px]"><div className="space-y-2">{order.lines.map((line, index) => <div key={`${line.sku}-${index}`} className="grid gap-2 rounded-xl border border-slate-100 p-3 sm:grid-cols-[1fr_auto] sm:items-center"><div><p className="text-[10px] font-bold">{line.product} <span className="font-normal text-slate-500">× {line.quantity}{line.variant ? ` · ${line.variant}` : ''}</span></p><p className="mt-1 text-[9px] text-slate-500">{line.seller} · {line.sku}{order.sellerFulfillment?.[line.seller] ? ` · statut vendeur : ${order.sellerFulfillment[line.seller]}` : ''}</p></div><select aria-label={`Collecte ${line.product}`} value={line.collectionStatus} onChange={(event) => updateLine(order.id, index, event.target.value as SharedOrderLine['collectionStatus'])} className="rounded-lg border border-slate-200 px-2 py-2 text-[9px] font-semibold">{collectionStatuses.map((status) => <option key={status}>{status}</option>)}</select></div>)}</div>
          <aside className="rounded-xl bg-slate-50 p-4"><p className="text-[9px] font-bold uppercase tracking-wide text-slate-500">Bordereau de préparation</p><div className="mt-3 grid h-20 place-items-center rounded-lg border border-dashed border-slate-300 bg-white font-mono text-lg tracking-[.35em] text-slate-700">▦ ▦ ▦ ▦</div><p className="mt-2 text-center font-mono text-[9px] text-slate-500">{order.id} · {mode}</p><p className="mt-2 text-center text-[8px] text-slate-500">{sellers.join(' + ')}</p><div className="mt-3 grid grid-cols-2 gap-2"><button type="button" onClick={() => void downloadPackingSlip(order, mode)} className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-2 text-[9px] font-bold"><Printer size={12} />PDF</button><button type="button" onClick={() => markReady(order.id)} className="inline-flex items-center justify-center gap-1 rounded-lg bg-emerald-600 px-2 py-2 text-[9px] font-bold text-white"><Check size={12} />Prêt</button></div></aside>
        </div>
      </section>;
    })}{activeOrders.length === 0 && <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-xs text-slate-500">Aucune commande en préparation.</div>}</div>
  </>;
}
