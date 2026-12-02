import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Camera, Check, Plus, ShieldAlert, X } from 'lucide-react';
import { PageHeading } from '../shared/adminPages';
import { updateMarketplaceDemo, useMarketplaceDemo } from '../shared/marketplaceDemoStore';
import { updateSellerPortalForStore, type SellerReturn } from '../vendeur/sellerPortalStore';

type ReturnCase = { id: string; product: string; sku: string; seller: string; customer: string; reason: string; status: string; orderId?: string };
type Inspection = { condition: string; authenticity: string; notes: string; evidence: string; verdict: string };
const cases: ReturnCase[] = [
  { id: 'RET-114', product: 'Écouteurs TWS Pro', sku: 'TWS-PRO-BK', seller: 'Mobile Center', customer: 'Nadège T.', reason: 'Son intermittent · retour sous garantie', status: 'À réceptionner' },
  { id: 'RET-113', product: 'Smartphone Infinix Note 40', sku: 'INF-N40-256', seller: 'Douala Tech', customer: 'Paul N.', reason: 'Vendu comme neuf, traces d’ouverture constatées', status: 'Litige vendeur', orderId: 'LM-2398' },
  { id: 'RET-112', product: 'Powerbank 20 000 mAh', sku: 'PB-20K', seller: 'Énergie Plus', customer: 'Marc E.', reason: 'Boîtier endommagé au transport', status: 'En inspection' },
];
const conditions = ['Neuf scellé', 'Neuf ouvert', 'Deuxième main / Occasion', 'Reconditionné', 'Endommagé'];
const authenticityOptions = ['Original conforme', 'Version chinoise / générique', 'Produit modifié / pièces remplacées', 'Contrefaçon'];
const input = 'mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-indigo-400';
const initialInspections: Record<string, Inspection> = {};
const INSPECTION_STORAGE_KEY = 'lorena-logistics-product-inspections-v1';
type IndependentInspection = {
  id: string;
  seller: string;
  productId: string;
  productName: string;
  sku: string;
  dateTime: string;
  condition: string;
  authenticity: string;
  evidence: string[];
  verdict: string;
  notes: string;
};
type InspectionDraft = Omit<IndependentInspection, 'id' | 'productName' | 'sku'>;
const emptyInspectionDraft = (): InspectionDraft => ({
  seller: '',
  productId: '',
  dateTime: new Date().toISOString().slice(0, 16),
  condition: '',
  authenticity: '',
  evidence: [],
  verdict: '',
  notes: '',
});
const demoInspection: IndependentInspection = {
  id: 'INS-2026-004',
  seller: 'Douala Tech',
  productId: 'vendor-dt-hub',
  productName: 'Hub USB-C 7-en-1',
  sku: 'DT-HUB-01',
  dateTime: '2026-11-30T10:15',
  condition: 'Neuf scellé',
  authenticity: 'Original conforme',
  evidence: [],
  verdict: 'Valider le produit',
  notes: 'Numéro de série conforme au document du fournisseur.',
};

function readInspectionHistory(): IndependentInspection[] {
  if (typeof localStorage === 'undefined') return [demoInspection];
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(INSPECTION_STORAGE_KEY) ?? 'null');
    if (Array.isArray(saved) && saved.every((item) => item && typeof item.id === 'string' && Array.isArray(item.evidence))) return saved;
  } catch {
    return [demoInspection];
  }
  return [demoInspection];
}

function readImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Format d’image non pris en charge.'));
    reader.onerror = () => reject(new Error(`Impossible de lire ${file.name}.`));
    reader.readAsDataURL(file);
  });
}

