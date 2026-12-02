import { FormEvent, useState } from 'react';
import { Check, Eye, Search } from 'lucide-react';
import { MetricCards, PageHeading } from '../shared/adminPages';
import type { WorkRow } from '../shared/adminTypes';
import { recordAdvisorActivity } from '../shared/advisorActivityStore';
import { useMarketplaceDemo } from '../shared/marketplaceDemoStore';

const CAMPAIGN_DRAFTS_KEY = 'lorena-demo-advisor-campaigns';

export function CampaignsPage() {
  interface Promotion {
    id: string;
    name: string;
    code: string;
    type: 'Pourcentage' | 'Montant fixe';
    value: number;
    minimum: number;
    start: string;
    end: string;
    limit: number;
    used: number;
    targetProductIds: string[];
    active: boolean;
  }
  type PromotionDraft = Omit<Promotion, 'id' | 'used'> & { id?: string };
  const { products } = useMarketplaceDemo();
  const [promotions, setPromotions] = useState<Promotion[]>([
    { id: 'promo-31', name: 'Méga Soldes Électro', code: 'ELECTRO25', type: 'Pourcentage', value: 25, minimum: 50000, start: '2026-11-20', end: '2026-12-10', limit: 500, used: 218, targetProductIds: ['vendor-inf-n40', 'vendor-tws-pro', 'vendor-dt-hub'], active: true },
    { id: 'promo-30', name: 'Offre nouveau client', code: 'BIENVENUE5000', type: 'Montant fixe', value: 5000, minimum: 50000, start: '2026-11-01', end: '2026-12-31', limit: 1000, used: 643, targetProductIds: ['vendor-mx-600', 'vendor-inf-n40'], active: true },
    { id: 'promo-29', name: 'Semaine énergie solaire', code: 'SOLAR15', type: 'Pourcentage', value: 15, minimum: 25000, start: '2026-12-05', end: '2026-12-15', limit: 150, used: 0, targetProductIds: ['vendor-pb-20k'], active: false },
  ]);
  const emptyDraft = (): Omit<Promotion, 'id' | 'used'> => ({ name: '', code: '', type: 'Pourcentage', value: 10, minimum: 0, start: '2026-12-01', end: '2026-12-31', limit: 100, targetProductIds: [], active: true });
  const [draft, setDraft] = useState<PromotionDraft | null>(null);
  const [filter, setFilter] = useState('Toutes');
  const [productPickerOpen, setProductPickerOpen] = useState(false);
  const [productQuery, setProductQuery] = useState('');
  const [notice, setNotice] = useState('');
  const [productPickerPage, setProductPickerPage] = useState(1);
  const filtered = promotions.filter((promo) => filter === 'Toutes' || (filter === 'Actives' ? promo.active : !promo.active));
  const matchingProducts = products.filter((product) => `${product.name} ${product.sku} ${product.seller}`.toLocaleLowerCase('fr').includes(productQuery.trim().toLocaleLowerCase('fr')));
  const productPickerPageSize = 20;
  const productPickerPageCount = Math.max(1, Math.ceil(matchingProducts.length / productPickerPageSize));
  const paginatedMatchingProducts = matchingProducts.slice((productPickerPage - 1) * productPickerPageSize, productPickerPage * productPickerPageSize);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft || !draft.name.trim() || !draft.code.trim() || draft.value <= 0 || draft.limit <= 0 || draft.targetProductIds.length === 0 || new Date(draft.end) < new Date(draft.start)) {
      setNotice('Vérifiez les champs, les dates et sélectionnez au moins un produit cible.');
      return;
    }
    if (draft.id) {
      setPromotions((current) => current.map((promo) => promo.id === draft.id ? { ...promo, ...draft, id: promo.id } : promo));
      setNotice('Promotion mise à jour localement.');
      recordAdvisorActivity('Promotion modifiée', `${draft.name} · ${draft.targetProductIds.length} produit(s) ciblé(s)`);
    } else {
      setPromotions((current) => [{ ...draft, id: `PROMO-${Date.now()}`, used: 0 }, ...current]);
      setNotice('Promotion créée en mode démonstration.');
      recordAdvisorActivity('Promotion créée', `${draft.name} · ${draft.targetProductIds.length} produit(s) ciblé(s)`);
    }
    setDraft(null);
    setProductPickerOpen(false);
  };
  const duplicate = (promo: Promotion) => {
    setPromotions((current) => [{ ...promo, id: `PROMO-${Date.now()}`, name: `${promo.name} · copie`, code: `${promo.code}-COPIE`, used: 0, active: false }, ...current]);
    setNotice(`${promo.name} dupliquée en brouillon désactivé.`);
    recordAdvisorActivity('Promotion dupliquée', promo.name);
  };

  return <>
    <PageHeading title="Promotions & bons" subtitle="Créez des codes de réduction en pourcentage ou montant fixe, définissez les règles d’éligibilité et suivez leur utilisation." action={<button type="button" onClick={() => { setDraft(emptyDraft()); setNotice(''); }} className="rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white">Créer une promotion</button>} />
    <MetricCards items={[
      { label: 'Promotions actives', value: String(promotions.filter((promo) => promo.active).length), note: 'Démonstration' },
      { label: 'Utilisations', value: String(promotions.reduce((sum, promo) => sum + promo.used, 0)), note: 'Cumul fictif', tone: 'text-indigo-700' },
      { label: 'Bons programmés', value: String(promotions.filter((promo) => !promo.active).length), note: 'À venir ou en brouillon', tone: 'text-amber-700' },
    ]} />
    {notice && <p role="status" className="mb-4 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-xs font-semibold text-indigo-800">{notice}</p>}
    {draft && <div role="presentation" className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/55 p-3 sm:p-6" onMouseDown={(event) => { if (event.currentTarget === event.target) setDraft(null); }}><form onSubmit={submit} role="dialog" aria-modal="true" aria-labelledby="promotion-modal-title" className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
      <div className="sticky top-0 z-10 flex items-start justify-between border-b border-slate-100 bg-white px-5 py-4"><div><h3 id="promotion-modal-title" className="text-sm font-extrabold">{draft.id ? 'Modifier le bon' : 'Créer un bon de réduction'}</h3><p className="mt-1 text-[10px] text-slate-500">L’aperçu est actualisé pendant la création.</p></div><button type="button" onClick={() => setDraft(null)} className="rounded-lg px-3 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100">Fermer</button></div>
      <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(280px,.75fr)]">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-[10px] font-bold">Nom<input required value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs" /></label>
        <label className="text-[10px] font-bold">Code promo<input required value={draft.code} onChange={(event) => setDraft({ ...draft, code: event.target.value.toUpperCase() })} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs uppercase" /></label>
        <label className="text-[10px] font-bold">Type<select value={draft.type} onChange={(event) => setDraft({ ...draft, type: event.target.value as Promotion['type'] })} className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs"><option>Pourcentage</option><option>Montant fixe</option></select></label>
        <label className="text-[10px] font-bold">Valeur {draft.type === 'Pourcentage' ? '(%)' : '(FCFA)'}<input type="number" min="1" value={draft.value} onChange={(event) => setDraft({ ...draft, value: Number(event.target.value) })} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs" /></label>
        <label className="text-[10px] font-bold">Minimum d’achat (FCFA)<input type="number" min="0" value={draft.minimum} onChange={(event) => setDraft({ ...draft, minimum: Number(event.target.value) })} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs" /></label>
        <label className="text-[10px] font-bold">Début<input type="date" value={draft.start} onChange={(event) => setDraft({ ...draft, start: event.target.value })} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs" /></label>
        <label className="text-[10px] font-bold">Fin<input type="date" value={draft.end} onChange={(event) => setDraft({ ...draft, end: event.target.value })} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs" /></label>
        <label className="text-[10px] font-bold">Limite d’utilisations<input type="number" min="1" value={draft.limit} onChange={(event) => setDraft({ ...draft, limit: Number(event.target.value) })} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs" /></label>
        <div className="sm:col-span-2"><span className="text-[10px] font-bold">Produit cible</span><button type="button" onClick={() => setProductPickerOpen((open) => !open)} className="mt-1.5 flex min-h-11 w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-left text-xs"><span>{draft.targetProductIds.length ? `${draft.targetProductIds.length} produit(s) sélectionné(s)` : 'Choisir les produits concernés'}</span><span className="font-bold text-indigo-700">{productPickerOpen ? 'Fermer' : 'Sélectionner'}</span></button>{draft.targetProductIds.length > 0 && <p className="mt-1 text-[9px] text-slate-500">{draft.targetProductIds.map((id) => products.find((product) => product.id === id)?.name ?? id).join(' · ')}</p>}{productPickerOpen && <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50 p-3"><label className="relative block"><Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><span className="sr-only">Rechercher parmi les produits</span><input value={productQuery} onChange={(event) => { setProductQuery(event.target.value); setProductPickerPage(1); }} placeholder="Nom, SKU ou vendeur..." className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs" /></label><div className="mt-2 max-h-56 space-y-1 overflow-y-auto">{paginatedMatchingProducts.map((product) => <label key={product.id} className="flex cursor-pointer items-center gap-2 rounded-lg bg-white p-2.5"><input type="checkbox" checked={draft.targetProductIds.includes(product.id)} onChange={(event) => setDraft({ ...draft, targetProductIds: event.target.checked ? [...draft.targetProductIds, product.id] : draft.targetProductIds.filter((id) => id !== product.id) })} className="accent-indigo-600" /><img src={product.images?.[0] ?? product.image ?? ''} alt="" className="h-9 w-9 rounded-md bg-slate-100 object-contain" /><span className="min-w-0 flex-1"><span className="block truncate text-[10px] font-bold">{product.name}</span><span className="block text-[9px] text-slate-500">{product.sku} · {new Intl.NumberFormat('fr-FR').format(product.price)} FCFA</span></span></label>)}{matchingProducts.length === 0 && <p className="p-3 text-center text-[10px] text-slate-500">Aucun produit trouvé.</p>}</div><div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2"><span className="text-[9px] text-slate-500">{matchingProducts.length} produit(s) · 20 par page</span><div className="flex items-center gap-2"><button type="button" disabled={productPickerPage <= 1} onClick={() => setProductPickerPage((page) => Math.max(1, page - 1))} className="rounded border border-slate-200 bg-white px-2 py-1 text-[9px] disabled:opacity-40">Précédent</button><span className="text-[9px] font-bold">{productPickerPage} / {productPickerPageCount}</span><button type="button" disabled={productPickerPage >= productPickerPageCount} onClick={() => setProductPickerPage((page) => Math.min(productPickerPageCount, page + 1))} className="rounded border border-slate-200 bg-white px-2 py-1 text-[9px] disabled:opacity-40">Suivant</button></div></div></div>}</div>
        <label className="flex items-center gap-2 text-[10px] font-bold"><input type="checkbox" checked={draft.active} onChange={(event) => setDraft({ ...draft, active: event.target.checked })} className="accent-indigo-600" />Activer immédiatement</label>
      </div>
      <aside className="h-fit rounded-2xl border border-indigo-100 bg-indigo-50 p-5"><p className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600">Aperçu promotion</p><div className="mt-3 overflow-hidden rounded-2xl bg-gradient-to-br from-slate-950 via-indigo-950 to-indigo-700 p-6 text-white"><span className="rounded-full bg-[#f4be38] px-2.5 py-1 text-[9px] font-black uppercase text-slate-950">{draft.active ? 'Active' : 'Brouillon'}</span><h4 className="mt-5 text-xl font-black">{draft.name || 'Votre promotion'}</h4><p className="mt-2 text-xs text-white/70">{draft.targetProductIds.length} produit(s) ciblé(s) · minimum {new Intl.NumberFormat('fr-FR').format(draft.minimum)} FCFA</p><p className="mt-5 text-3xl font-black text-[#f4be38]">{draft.type === 'Pourcentage' ? `-${draft.value}%` : `-${new Intl.NumberFormat('fr-FR').format(draft.value)} FCFA`}</p>{draft.code && <p className="mt-3 inline-block rounded-lg border border-white/25 px-3 py-2 text-xs font-bold">Code : {draft.code}</p>}<p className="mt-4 text-[9px] text-white/60">{draft.start || 'Début à définir'} → {draft.end || 'Fin à définir'}</p></div><p className="mt-3 text-[9px] leading-5 text-slate-500">Cet aperçu sert de vérification avant l’enregistrement. Limite : {draft.limit} utilisation(s).</p></aside>
      </div>
      <div className="sticky bottom-0 flex justify-end gap-2 border-t border-slate-100 bg-white px-5 py-4"><button type="button" onClick={() => setDraft(null)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold">Annuler</button><button type="submit" className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white">{draft.id ? 'Valider les modifications' : 'Valider & enregistrer'}</button></div>
    </form></div>}
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4"><div><h3 className="text-sm font-extrabold">Codes et offres</h3><p className="mt-1 text-[10px] text-slate-400">Utilisation et statut sont fictifs.</p></div><select aria-label="Filtrer les promotions" value={filter} onChange={(event) => setFilter(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"><option>Toutes</option><option>Actives</option><option>Désactivées</option></select></div>
      <div className="divide-y divide-slate-100">{filtered.map((promo) => <article key={promo.id} className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h4 className="text-xs font-extrabold">{promo.name}</h4><span className={`rounded-full px-2.5 py-1 text-[9px] font-bold ${promo.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{promo.active ? 'Active' : 'Désactivée'}</span></div><p className="mt-2 text-[10px] text-slate-500"><strong className="font-mono text-indigo-700">{promo.code}</strong> · {promo.type === 'Pourcentage' ? `${promo.value} %` : `${new Intl.NumberFormat('fr-FR').format(promo.value)} FCFA`} · minimum {new Intl.NumberFormat('fr-FR').format(promo.minimum)} FCFA · {promo.targetProductIds.length} produit(s) ciblé(s)</p><p className="mt-1 line-clamp-2 text-[9px] text-slate-500">{promo.targetProductIds.map((id) => products.find((product) => product.id === id)?.name ?? id).join(' · ')}</p><p className="mt-1 text-[9px] text-slate-400">{promo.start} → {promo.end} · {promo.used} / {promo.limit} utilisations</p></div><div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 lg:w-36"><div className="h-full rounded-full bg-indigo-500" style={{ width: `${Math.min(100, promo.used / promo.limit * 100)}%` }} /></div><div className="flex flex-wrap gap-2"><button type="button" onClick={() => { setPromotions((current) => current.map((item) => item.id === promo.id ? { ...item, active: !item.active } : item)); recordAdvisorActivity(promo.active ? 'Promotion désactivée' : 'Promotion activée', promo.name); }} className="rounded-lg border border-slate-200 px-3 py-2 text-[9px] font-bold">{promo.active ? 'Désactiver' : 'Activer'}</button><button type="button" onClick={() => { setDraft({ ...promo, targetProductIds: [...promo.targetProductIds] }); setProductPickerOpen(false); }} className="rounded-lg border border-slate-200 px-3 py-2 text-[9px] font-bold">Modifier</button><button type="button" onClick={() => duplicate(promo)} className="rounded-lg border border-slate-200 px-3 py-2 text-[9px] font-bold">Dupliquer</button></div></article>)}</div>
    </section>
  </>;
}

export function CampaignCreatePage() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('Bannière promotionnelle');
  const [code, setCode] = useState('');
  const [discount, setDiscount] = useState('10');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [success, setSuccess] = useState('');

  const saveCampaign = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const newCampaign: WorkRow = { id: `campaign-${Date.now()}`, title, reference: code || `PROMO-${Date.now().toString().slice(-4)}`, status: 'Brouillon', note: `-${discount}% · ${type} · ${startDate || 'date à définir'} → ${endDate || 'date à définir'} · ${description}` };
    try {
      const saved = JSON.parse(localStorage.getItem(CAMPAIGN_DRAFTS_KEY) ?? '[]') as WorkRow[];
      localStorage.setItem(CAMPAIGN_DRAFTS_KEY, JSON.stringify([newCampaign, ...saved]));
    } catch {
      // Keep the confirmation visible even when browser storage is disabled.
    }
    setSuccess('Campagne enregistrée dans ce navigateur comme brouillon.');
  };

  return <><PageHeading title="Créer une campagne" subtitle="Renseignez les contenus et dates de diffusion, puis consultez un aperçu avant la mise en ligne." /><form onSubmit={saveCampaign} className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(280px,.65fr)]"><div className="space-y-5"><section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"><h3 className="text-sm font-extrabold">Contenu & emplacement</h3><div className="mt-5 space-y-4"><label className="block text-xs font-bold">Nom de campagne<input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex. Méga soldes électroménager" className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-normal outline-none focus:border-indigo-400" /></label><label className="block text-xs font-bold">Type de campagne<select value={type} onChange={(e) => setType(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-normal"><option>Bannière promotionnelle</option><option>Vente flash</option><option>Code promo</option><option>Déstockage</option></select></label><label className="block text-xs font-bold">Description<textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Message visible par les clients" className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-normal outline-none focus:border-indigo-400" /></label></div></section><section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"><h3 className="text-sm font-extrabold">Offre & planification</h3><div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-xs font-bold">Réduction (%)<input type="number" min="0" max="100" value={discount} onChange={(e) => setDiscount(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-normal" /></label><label className="text-xs font-bold">Code promo<input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="LORENA10" className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-normal uppercase" /></label><label className="text-xs font-bold">Date de début<input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-normal" /></label><label className="text-xs font-bold">Date de fin<input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-normal" /></label></div></section><div className="flex flex-wrap items-center gap-3"><button type="submit" className="rounded-xl bg-indigo-600 px-5 py-3 text-xs font-extrabold text-white hover:bg-indigo-700">Enregistrer le brouillon</button>{success && <span role="status" className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700"><Check size={15} /> {success}</span>}</div></div><aside className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><h3 className="inline-flex items-center gap-2 text-sm font-extrabold"><Eye size={16} /> Aperçu de campagne</h3><div className="mt-4 rounded-2xl bg-gradient-to-br from-[#181433] via-indigo-800 to-[#5a5aa1] p-6 text-white"><span className="rounded-full bg-[#f4be38] px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-slate-950">{type}</span><h4 className="mt-5 text-2xl font-black">{title || 'Votre campagne Lorena'}</h4><p className="mt-2 text-xs leading-5 text-white/75">{description || 'Le contenu de la campagne apparaîtra ici.'}</p><p className="mt-5 text-3xl font-black text-[#f4be38]">-{discount}%</p>{code && <p className="mt-2 inline-block rounded-lg border border-white/25 px-3 py-1.5 text-xs font-bold">Code : {code}</p>}</div><p className="mt-4 text-[10px] leading-5 text-slate-400">Cet aperçu est statique. Il ne publie rien sur la boutique.</p></aside></form></>;
}
