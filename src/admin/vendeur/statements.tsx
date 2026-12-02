import { useMemo, useState } from 'react';
import { ArrowDownToLine, Printer, WalletCards } from 'lucide-react';
import { MetricCards, PageHeading } from '../shared/adminPages';
import { useMarketplaceDemo } from '../shared/marketplaceDemoStore';
import { useSellerPortal, type SellerSubOrderStatus } from './sellerPortalStore';

const money = (value: number) => `${new Intl.NumberFormat('fr-FR').format(value)} FCFA`;
const commissionRate: Record<string, number> = { electronique: 0.1, 'petit-electromenager': 0.08, 'gros-electromenager': 0.08, informatique: 0.1, 'maison-bureau': 0.12 };
const payouts = [
  { id: 'REV-042', date: '28/11/2026', period: 'Semaine du 23 au 29 nov.', method: 'MTN MoMo ···· 3456', amount: 265000, status: 'Programmé' },
  { id: 'REV-041', date: '21/11/2026', period: 'Semaine du 16 au 22 nov.', method: 'MTN MoMo ···· 3456', amount: 187500, status: 'Payé' },
  { id: 'REV-040', date: '14/11/2026', period: 'Semaine du 09 au 15 nov.', method: 'MTN MoMo ···· 3456', amount: 142000, status: 'Payé' },
];

