import { MetricCards, PageHeading } from '../shared/adminPages';

export function SellerStatementsPage() {
  return <>
    <PageHeading title="Relevés & reversements" subtitle="Suivez les commissions par catégorie, les remboursements imputés à votre boutique et les reversements associés aux commandes livrées." />
    <MetricCards items={[
      { label: 'Ventes livrées', value: '312 000 FCFA', note: 'Période du 19 au 25 mai' },
      { label: 'Commissions', value: '31 200 FCFA', note: 'Taux vendeur indicatif : 10%', tone: 'text-amber-700' },
      { label: 'Remboursements imputés', value: '15 800 FCFA', note: 'Retour client · PB-20K', tone: 'text-rose-700' },
      { label: 'Reversement net estimé', value: '265 000 FCFA', note: 'Relevé REL-019 · à valider', tone: 'text-emerald-700' },
    ]} />
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(280px,.8fr)]">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5"><h3 className="text-sm font-extrabold">Détail des commissions</h3><p className="mt-1 text-[10px] text-slate-400">Barème de démonstration · le contrat vendeur fait foi.</p></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-xs"><thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-400"><tr><th className="px-5 py-3">Catégorie</th><th className="px-5 py-3">Ventes</th><th className="px-5 py-3">Taux</th><th className="px-5 py-3">Commission</th></tr></thead><tbody className="divide-y divide-slate-100"><tr><td className="px-5 py-4 font-bold">Électronique</td><td className="px-5 py-4">286 000 FCFA</td><td className="px-5 py-4">10%</td><td className="px-5 py-4 font-bold">28 600 FCFA</td></tr><tr><td className="px-5 py-4 font-bold">Accessoires</td><td className="px-5 py-4">26 000 FCFA</td><td className="px-5 py-4">10%</td><td className="px-5 py-4 font-bold">2 600 FCFA</td></tr></tbody></table></div>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-extrabold">Derniers relevés</h3>
        <div className="mt-4 space-y-3">{[
          ['REL-019 · semaine 19', 'À valider', '265 000 FCFA', 'Remboursement de 15 800 FCFA déduit'],
          ['REL-018 · semaine 18', 'Payé', '187 500 FCFA', 'Reversement effectué le 10 mai'],
          ['REL-017 · semaine 17', 'Programmé', '142 000 FCFA', 'Date prévisionnelle : 30 mai'],
        ].map(([title, status, amount, note]) => <article key={title} className="rounded-xl border border-slate-100 p-4"><div className="flex items-start justify-between gap-2"><p className="text-xs font-extrabold">{title}</p><span className="rounded-full bg-indigo-50 px-2 py-1 text-[9px] font-bold text-indigo-700">{status}</span></div><p className="mt-2 text-sm font-black">{amount}</p><p className="mt-1 text-[10px] text-slate-500">{note}</p></article>)}</div>
      </section>
    </div>
  </>;
}
