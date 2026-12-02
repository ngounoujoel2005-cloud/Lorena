import { useMemo, useState } from 'react';
import { AlertTriangle, ArrowDownToLine, Check, CircleDollarSign, Search } from 'lucide-react';
import { MetricCards, PageHeading } from '../shared/adminPages';
import { updateAdminDemo, useAdminDemo, type PaymentChannel, type ReconciliationStatus } from './adminDemoStore';

const channels: PaymentChannel[] = ['MTN MoMo', 'Orange Money', 'Espèces / COD', 'Virement'];
const statuses: ReconciliationStatus[] = ['Rapproché', 'En attente', 'Écart détecté'];
const formatMoney = (value: number) => `${new Intl.NumberFormat('fr-FR').format(value)} FCFA`;

export function PaymentReconciliationPage() {
  const { transactions } = useAdminDemo();
  const [query, setQuery] = useState('');
  const [channel, setChannel] = useState('Tous les canaux');
  const [status, setStatus] = useState('Tous les statuts');
  const [seller, setSeller] = useState('Tous les vendeurs');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [notice, setNotice] = useState('');
  const filtered = useMemo(() => transactions.filter((item) => {
    const textMatch = `${item.id} ${item.orderId} ${item.payer} ${item.customerId} ${item.products} ${item.seller} ${item.operatorReference} ${item.courier ?? ''}`.toLocaleLowerCase('fr').includes(query.trim().toLocaleLowerCase('fr'));
    const [day, month, year] = item.date.split(' · ')[0].split('/');
    const isoDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    return textMatch && (channel === 'Tous les canaux' || item.channel === channel) && (status === 'Tous les statuts' || item.status === status) && (seller === 'Tous les vendeurs' || item.seller === seller) && (!startDate || isoDate >= startDate) && (!endDate || isoDate <= endDate);
  }), [channel, endDate, query, seller, startDate, status, transactions]);
  const gross = transactions.reduce((sum, item) => sum + item.amount, 0);
  const commissions = transactions.reduce((sum, item) => sum + item.commission, 0);
  const pending = transactions.filter((item) => item.status === 'En attente').length;
  const discrepancies = transactions.filter((item) => item.status === 'Écart détecté').length;
  const vendorTotals = [...new Set(transactions.map((item) => item.seller))].map((name) => {
    const items = transactions.filter((item) => item.seller === name);
    const total = items.reduce((sum, item) => sum + item.amount, 0);
    const fee = items.reduce((sum, item) => sum + item.commission, 0);
    return { name, total, fee, net: total - fee, channels: channels.map((paymentChannel) => ({ name: paymentChannel, amount: items.filter((item) => item.channel === paymentChannel).reduce((sum, item) => sum + item.amount, 0) })).filter((item) => item.amount > 0) };
  });

  const setTransactionStatus = (id: string, nextStatus: ReconciliationStatus) => {
    const item = transactions.find((transaction) => transaction.id === id);
    if (!item) return;
    updateAdminDemo((current) => ({
      ...current,
      transactions: current.transactions.map((transaction) => transaction.id === id ? { ...transaction, status: nextStatus } : transaction),
      auditEvents: [{ id: `AUD-${Date.now()}`, actor: 'Nadine Essomba', role: 'Comptable', action: nextStatus === 'Rapproché' ? 'Transaction rapprochée' : 'Anomalie de paiement signalée', target: `${item.id} · ${item.orderId}`, before: item.status, after: nextStatus, timestamp: new Date().toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'medium' }), status: nextStatus === 'Écart détecté' ? 'Signalé' : 'Journalisé' }, ...current.auditEvents],
    }));
    setNotice(`${item.id} : transaction ${nextStatus.toLocaleLowerCase('fr')}.`);
  };

  const exportCsv = () => {
    const values = [['Transaction', 'Commande', 'Payeur', 'ID client', 'Produit(s)', 'Vendeur', 'Canal', 'Référence opérateur', 'Livreur', 'Montant', 'Commission', 'Net vendeur', 'Statut'], ...filtered.map((item) => [item.id, item.orderId, item.payer, item.customerId, item.products, item.seller, item.channel, item.operatorReference, item.courier ?? '', item.amount, item.commission, item.amount - item.commission, item.status])];
    const content = values.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(';')).join('\n');
    const url = URL.createObjectURL(new Blob(['\ufeff', content], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = 'rapprochement-paiements-demo.csv'; link.click(); URL.revokeObjectURL(url);
  };

  return <>
    <PageHeading title="Rapprochement des paiements" subtitle="Grand livre multicanal traçable, ventilation vendeurs/plateforme et traitement manuel des anomalies." action={<button type="button" onClick={exportCsv} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold"><ArrowDownToLine size={14} /> Exporter CSV</button>} />
    <MetricCards items={[
      { label: 'Volume rapproché', value: formatMoney(gross), note: `${transactions.length} transactions dans le journal` },
      { label: 'Commissions plateforme', value: formatMoney(commissions), note: 'Ventilation simulée', tone: 'text-indigo-700' },
      { label: 'En attente', value: String(pending), note: 'Transactions à contrôler', tone: 'text-amber-700' },
      { label: 'Écarts détectés', value: String(discrepancies), note: 'Vérification manuelle requise', tone: 'text-rose-700' },
    ]} />
    {notice && <p role="status" className="mb-4 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-xs font-semibold text-indigo-800">{notice}</p>}
    <section className="mb-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="border-b border-slate-100 p-4"><div className="flex items-center gap-2"><CircleDollarSign size={17} className="text-indigo-600" /><h3 className="text-sm font-extrabold">Synthèse par vendeur</h3></div><p className="mt-1 text-[10px] text-slate-500">Chiffre d’affaires brut, ventilation par canal, commission et solde net dû.</p></div><div className="grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-3">{vendorTotals.map((vendor) => <article key={vendor.name} className="rounded-xl border border-slate-100 p-4"><div className="flex items-center justify-between"><strong className="text-xs">{vendor.name}</strong><span className="rounded-full bg-emerald-50 px-2 py-1 text-[9px] font-bold text-emerald-700">Net {formatMoney(vendor.net)}</span></div><div className="mt-3 grid grid-cols-2 gap-2 text-[10px]"><p className="text-slate-500">CA brut <strong className="block text-slate-800">{formatMoney(vendor.total)}</strong></p><p className="text-slate-500">Commission <strong className="block text-indigo-700">{formatMoney(vendor.fee)}</strong></p></div><div className="mt-3 flex flex-wrap gap-1">{vendor.channels.map((item) => <span key={item.name} className="rounded-md bg-slate-50 px-2 py-1 text-[8px] font-semibold text-slate-600">{item.name}: {formatMoney(item.amount)}</span>)}</div></article>)}</div></section>
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="flex flex-col gap-3 border-b border-slate-100 p-4"><div><h3 className="text-sm font-extrabold">Grand livre des transactions</h3><p className="mt-1 text-[10px] text-slate-500">Chaque paiement est relié au client, à la commande, au canal et au vendeur bénéficiaire.</p></div><div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(190px,1fr)_repeat(3,minmax(145px,.55fr))_repeat(2,minmax(125px,.45fr))]"><label className="relative"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><span className="sr-only">Rechercher une transaction</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ID, commande, client, produit..." className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-[10px]" /></label><select aria-label="Filtre canal" value={channel} onChange={(event) => setChannel(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px]"><option>Tous les canaux</option>{channels.map((item) => <option key={item}>{item}</option>)}</select><select aria-label="Filtre statut" value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px]"><option>Tous les statuts</option>{statuses.map((item) => <option key={item}>{item}</option>)}</select><select aria-label="Filtre vendeur" value={seller} onChange={(event) => setSeller(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px]"><option>Tous les vendeurs</option>{[...new Set(transactions.map((item) => item.seller))].map((item) => <option key={item}>{item}</option>)}</select><label className="text-[8px] font-semibold text-slate-500">Du<input type="date" aria-label="Date de début" value={startDate} onChange={(event) => setStartDate(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-[9px]" /></label><label className="text-[8px] font-semibold text-slate-500">Au<input type="date" aria-label="Date de fin" value={endDate} onChange={(event) => setEndDate(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-[9px]" /></label></div></div><div className="overflow-x-auto"><table className="w-full min-w-[1150px] text-left"><thead><tr className="bg-slate-50 text-[9px] uppercase tracking-wider text-slate-400"><th className="px-4 py-3">Transaction / date</th><th className="px-4 py-3">Payeur & commande</th><th className="px-4 py-3">Canal & référence</th><th className="px-4 py-3">Bénéficiaire / articles</th><th className="px-4 py-3">Ventilation</th><th className="px-4 py-3">Rapprochement</th><th className="px-4 py-3 text-right">Action</th></tr></thead><tbody className="divide-y divide-slate-100">{filtered.map((item) => <tr key={item.id} className="align-top text-[10px] hover:bg-slate-50/60"><td className="px-4 py-4"><strong className="font-mono">{item.id}</strong><span className="mt-1 block text-slate-400">{item.date}</span></td><td className="px-4 py-4"><strong>{item.payer}</strong><span className="mt-1 block text-slate-500">{item.customerId} · {item.orderId}</span></td><td className="px-4 py-4"><strong>{item.channel}</strong><span className="mt-1 block font-mono text-slate-500">{item.operatorReference}</span>{item.courier && <span className="mt-1 block text-slate-500">Livreur : {item.courier}</span>}</td><td className="px-4 py-4"><strong>{item.seller}</strong><span className="mt-1 block max-w-48 text-slate-500">{item.products}</span></td><td className="px-4 py-4"><strong>{formatMoney(item.amount)}</strong><span className="mt-1 block text-indigo-700">Commission {formatMoney(item.commission)}</span><span className="mt-1 block text-emerald-700">Vendeur {formatMoney(item.amount - item.commission)}</span></td><td className="px-4 py-4"><span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[9px] font-bold ${item.status === 'Rapproché' ? 'bg-emerald-50 text-emerald-700' : item.status === 'Écart détecté' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-800'}`}>{item.status === 'Écart détecté' && <AlertTriangle size={11} />}{item.status}</span></td><td className="px-4 py-4 text-right"><div className="flex justify-end gap-1.5">{item.status !== 'Rapproché' && <button type="button" onClick={() => setTransactionStatus(item.id, 'Rapproché')} className="inline-flex min-h-8 items-center gap-1 rounded-lg bg-emerald-600 px-2.5 text-[9px] font-bold text-white"><Check size={12} /> Rapprocher</button>}{item.status !== 'Écart détecté' && <button type="button" onClick={() => setTransactionStatus(item.id, 'Écart détecté')} className="min-h-8 rounded-lg border border-rose-200 px-2.5 text-[9px] font-bold text-rose-700">Signaler</button>}</div></td></tr>)}</tbody></table>{filtered.length === 0 && <p className="p-8 text-center text-xs text-slate-500">Aucune transaction ne correspond aux filtres.</p>}</div></section>
  </>;
}
