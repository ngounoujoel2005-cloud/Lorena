import { useEffect, useMemo, useState } from 'react';
import { Check, FolderTree, MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import { CATEGORIES_META } from '../../user/data/catalog';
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
const CATEGORY_STORAGE_KEY = 'lorena-logistics-category-tree-v1';
type CatalogCategory = { id: string; name: string; parent: string };
type CategoryDraft = { id?: string; name: string; parent: string };

function createInitialCategories(): CatalogCategory[] {
  const roots = CATEGORIES_META.map((category) => ({ id: `cat-${category.slug}`, name: category.labelFr, parent: 'Racine' }));
  const childNames: Record<string, string[]> = {
    'Électronique': ['Téléphonie & accessoires', 'Télévision & Smart TV', 'Casques & écouteurs', 'Enceintes portables', 'Informatique'],
    'Gros électroménager': ['Réfrigérateurs', 'Congélateurs', 'Climatiseurs'],
    'Maison & Bureau': ['Mobilier', 'Décoration', 'Rangement'],
    'Petit Électroménager': ['Mixeurs & blenders', 'Bouilloires', 'Friteuses'],
    'Santé & Beauté': ['Soins du visage', 'Parfums', 'Hygiène & bien-être'],
    'Fashion': ['Vêtements', 'Chaussures', 'Sacs & accessoires'],
  };
  const children = Object.entries(childNames).flatMap(([parentName, names]) => names.map((name, index) => ({
    id: `sub-${parentName.toLocaleLowerCase('fr').replaceAll(/[^a-z0-9]+/g, '-')}-${index}`,
    name,
    parent: parentName,
  })));
  return [...roots, ...children];
}

function readCategories(): CatalogCategory[] {
  if (typeof localStorage === 'undefined') return createInitialCategories();
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(CATEGORY_STORAGE_KEY) ?? 'null');
    if (Array.isArray(saved) && saved.every((item) => item && typeof item.id === 'string' && typeof item.name === 'string' && typeof item.parent === 'string')) return saved;
  } catch {
    return createInitialCategories();
  }
  return createInitialCategories();
}

