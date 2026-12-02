import { useMemo, useState } from 'react';
import { Check, MapPin, Plus, Trash2 } from 'lucide-react';
import { MetricCards, PageHeading } from '../shared/adminPages';

interface DeliveryZone {
  id: string;
  city: string;
  districts: string;
  standardFee: number;
  expressFee: number;
  volumeFee: number;
  freeThreshold: number;
  eta: string;
  active: boolean;
  activeOrders: number;
}

const initialZones: DeliveryZone[] = [
  { id: 'ZONE-DLA-01', city: 'Douala', districts: 'Akwa, Bonapriso, Bonanjo, Deido', standardFee: 1500, expressFee: 3000, volumeFee: 1000, freeThreshold: 150000, eta: '24–48 h', active: true, activeOrders: 14 },
  { id: 'ZONE-YDE-01', city: 'Yaoundé', districts: 'Bastos, Centre, Mvan, Odza', standardFee: 2000, expressFee: 4000, volumeFee: 1500, freeThreshold: 200000, eta: '24–72 h', active: true, activeOrders: 9 },
  { id: 'ZONE-BFS-01', city: 'Bafoussam', districts: 'Centre, Banengo, Tamdja', standardFee: 3500, expressFee: 6000, volumeFee: 2500, freeThreshold: 250000, eta: '2–4 jours', active: true, activeOrders: 3 },
  { id: 'ZONE-GAR-01', city: 'Garoua', districts: 'Centre, Plateau, Roumdé Adjia', standardFee: 6000, expressFee: 9000, volumeFee: 4000, freeThreshold: 350000, eta: '4–6 jours', active: false, activeOrders: 0 },
];

const emptyZone = (): DeliveryZone => ({ id: '', city: '', districts: '', standardFee: 1500, expressFee: 3000, volumeFee: 0, freeThreshold: 150000, eta: '24–48 h', active: true, activeOrders: 0 });
const inputClass = 'mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-indigo-400';
const money = (value: number) => `${new Intl.NumberFormat('fr-FR').format(value)} FCFA`;

