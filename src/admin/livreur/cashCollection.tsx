import { useState } from 'react';
import { Banknote, Check, CircleDollarSign, Clock3, Landmark, ReceiptText } from 'lucide-react';
import { PageHeading } from '../shared/adminPages';
import { updateMarketplaceDemo, useMarketplaceDemo } from '../shared/marketplaceDemoStore';

const money = (amount: number) => `${new Intl.NumberFormat('fr-FR').format(amount)} FCFA`;

export function CashCollectionPage() {
  const { cashEntries, cashDeposits } = useMarketplaceDemo();
  const [depositAmount, setDepositAmount] = useState('');
  const [method, setMethod] = useState<'Espèces au hub' | 'Remise au gestionnaire'>('Espèces au hub');
  const [reference, setReference] = useState('');
  const [notice, setNotice] = useState('');
  const cashInHand = cashEntries.filter((entry) => entry.status === 'En main').reduce((total, entry) => total + entry.amount, 0);
  const receivedToday = cashEntries.reduce((total, entry) => total + entry.amount, 0);
  const deposit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const amount = Number(depositAmount);
    if (!Number.isFinite(amount) || amount <= 0 || amount > cashInHand || !reference.trim()) {
      setNotice(`Saisissez un montant valide (maximum ${money(cashInHand)}) et une référence de reçu.`);
      return;
    }
    const now = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date());
    const depositId = `DEP-${Date.now().toString().slice(-6)}`;
    updateMarketplaceDemo((current) => {
      let remaining = amount;
      const entries = current.cashEntries.flatMap((entry) => {
        if (entry.status !== 'En main' || remaining <= 0) return [entry];
        const depositedAmount = Math.min(entry.amount, remaining);
        remaining -= depositedAmount;
        const depositedEntry = { ...entry, amount: depositedAmount, status: 'Reversé au dépôt' as const, depositReference: reference.trim() };
        const remainingAmount = entry.amount - depositedAmount;
        return remainingAmount > 0
          ? [depositedEntry, { ...entry, id: `${entry.id}-reste-${depositId}`, amount: remainingAmount }]
          : [depositedEntry];
      });
      return {
        ...current,
        cashEntries: entries,
        cashDeposits: [{ id: depositId, amount, method, reference: reference.trim(), depositedAt: now }, ...current.cashDeposits],
      };
    });
    setNotice(`Versement de ${money(amount)} enregistré · reçu ${reference.trim()}.`);
    setDepositAmount('');
    setReference('');
  };
  return <>
    <PageHeading eyebrow="Caisse terrain" title="Caisse & encaissements" subtitle="Suivez les paiements à la livraison collectés sur la tournée et déclarez les remises au hub. Les montants sont des données de démonstration partagées." />
    <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
      {[
        { label: 'Espèces actuellement en main', value: money(cashInHand), note: 'À reverser au dépôt', icon: Banknote, tone: 'text-amber-800' },
        { label: 'Espèces reçues aujourd’hui', value: money(receivedToday), note: `${cashEntries.length} encaissement(s) enregistrés`, icon: CircleDollarSign, tone: 'text-emerald-800' },
        { label: 'Versements déclarés', value: String(cashDeposits.length), note: 'Reçus de dépôt conservés', icon: Landmark, tone: 'text-indigo-800' },
      ].map(({ label, value, note, icon: Icon, tone }) => <article key={label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex items-start justify-between gap-2"><p className="text-[10px] font-bold text-slate-500">{label}</p><Icon size={16} className={tone} /></div><p className={`mt-2 text-xl font-black ${tone}`}>{value}</p><p className="mt-1 text-[9px] text-slate-400">{note}</p></article>)}
    </div>
    {notice && <p role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold leading-5 text-emerald-900">{notice}</p>}
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(300px,.75fr)]">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="border-b border-slate-100 p-4"><h2 className="text-sm font-extrabold">Journal des encaissements</h2><p className="mt-1 text-[10px] text-slate-500">Espèces perçues à la livraison, par commande.</p></div><div className="divide-y divide-slate-100">{cashEntries.map((entry) => <article key={entry.id} className="flex flex-wrap items-center gap-3 p-4"><span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${entry.status === 'En main' ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-900'}`}><ReceiptText size={17} /></span><div className="min-w-0 flex-1"><p className="text-xs font-extrabold">{entry.orderId} · {entry.customer}</p><p className="mt-1 flex items-center gap-1 text-[9px] text-slate-500"><Clock3 size={11} />{entry.receivedAt}{entry.depositReference ? ` · Reçu ${entry.depositReference}` : ''}</p></div><div className="text-right"><p className="text-xs font-black">{money(entry.amount)}</p><span className={`mt-1 inline-block rounded-full px-2.5 py-1 text-[8px] font-extrabold ${entry.status === 'En main' ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-900'}`}>{entry.status}</span></div></article>)}{cashEntries.length === 0 && <p className="p-8 text-center text-xs text-slate-500">Aucun encaissement enregistré.</p>}</div></section>
      <form onSubmit={deposit} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex items-center gap-2"><Landmark size={17} className="text-indigo-700" /><h2 className="text-sm font-extrabold">Déclarer un versement</h2></div><p className="mt-1 text-[10px] text-slate-500">Le dépôt réduit le solde d’espèces en main et crée un reçu local.</p><div className="mt-4 space-y-3"><label className="block text-xs font-bold">Montant remis (FCFA)<input required inputMode="numeric" type="number" min="1" max={cashInHand} value={depositAmount} onChange={(event) => setDepositAmount(event.target.value)} placeholder={`Solde : ${cashInHand}`} className="mt-1.5 min-h-12 w-full rounded-lg border border-slate-200 px-3 text-base font-bold outline-none focus:border-indigo-500" /></label><label className="block text-xs font-bold">Mode de remise<select value={method} onChange={(event) => setMethod(event.target.value as typeof method)} className="mt-1.5 min-h-12 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"><option>Espèces au hub</option><option>Remise au gestionnaire</option></select></label><label className="block text-xs font-bold">Référence du reçu<input required value={reference} onChange={(event) => setReference(event.target.value)} placeholder="RC-2026-001" className="mt-1.5 min-h-12 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-indigo-500" /></label><button type="submit" disabled={!cashInHand} className="min-h-14 w-full rounded-xl bg-indigo-800 px-4 text-sm font-black text-white disabled:bg-slate-300"><Check size={17} className="mr-2 inline" />Enregistrer la remise de caisse</button></div><div className="mt-4 rounded-xl bg-amber-50 p-3"><p className="text-[10px] font-extrabold text-amber-950">Solde disponible : {money(cashInHand)}</p><p className="mt-1 text-[9px] leading-4 text-amber-900">Vérifiez le montant et conservez le reçu physique. Cette déclaration est une maquette, sans transfert financier réel.</p></div></form>
    </div>
    <section className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="border-b border-slate-100 p-4"><h2 className="text-sm font-extrabold">Historique des versements</h2></div><div className="divide-y divide-slate-100">{cashDeposits.map((item) => <div key={item.id} className="flex flex-wrap items-center gap-3 p-4"><span className="grid h-9 w-9 place-items-center rounded-lg bg-indigo-50 text-indigo-700"><Landmark size={16} /></span><div className="min-w-0 flex-1"><p className="text-xs font-bold">{item.reference} · {item.method}</p><p className="mt-1 text-[9px] text-slate-500">{item.depositedAt} · {item.id}</p></div><strong className="text-xs">{money(item.amount)}</strong></div>)}{cashDeposits.length === 0 && <p className="p-6 text-center text-[10px] text-slate-500">Aucun versement déclaré aujourd’hui.</p>}</div></section>
  </>;
}