export function DeliveryZonesPage() {
  const [zones, setZones] = useState(initialZones);
  const [draft, setDraft] = useState<DeliveryZone | null>(null);
  const [selectedId, setSelectedId] = useState(initialZones[0].id);
  const [weight, setWeight] = useState(4);
  const [service, setService] = useState<'Standard' | 'Express'>('Standard');
  const [basket, setBasket] = useState(75000);
  const [notice, setNotice] = useState('');
  const [categories, setCategories] = useState<CatalogCategory[]>(readCategories);
  const [categoryDraft, setCategoryDraft] = useState<CategoryDraft | null>(null);
  const selectedZone = zones.find((zone) => zone.id === selectedId);
  const simulatedFee = useMemo(() => {
    if (!selectedZone) return 0;
    if (basket >= selectedZone.freeThreshold) return 0;
    return (service === 'Express' ? selectedZone.expressFee : selectedZone.standardFee) + Math.max(0, weight - 2) * selectedZone.volumeFee;
  }, [basket, selectedZone, service, weight]);
  useEffect(() => {
    try {
      localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(categories));
    } catch {
      setNotice('Impossible d’enregistrer localement la hiérarchie des catégories.');
    }
  }, [categories]);
  const saveCategory = () => {
    if (!categoryDraft || !categoryDraft.name.trim()) {
      setNotice('Saisissez un nom de catégorie valide.');
      return;
    }
    if (categoryDraft.parent !== 'Racine' && !categories.some((category) => category.parent === 'Racine' && category.name === categoryDraft.parent)) {
      setNotice('La catégorie parente sélectionnée n’existe plus.');
      return;
    }
    const duplicate = categories.some((category) => category.id !== categoryDraft.id && category.parent === categoryDraft.parent && category.name.trim().toLocaleLowerCase('fr') === categoryDraft.name.trim().toLocaleLowerCase('fr'));
    if (duplicate) {
      setNotice('Une catégorie portant ce nom existe déjà à ce niveau.');
      return;
    }
    const previous = categoryDraft.id ? categories.find((category) => category.id === categoryDraft.id) : undefined;
    const saved = { ...categoryDraft, id: categoryDraft.id ?? `cat-${Date.now()}`, name: categoryDraft.name.trim() };
    setCategories((current) => {
      const next = categoryDraft.id
        ? current.map((category) => category.id === categoryDraft.id ? saved : category)
        : [...current, saved];
      if (previous?.parent === 'Racine' && previous.name !== saved.name) {
        return next.map((category) => category.parent === previous.name ? { ...category, parent: saved.name } : category);
      }
      return next;
    });
    setNotice(categoryDraft.id ? 'Catégorie modifiée.' : categoryDraft.parent === 'Racine' ? 'Catégorie parente créée.' : 'Sous-catégorie ajoutée.');
    setCategoryDraft(null);
  };
  const removeCategory = (category: CatalogCategory) => {
    if (category.parent === 'Racine' && categories.some((item) => item.parent === category.name)) {
      setNotice('Supprimez ou déplacez les sous-catégories avant de supprimer cette catégorie parente.');
      return;
    }
    if (!window.confirm(`Supprimer « ${category.name} » ?`)) return;
    setCategories((current) => current.filter((item) => item.id !== category.id));
    setNotice(`Catégorie « ${category.name} » supprimée.`);
  };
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
    <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2"><FolderTree size={17} className="text-indigo-600" /><div><h3 className="text-sm font-extrabold">Catégories & sous-catégories</h3><p className="mt-1 text-[10px] text-slate-500">Gérez la hiérarchie du catalogue sans modifier les zones ni les tarifs.</p></div></div><button type="button" onClick={() => setCategoryDraft({ name: '', parent: 'Racine' })} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-[10px] font-bold text-white"><Plus size={13} />Créer une catégorie</button></div>
      <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">{categories.filter((category) => category.parent === 'Racine').map((parent) => {
        const children = categories.filter((category) => category.parent === parent.name);
        return <article key={parent.id} className="rounded-xl border border-slate-200 p-4"><div className="flex items-start justify-between gap-2"><div><p className="text-[8px] font-extrabold uppercase tracking-wider text-indigo-600">Catégorie parente</p><h4 className="mt-1 text-xs font-extrabold">{parent.name}</h4></div><div className="flex gap-1"><button type="button" onClick={() => setCategoryDraft({ ...parent })} aria-label={`Modifier ${parent.name}`} className="rounded-md border border-slate-200 p-1.5"><Pencil size={12} /></button><button type="button" onClick={() => removeCategory(parent)} aria-label={`Supprimer ${parent.name}`} className="rounded-md border border-slate-200 p-1.5 text-rose-600"><Trash2 size={12} /></button></div></div><div className="mt-3 space-y-1.5">{children.map((child) => <div key={child.id} className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2"><span className="text-[10px] text-slate-700">{child.name}</span><div className="flex gap-1"><button type="button" onClick={() => setCategoryDraft({ ...child })} aria-label={`Modifier ${child.name}`} className="rounded p-1 text-slate-500 hover:bg-white"><Pencil size={11} /></button><button type="button" onClick={() => removeCategory(child)} aria-label={`Supprimer ${child.name}`} className="rounded p-1 text-rose-600 hover:bg-white"><Trash2 size={11} /></button></div></div>)}{children.length === 0 && <p className="py-2 text-[9px] text-slate-400">Aucune sous-catégorie.</p>}</div><button type="button" onClick={() => setCategoryDraft({ name: '', parent: parent.name })} className="mt-3 inline-flex items-center gap-1 text-[9px] font-bold text-indigo-700"><Plus size={12} />Ajouter une sous-catégorie</button></article>;
      })}</div>
    </section>
    {categoryDraft && <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setCategoryDraft(null); }} className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4"><section role="dialog" aria-modal="true" aria-labelledby="category-form-title" className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl"><h2 id="category-form-title" className="text-base font-black">{categoryDraft.id ? 'Modifier une catégorie' : categoryDraft.parent === 'Racine' ? 'Créer une catégorie parente' : 'Ajouter une sous-catégorie'}</h2><label className="mt-4 block text-[10px] font-bold text-slate-700">Nom<input autoFocus value={categoryDraft.name} onChange={(event) => setCategoryDraft({ ...categoryDraft, name: event.target.value })} className={inputClass} /></label>{categoryDraft.parent !== 'Racine' && <p className="mt-3 rounded-lg bg-slate-50 p-3 text-[10px] text-slate-600">Catégorie parente : <strong>{categoryDraft.parent}</strong></p>}<div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setCategoryDraft(null)} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold">Annuler</button><button type="button" onClick={saveCategory} className="rounded-lg bg-indigo-600 px-3 py-2 text-[10px] font-bold text-white">Enregistrer</button></div></section></div>}
    {draft && <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setDraft(null); }} className="fixed inset-0 z-[70] flex justify-end bg-slate-950/45"><aside role="dialog" aria-modal="true" aria-labelledby="zone-form-title" className="h-full w-full max-w-lg overflow-y-auto bg-white p-5 shadow-2xl sm:p-7"><h2 id="zone-form-title" className="text-xl font-black">{zones.some((zone) => zone.id === draft.id) ? 'Modifier une zone' : 'Nouvelle zone'}</h2><div className="mt-5 space-y-3"><label className="block text-xs font-bold">Ville<input value={draft.city} onChange={(event) => setDraft({ ...draft, city: event.target.value })} className={inputClass} /></label><label className="block text-xs font-bold">Quartiers / secteurs<input value={draft.districts} onChange={(event) => setDraft({ ...draft, districts: event.target.value })} className={inputClass} /></label><div className="grid grid-cols-2 gap-3">{([['standardFee', 'Tarif standard'], ['expressFee', 'Tarif express'], ['volumeFee', 'Supplément poids / volume par kg'], ['freeThreshold', 'Seuil gratuit']] as const).map(([key, label]) => <label key={key} className="text-[10px] font-bold">{label}<input type="number" min="0" value={draft[key]} onChange={(event) => setDraft({ ...draft, [key]: Number(event.target.value) })} className={inputClass} /></label>)}</div><label className="block text-xs font-bold">Délai estimé<input value={draft.eta} onChange={(event) => setDraft({ ...draft, eta: event.target.value })} className={inputClass} /></label><label className="flex items-center gap-2 text-xs font-bold"><input type="checkbox" checked={draft.active} onChange={(event) => setDraft({ ...draft, active: event.target.checked })} className="accent-indigo-600" />Zone active</label></div><button type="button" onClick={save} className="mt-6 w-full rounded-xl bg-indigo-600 px-4 py-3 text-xs font-extrabold text-white"><Check size={14} className="mr-2 inline" />Enregistrer localement</button><button type="button" onClick={() => setDraft(null)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-xs font-bold">Annuler</button></aside></div>}
  </>;
}
