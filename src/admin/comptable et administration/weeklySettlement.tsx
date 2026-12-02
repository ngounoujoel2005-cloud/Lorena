import { useState } from 'react';
import { AlertTriangle, Banknote, Check, LockKeyhole, ShieldCheck } from 'lucide-react';
import { MetricCards, PageHeading } from '../shared/adminPages';
import { updateAdminDemo, useAdminDemo } from './adminDemoStore';

const money = (value: number) => `${new Intl.NumberFormat('fr-FR').format(value)} FCFA`;

export function WeeklySettlementPage() {
  const { weeklyClose, payouts } = useAdminDemo();
  const [notice, setNotice] = useState('');
  const differences = [
    { key: 'mtn', label: 'MTN Mobile Money', expected: weeklyClose.mtnExpected, actual: weeklyClose.mtnActual, diff: weeklyClose.mtnActual - weeklyClose.mtnExpected },
    { key: 'orange', label: 'Orange Money', expected: weeklyClose.orangeExpected, actual: weeklyClose.orangeActual, diff: weeklyClose.orangeActual - weeklyClose.orangeExpected },
    { key: 'cash', label: 'Espèces reversées par les livreurs', expected: weeklyClose.cashExpected, actual: weeklyClose.cashActual, diff: weeklyClose.cashActual - weeklyClose.cashExpected },
  ];
  const allExact = differences.every((item) => item.diff === 0);
  const allPayoutsConfirmed = payouts.every((item) => item.confirmed || item.status === 'Approuvé' || item.status === 'Payé');
  const totalPayout = payouts.reduce((sum, item) => sum + item.net, 0);

  const changeClose = (field: 'mtnActual' | 'orangeActual' | 'cashActual' | 'observation', value: number | string) => {
    if (weeklyClose.locked) return;
    updateAdminDemo((current) => ({ ...current, weeklyClose: { ...current.weeklyClose, [field]: value } }));
  };

  const confirmPayout = (payoutId: string, confirmed: boolean) => {
    if (weeklyClose.locked) return;
    updateAdminDemo((current) => ({ ...current, payouts: current.payouts.map((item) => item.id === payoutId ? { ...item, confirmed } : item) }));
  };

  const approveWeeklyReport = () => {
    if (weeklyClose.locked) return;
    if (!allExact) {
      setNotice('La clôture reste bloquée : tous les écarts de caisse doivent être nuls.');
      return;
    }
    if (!allPayoutsConfirmed) {
      setNotice('Confirmez chaque bénéficiaire, montant net et compte de reversement avant la validation.');
      return;
    }
    if (!weeklyClose.observation.trim()) {
      setNotice('Ajoutez une observation de clôture avant de verrouiller la période.');
      return;
    }
    updateAdminDemo((current) => ({
      ...current,
      weeklyClose: { ...current.weeklyClose, locked: true },
      payouts: current.payouts.map((item) => item.status === 'À valider' ? { ...item, status: 'Approuvé' } : item),
      auditEvents: [{ id: `AUD-${Date.now()}`, actor: 'Nadine Essomba', role: 'Comptable', action: 'Clôture hebdomadaire approuvée', target: current.weeklyClose.period, before: 'Période ouverte', after: `Période verrouillée · ${money(totalPayout)} de reversements approuvés`, timestamp: new Date().toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'medium' }), status: 'Journalisé' }, ...current.auditEvents],
    }));
    setNotice('Rapport hebdomadaire validé. La période est verrouillée et les reversements ont été approuvés.');
  };

  return <>
    <PageHeading title="Clôture hebdomadaire & reversements" subtitle={`Contrôlez les soldes théoriques, comparez les montants réellement constatés et approuvez le lot vendeur · ${weeklyClose.period}.`} />
    <MetricCards items={[
      { label: 'Volume mobile théorique', value: money(weeklyClose.mtnExpected + weeklyClose.orangeExpected), note: 'MTN MoMo + Orange Money' },
      { label: 'Espèces attendues', value: money(weeklyClose.cashExpected), note: 'Versements livreurs / hub', tone: 'text-indigo-700' },
      { label: 'Reversements nets à contrôler', value: money(totalPayout), note: `${payouts.filter((item) => item.status === 'À valider').length} vendeurs à valider`, tone: 'text-amber-700' },
      { label: 'État de période', value: weeklyClose.locked ? 'Verrouillée' : allExact ? 'Équilibrée' : 'Écart à corriger', note: weeklyClose.locked ? 'Clôture approuvée' : allExact ? 'Soldes réels conformes' : 'Validation bloquée', tone: weeklyClose.locked || allExact ? 'text-emerald-700' : 'text-rose-700' },
    ]} />
    {notice && <p role="status" className={`mb-4 rounded-xl border px-4 py-3 text-xs font-semibold ${weeklyClose.locked ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-indigo-100 bg-indigo-50 text-indigo-800'}`}>{notice}</p>}
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,.95fr)]">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="border-b border-slate-100 p-4"><div className="flex items-center gap-2"><Banknote size={17} className="text-indigo-600" /><h3 className="text-sm font-extrabold">Réconciliation des soldes</h3></div><p className="mt-1 text-[10px] text-slate-500">Saisissez les soldes réels relevés sur les comptes et dans la caisse physique.</p></div><div className="divide-y divide-slate-100">{differences.map((item) => <div key={item.key} className="grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_150px_135px] sm:items-center"><div><strong className="text-xs">{item.label}</strong><p className="mt-1 text-[9px] text-slate-500">Théorique : {money(item.expected)}</p></div><label className="text-[9px] font-bold text-slate-500">Montant constaté<input disabled={weeklyClose.locked} type="number" min="0" step="1" value={item.actual} onChange={(event) => changeClose(item.key === 'mtn' ? 'mtnActual' : item.key === 'orange' ? 'orangeActual' : 'cashActual', Number(event.target.value))} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs font-bold text-slate-900 disabled:bg-slate-100" /></label><div className={`rounded-lg px-3 py-2.5 text-[10px] font-extrabold ${item.diff === 0 ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'}`}>Écart : {item.diff > 0 ? '+' : ''}{money(item.diff)}</div></div>)}</div><div className="border-t border-slate-100 p-4"><label className="block text-[10px] font-bold text-slate-600">Observation de clôture<textarea disabled={weeklyClose.locked} rows={3} value={weeklyClose.observation} onChange={(event) => changeClose('observation', event.target.value)} placeholder="Expliquez les écarts ou confirmez le contrôle..." className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-normal disabled:bg-slate-100" /></label>{!allExact && <p className="mt-3 flex items-start gap-2 rounded-lg bg-rose-50 p-3 text-[10px] leading-5 text-rose-800"><AlertTriangle size={14} className="mt-0.5 shrink-0" />Écart non nul : la validation du rapport et le verrouillage de période sont désactivés.</p>}</div></section>
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="border-b border-slate-100 p-4"><h3 className="text-sm font-extrabold">Reversements vendeurs · semaine</h3><p className="mt-1 text-[10px] text-slate-500">Vérifiez CA, commissions, retours déduits, net et coordonnées bénéficiaires.</p></div><div className="divide-y divide-slate-100">{payouts.map((item) => <article key={item.id} className="p-4"><div className="flex flex-wrap items-start justify-between gap-2"><div><strong className="text-xs">{item.seller}</strong><p className="mt-1 text-[9px] text-slate-500">{item.id} · {item.account}</p></div><span className={`rounded-full px-2.5 py-1 text-[9px] font-bold ${item.status === 'Payé' ? 'bg-emerald-50 text-emerald-700' : item.status === 'Approuvé' ? 'bg-indigo-50 text-indigo-700' : 'bg-amber-50 text-amber-800'}`}>{item.status}</span></div><div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-[9px] sm:grid-cols-4"><p className="text-slate-500">CA brut<strong className="mt-1 block text-slate-800">{money(item.gross)}</strong></p><p className="text-slate-500">Commission<strong className="mt-1 block text-slate-800">− {money(item.commission)}</strong></p><p className="text-slate-500">Retours<strong className="mt-1 block text-slate-800">− {money(item.returns)}</strong></p><p className="text-slate-500">Net à payer<strong className="mt-1 block text-emerald-700">{money(item.net)}</strong></p></div>{item.status === 'À valider' && !weeklyClose.locked && <label className="mt-3 flex cursor-pointer items-start gap-2 rounded-lg bg-slate-50 p-3 text-[9px] font-semibold text-slate-700"><input type="checkbox" checked={Boolean(item.confirmed)} onChange={(event) => confirmPayout(item.id, event.target.checked)} className="mt-0.5 accent-indigo-600" /><span>Je confirme le montant net, les déductions et les coordonnées de paiement.</span></label>}</article>)}</div><div className="border-t border-slate-100 p-4"><button type="button" disabled={weeklyClose.locked || !allExact || !allPayoutsConfirmed || !weeklyClose.observation.trim()} onClick={approveWeeklyReport} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-xs font-extrabold text-white disabled:cursor-not-allowed disabled:bg-slate-300">{weeklyClose.locked ? <LockKeyhole size={15} /> : <Check size={15} />}{weeklyClose.locked ? 'Période verrouillée' : 'Valider le rapport & approuver les reversements'}</button>{!allPayoutsConfirmed && !weeklyClose.locked && <p className="mt-2 text-center text-[9px] text-amber-700">Confirmez chaque reversement avant la clôture.</p>}{weeklyClose.locked && <p className="mt-2 flex items-center justify-center gap-1 text-[9px] text-emerald-700"><ShieldCheck size={12} />Verrouillage enregistré dans le journal d’audit.</p>}</div></section>
    </div>
  </>;
}
