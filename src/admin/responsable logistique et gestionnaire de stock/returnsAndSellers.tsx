import { useState } from 'react';
import { AlertTriangle, Camera, Check, ShieldAlert } from 'lucide-react';
import { PageHeading } from '../shared/adminPages';
import { updateMarketplaceDemo, useMarketplaceDemo } from '../shared/marketplaceDemoStore';

type ReturnCase = { id: string; product: string; sku: string; seller: string; customer: string; reason: string; status: string };
type Inspection = { condition: string; authenticity: string; notes: string; evidence: string; verdict: string };
const cases: ReturnCase[] = [
  { id: 'RET-114', product: 'Écouteurs TWS Pro', sku: 'TWS-PRO-BK', seller: 'Mobile Center', customer: 'Nadège T.', reason: 'Son intermittent · retour sous garantie', status: 'À réceptionner' },
  { id: 'RET-113', product: 'Smartphone Infinix Note 40', sku: 'INF-N40-256', seller: 'Douala Tech', customer: 'Paul N.', reason: 'Vendu comme neuf, traces d’ouverture constatées', status: 'Litige vendeur' },
  { id: 'RET-112', product: 'Powerbank 20 000 mAh', sku: 'PB-20K', seller: 'Énergie Plus', customer: 'Marc E.', reason: 'Boîtier endommagé au transport', status: 'En inspection' },
];
const conditions = ['Neuf scellé', 'Neuf ouvert', 'Deuxième main / Occasion', 'Reconditionné', 'Endommagé'];
const authenticityOptions = ['Original conforme', 'Version chinoise / générique', 'Produit modifié / pièces remplacées', 'Contrefaçon'];
const input = 'mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-indigo-400';
const initialInspections: Record<string, Inspection> = {};

export function ReturnsAndSellersPage() {
  const { products } = useMarketplaceDemo();
  const [inspections, setInspections] = useState(initialInspections);
  const [notice, setNotice] = useState('');
  const updateInspection = (id: string, changes: Partial<Inspection>) => setInspections((current) => {
    const inspection = current[id] ?? { condition: '', authenticity: '', notes: '', evidence: '', verdict: '' };
    return { ...current, [id]: { ...inspection, ...changes } };
  });
  const completeInspection = (item: ReturnCase) => {
    const inspection = inspections[item.id];
    if (!inspection?.condition || !inspection.authenticity || !inspection.verdict) {
      setNotice(`${item.id} : l’état, l’authenticité et la décision sont obligatoires.`);
      return;
    }
    const product = products.find((candidate) => candidate.sku === item.sku);
    if (product) {
      const block = inspection.authenticity === 'Contrefaçon' || inspection.condition === 'Endommagé' || inspection.verdict === 'Bloquer la fiche vendeur';
      const downgrade = inspection.condition === 'Reconditionné' || inspection.condition === 'Deuxième main / Occasion' || inspection.verdict === 'Déclasser la fiche';
      updateMarketplaceDemo((current) => ({
        ...current,
        products: current.products.map((candidate) => candidate.id !== product.id ? candidate : {
          ...candidate,
          stock: inspection.verdict === 'Remettre en stock' && !block ? candidate.stock + 1 : block ? 0 : candidate.stock,
          status: block ? 'Masqué' : downgrade ? 'Brouillon' : candidate.status,
        }),
      }));
    }
    setInspections((current) => ({ ...current, [item.id]: { ...current[item.id], verdict: `Traité · ${current[item.id].verdict}` } }));
    setNotice(`${item.id} contrôlé. Verdict enregistré; inventaire et publication mis à jour selon le cas.`);
  };
  return <>
    <PageHeading title="Contrôle qualité & retours" subtitle="Inspectez l’état réel et l’authenticité. Un verdict obligatoire peut remettre en stock, déclasser ou bloquer la fiche vendeur partagée." />
    <div className="mb-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900"><ShieldAlert size={18} className="mt-0.5 shrink-0" /><p className="text-[10px] leading-5"><strong>Cas prioritaire · RET-113</strong> : produit annoncé neuf, mais des traces d’ouverture sont signalées. Photographier les scellés et les numéros de série avant toute décision de remboursement ou remise en stock.</p></div>
    {notice && <p role="status" className="mb-4 rounded-lg bg-indigo-50 px-3 py-2 text-[10px] font-semibold text-indigo-800">{notice}</p>}
    <div className="space-y-4">{cases.map((item) => {
      const inspection = inspections[item.id] ?? { condition: '', authenticity: '', notes: '', evidence: '', verdict: '' };
      return <section key={item.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><div className="flex items-center gap-2"><h3 className="text-xs font-extrabold">{item.id} · {item.product}</h3>{item.id === 'RET-113' && <AlertTriangle size={13} className="text-rose-600" />}</div><p className="mt-1 text-[9px] text-slate-500">{item.sku} · Vendeur : {item.seller} · Client : {item.customer}</p><p className="mt-1 text-[9px] text-slate-600">{item.reason}</p></div><span className="rounded-full bg-amber-50 px-2.5 py-1 text-[8px] font-bold text-amber-800">{item.status}</span></div>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4"><label className="text-[9px] font-bold">État réel constaté<select value={inspection.condition} onChange={(event) => updateInspection(item.id, { condition: event.target.value })} className={input}><option value="">Choisir l’état…</option>{conditions.map((option) => <option key={option}>{option}</option>)}</select></label><label className="text-[9px] font-bold">Authenticité / conformité<select value={inspection.authenticity} onChange={(event) => updateInspection(item.id, { authenticity: event.target.value })} className={input}><option value="">Choisir le verdict…</option>{authenticityOptions.map((option) => <option key={option}>{option}</option>)}</select></label><label className="text-[9px] font-bold">Preuve photo<input type="file" accept="image/*" onChange={(event) => updateInspection(item.id, { evidence: event.target.files?.[0]?.name ?? '' })} className={`${input} file:mr-2 file:border-0 file:bg-transparent file:text-[9px]`} /><span className="mt-1 flex items-center gap-1 font-normal text-slate-500"><Camera size={10} />{inspection.evidence || 'Aucune photo jointe'}</span></label><label className="text-[9px] font-bold">Action après inspection<select value={inspection.verdict.startsWith('Traité · ') ? inspection.verdict.slice(9) : inspection.verdict} onChange={(event) => updateInspection(item.id, { verdict: event.target.value })} className={input}><option value="">Décision obligatoire…</option><option>Remettre en stock</option><option>Déclasser la fiche</option><option>Bloquer la fiche vendeur</option><option>Valider remboursement / litige vendeur</option></select></label></div>
        <div className="mt-3 flex flex-wrap items-end gap-3"><label className="min-w-[220px] flex-1 text-[9px] font-bold">Notes techniques<textarea rows={2} value={inspection.notes} onChange={(event) => updateInspection(item.id, { notes: event.target.value })} placeholder="État du scellé, numéro de série, tests réalisés..." className={input} /></label><button type="button" onClick={() => completeInspection(item)} disabled={inspection.verdict.startsWith('Traité · ')} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2.5 text-[9px] font-bold text-white disabled:bg-emerald-600"><Check size={12} />{inspection.verdict.startsWith('Traité · ') ? 'Inspection traitée' : 'Enregistrer inspection'}</button></div>
      </section>;
    })}</div>
  </>;
}