export function ReturnsAndSellersPage() {
  const { products } = useMarketplaceDemo();
  const [inspections, setInspections] = useState(initialInspections);
  const [inspectionHistory, setInspectionHistory] = useState<IndependentInspection[]>(readInspectionHistory);
  const [inspectionOpen, setInspectionOpen] = useState(false);
  const [inspectionDraft, setInspectionDraft] = useState<InspectionDraft>(emptyInspectionDraft);
  const [notice, setNotice] = useState('');
  const sellers = useMemo(() => [...new Set(products.map((product) => product.seller).filter((seller) => seller !== 'Lorena Market'))].sort((a, b) => a.localeCompare(b, 'fr')), [products]);
  const inspectionProducts = useMemo(() => products.filter((product) => product.seller === inspectionDraft.seller), [products, inspectionDraft.seller]);
  useEffect(() => {
    try {
      localStorage.setItem(INSPECTION_STORAGE_KEY, JSON.stringify(inspectionHistory));
    } catch {
      setNotice('Impossible d’enregistrer localement la file des inspections.');
    }
  }, [inspectionHistory]);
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
      const block = inspection.authenticity === 'Contrefaçon' || inspection.condition === 'Endommagé' || inspection.verdict === 'Bloquer la fiche vendeur' || inspection.verdict === 'Rejeter le produit';
      const downgrade = inspection.condition === 'Reconditionné' || inspection.condition === 'Deuxième main / Occasion' || inspection.verdict === 'Déclasser la fiche';
      updateMarketplaceDemo((current) => ({
        ...current,
        products: current.products.map((candidate) => candidate.id !== product.id ? candidate : {
          ...candidate,
          stock: inspection.verdict === 'Remettre en stock' && !block ? candidate.stock + 1 : block ? 0 : candidate.stock,
          status: block ? 'Masqué' : downgrade ? 'Brouillon' : candidate.status,
        }),
      }));
      const receiptStatus = block ? 'Rejeté' : 'Validé';
      const receiptReason = inspection.notes.trim() || `État : ${inspection.condition} · authenticité : ${inspection.authenticity} · verdict : ${inspection.verdict}`;
      const receivedAt = new Date().toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });
      updateSellerPortalForStore(item.seller, (current) => {
        const existing = current.returns.find((entry) => entry.id === item.id);
        const receipt: SellerReturn = {
          id: item.id,
          orderId: item.orderId ?? 'À confirmer',
          product: item.product,
          customer: item.customer,
          reason: item.reason,
          inspection: `${inspection.condition} · ${inspection.authenticity}`,
          status: existing?.status ?? 'Réponse attendue',
          detail: receiptReason,
          evidence: inspection.evidence,
          receiptId: `BR-${item.id}`,
          receiptStatus,
          receiptReason,
          receivedAt,
        };
        return {
          ...current,
          returns: existing
            ? current.returns.map((entry) => entry.id === item.id ? { ...entry, ...receipt } : entry)
            : [receipt, ...current.returns],
        };
      });
    }
    setInspections((current) => ({ ...current, [item.id]: { ...current[item.id], verdict: `Traité · ${current[item.id].verdict}` } }));
    setNotice(`${item.id} contrôlé. Verdict enregistré; inventaire et publication mis à jour selon le cas.`);
  };
  const addEvidence = async (files: FileList | null) => {
    const selectedFiles = Array.from(files ?? []);
    if (selectedFiles.some((file) => !file.type.startsWith('image/'))) {
      setNotice('Sélectionnez uniquement des fichiers image comme preuves.');
      return;
    }
    if (selectedFiles.some((file) => file.size > 2 * 1024 * 1024)) {
      setNotice('Chaque photo de preuve doit faire moins de 2 Mo.');
      return;
    }
    try {
      const evidence = await Promise.all(selectedFiles.map(readImage));
      setInspectionDraft((current) => ({ ...current, evidence: [...current.evidence, ...evidence] }));
      setNotice(`${evidence.length} photo(s) ajoutée(s) aux preuves de l’inspection.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Impossible de lire les photos sélectionnées.');
    }
  };
  const saveIndependentInspection = () => {
    const product = products.find((candidate) => candidate.id === inspectionDraft.productId && candidate.seller === inspectionDraft.seller);
    if (!product || !inspectionDraft.dateTime || !inspectionDraft.condition || !inspectionDraft.authenticity || !inspectionDraft.verdict) {
      setNotice('Sélectionnez un vendeur et son produit, une date, un état, une authenticité et une décision.');
      return;
    }
    const saved: IndependentInspection = {
      ...inspectionDraft,
      id: `INS-${Date.now()}`,
      productName: product.name,
      sku: product.sku,
    };
    setInspectionHistory((current) => [...current, saved]);
    setInspectionOpen(false);
    setInspectionDraft(emptyInspectionDraft());
    setNotice(`Inspection ${saved.id} enregistrée dans la file.`);
  };
  return <>
    <PageHeading title="Contrôle qualité & retours" subtitle="Inspectez l’état réel et l’authenticité. Un verdict obligatoire peut remettre en stock, déclasser ou bloquer la fiche vendeur partagée." action={<button type="button" onClick={() => { setInspectionDraft(emptyInspectionDraft()); setInspectionOpen(true); setNotice(''); }} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white"><Plus size={14} />Créer un contrôle produit</button>} />
    <div className="mb-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900"><ShieldAlert size={18} className="mt-0.5 shrink-0" /><p className="text-[10px] leading-5"><strong>Cas prioritaire · RET-113</strong> : produit annoncé neuf, mais des traces d’ouverture sont signalées. Photographier les scellés et les numéros de série avant toute décision de remboursement ou remise en stock.</p></div>
    {notice && <p role="status" className="mb-4 rounded-lg bg-indigo-50 px-3 py-2 text-[10px] font-semibold text-indigo-800">{notice}</p>}
    <div className="space-y-4">{cases.map((item) => {
      const inspection = inspections[item.id] ?? { condition: '', authenticity: '', notes: '', evidence: '', verdict: '' };
      return <section key={item.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><div className="flex items-center gap-2"><h3 className="text-xs font-extrabold">{item.id} · {item.product}</h3>{item.id === 'RET-113' && <AlertTriangle size={13} className="text-rose-600" />}</div><p className="mt-1 text-[9px] text-slate-500">{item.sku} · Vendeur : {item.seller} · Client : {item.customer}</p><p className="mt-1 text-[9px] text-slate-600">{item.reason}</p></div><span className="rounded-full bg-amber-50 px-2.5 py-1 text-[8px] font-bold text-amber-800">{item.status}</span></div>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4"><label className="text-[9px] font-bold">État réel constaté<select value={inspection.condition} onChange={(event) => updateInspection(item.id, { condition: event.target.value })} className={input}><option value="">Choisir l’état…</option>{conditions.map((option) => <option key={option}>{option}</option>)}</select></label><label className="text-[9px] font-bold">Authenticité / conformité<select value={inspection.authenticity} onChange={(event) => updateInspection(item.id, { authenticity: event.target.value })} className={input}><option value="">Choisir le verdict…</option>{authenticityOptions.map((option) => <option key={option}>{option}</option>)}</select></label><label className="text-[9px] font-bold">Preuve photo<input type="file" accept="image/*" onChange={(event) => updateInspection(item.id, { evidence: event.target.files?.[0]?.name ?? '' })} className={`${input} file:mr-2 file:border-0 file:bg-transparent file:text-[9px]`} /><span className="mt-1 flex items-center gap-1 font-normal text-slate-500"><Camera size={10} />{inspection.evidence || 'Aucune photo jointe'}</span></label><label className="text-[9px] font-bold">Action après inspection<select value={inspection.verdict.startsWith('Traité · ') ? inspection.verdict.slice(9) : inspection.verdict} onChange={(event) => updateInspection(item.id, { verdict: event.target.value })} className={input}><option value="">Décision obligatoire…</option><option>Remettre en stock</option><option>Déclasser la fiche</option><option>Bloquer la fiche vendeur</option><option>Valider remboursement / litige vendeur</option></select></label></div>
        <div className="mt-3 flex flex-wrap items-end gap-3"><label className="min-w-[220px] flex-1 text-[9px] font-bold">Notes techniques<textarea rows={2} value={inspection.notes} onChange={(event) => updateInspection(item.id, { notes: event.target.value })} placeholder="État du scellé, numéro de série, tests réalisés..." className={input} /></label><button type="button" onClick={() => completeInspection(item)} disabled={inspection.verdict.startsWith('Traité · ')} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2.5 text-[9px] font-bold text-white disabled:bg-emerald-600"><Check size={12} />{inspection.verdict.startsWith('Traité · ') ? 'Inspection traitée' : 'Enregistrer inspection'}</button></div>
      </section>;
    })}</div>
    <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="border-b border-slate-100 p-4"><h2 className="text-sm font-extrabold">File des inspections produits</h2><p className="mt-1 text-[10px] text-slate-500">Historique des contrôles qualité créés depuis ce tableau de bord.</p></div><div className="divide-y divide-slate-100">{inspectionHistory.map((inspection) => <article key={inspection.id} className="grid gap-3 p-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]"><div><div className="flex flex-wrap items-center gap-2"><strong className="text-[10px]">{inspection.productName}</strong><span className="rounded-full bg-indigo-50 px-2 py-1 text-[8px] font-bold text-indigo-700">{inspection.id}</span></div><p className="mt-1 text-[9px] text-slate-500">{inspection.seller} · SKU {inspection.sku} · {new Date(inspection.dateTime).toLocaleString('fr-FR')}</p><p className="mt-2 text-[9px] text-slate-700">État : <strong>{inspection.condition}</strong> · Authenticité : <strong>{inspection.authenticity}</strong></p><p className="mt-1 text-[9px] text-slate-700">Décision : <strong>{inspection.verdict}</strong></p>{inspection.notes && <p className="mt-1 text-[9px] text-slate-500">{inspection.notes}</p>}</div><div className="flex flex-wrap items-start gap-2">{inspection.evidence.map((photo, index) => <img key={`${inspection.id}-${index}`} src={photo} alt={`Preuve ${index + 1} de ${inspection.productName}`} className="h-16 w-16 rounded-lg border border-slate-200 object-cover" />)}{inspection.evidence.length === 0 && <span className="text-[9px] text-slate-400">Aucune photo jointe</span>}</div></article>)}{inspectionHistory.length === 0 && <p className="p-8 text-center text-xs text-slate-500">Aucune inspection enregistrée.</p>}</div></section>
    {inspectionOpen && <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setInspectionOpen(false); }} className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4"><section role="dialog" aria-modal="true" aria-labelledby="create-inspection-title" className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6"><div className="flex items-start justify-between gap-3"><div><p className="text-[9px] font-extrabold uppercase tracking-wider text-indigo-600">Contrôle qualité</p><h2 id="create-inspection-title" className="mt-1 text-lg font-black">Créer une inspection produit</h2></div><button type="button" onClick={() => setInspectionOpen(false)} aria-label="Fermer" className="rounded-lg p-2 text-slate-500"><X size={17} /></button></div><div className="mt-5 grid gap-3 sm:grid-cols-2"><label className="text-[10px] font-bold">Vendeur<select value={inspectionDraft.seller} onChange={(event) => setInspectionDraft({ ...inspectionDraft, seller: event.target.value, productId: '' })} className={input}><option value="">Sélectionner un vendeur…</option>{sellers.map((seller) => <option key={seller}>{seller}</option>)}</select></label><label className="text-[10px] font-bold">Produit<select value={inspectionDraft.productId} onChange={(event) => setInspectionDraft({ ...inspectionDraft, productId: event.target.value })} disabled={!inspectionDraft.seller} className={`${input} disabled:bg-slate-50`}><option value="">Sélectionner un produit…</option>{inspectionProducts.map((product) => <option key={product.id} value={product.id}>{product.name} · {product.sku}</option>)}</select></label><label className="text-[10px] font-bold">Date et heure de l’inspection<input type="datetime-local" value={inspectionDraft.dateTime} onChange={(event) => setInspectionDraft({ ...inspectionDraft, dateTime: event.target.value })} className={input} /></label><label className="text-[10px] font-bold">État réel constaté<select value={inspectionDraft.condition} onChange={(event) => setInspectionDraft({ ...inspectionDraft, condition: event.target.value })} className={input}><option value="">Choisir l’état…</option>{conditions.map((option) => <option key={option}>{option}</option>)}</select></label><label className="text-[10px] font-bold">Authenticité / conformité<select value={inspectionDraft.authenticity} onChange={(event) => setInspectionDraft({ ...inspectionDraft, authenticity: event.target.value })} className={input}><option value="">Choisir l’authenticité…</option>{authenticityOptions.map((option) => <option key={option}>{option}</option>)}</select></label><label className="text-[10px] font-bold">Action après inspection<select value={inspectionDraft.verdict} onChange={(event) => setInspectionDraft({ ...inspectionDraft, verdict: event.target.value })} className={input}><option value="">Décision obligatoire…</option><option>Valider le produit</option><option>Remettre en stock</option><option>Déclasser la fiche</option><option>Bloquer la fiche vendeur</option><option>Rejeter le produit</option><option>Valider remboursement / litige vendeur</option></select></label><label className="text-[10px] font-bold sm:col-span-2">Preuves photo (plusieurs images)<input type="file" accept="image/*" multiple onChange={(event) => { void addEvidence(event.target.files); event.target.value = ''; }} className={`${input} file:mr-2 file:border-0 file:bg-transparent file:text-[9px]`} /><span className="mt-1 block text-[9px] font-normal text-slate-500">Images JPG, PNG ou WebP · 2 Mo maximum par image.</span></label><div className="flex flex-wrap gap-2 sm:col-span-2">{inspectionDraft.evidence.map((photo, index) => <div key={`${photo.slice(0, 24)}-${index}`} className="relative"><img src={photo} alt={`Aperçu de la preuve ${index + 1}`} className="h-20 w-20 rounded-lg border border-slate-200 object-cover" /><button type="button" onClick={() => setInspectionDraft((current) => ({ ...current, evidence: current.evidence.filter((_, photoIndex) => photoIndex !== index) }))} aria-label={`Retirer la photo ${index + 1}`} className="absolute -right-2 -top-2 rounded-full bg-white p-1 text-rose-600 shadow"><X size={12} /></button></div>)}</div><label className="text-[10px] font-bold sm:col-span-2">Notes techniques<textarea rows={3} value={inspectionDraft.notes} onChange={(event) => setInspectionDraft({ ...inspectionDraft, notes: event.target.value })} placeholder="Décrivez les tests, le numéro de série et les constats observés..." className={input} /></label></div><div className="mt-5 flex flex-wrap justify-end gap-2"><button type="button" onClick={() => setInspectionOpen(false)} className="rounded-lg border border-slate-200 px-4 py-2.5 text-[10px] font-bold">Annuler</button><button type="button" onClick={saveIndependentInspection} className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-[10px] font-extrabold text-white"><Check size={13} />Enregistrer l’inspection</button></div></section></div>}
  </>;
}
