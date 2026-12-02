import { useEffect, useMemo, useState } from 'react';
import { Check, FileImage, RotateCw, Upload, ZoomIn, ZoomOut } from 'lucide-react';
import { MetricCards, PageHeading } from '../shared/adminPages';
import { recordAdvisorActivity } from '../shared/advisorActivityStore';
import { updateMarketplaceDemo, useMarketplaceDemo, type SharedReceipt } from '../shared/marketplaceDemoStore';
import { openLorenaDocument } from '../shared/documentPdf';

const money = (value: number) => `${new Intl.NumberFormat('fr-FR').format(value)} FCFA`;

function readProof(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Le fichier de preuve ne peut pas être affiché.'));
    reader.onerror = () => reject(new Error(`Impossible de lire le fichier ${file.name}.`));
    reader.readAsDataURL(file);
  });
}

export function ReceiptsPage() {
  const { receipts, orders, deliveries, products } = useMarketplaceDemo();
  const [selectedId, setSelectedId] = useState(receipts[0]?.id ?? '');
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [reason, setReason] = useState('');
  const [declaredAmount, setDeclaredAmount] = useState('');
  const [notice, setNotice] = useState('');
  const selected = receipts.find((receipt) => receipt.id === selectedId);
  const relatedOrder = selected ? orders.find((order) => order.id === selected.orderId) : undefined;
  const pendingVerification = useMemo(() => receipts.filter((receipt) => receipt.status === 'En attente de validation').length, [receipts]);

  useEffect(() => {
    setDeclaredAmount(selected?.declaredAmount ? String(selected.declaredAmount) : selected?.status === 'En attente de paiement' ? String(selected.expectedAmount) : '');
    setReason('');
  }, [selectedId, selected?.declaredAmount, selected?.expectedAmount, selected?.status]);

  const updateReceipt = (id: string, changes: Partial<SharedReceipt>) => {
    updateMarketplaceDemo((current) => ({
      ...current,
      receipts: current.receipts.map((receipt) => receipt.id === id ? { ...receipt, ...changes } : receipt),
    }));
  };

  const uploadProof = async (file?: File) => {
    if (!selected || !file) return;
    if (file.size > 2 * 1024 * 1024) {
      setNotice('La preuve dépasse 2 Mo. Choisissez une image ou un PDF plus léger.');
      return;
    }
    try {
      const proofData = await readProof(file);
      const amount = Number(declaredAmount);
      updateReceipt(selected.id, {
        proofName: file.name,
        proofData,
        declaredAmount: Number.isFinite(amount) && amount >= 0 ? amount : selected.expectedAmount,
        status: 'En attente de validation',
        rejectionReason: undefined,
      });
      setNotice(`Preuve de ${selected.customer} jointe au reçu ${selected.id}. Vérifiez la référence et le montant avant décision.`);
      recordAdvisorActivity('Preuve de paiement ajoutée', `${selected.id} · ${selected.orderId} · ${file.name}`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Impossible de charger cette preuve.');
    }
  };

  const decide = (status: 'Validé' | 'Rejeté') => {
    if (!selected) return;
    if (selected.status !== 'En attente de validation') {
      setNotice('Ce reçu ne contient pas encore de preuve à valider.');
      return;
    }
    if (status === 'Rejeté' && !reason.trim()) {
      setNotice('Saisissez un motif obligatoire avant de rejeter le reçu.');
      return;
    }
    if (status === 'Validé' && Number(declaredAmount) !== selected.expectedAmount) {
      setNotice('Le montant déclaré doit correspondre exactement au montant attendu avant validation.');
      return;
    }
    if (status === 'Validé' && relatedOrder?.status === 'Paiement en attente') {
      const quantities = new Map<string, number>();
      relatedOrder.lines.forEach((line) => quantities.set(line.sku, (quantities.get(line.sku) ?? 0) + line.quantity));
      const unavailableSku = [...quantities].find(([sku, quantity]) => (products.find((product) => product.sku === sku)?.stock ?? 0) < quantity)?.[0];
      if (unavailableSku) {
        setNotice(`Stock insuffisant pour ${unavailableSku}. Le paiement ne peut pas être validé avant correction du stock.`);
        return;
      }
    }
    if (!relatedOrder) {
      setNotice(`Commande liée ${selected.orderId} introuvable. Le reçu n’a pas été modifié.`);
      return;
    }

    const cleanReason = reason.trim();
    const timestamp = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date());
    updateMarketplaceDemo((current) => {
      const order = current.orders.find((item) => item.id === selected.orderId);
      const shouldReleaseOrder = status === 'Validé' && order?.status === 'Paiement en attente';
      const alreadyHasDelivery = current.deliveries.some((delivery) => delivery.orderId === selected.orderId);
      const soldQuantities = new Map<string, number>();
      if (shouldReleaseOrder && order) {
        order.lines.forEach((line) => soldQuantities.set(line.sku, (soldQuantities.get(line.sku) ?? 0) + line.quantity));
      }
      const newDelivery = shouldReleaseOrder && selected.deliveryRequested && !alreadyHasDelivery && order
        ? [{
            id: `COL-${selected.orderId}`,
            orderId: order.id,
            customer: order.customer,
            phone: selected.phone,
            address: current.customers.find((client) => client.name === order.customer)?.address ?? `${order.zone} · adresse client`,
            zone: order.zone,
            status: order.multiVendor ? 'À consolider' as const : 'À préparer' as const,
            courier: 'Non assigné',
            eta: 'À planifier',
            multiVendor: order.multiVendor,
            urgency: order.urgency,
            timeline: [`${timestamp} · Paiement validé · bon de livraison créé`],
          }]
        : [];
      return {
        ...current,
        receipts: current.receipts.map((receipt) => receipt.id === selected.id
          ? { ...receipt, status, declaredAmount: Number(declaredAmount), rejectionReason: status === 'Rejeté' ? cleanReason : undefined }
          : receipt),
        orders: current.orders.map((item) => item.id === selected.orderId
          ? {
              ...item,
              ...(shouldReleaseOrder ? { status: 'À assigner' as const } : {}),
              payment: status === 'Validé' ? `${selected.method} · payé · ${selected.reference}` : `${selected.method} · reçu rejeté`,
            }
          : item),
        products: shouldReleaseOrder
          ? current.products.map((product) => {
              const quantity = soldQuantities.get(product.sku);
              return quantity ? { ...product, stock: Math.max(0, product.stock - quantity) } : product;
            })
          : current.products,
        deliveries: [...newDelivery, ...current.deliveries],
      };
    });
    const suffix = status === 'Validé' && selected.deliveryRequested && !deliveries.some((delivery) => delivery.orderId === selected.orderId)
      ? ' Le bon de livraison a été créé.'
      : status === 'Validé' ? ' Le paiement est confirmé.' : ` Motif enregistré : ${cleanReason}`;
    setNotice(`Reçu ${selected.id} ${status.toLocaleLowerCase('fr')}.${suffix}`);
    recordAdvisorActivity(status === 'Validé' ? 'Reçu de paiement validé' : 'Reçu de paiement rejeté', `${selected.id} · ${selected.orderId}${status === 'Rejeté' ? ` · ${cleanReason}` : ''}`);
    setReason('');
  };

  return <>
    <PageHeading title="Validation des reçus" subtitle="Chaque justificatif est rattaché à la commande créée depuis le panier. Après vérification du moyen, de la référence et du montant, le paiement est confirmé et le bon de livraison est créé uniquement si le client l’a demandé." />
    <MetricCards items={[
      { label: 'Preuves à vérifier', value: String(pendingVerification), note: 'Reçus avec justificatif transmis', tone: 'text-amber-700' },
      { label: 'Paiement à venir', value: String(receipts.filter((receipt) => receipt.status === 'En attente de paiement').length), note: 'En attente du client', tone: 'text-indigo-700' },
      { label: 'Validés', value: String(receipts.filter((receipt) => receipt.status === 'Validé').length), note: 'Paiement confirmé', tone: 'text-emerald-700' },
      { label: 'Rejetés', value: String(receipts.filter((receipt) => receipt.status === 'Rejeté').length), note: 'Motif enregistré', tone: 'text-rose-700' },
    ]} />
    {notice && <p role="status" className="mb-4 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-xs font-semibold text-indigo-800">{notice}</p>}
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(280px,.7fr)_minmax(0,1.3fr)]">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-4"><h3 className="text-sm font-extrabold">Fil des reçus</h3><p className="mt-1 text-[10px] text-slate-400">La sélection charge la preuve et la commande correspondante.</p></div>
        <div className="divide-y divide-slate-100">{receipts.map((receipt) => <button key={receipt.id} type="button" onClick={() => { setSelectedId(receipt.id); setNotice(''); }} className={`w-full p-4 text-left ${selectedId === receipt.id ? 'bg-indigo-50' : 'hover:bg-slate-50'}`}><div className="flex items-center justify-between gap-2"><span className="font-mono text-[10px] font-bold text-indigo-700">{receipt.id}</span><span className={`rounded-full px-2 py-1 text-[9px] font-bold ${receipt.status === 'En attente de paiement' ? 'bg-slate-100 text-slate-600' : receipt.status === 'En attente de validation' ? 'bg-amber-50 text-amber-800' : receipt.status === 'Validé' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>{receipt.status}</span></div><p className="mt-2 text-xs font-extrabold">{receipt.customer} · {receipt.orderId}</p><p className="mt-1 text-[10px] text-slate-500">{receipt.method} · {money(receipt.expectedAmount)}</p><p className="mt-1 text-[9px] text-slate-400">{receipt.createdAt}</p></button>)}</div>
        {receipts.length === 0 && <p className="p-8 text-center text-xs text-slate-500">Aucun reçu enregistré.</p>}
      </section>
      {selected && <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="text-sm font-extrabold">Examen du reçu · {selected.id}</h3><p className="mt-1 text-[10px] text-slate-500">Commande {selected.orderId} · {selected.customer} · {selected.phone}</p></div><div className="flex gap-2"><button type="button" onClick={() => setZoom((value) => Math.min(1.6, value + 0.1))} aria-label="Agrandir l’aperçu" className="rounded-lg border border-slate-200 p-2"><ZoomIn size={15} /></button><button type="button" onClick={() => setZoom((value) => Math.max(0.7, value - 0.1))} aria-label="Réduire l’aperçu" className="rounded-lg border border-slate-200 p-2"><ZoomOut size={15} /></button><button type="button" onClick={() => setRotation((value) => (value + 90) % 360)} aria-label="Tourner l’aperçu" className="rounded-lg border border-slate-200 p-2"><RotateCw size={15} /></button></div></div>
        <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(260px,.8fr)]">
          <div className="grid min-h-72 place-items-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6">
            {selected.proofData?.startsWith('data:image/') ? <img src={selected.proofData} alt={`Preuve de paiement ${selected.id}`} className="max-h-[28rem] max-w-full rounded-lg object-contain shadow-sm" style={{ transform: `scale(${zoom}) rotate(${rotation}deg)` }} /> : selected.proofData?.startsWith('data:application/pdf') ? <iframe src={selected.proofData} title={`Preuve PDF ${selected.id}`} className="h-[28rem] w-full rounded-lg border border-slate-200 bg-white" style={{ transform: `scale(${zoom}) rotate(${rotation}deg)` }} /> : <div style={{ transform: `scale(${zoom}) rotate(${rotation}deg)` }} className="flex h-56 w-64 flex-col items-center justify-center rounded-lg border border-slate-200 bg-white p-5 text-center shadow-sm transition-transform"><FileImage size={36} className="text-indigo-500" /><strong className="mt-3 text-xs">{selected.proofName ?? 'Aucune preuve jointe'}</strong><span className="mt-2 text-[10px] text-slate-500">{selected.status === 'En attente de paiement' ? 'En attente du paiement client' : selected.method}</span><span className="mt-1 font-mono text-[10px] text-slate-700">{selected.reference}</span><span className="mt-2 text-sm font-black">{money(selected.declaredAmount)}</span></div>}
          </div>
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2"><h4 className="text-xs font-extrabold">Reçu généré · {selected.id}</h4>{relatedOrder && <button type="button" onClick={() => { void openLorenaDocument({ documentType: 'Reçu de commande', reference: selected.id, orderId: selected.orderId, createdAt: selected.createdAt, customer: selected.customer, phone: selected.phone, address: deliveries.find((delivery) => delivery.orderId === selected.orderId)?.address ?? relatedOrder.zone, method: selected.method, paymentReference: selected.reference, status: selected.status, lines: relatedOrder.lines.map((line) => ({ name: line.product, sku: line.sku, variant: line.variant, seller: line.seller, quantity: line.quantity, unitPrice: products.find((product) => product.sku === line.sku)?.price ?? 0 })), subtotal: relatedOrder.amount - (relatedOrder.amount - selected.expectedAmount), discount: 0, shipping: selected.deliveryRequested ? 1500 : 0, total: selected.expectedAmount, deliveryRequested: selected.deliveryRequested, courier: relatedOrder.courier }); }} className="rounded-lg border border-indigo-200 px-3 py-2 text-[10px] font-bold text-indigo-700 hover:bg-indigo-50">Ouvrir le reçu PDF</button>}</div>
            {relatedOrder ? <div className="mt-3 space-y-3 rounded-xl bg-slate-50 p-4 text-xs"><div className="flex justify-between gap-3"><span className="text-slate-500">Client</span><strong>{relatedOrder.customer}</strong></div><div className="flex justify-between gap-3"><span className="text-slate-500">Articles</span><strong className="text-right">{relatedOrder.lines.map((line) => `${line.product} × ${line.quantity}${line.variant ? ` · ${line.variant}` : ''}`).join(', ')}</strong></div><div className="flex justify-between gap-3"><span className="text-slate-500">Moyen de paiement</span><strong>{selected.method}</strong></div><div className="flex justify-between gap-3"><span className="text-slate-500">Référence reçue</span><strong className="font-mono text-[10px]">{selected.reference}</strong></div><div className="flex justify-between gap-3"><span className="text-slate-500">Montant attendu</span><strong>{money(selected.expectedAmount)}</strong></div><label className="flex items-center justify-between gap-2 border-t border-slate-200 pt-3"><span className="text-slate-500">Montant déclaré</span><input type="number" min="0" value={declaredAmount} onChange={(event) => setDeclaredAmount(event.target.value)} className="w-36 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-right text-xs font-bold" /></label><div className="flex justify-between gap-3"><span className="text-slate-500">Écart</span><strong className={Number(declaredAmount) === selected.expectedAmount ? 'text-emerald-700' : 'text-rose-700'}>{money((Number(declaredAmount) || 0) - selected.expectedAmount)}</strong></div><div className="flex justify-between gap-3 border-t border-slate-200 pt-3"><span className="text-slate-500">Bon de livraison</span><strong>{selected.deliveryRequested ? 'À créer après validation' : 'Non demandé'}</strong></div></div> : <p className="mt-3 rounded-xl bg-rose-50 p-3 text-xs text-rose-800">La commande liée est introuvable.</p>}
            {(selected.status === 'En attente de paiement' || selected.status === 'Rejeté') && <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3"><p className="text-[10px] leading-5 text-amber-900">{selected.status === 'Rejeté' ? `Preuve rejetée : ${selected.rejectionReason ?? 'motif non renseigné'}. Ajoutez un nouveau justificatif pour relancer la vérification.` : 'Le reçu de commande est transmis, mais aucun justificatif client n’a été chargé. Ajoutez la capture ou la photo reçue pour lancer la vérification.'}</p><label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-white px-3 py-2.5 text-xs font-bold text-indigo-700"><Upload size={14} />{selected.status === 'Rejeté' ? 'Joindre une nouvelle preuve' : 'Joindre la preuve du client'}<input type="file" accept="image/*,.pdf" className="sr-only" onChange={(event) => { void uploadProof(event.target.files?.[0]); event.target.value = ''; }} /></label></div>}
            {selected.status === 'En attente de validation' ? <div className="mt-4 space-y-3"><label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-indigo-200 px-3 py-2.5 text-[10px] font-bold text-indigo-700"><Upload size={13} />Remplacer la preuve<input type="file" accept="image/*,.pdf" className="sr-only" onChange={(event) => { void uploadProof(event.target.files?.[0]); event.target.value = ''; }} /></label><button type="button" onClick={() => decide('Validé')} disabled={Number(declaredAmount) !== selected.expectedAmount || !relatedOrder} className="w-full rounded-xl bg-emerald-600 px-4 py-3 text-xs font-extrabold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"><Check size={14} className="mr-2 inline" />Vérifier et valider le paiement</button><label className="block text-[10px] font-bold">Motif de rejet (obligatoire)<textarea rows={3} value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Expliquez clairement le problème constaté..." className="mt-2 w-full resize-y rounded-xl border border-slate-200 px-3 py-2.5 text-xs outline-none focus:border-rose-300" /></label><button type="button" onClick={() => decide('Rejeté')} className="w-full rounded-xl border border-rose-200 px-4 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-50">Rejeter et notifier le client</button></div> : selected.status === 'Validé' || selected.status === 'Rejeté' ? <p className="mt-4 rounded-xl bg-slate-50 p-3 text-[10px] text-slate-600">{selected.status === 'Rejeté' ? `Motif : ${selected.rejectionReason ?? 'Non renseigné'}` : 'Reçu validé · paiement confirmé.'}</p> : null}
          </div>
        </div>
      </section>}
    </div>
  </>;
}
