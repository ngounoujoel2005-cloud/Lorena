import { useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Banknote, BarChart3, Eye, ShoppingCart, Store } from 'lucide-react';
import { MetricCards, PageHeading } from '../shared/adminPages';
import { useMarketplaceDemo } from '../shared/marketplaceDemoStore';
import { useSellerPortal } from '../vendeur/sellerPortalStore';
import { useAdminDemo, type PaymentChannel } from './adminDemoStore';

type Period = 'Aujourd’hui' | '7 jours' | '30 jours' | 'Cette année';
const periods: Period[] = ['Aujourd’hui', '7 jours', '30 jours', 'Cette année'];
const money = (value: number) => `${new Intl.NumberFormat('fr-FR').format(value)} FCFA`;
const seriesByPeriod: Record<Period, { labels: string[]; gmv: number[]; fees: number[]; orders: number[]; visitors: number[]; returning: number[] }> = {
  'Aujourd’hui': { labels: ['08h', '10h', '12h', '14h', '16h', '18h', '20h'], gmv: [18, 30, 26, 42, 48, 59, 72], fees: [9, 15, 13, 21, 24, 30, 36], orders: [12, 21, 19, 28, 33, 39, 47], visitors: [24, 36, 31, 48, 54, 68, 78], returning: [8, 12, 11, 18, 21, 26, 31] },
  '7 jours': { labels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'], gmv: [42, 50, 47, 64, 59, 83, 74], fees: [20, 24, 22, 31, 28, 40, 35], orders: [30, 35, 33, 45, 41, 58, 52], visitors: [44, 49, 52, 56, 61, 76, 72], returning: [18, 20, 21, 23, 27, 35, 32] },
  '30 jours': { labels: ['01', '05', '10', '15', '20', '25', '30'], gmv: [36, 42, 57, 48, 71, 66, 88], fees: [17, 20, 27, 23, 34, 31, 42], orders: [24, 29, 39, 33, 49, 45, 60], visitors: [38, 42, 49, 54, 60, 68, 82], returning: [14, 17, 20, 23, 27, 31, 38] },
  'Cette année': { labels: ['Jan', 'Mar', 'Mai', 'Juil', 'Sep', 'Nov', 'Déc'], gmv: [31, 38, 47, 54, 63, 76, 91], fees: [15, 18, 22, 26, 30, 36, 44], orders: [22, 27, 33, 39, 45, 54, 66], visitors: [34, 42, 48, 57, 63, 72, 86], returning: [12, 15, 19, 23, 28, 33, 41] },
};

function LineChart({ data, labels, color, label }: { data: number[]; labels: string[]; color: string; label: string }) {
  const max = Math.max(...data, 1);
  const points = data.map((value, index) => `${8 + (index * 84) / Math.max(data.length - 1, 1)},${44 - (value / max) * 34}`).join(' ');
  const area = `8,44 ${points} 92,44`;
  return <div className="min-w-0 flex-1"><p className="text-[9px] font-bold text-slate-500">{label}</p><svg role="img" aria-label={`${label} : évolution ${labels[0]} à ${labels[labels.length - 1]}`} viewBox="0 0 100 48" preserveAspectRatio="none" className="mt-2 h-28 w-full overflow-visible"><line x1="8" y1="44" x2="92" y2="44" stroke="#e2e8f0" strokeWidth="1" /><line x1="8" y1="27" x2="92" y2="27" stroke="#f1f5f9" strokeWidth="1" /><line x1="8" y1="10" x2="92" y2="10" stroke="#f1f5f9" strokeWidth="1" /><polygon points={area} fill={color} fillOpacity=".1" /><polyline points={points} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />{data.map((value, index) => <circle key={`${labels[index]}-${value}`} cx={8 + (index * 84) / Math.max(data.length - 1, 1)} cy={44 - (value / max) * 34} r="1.25" fill={color} />)}</svg><div className="flex justify-between text-[8px] text-slate-400">{labels.map((item) => <span key={item}>{item}</span>)}</div></div>;
}

function BarRow({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  return <div className="grid grid-cols-[minmax(75px,.8fr)_minmax(80px,1.3fr)_auto] items-center gap-2"><span className="truncate text-[9px] font-semibold text-slate-600">{label}</span><span className="h-2 overflow-hidden rounded-full bg-slate-100"><span className={`block h-full rounded-full ${color}`} style={{ width: `${Math.min(100, Math.max(4, value / Math.max(max, 1) * 100))}%` }} /></span><span className="text-[9px] font-bold text-slate-700">{money(value)}</span></div>;
}

export function AnalyticsDashboard({ onNavigate }: { onNavigate: (id: string) => void }) {
  const { transactions, users, storeApplications, ads, auditEvents, weeklyClose } = useAdminDemo();
  const { orders, products } = useMarketplaceDemo();
  const sellerPortal = useSellerPortal();
  const [period, setPeriod] = useState<Period>('7 jours');
  const chart = seriesByPeriod[period];
  const totalGmv = transactions.reduce((sum, item) => sum + item.amount, 0);
  const commissions = transactions.reduce((sum, item) => sum + item.commission, 0);
  const adRevenue = ads.filter((ad) => ad.status !== 'Terminé').reduce((sum, ad) => sum + ad.budget, 0);
  const channelTotal = (channel: PaymentChannel) => transactions.filter((item) => item.channel === channel).reduce((sum, item) => sum + item.amount, 0);
  const activeStores = new Set([...storeApplications.filter((item) => item.status === 'Approuvée').map((item) => item.storeName), ...products.map((item) => item.seller)]).size;
  const categoryStats = useMemo(() => {
    const groups = new Map<string, number>();
    transactions.forEach((transaction) => {
      const itemName = transaction.products.split(' × ')[0];
      const product = products.find((candidate) => candidate.name.includes(itemName) || itemName.includes(candidate.name));
      const category = product?.category ?? 'Autres';
      groups.set(category, (groups.get(category) ?? 0) + transaction.amount);
    });
    return [...groups.entries()].slice(0, 5).map(([name, value]) => ({ name: name.replaceAll('-', ' '), value }));
  }, [products, transactions]);
  const topVendors = useMemo(() => [...new Set(transactions.map((item) => item.seller))].map((name) => ({ name, value: transactions.filter((item) => item.seller === name).reduce((sum, item) => sum + item.amount, 0) })).sort((a, b) => b.value - a.value), [transactions]);
  const metrics = [
    { label: 'Volume d’affaires global', value: money(totalGmv), note: `Période sélectionnée · ${period}`, tone: 'text-slate-900' },
    { label: 'Revenus nets plateforme', value: money(commissions + adRevenue), note: 'Commissions + campagnes en cours', tone: 'text-indigo-700' },
    { label: 'Commandes', value: String(orders.length), note: 'Toutes étapes confondues', tone: 'text-slate-900' },
    { label: 'Conversion estimée', value: '3,8 %', note: 'Visiteurs → commandes · démo', tone: 'text-emerald-700' },
    { label: 'Boutiques actives', value: String(activeStores), note: `${storeApplications.filter((item) => item.status === 'En attente de vérification').length} dossier(s) à valider`, tone: 'text-indigo-700' },
    { label: 'Espèces en caisse', value: money(channelTotal('Espèces / COD')), note: `Paiements mobiles : ${money(channelTotal('MTN MoMo') + channelTotal('Orange Money'))}`, tone: 'text-amber-700' },
  ];
  const operationsMetrics = [
    { label: 'Commandes créées', value: String(orders.length), note: 'Tournée actuelle · démo' },
    { label: 'Commandes confirmées', value: String(orders.filter((item) => item.status !== 'À assigner').length), note: 'Statut confirmé ou en traitement', tone: 'text-indigo-700' },
    { label: 'Paiements réussis', value: `${transactions.length ? Math.round((transactions.filter((item) => item.status === 'Rapproché').length / transactions.length) * 100) : 0} %`, note: 'Transactions rapprochées', tone: 'text-emerald-700' },
    { label: 'Livraisons réussies', value: String(orders.filter((item) => item.status === 'Livrée').length), note: 'Commandes livrées' },
    { label: 'Annulations', value: '2', note: 'Cas fictifs · aujourd’hui', tone: 'text-rose-700' },
    { label: 'Retours ouverts', value: String(sellerPortal.returns.filter((item) => item.status === 'Réponse attendue').length), note: 'Demandes nécessitant une réponse', tone: 'text-amber-700' },
    { label: 'Préparation moyenne', value: '2 h 24', note: 'Échantillon opérationnel' },
    { label: 'Écart de caisse', value: money(Math.abs(weeklyClose.cashActual - weeklyClose.cashExpected)), note: 'Espèces à rapprocher', tone: weeklyClose.cashActual === weeklyClose.cashExpected ? 'text-emerald-700' : 'text-rose-700' },
    { label: 'Panier moyen', value: money(transactions.length ? Math.round(totalGmv / transactions.length) : 0), note: 'Transactions du journal' },
    { label: 'Marge plateforme', value: `${totalGmv ? (commissions / totalGmv * 100).toFixed(1) : '0,0'} %`, note: 'Commission / GMV', tone: 'text-emerald-700' },
    { label: 'Ruptures de stock', value: String(products.filter((item) => item.stock <= 0).length), note: 'Références stock nul', tone: 'text-rose-700' },
  ];
  const quickLinks = [
    { label: 'Comptes & permissions', pageId: 'team', description: 'Utilisateurs clients, vendeurs et équipes · protection session active' },
    { label: 'Validation des boutiques', pageId: 'store-approvals', description: 'Inspecter dossiers, NIU/RCCM et activer les vendeurs' },
    { label: 'Catalogue & publicités', pageId: 'catalog-ads', description: 'Produits, catégories, campagnes et placements sponsorisés' },
    { label: 'Rapprochement paiements', pageId: 'finance', description: 'Grand livre MTN, Orange, COD et virements' },
    { label: 'Clôture hebdomadaire', pageId: 'settlements', description: 'Réconcilier la caisse et valider les reversements' },
    { label: 'Journal d’audit & sessions', pageId: 'audit', description: 'Activité sensible, accès et conversations du support' },
    { label: 'Commandes', pageId: 'orders', description: 'Commandes globales, bons de préparation et de livraison' },
    { label: 'Support client', pageId: 'support', description: 'Tickets, assignations, priorités et historique' },
    { label: 'Rapports avancés', pageId: 'admin-reports', description: 'Marge par catégorie, performance vendeurs et cohortes' },
    { label: 'Contenus & paramètres', pageId: 'admin-content', description: 'Bannières, FAQ, pages légales, zones et politiques' },
  ];

  return <>
    <PageHeading eyebrow="Analytique & audit" title="Pilotage de Lorena Market" subtitle="Vue exécutive du GMV, des commissions, des paiements multicanaux et de l’activité marketplace. Données de démonstration locales." action={<label className="text-[9px] font-bold text-slate-500">Période<select value={period} onChange={(event) => setPeriod(event.target.value as Period)} className="ml-2 min-h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-800">{periods.map((item) => <option key={item}>{item}</option>)}</select></label>} />
    <MetricCards items={metrics} />
    <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-4"><h3 className="text-sm font-extrabold">Santé opérationnelle · BO-03</h3><p className="mt-1 text-[9px] text-slate-500">Indicateurs commandes, livraison, préparation, retours, caisse et stocks.</p></div><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">{operationsMetrics.map((item) => <article key={item.label} className="rounded-xl border border-slate-100 p-3"><p className="text-[9px] font-semibold text-slate-500">{item.label}</p><p className={`mt-1 text-lg font-black ${item.tone ?? 'text-slate-900'}`}>{item.value}</p><p className="mt-1 text-[8px] text-slate-400">{item.note}</p></article>)}</div></section>
    <div className="mb-5 grid gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(280px,.75fr)]">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-2"><div><h3 className="text-sm font-extrabold">Ventes, commissions & commandes</h3><p className="mt-1 text-[10px] text-slate-500">Tendances relatives sur la période · données de maquette.</p></div><div className="flex flex-wrap gap-3 text-[9px] font-bold"><span className="inline-flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-indigo-600" />GMV</span><span className="inline-flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-emerald-500" />Commissions</span><span className="inline-flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-amber-500" />Commandes</span></div></div><div className="mt-5 flex flex-col gap-5 sm:flex-row"><LineChart data={chart.gmv} labels={chart.labels} color="#4f46e5" label="Volume d’affaires" /><LineChart data={chart.fees} labels={chart.labels} color="#10b981" label="Commissions" /><LineChart data={chart.orders} labels={chart.labels} color="#f59e0b" label="Commandes" /></div></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center gap-2"><Banknote size={16} className="text-indigo-600" /><h3 className="text-sm font-extrabold">Répartition par canal</h3></div><p className="mt-1 text-[10px] text-slate-500">Encaissements du journal financier.</p><div className="mt-5 space-y-4">{(['MTN MoMo', 'Orange Money', 'Espèces / COD', 'Virement'] as PaymentChannel[]).map((channel) => { const value = channelTotal(channel); const max = Math.max(...transactions.map((item) => item.amount), 1); return <BarRow key={channel} label={channel} value={value} max={max * 2.8} color={channel === 'Espèces / COD' ? 'bg-amber-500' : channel === 'Orange Money' ? 'bg-orange-500' : channel === 'MTN MoMo' ? 'bg-yellow-500' : 'bg-indigo-500'} />; })}</div><button type="button" onClick={() => onNavigate('finance')} className="mt-5 min-h-10 w-full rounded-xl border border-slate-200 text-[10px] font-bold text-slate-700 hover:bg-slate-50">Ouvrir le rapprochement →</button></section>
    </div>
    <div className="mb-5 grid gap-5 xl:grid-cols-3">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center gap-2"><BarChart3 size={16} className="text-indigo-600" /><h3 className="text-sm font-extrabold">Performance par catégorie</h3></div><p className="mt-1 text-[9px] text-slate-500">GMV du journal financier par catégorie produit.</p><div className="mt-5 space-y-3">{categoryStats.map((item) => <BarRow key={item.name} label={item.name} value={item.value} max={Math.max(...categoryStats.map((row) => row.value), 1)} color="bg-indigo-500" />)}</div></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center gap-2"><Store size={16} className="text-indigo-600" /><h3 className="text-sm font-extrabold">Top vendeurs · GMV</h3></div><p className="mt-1 text-[9px] text-slate-500">Transactions du grand livre.</p><div className="mt-5 space-y-3">{topVendors.map((item) => <BarRow key={item.name} label={item.name} value={item.value} max={Math.max(...topVendors.map((row) => row.value), 1)} color="bg-emerald-500" />)}</div><button type="button" onClick={() => onNavigate('store-approvals')} className="mt-4 text-[9px] font-bold text-indigo-700">Gérer les vendeurs →</button></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center gap-2"><Eye size={16} className="text-indigo-600" /><h3 className="text-sm font-extrabold">Audience & récurrence</h3></div><p className="mt-1 text-[9px] text-slate-500">Visiteurs uniques et clients récurrents · estimation.</p><div className="mt-3 flex gap-3 text-[9px] font-bold"><span className="text-indigo-700">● Visiteurs uniques</span><span className="text-emerald-700">● Récurrents</span></div><div className="mt-2 flex gap-4"><LineChart data={chart.visitors} labels={chart.labels} color="#4f46e5" label="Visiteurs uniques" /><LineChart data={chart.returning} labels={chart.labels} color="#10b981" label="Clients récurrents" /></div><div className="mt-3 grid grid-cols-2 gap-2"><div className="rounded-xl bg-slate-50 p-3"><strong className="text-base">4 280</strong><span className="mt-1 block text-[8px] text-slate-500">Visiteurs · {period}</span></div><div className="rounded-xl bg-slate-50 p-3"><strong className="text-base">31 %</strong><span className="mt-1 block text-[8px] text-slate-500">Clients récurrents</span></div></div></section>
    </div>
    <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(300px,.8fr)]"><div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><div><h3 className="text-sm font-extrabold">Actions prioritaires</h3><p className="mt-1 text-[10px] text-slate-500">Alertes de gouvernance et finance à prendre en charge.</p></div><ShoppingCart size={17} className="text-slate-400" /></div><div className="mt-4 grid gap-2 sm:grid-cols-2"><button type="button" onClick={() => onNavigate('store-approvals')} className="flex items-center justify-between rounded-xl bg-amber-50 p-3 text-left"><span><strong className="block text-xs">{storeApplications.filter((item) => item.status === 'En attente de vérification').length} boutique(s) à vérifier</strong><span className="mt-1 block text-[9px] text-amber-900">Examiner documents & contrat</span></span><ArrowUpRight size={15} className="text-amber-700" /></button><button type="button" onClick={() => onNavigate('finance')} className="flex items-center justify-between rounded-xl bg-rose-50 p-3 text-left"><span><strong className="block text-xs">{transactions.filter((item) => item.status === 'Écart détecté').length} écart(s) de paiement</strong><span className="mt-1 block text-[9px] text-rose-900">Ouvrir le grand livre</span></span><ArrowDownRight size={15} className="text-rose-700" /></button><button type="button" onClick={() => onNavigate('catalog-ads')} className="flex items-center justify-between rounded-xl bg-indigo-50 p-3 text-left"><span><strong className="block text-xs">{products.filter((item) => item.status === 'En attente' || item.status === 'Modifications demandées').length} produit(s) à modérer</strong><span className="mt-1 block text-[9px] text-indigo-900">Contrôler le catalogue</span></span><ArrowUpRight size={15} className="text-indigo-700" /></button><button type="button" onClick={() => onNavigate('settlements')} className="flex items-center justify-between rounded-xl bg-emerald-50 p-3 text-left"><span><strong className="block text-xs">{users.filter((user) => user.role === 'seller' && user.status === 'Actif').length} vendeur(s) actif(s)</strong><span className="mt-1 block text-[9px] text-emerald-900">Valider la clôture hebdomadaire</span></span><ArrowUpRight size={15} className="text-emerald-700" /></button></div></div><div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><div><h3 className="text-sm font-extrabold">Activité d’audit récente</h3><p className="mt-1 text-[10px] text-slate-500">Journal append-only de démonstration.</p></div><button type="button" onClick={() => onNavigate('audit')} className="text-[9px] font-bold text-indigo-700">Tout voir</button></div><div className="mt-3 divide-y divide-slate-100">{auditEvents.slice(0, 4).map((item) => <div key={item.id} className="py-3"><div className="flex items-start justify-between gap-2"><strong className="text-[10px]">{item.action}</strong><span className="shrink-0 rounded-full bg-slate-100 px-2 py-1 text-[8px] font-bold">{item.status}</span></div><p className="mt-1 truncate text-[9px] text-slate-500">{item.actor} · {item.target}</p><p className="mt-1 text-[8px] text-slate-400">{item.timestamp}</p></div>)}</div></div></section>
    <p className="mt-4 flex items-center gap-2 text-[9px] text-slate-400"><Banknote size={12} />Les montants des transactions sont fictifs; les courbes changent avec la période sélectionnée et ne sont pas issues d’une collecte serveur.</p>
  </>;
}
