import { FormEvent, useEffect, useState } from 'react';
import { Check, CircleAlert, MapPin, PackageCheck } from 'lucide-react';
import { MetricCards, PageHeading } from '../shared/adminPages';
import type { WorkRow } from '../shared/adminTypes';

const PROOF_KEY = 'lorena-demo-courier-proof';
const demoMissions: WorkRow[] = [
  { id: 'dp1', title: 'Paul M. · Smartphone Infinix Note 30', reference: 'LIV-2408', status: 'À livrer', amount: 189900, note: 'Akwa · code de remise requis' },
  { id: 'dp2', title: 'Dr Henriette E. · Réfrigérateur', reference: 'LIV-2407', status: 'En route', amount: 325000, note: 'Bonanjo · remise avec signature' },
  { id: 'dp3', title: 'Cabinet Me Noah · Accessoires', reference: 'LIV-2406', status: 'À livrer', amount: 0, note: 'Deido · paiement confirmé en ligne' },
];

const failureOptions = ['Client absent', 'Adresse incorrecte', 'Client demande un report', 'Colis endommagé'];

export function DeliveryProofPage() {
  const [missions, setMissions] = useState<WorkRow[]>(() => {
    try { const saved = localStorage.getItem(PROOF_KEY); return saved ? JSON.parse(saved) as WorkRow[] : demoMissions; } catch { return demoMissions; }
  });
  const [selectedId, setSelectedId] = useState(demoMissions[0].id);
  const [outcome, setOutcome] = useState<'Livré' | 'Échec'>('Livré');
  const [code, setCode] = useState('');
  const [reason, setReason] = useState(failureOptions[0]);
  const [note, setNote] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => { try { localStorage.setItem(PROOF_KEY, JSON.stringify(missions)); } catch { /* local demonstration only */ } }, [missions]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const mission = missions.find((item) => item.id === selectedId);
    if (!mission) return;
    if (outcome === 'Livré' && !/^\d{6}$/.test(code)) {
      setMessage('Saisissez le code de remise de 6 chiffres fourni par le client.');
      return;
    }
    const nextStatus = outcome === 'Livré' ? 'Livré' : reason;
    setMissions((current) => current.map((item) => item.id === mission.id ? { ...item, status: nextStatus, note: outcome === 'Livré' ? `Remise confirmée · code ${code} · ${note || 'preuve enregistrée'}` : `${reason} · ${note || 'nouvelle tentative à planifier'}` } : item));
    setMessage(outcome === 'Livré' ? 'Remise marquée comme livrée dans cette démonstration.' : 'Incident enregistré localement pour le suivi de tournée.');
    setCode('');
    setNote('');
  };

  const activeMissions = missions.filter((mission) => mission.status !== 'Livré');
  const selectedMission = missions.find((mission) => mission.id === selectedId);

  return <>
    <PageHeading title="Confirmer une remise" subtitle="Validez la livraison avec le code client ou signalez un incident et son motif." />
    <MetricCards items={[{ label: 'Missions en attente', value: String(activeMissions.length), note: 'Tournée de démonstration' }, { label: 'Livrées', value: String(missions.filter((mission) => mission.status === 'Livré').length), note: 'Remises confirmées', tone: 'text-emerald-700' }, { label: 'Incidents', value: String(missions.filter((mission) => failureOptions.includes(mission.status)).length), note: 'Suivi à organiser', tone: 'text-amber-700' }]} />
    <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(320px,.9fr)]">
      <section className="space-y-3">{missions.map((mission) => <button type="button" key={mission.id} onClick={() => { setSelectedId(mission.id); setMessage(''); }} className={`flex w-full items-start gap-3 rounded-2xl border bg-white p-4 text-left transition ${selectedId === mission.id ? 'border-indigo-300 ring-4 ring-indigo-50' : 'border-slate-200 hover:border-indigo-200'}`}><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-700"><PackageCheck size={18} /></span><span className="min-w-0 flex-1"><span className="block truncate text-xs font-extrabold">{mission.title}</span><span className="mt-1 block text-[10px] text-slate-500">{mission.reference} · {mission.status}</span><span className="mt-2 flex items-center gap-1 text-[10px] text-slate-500"><MapPin size={12} /> {mission.note}</span></span><span className="shrink-0 text-[10px] font-bold text-slate-600">{mission.amount ? `${new Intl.NumberFormat('fr-FR').format(mission.amount)} FCFA` : 'Payé'}</span></button>)}</section>

      <form onSubmit={submit} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><Check size={18} /></span><div><h3 className="text-sm font-extrabold">Résultat de la mission</h3><p className="mt-1 text-[10px] text-slate-500">{selectedMission?.reference ?? 'Sélectionnez une livraison'}</p></div></div><fieldset className="mt-5 grid grid-cols-2 gap-2"><legend className="mb-2 text-xs font-bold">Résultat</legend><label className={`cursor-pointer rounded-xl border p-3 text-center text-xs font-bold ${outcome === 'Livré' ? 'border-emerald-300 bg-emerald-50 text-emerald-800' : 'border-slate-200 text-slate-500'}`}><input type="radio" name="delivery-outcome" value="Livré" checked={outcome === 'Livré'} onChange={() => setOutcome('Livré')} className="sr-only" />Livré</label><label className={`cursor-pointer rounded-xl border p-3 text-center text-xs font-bold ${outcome === 'Échec' ? 'border-amber-300 bg-amber-50 text-amber-800' : 'border-slate-200 text-slate-500'}`}><input type="radio" name="delivery-outcome" value="Échec" checked={outcome === 'Échec'} onChange={() => setOutcome('Échec')} className="sr-only" />Signaler un incident</label></fieldset>
        {outcome === 'Livré' ? <label className="mt-4 block text-xs font-bold">Code de remise client<input required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="6 chiffres" className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm tracking-[.25em] outline-none focus:border-indigo-400" /><span className="mt-2 block text-[10px] font-medium text-slate-400">Code de démonstration : 492816</span></label> : <label className="mt-4 block text-xs font-bold">Motif de l’incident<select value={reason} onChange={(event) => setReason(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm">{failureOptions.map((option) => <option key={option}>{option}</option>)}</select></label>}
        <label className="mt-4 block text-xs font-bold">Note de livraison (facultatif)<textarea rows={3} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Précision utile pour le suivi" className="mt-2 w-full resize-y rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-normal outline-none focus:border-indigo-400" /></label>
        {message && <p role="status" className="mt-4 flex gap-2 rounded-xl bg-indigo-50 px-3 py-3 text-[10px] font-semibold leading-5 text-indigo-800"><CircleAlert size={14} className="mt-0.5 shrink-0" />{message}</p>}
        <button type="submit" disabled={!selectedMission || selectedMission.status === 'Livré'} className="mt-5 w-full rounded-xl bg-indigo-600 px-4 py-3 text-xs font-extrabold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300">Enregistrer le résultat localement</button>
      </form>
    </div>
  </>;
}