function downloadCsv(filename: string, rows: (string | number)[][]) {
  const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(';')).join('\n');
  const url = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function SellerStatementsPage() {
  const { orders, products } = useMarketplaceDemo();
  const { store, subOrderStatuses } = useSellerPortal();
  const [period, setPeriod] = useState('30 derniers jours');
  const priceBySku = new Map(products.map((product) => [product.sku, product.price]));
  const productBySku = new Map(products.map((product) => [product.sku, product]));
  const ledger = orders.flatMap((order) => {
    const lines = order.lines.filter((line) => line.seller === store.name);
    if (!lines.length) return [];
    const gross = lines.reduce((sum, line) => sum + (priceBySku.get(line.sku) ?? 0) * line.quantity, 0);
    const commission = lines.reduce((sum, line) => {
      const product = productBySku.get(line.sku);
      return sum + Math.round((priceBySku.get(line.sku) ?? 0) * line.quantity * (commissionRate[product?.category ?? 'electronique'] ?? 0.1));
    }, 0);
    const shippingFee = order.multiVendor ? 1500 : 0;
    const refund = order.id === 'LM-2398' ? 15800 : 0;
    const status = (subOrderStatuses[order.id] ?? (order.status === 'Livrée' ? 'Livrée' : 'Confirmée / En préparation')) as SellerSubOrderStatus;
    return [{ orderId: `SC-${order.id.slice(-4)}-${store.slug.slice(0, 2).toUpperCase()}`, parentId: order.id, date: order.id === 'LM-2398' ? '25/11/2026' : '30/11/2026', gross, commission, shippingFee, refund, net: gross - commission - shippingFee - refund, status }];
  });
  const grossTotal = ledger.reduce((sum, row) => sum + row.gross, 0);
  const commissionTotal = ledger.reduce((sum, row) => sum + row.commission, 0);
  const refundTotal = ledger.reduce((sum, row) => sum + row.refund, 0);
  const pendingTotal = ledger.filter((row) => !['Livrée', 'Annulée / Rupture'].includes(row.status)).reduce((sum, row) => sum + row.net, 0);
  const earnedTotal = ledger.filter((row) => row.status === 'Livrée').reduce((sum, row) => sum + row.net, 0);
  const availableBalance = 265000 + earnedTotal;
  const paidTotal = payouts.filter((payout) => payout.status === 'Payé').reduce((sum, payout) => sum + payout.amount, 0);
  const filteredPayouts = useMemo(() => period === '7 derniers jours' ? payouts.slice(0, 1) : period === '30 derniers jours' ? payouts : payouts, [period]);
  const periodGross = period === '7 derniers jours' ? Math.round(grossTotal * 0.45) : period === '30 derniers jours' ? grossTotal : grossTotal + 594000;

  return <>
    <PageHeading title="Commissions & relevés" subtitle="Détaillez le brut, la commission par catégorie, les frais et les remboursements imputés à chaque sous-commande." action={<div className="flex flex-wrap gap-2"><label className="sr-only" htmlFor="seller-finance-period">Période</label><select id="seller-finance-period" value={period} onChange={(event) => setPeriod(event.target.value)} className="min-h-11 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold"><option>7 derniers jours</option><option>30 derniers jours</option><option>3 derniers mois</option></select><button type="button" onClick={() => downloadCsv('douala-tech-releve.csv', [['Sous-commande', 'Commande parente', 'Date', 'Brut', 'Commission', 'Frais', 'Remboursement', 'Net', 'Statut'], ...ledger.map((row) => [row.orderId, row.parentId, row.date, row.gross, row.commission, row.shippingFee, row.refund, row.net, row.status])])} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold"><ArrowDownToLine size={15} /> Export CSV</button><button type="button" onClick={() => window.print()} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-900 px-3 text-xs font-bold text-white"><Printer size={15} /> PDF / imprimer</button></div>} />
    <MetricCards items={[
      { label: 'Ventes brutes', value: money(periodGross), note: `Période : ${period}` },
      { label: 'Commission estimée', value: money(commissionTotal), note: 'Taux par catégorie', tone: 'text-amber-700' },
      { label: 'Solde en attente', value: money(pendingTotal), note: 'Commandes non livrées / délai retour', tone: 'text-indigo-700' },
      { label: 'Disponible à reverser', value: money(availableBalance), note: `Déjà reversé : ${money(paidTotal)}`, tone: 'text-emerald-700' },
    ]} />
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(300px,.8fr)]">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="border-b border-slate-100 p-5"><h3 className="text-sm font-extrabold">Détail par sous-commande</h3><p className="mt-1 text-[10px] text-slate-500">Calcul de démonstration · taux indicatif selon la catégorie</p></div><div className="overflow-x-auto"><table className="w-full min-w-[790px] text-left text-xs"><thead className="bg-slate-50 text-[9px] uppercase tracking-wide text-slate-400"><tr>{['Référence', 'Brut', 'Commission', 'Frais', 'Remboursement', 'Net vendeur', 'État'].map((head) => <th key={head} className="px-4 py-3">{head}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{ledger.map((row) => <tr key={row.orderId}><td className="px-4 py-4"><p className="font-bold">{row.orderId}</p><p className="mt-1 text-[9px] text-slate-500">{row.parentId} · {row.date}</p></td><td className="px-4 py-4">{money(row.gross)}</td><td className="px-4 py-4 text-amber-700">−{money(row.commission)}</td><td className="px-4 py-4">−{money(row.shippingFee)}</td><td className="px-4 py-4 text-rose-700">−{money(row.refund)}</td><td className="px-4 py-4 font-extrabold text-emerald-800">{money(row.net)}</td><td className="px-4 py-4"><span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-bold">{row.status}</span></td></tr>)}</tbody></table>{ledger.length === 0 && <p className="p-10 text-center text-xs text-slate-500">Aucune vente de cette boutique sur la période.</p>}</div><div className="border-t border-slate-100 px-4 py-3 text-[9px] text-slate-500">Remboursements imputés dans les relevés : {money(refundTotal)} · montant transport calculé séparément.</div></section>
      <div className="space-y-5">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center gap-2"><WalletCards size={17} className="text-indigo-600" /><h3 className="text-sm font-extrabold">Reversements</h3></div><div className="mt-4 space-y-3">{filteredPayouts.map((payout) => <article key={payout.id} className="rounded-xl border border-slate-100 p-4"><div className="flex items-start justify-between gap-2"><div><p className="text-xs font-extrabold">{payout.id} · {payout.period}</p><p className="mt-1 text-[9px] text-slate-500">{payout.date} · {payout.method}</p></div><span className={`rounded-full px-2 py-1 text-[9px] font-bold ${payout.status === 'Payé' ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}>{payout.status}</span></div><p className="mt-3 text-lg font-black">{money(payout.amount)}</p></article>)}</div></section>
        <section className="rounded-2xl border border-indigo-100 bg-indigo-50 p-4 text-xs leading-5 text-indigo-900"><strong>Transparence des frais</strong><p className="mt-1">Commission calculée par catégorie; frais de livraison et remboursements présentés séparément. Le relevé final de la période prévaut sur ces exemples.</p></section>
      </div>
    </div>
  </>;
}
