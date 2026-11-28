import { useState } from 'react';
import { ArrowDownToLine, FileSpreadsheet, FileText, Printer } from 'lucide-react';
import { MetricCards, PageHeading } from '../shared/adminPages';

const categoryData = [
  { name: 'Électronique', sales: '8 450 000', margin: '1 267 500', percent: 72 },
  { name: 'Maison & confort', sales: '5 180 000', margin: '777 000', percent: 58 },
  { name: 'Beauté & soins', sales: '2 340 000', margin: '421 200', percent: 36 },
  { name: 'Accessoires', sales: '1 920 000', margin: '345 600', percent: 29 },
];

const sellerData = [
  ['Douala Tech', '124', '8 450 000 FCFA', '4,8 / 5'],
  ['Maison & Confort', '86', '5 180 000 FCFA', '4,6 / 5'],
  ['Mobile Center', '73', '4 280 000 FCFA', '4,5 / 5'],
];

const cohortData = [
  ['Janvier 2025', '420', '31 %', '18 %'],
  ['Février 2025', '386', '28 %', '16 %'],
  ['Mars 2025', '512', '34 %', '21 %'],
  ['Avril 2025', '468', '—', '—'],
];

function downloadReport(format: 'csv' | 'xls') {
  const rows = [
    ['Catégorie', 'Ventes (FCFA)', 'Marge brute (FCFA)'],
    ...categoryData.map((item) => [item.name, item.sales.replaceAll(' ', ''), item.margin.replaceAll(' ', '')]),
  ];
  const content = format === 'csv'
    ? `\ufeff${rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(';')).join('\n')}`
    : `<table>${rows.map((row) => `<tr>${row.map((cell) => `<td>${cell.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')}</td>`).join('')}</tr>`).join('')}</table>`;
  const blob = new Blob([content], { type: format === 'csv' ? 'text/csv;charset=utf-8' : 'application/vnd.ms-excel;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `lorena-rapport-marge.${format}`;
  link.click();
  URL.revokeObjectURL(url);
}

export function ReportsPage() {
  const [period, setPeriod] = useState('30 derniers jours');

  return <>
    <PageHeading title="Rapports & exports" subtitle="Analysez les ventes, marges, performances des vendeurs et cohortes clients. Données fictives de démonstration." action={<label className="text-xs font-bold text-slate-600">Période<select value={period} onChange={(event) => setPeriod(event.target.value)} className="ml-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs"><option>7 derniers jours</option><option>30 derniers jours</option><option>Trimestre en cours</option></select></label>} />
    <MetricCards items={[
      { label: 'Chiffre d’affaires', value: '17,89 M FCFA', note: period, tone: 'text-indigo-700' },
      { label: 'Marge brute estimée', value: '2,81 M FCFA', note: '15,7 % du chiffre d’affaires', tone: 'text-emerald-700' },
      { label: 'Commandes', value: '1 284', note: 'Toutes sources confondues' },
      { label: 'Panier moyen', value: '13 933 FCFA', note: 'Commandes validées' },
    ]} />
    <div className="mb-5 flex flex-wrap gap-2 print:hidden">
      <button type="button" onClick={() => downloadReport('csv')} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"><ArrowDownToLine size={15} /> Exporter CSV</button>
      <button type="button" onClick={() => downloadReport('xls')} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"><FileSpreadsheet size={15} /> Exporter Excel</button>
      <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"><Printer size={15} /> Imprimer / PDF</button>
    </div>
    <div className="grid gap-5 xl:grid-cols-2">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center gap-2"><FileText size={17} className="text-indigo-600" /><h3 className="text-sm font-extrabold">Marge par catégorie</h3></div><p className="mt-1 text-[10px] text-slate-400">Marge brute estimée · période sélectionnée</p><div className="mt-5 space-y-4">{categoryData.map((item) => <div key={item.name}><div className="mb-1.5 flex justify-between gap-3 text-xs"><span className="font-bold">{item.name}</span><span className="text-slate-500">{item.margin} FCFA</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-500" style={{ width: `${item.percent}%` }} /></div><p className="mt-1 text-[10px] text-slate-400">Ventes : {item.sales} FCFA</p></div>)}</div></section>
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="p-5"><h3 className="text-sm font-extrabold">Performance vendeurs</h3><p className="mt-1 text-[10px] text-slate-400">Commandes, chiffre d’affaires et note client</p></div><div className="overflow-x-auto"><table className="w-full min-w-[480px] text-left text-xs"><thead className="bg-slate-50 text-[10px] uppercase text-slate-400"><tr><th className="px-5 py-3">Vendeur</th><th className="px-4 py-3">Cmd</th><th className="px-4 py-3">Ventes</th><th className="px-4 py-3">Note</th></tr></thead><tbody className="divide-y divide-slate-100">{sellerData.map(([seller, orders, sales, rating]) => <tr key={seller}><td className="px-5 py-4 font-bold">{seller}</td><td className="px-4 py-4">{orders}</td><td className="px-4 py-4 whitespace-nowrap">{sales}</td><td className="px-4 py-4">{rating}</td></tr>)}</tbody></table></div></section>
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:col-span-2"><div className="p-5"><h3 className="text-sm font-extrabold">Cohortes clients</h3><p className="mt-1 text-[10px] text-slate-400">Réachat et fidélisation observés après la première commande</p></div><div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-xs"><thead className="bg-slate-50 text-[10px] uppercase text-slate-400"><tr><th className="px-5 py-3">Cohorte d’inscription</th><th className="px-5 py-3">Clients</th><th className="px-5 py-3">Réachat à 30 jours</th><th className="px-5 py-3">Réachat à 60 jours</th></tr></thead><tbody className="divide-y divide-slate-100">{cohortData.map(([cohort, clients, days30, days60]) => <tr key={cohort}><td className="px-5 py-4 font-bold">{cohort}</td><td className="px-5 py-4">{clients}</td><td className="px-5 py-4">{days30}</td><td className="px-5 py-4">{days60}</td></tr>)}</tbody></table></div></section>
    </div>
  </>;
}