export function DeliveryZonesPage() {
  const [zones, setZones] = useState(initialZones);
  const [draft, setDraft] = useState<DeliveryZone | null>(null);
  const [selectedId, setSelectedId] = useState(initialZones[0].id);
  const [weight, setWeight] = useState(4);
  const [service, setService] = useState<'Standard' | 'Express'>('Standard');
  const [basket, setBasket] = useState(75000);
  const [notice, setNotice] = useState('');
  const selectedZone = zones.find((zone) => zone.id === selectedId);
  const simulatedFee = useMemo(() => {
    if (!selectedZone) return 0;
    if (basket >= selectedZone.freeThreshold) return 0;
    return (service === 'Express' ? selectedZone.expressFee : selectedZone.standardFee) + Math.max(0, weight - 2) * selectedZone.volumeFee;
  }, [basket, selectedZone, service, weight]);
  const save = () => {
    if (!draft || !draft.city.trim() || !draft.districts.trim() || draft.standardFee < 0 || draft.expressFee < 0 || draft.volumeFee < 0 || draft.freeThreshold < 0) {
      setNotice('Renseignez une ville, des quartiers et des tarifs valides.');
      return;
    }
    if (draft.id && zones.some((zone) => zone.id === draft.id)) {
      setZones((current) => current.map((zone) => zone.id === draft.id ? draft : zone));
      setNotice(`Zone ${draft.city} modifiée.`);
    } else {
      const zone = { ...draft, id: `ZONE-${Date.now()}` };
      setZones((current) => [...current, zone]);
      setSelectedId(zone.id);
      setNotice(`Zone ${zone.city} ajoutée.`);
    }
    setDraft(null);
  };
  const remove = (zone: DeliveryZone) => {
    if (zone.activeOrders > 0) {
      setNotice(`Suppression bloquée : ${zone.activeOrders} commande(s) active(s) utilisent la zone ${zone.city}. Désactivez-la après traitement.`);
      return;
    }
    if (!window.confirm(`Supprimer la zone ${zone.city} ?`)) return;
    setZones((current) => current.filter((item) => item.id !== zone.id));
    setNotice(`Zone ${zone.city} supprimée.`);
  };

  return <>
    <PageHeading title="Zones & tarifs de livraison" subtitle="Définissez les secteurs couverts, les règles tarifaires et délais estimés. La suppression est bloquée si des commandes actives utilisent la zone." action={<button type="button" onClick={() => setDraft(emptyZone())} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white"><Plus size={15} />Ajouter une zone</button>} />
    <MetricCards items={[
      { label: 'Zones actives', value: String(zones.filter((zone) => zone.active).length), note: 'Paramètres de démo' },
      { label: 'Commandes utilisant une zone', value: String(zones.reduce((sum, zone) => sum + zone.activeOrders, 0)), note: 'Exemples actifs', tone: 'text-indigo-700' },
      { label: 'Zones désactivées', value: String(zones.filter((zone) => !zone.active).length), note: 'Non disponibles au checkout', tone: 'text-amber-700' },
    ]} />
    {notice && <p role="status" className="mb-4 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-xs font-semibold text-indigo-800">{notice}</p>}
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(300px,.85fr)]">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="border-b border-slate-100 p-4"><h3 className="text-sm font-extrabold">Zones géographiques & règles</h3></div><div className="overflow-x-auto"><table className="w-full min-w-[860px] text-left text-xs"><thead className="bg-slate-50 text-[9px] uppercase text-slate-400"><tr><th className="px-4 py-3">Ville / secteurs</th><th className="px-3 py-3">Standard</th><th className="px-3 py-3">Express</th><th className="px-3 py-3">Suppl. volume</th><th className="px-3 py-3">Gratuit dès</th><th className="px-3 py-3">Délai</th><th className="px-3 py-3">Active</th><th className="px-3 py-3"></th></tr></thead><tbody className="divide-y divide-slate-100">{zones.map((zone) => <tr key={zone.id}><td className="px-4 py-4"><button type="button" onClick={() => setSelectedId(zone.id)} className="text-left"><strong>{zone.city}</strong><span className="mt-1 block max-w-48 text-[9px] text-slate-500">{zone.districts}</span></button></td><td className="px-3 py-4">{money(zone.standardFee)}</td><td className="px-3 py-4">{money(zone.expressFee)}</td><td className="px-3 py-4">{money(zone.volumeFee)}/kg</td><td className="px-3 py-4">{money(zone.freeThreshold)}</td><td className="px-3 py-4">{zone.eta}</td><td className="px-3 py-4"><input type="checkbox" checked={zone.active} aria-label={`Activer ${zone.city}`} onChange={(event) => setZones((current) => current.map((item) => item.id === zone.id ? { ...item, active: event.target.checked } : item))} className="accent-indigo-600" /></td><td className="px-3 py-4"><div className="flex gap-1"><button type="button" onClick={() => setDraft({ ...zone })} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-[9px] font-bold">Modifier</button><button type="button" onClick={() => remove(zone)} aria-label={`Supprimer ${zone.city}`} className="rounded-lg border border-slate-200 p-1.5 text-rose-600"><Trash2 size={13} /></button></div></td></tr>)}</tbody></table></div></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center gap-2"><MapPin size={16} className="text-indigo-600" /><h3 className="text-sm font-extrabold">Simulateur rapide</h3></div><p className="mt-1 text-[10px] text-slate-500">Testez les frais de livraison sans passer de commande.</p><div className="mt-4 space-y-3"><label className="block text-[10px] font-bold">Zone<select value={selectedId} onChange={(event) => setSelectedId(event.target.value)} className={inputClass}>{zones.map((zone) => <option key={zone.id} value={zone.id}>{zone.city} {zone.active ? '' : '· désactivée'}</option>)}</select></label><div className="grid grid-cols-2 gap-3"><label className="text-[10px] font-bold">Poids (kg)<input type="number" min="0" step="0.5" value={weight} onChange={(event) => setWeight(Number(event.target.value))} className={inputClass} /></label><label className="text-[10px] font-bold">Service<select value={service} onChange={(event) => setService(event.target.value as 'Standard' | 'Express')} className={inputClass}><option>Standard</option><option>Express</option></select></label></div><label className="block text-[10px] font-bold">Valeur du panier (FCFA)<input type="number" min="0" value={basket} onChange={(event) => setBasket(Number(event.target.value))} className={inputClass} /></label></div><div className="mt-5 rounded-xl bg-indigo-50 p-4"><p className="text-[10px] font-semibold text-indigo-700">Frais estimés · {selectedZone?.city}</p><p className="mt-1 text-2xl font-black text-indigo-950">{money(simulatedFee)}</p><p className="mt-1 text-[9px] text-indigo-700">{basket >= (selectedZone?.freeThreshold ?? Infinity) ? 'Seuil de livraison gratuite atteint' : `${service} · ${Math.max(0, weight - 2)} kg supplémentaire(s)`} · délai {selectedZone?.eta}</p></div></section>
    </div>
    {draft && <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setDraft(null); }} className="fixed inset-0 z-[70] flex justify-end bg-slate-950/45"><aside role="dialog" aria-modal="true" aria-labelledby="zone-form-title" className="h-full w-full max-w-lg overflow-y-auto bg-white p-5 shadow-2xl sm:p-7"><h2 id="zone-form-title" className="text-xl font-black">{zones.some((zone) => zone.id === draft.id) ? 'Modifier une zone' : 'Nouvelle zone'}</h2><div className="mt-5 space-y-3"><label className="block text-xs font-bold">Ville<input value={draft.city} onChange={(event) => setDraft({ ...draft, city: event.target.value })} className={inputClass} /></label><label className="block text-xs font-bold">Quartiers / secteurs<input value={draft.districts} onChange={(event) => setDraft({ ...draft, districts: event.target.value })} className={inputClass} /></label><div className="grid grid-cols-2 gap-3">{([['standardFee', 'Tarif standard'], ['expressFee', 'Tarif express'], ['volumeFee', 'Supplément poids / volume par kg'], ['freeThreshold', 'Seuil gratuit']] as const).map(([key, label]) => <label key={key} className="text-[10px] font-bold">{label}<input type="number" min="0" value={draft[key]} onChange={(event) => setDraft({ ...draft, [key]: Number(event.target.value) })} className={inputClass} /></label>)}</div><label className="block text-xs font-bold">Délai estimé<input value={draft.eta} onChange={(event) => setDraft({ ...draft, eta: event.target.value })} className={inputClass} /></label><label className="flex items-center gap-2 text-xs font-bold"><input type="checkbox" checked={draft.active} onChange={(event) => setDraft({ ...draft, active: event.target.checked })} className="accent-indigo-600" />Zone active</label></div><button type="button" onClick={save} className="mt-6 w-full rounded-xl bg-indigo-600 px-4 py-3 text-xs font-extrabold text-white"><Check size={14} className="mr-2 inline" />Enregistrer localement</button><button type="button" onClick={() => setDraft(null)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-xs font-bold">Annuler</button></aside></div>}
  </>;
}
