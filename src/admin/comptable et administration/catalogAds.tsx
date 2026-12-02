import { useMemo, useState, type FormEvent } from 'react';
import { Megaphone, PackageCheck, Pencil, Plus, Search, Star, Tags, Trash2 } from 'lucide-react';
import { MetricCards, PageHeading } from '../shared/adminPages';
import { updateMarketplaceDemo, useMarketplaceDemo } from '../shared/marketplaceDemoStore';
import { updateAdminDemo, useAdminDemo } from './adminDemoStore';

type CatalogTab = 'Produits' | 'Catégories' | 'Publicités & promotions';
const productStatuses = ['Publié', 'Brouillon', 'En attente', 'Modifications demandées', 'Rejeté', 'Masqué'] as const;
const money = (value: number) => `${new Intl.NumberFormat('fr-FR').format(value)} FCFA`;

export function CatalogAdsPage() {
  const { products } = useMarketplaceDemo();
  const { ads, categories } = useAdminDemo();
  const [tab, setTab] = useState<CatalogTab>('Produits');
  const [query, setQuery] = useState('');
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState('');
  const [productName, setProductName] = useState('');
  const [productSku, setProductSku] = useState('');
  const [productSeller, setProductSeller] = useState('');
  const [productPrice, setProductPrice] = useState('');
  const [productStock, setProductStock] = useState('');
  const [productCategory, setProductCategory] = useState('');
  const [editingCategoryId, setEditingCategoryId] = useState('');
  const [editingCategoryName, setEditingCategoryName] = useState('');
  const [categoryName, setCategoryName] = useState('');
  const [categoryParent, setCategoryParent] = useState('Racine');
  const [adTitle, setAdTitle] = useState('');
  const [adAdvertiser, setAdAdvertiser] = useState('');
  const [adTarget, setAdTarget] = useState('');
  const [adBudget, setAdBudget] = useState('');
  const [editingAdId, setEditingAdId] = useState('');
  const [adPlacement, setAdPlacement] = useState('Bannière accueil');
  const [adStarts, setAdStarts] = useState('');
  const [adEnds, setAdEnds] = useState('');
  const [notice, setNotice] = useState('');
  const filteredProducts = useMemo(() => products.filter((product) => `${product.name} ${product.sku} ${product.seller} ${product.category} ${product.status}`.toLocaleLowerCase('fr').includes(query.trim().toLocaleLowerCase('fr'))), [products, query]);

  const log = (action: string, target: string, before: string, after: string) => updateAdminDemo((current) => ({
    ...current,
    auditEvents: [{ id: `AUD-${Date.now()}`, actor: 'Administrateur Lorena', role: 'Administrateur', action, target, before, after, timestamp: new Date().toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'medium' }), status: 'Journalisé' }, ...current.auditEvents],
  }));

  const changeProductStatus = (productId: string, status: typeof productStatuses[number]) => {
    const product = products.find((item) => item.id === productId);
    if (!product || product.status === status) return;
    updateMarketplaceDemo((current) => ({ ...current, products: current.products.map((item) => item.id === productId ? { ...item, status } : item) }));
    log('Statut catalogue modifié', `${product.name} · ${product.sku}`, product.status, status);
    setNotice(`${product.name} : statut mis à jour en « ${status} ».`);
  };

  const toggleFeatured = (productId: string) => {
    const product = products.find((item) => item.id === productId);
    if (!product) return;
    const featured = !product.featured;
    updateMarketplaceDemo((current) => ({ ...current, products: current.products.map((item) => item.id === productId ? { ...item, featured } : item) }));
    log(featured ? 'Produit mis en avant' : 'Mise en avant retirée', `${product.name} · ${product.sku}`, String(Boolean(product.featured)), String(featured));
    setNotice(`${product.name} ${featured ? 'est mis en avant' : 'n’est plus mis en avant'}.`);
  };

  const saveProduct = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const price = Number(productPrice);
    const stock = Number(productStock);
    if (!productName.trim() || !productSeller.trim() || !Number.isFinite(price) || price <= 0 || !Number.isInteger(stock) || stock < 0) {
      setNotice('Saisissez un nom, un vendeur, un prix valide et un stock entier positif ou nul.');
      return;
    }
    if (editingProductId) {
      const current = products.find((item) => item.id === editingProductId);
      if (!current) return;
      updateMarketplaceDemo((state) => ({ ...state, products: state.products.map((item) => item.id === editingProductId ? { ...item, name: productName.trim(), price, stock } : item) }));
      log('Produit catalogue modifié', `${current.sku} · ${current.seller}`, `${current.name} · ${money(current.price)} · stock ${current.stock}`, `${productName.trim()} · ${money(price)} · stock ${stock}`);
      setNotice(`Produit ${current.sku} mis à jour.`);
    } else {
      const cleanSku = productSku.trim().toLocaleUpperCase('fr');
      if (!cleanSku || products.some((item) => item.sku.toLocaleLowerCase('fr') === cleanSku.toLocaleLowerCase('fr'))) {
        setNotice('Le SKU est requis et doit être unique.');
        return;
      }
      const next = { id: `admin-product-${Date.now()}`, name: productName.trim(), sku: cleanSku, seller: productSeller.trim(), category: productCategory || 'Autres', price, stock, status: 'Brouillon' as const };
      updateMarketplaceDemo((state) => ({ ...state, products: [next, ...state.products] }));
      log('Produit ajouté au catalogue', `${next.name} · ${next.sku}`, '—', `Brouillon · ${next.seller}`);
      setNotice(`${next.name} ajouté au catalogue en brouillon.`);
    }
    setShowProductForm(false); setEditingProductId(''); setProductName(''); setProductSku(''); setProductSeller(''); setProductPrice(''); setProductStock(''); setProductCategory('');
  };

  const beginProductEdit = (productId: string) => {
    const product = products.find((item) => item.id === productId);
    if (!product) return;
    setEditingProductId(product.id); setProductName(product.name); setProductSku(product.sku); setProductSeller(product.seller); setProductPrice(String(product.price)); setProductStock(String(product.stock)); setProductCategory(product.category); setShowProductForm(true);
  };

  const deleteProduct = (productId: string) => {
    const product = products.find((item) => item.id === productId);
    if (!product || !window.confirm(`Supprimer « ${product.name} » (${product.sku}) du catalogue de démonstration ?`)) return;
    updateMarketplaceDemo((state) => ({ ...state, products: state.products.filter((item) => item.id !== productId) }));
    log('Produit supprimé du catalogue', `${product.name} · ${product.sku}`, `${product.status} · ${product.seller}`, 'Supprimé');
    setNotice(`${product.name} supprimé du catalogue.`);
  };

  const addCategory = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = categoryName.trim();
    if (!name || categories.some((category) => category.name.toLocaleLowerCase('fr') === name.toLocaleLowerCase('fr'))) {
      setNotice(name ? 'Cette catégorie existe déjà.' : 'Saisissez un nom de catégorie.');
      return;
    }
    updateAdminDemo((current) => ({ ...current, categories: [...current.categories, { id: `CAT-${Date.now()}`, name, parent: categoryParent }] }));
    log('Catégorie créée', name, '—', categoryParent);
    setCategoryName('');
    setNotice(`Catégorie « ${name} » ajoutée à l’arborescence.`);
  };

  const removeCategory = (id: string) => {
    const category = categories.find((item) => item.id === id);
    if (!category || categories.some((item) => item.parent === category.name)) {
      setNotice('Une catégorie parente ne peut pas être supprimée avant ses sous-catégories.');
      return;
    }
    if (!window.confirm(`Supprimer la catégorie « ${category.name} » ?`)) return;
    updateAdminDemo((current) => ({ ...current, categories: current.categories.filter((item) => item.id !== id) }));
    log('Catégorie supprimée', category.name, category.parent, 'Supprimée');
    setNotice(`Catégorie « ${category.name} » supprimée.`);
  };

  const saveCategoryName = (event: FormEvent<HTMLFormElement>, id: string) => {
    event.preventDefault();
    const category = categories.find((item) => item.id === id);
    const name = editingCategoryName.trim();
    if (!category || !name || categories.some((item) => item.id !== id && item.name.toLocaleLowerCase('fr') === name.toLocaleLowerCase('fr'))) {
      setNotice('Le nom de catégorie est requis et doit être unique.');
      return;
    }
    updateAdminDemo((state) => ({ ...state, categories: state.categories.map((item) => ({ ...item, name: item.id === id ? name : item.parent === category.name ? name : item.parent })) }));
    log('Catégorie renommée', category.id, category.name, name);
    setEditingCategoryId('');
    setNotice(`Catégorie renommée en « ${name} ».`);
  };

  const saveAd = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const budget = Number(adBudget);
    if (!adTitle.trim() || !adAdvertiser.trim() || !adTarget.trim() || !Number.isFinite(budget) || budget <= 0) {
      setNotice('Complétez le titre, annonceur, lien cible et un budget valide.');
      return;
    }
    const today = new Date();
    const starts = adStarts || today.toISOString().slice(0, 10);
    const ends = adEnds || new Date(today.getTime() + 14 * 86400000).toISOString().slice(0, 10);
    if (ends < starts) {
      setNotice('La date de fin doit être égale ou postérieure à la date de début.');
      return;
    }
    if (editingAdId) {
      const current = ads.find((item) => item.id === editingAdId);
      if (!current) return;
      updateAdminDemo((state) => ({ ...state, ads: state.ads.map((item) => item.id === editingAdId ? { ...item, title: adTitle.trim(), advertiser: adAdvertiser.trim(), target: adTarget.trim(), budget, starts, ends, placement: adPlacement } : item) }));
      log('Campagne publicitaire modifiée', `${current.title} · ${current.id}`, `${current.placement} · ${money(current.budget)}`, `${adPlacement} · ${money(budget)}`);
      setNotice(`Campagne « ${adTitle.trim()} » mise à jour.`);
    } else {
      const id = `ADS-${String(Date.now()).slice(-5)}`;
      updateAdminDemo((state) => ({ ...state, ads: [{ id, title: adTitle.trim(), placement: adPlacement, advertiser: adAdvertiser.trim(), target: adTarget.trim(), budget, starts, ends, status: 'Planifié' }, ...state.ads] }));
      log('Campagne publicitaire créée', `${adTitle.trim()} · ${id}`, '—', `Planifié · ${money(budget)}`);
      setNotice('Campagne créée en mode démonstration.');
    }
    setAdTitle(''); setAdAdvertiser(''); setAdTarget(''); setAdBudget(''); setAdStarts(''); setAdEnds(''); setEditingAdId('');
  };

  const beginAdEdit = (id: string) => {
    const ad = ads.find((item) => item.id === id);
    if (!ad) return;
    setEditingAdId(ad.id); setAdTitle(ad.title); setAdAdvertiser(ad.advertiser); setAdTarget(ad.target); setAdBudget(String(ad.budget)); setAdPlacement(ad.placement); setAdStarts(ad.starts); setAdEnds(ad.ends);
  };

  const updateAdStatus = (id: string, status: 'Actif' | 'Planifié' | 'Terminé') => {
    const ad = ads.find((item) => item.id === id);
    if (!ad || ad.status === status) return;
    updateAdminDemo((current) => ({ ...current, ads: current.ads.map((item) => item.id === id ? { ...item, status } : item) }));
    log('Statut publicitaire modifié', `${ad.title} · ${id}`, ad.status, status);
    setNotice(`${ad.title} : campagne ${status.toLocaleLowerCase('fr')}.`);
  };

  const removeAd = (id: string) => {
    const ad = ads.find((item) => item.id === id);
    if (!ad || !window.confirm(`Supprimer la campagne « ${ad.title} » ?`)) return;
    updateAdminDemo((current) => ({ ...current, ads: current.ads.filter((item) => item.id !== id) }));
    log('Campagne publicitaire supprimée', `${ad.title} · ${id}`, ad.status, 'Supprimée');
    setNotice(`Campagne « ${ad.title} » supprimée.`);
  };

  return <>
    <PageHeading title="Catalogue global, promotions & publicités" subtitle="Modérez les références de toute la marketplace, organisez les catégories et pilotez les emplacements sponsorisés." />
    <MetricCards items={[
      { label: 'Références catalogue', value: String(products.length), note: 'Produits de tous les vendeurs' },
      { label: 'À modérer', value: String(products.filter((product) => product.status === 'En attente' || product.status === 'Modifications demandées').length), note: 'File de validation', tone: 'text-amber-700' },
      { label: 'Campagnes actives', value: String(ads.filter((ad) => ad.status === 'Actif').length), note: `${ads.length} campagnes enregistrées`, tone: 'text-emerald-700' },
      { label: 'Catégories', value: String(categories.length), note: 'Arborescence éditable', tone: 'text-indigo-700' },
    ]} />
    {notice && <p role="status" className="mb-4 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-xs font-semibold text-indigo-800">{notice}</p>}
    <div className="mb-4 flex flex-wrap gap-2">{(['Produits', 'Catégories', 'Publicités & promotions'] as CatalogTab[]).map((item) => <button key={item} type="button" onClick={() => { setTab(item); setNotice(''); }} className={`min-h-10 rounded-xl px-4 text-xs font-extrabold ${tab === item ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-600'}`}>{item}</button>)}</div>
    {tab === 'Produits' && <>
      {showProductForm && <form onSubmit={saveProduct} className="mb-4 grid gap-3 rounded-2xl border border-indigo-100 bg-white p-4 shadow-sm sm:grid-cols-2 xl:grid-cols-3">
        <div className="sm:col-span-2 xl:col-span-3"><h3 className="text-sm font-extrabold">{editingProductId ? 'Modifier le produit' : 'Créer une référence globale'}</h3><p className="mt-1 text-[9px] text-slate-500">Les opérations sont enregistrées dans le catalogue partagé de démonstration.</p></div>
        <label className="text-[10px] font-bold">Nom du produit<input required value={productName} onChange={(event) => setProductName(event.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs font-normal" /></label>
        {!editingProductId && <label className="text-[10px] font-bold">SKU<input required value={productSku} onChange={(event) => setProductSku(event.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs font-normal" placeholder="SKU-001" /></label>}
        {!editingProductId && <label className="text-[10px] font-bold">Vendeur<input required value={productSeller} onChange={(event) => setProductSeller(event.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs font-normal" placeholder="Nom vendeur" /></label>}
        <label className="text-[10px] font-bold">Prix de vente<input required type="number" min="1" value={productPrice} onChange={(event) => setProductPrice(event.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs font-normal" /></label>
        <label className="text-[10px] font-bold">Stock disponible<input required type="number" min="0" step="1" value={productStock} onChange={(event) => setProductStock(event.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs font-normal" /></label>
        {!editingProductId && <label className="text-[10px] font-bold">Catégorie<select value={productCategory} onChange={(event) => setProductCategory(event.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs">{categories.map((category) => <option key={category.id} value={category.name}>{category.name}</option>)}</select></label>}
        <div className="flex items-end gap-2"><button className="min-h-10 rounded-xl bg-indigo-600 px-4 text-xs font-extrabold text-white">{editingProductId ? 'Enregistrer' : 'Créer en brouillon'}</button><button type="button" onClick={() => { setShowProductForm(false); setEditingProductId(''); }} className="min-h-10 rounded-xl border border-slate-200 px-4 text-xs font-bold">Annuler</button></div>
      </form>}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between"><div><h3 className="text-sm font-extrabold">Catalogue de la plateforme</h3><p className="mt-1 text-[10px] text-slate-500">Changements appliqués au catalogue partagé vendeur/logistique.</p></div><div className="flex flex-col gap-2 sm:flex-row"><label className="relative"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><span className="sr-only">Rechercher au catalogue</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Produit, SKU, vendeur..." className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs sm:w-64" /></label><button type="button" onClick={() => { setEditingProductId(''); setProductName(''); setProductSku(''); setProductSeller(''); setProductPrice(''); setProductStock(''); setProductCategory(categories[0]?.name ?? ''); setShowProductForm((open) => !open); }} className="inline-flex min-h-9 items-center justify-center gap-1 rounded-lg bg-indigo-600 px-3 text-[10px] font-bold text-white"><Plus size={13} /> Nouveau produit</button></div></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[930px] text-left"><thead><tr className="bg-slate-50 text-[9px] uppercase tracking-wider text-slate-400"><th className="px-4 py-3">Produit</th><th className="px-4 py-3">Vendeur</th><th className="px-4 py-3">Prix / stock</th><th className="px-4 py-3">Modération</th><th className="px-4 py-3 text-right">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{filteredProducts.map((product) => <tr key={product.id} className="text-xs"><td className="px-4 py-4"><strong>{product.name}</strong><span className="mt-1 block font-mono text-[9px] text-slate-400">{product.sku} · {product.category}</span>{product.moderationNote && <span className="mt-1 block max-w-xs text-[9px] text-amber-800">{product.moderationNote}</span>}</td><td className="px-4 py-4 text-slate-600">{product.seller}</td><td className="px-4 py-4"><strong>{money(product.price)}</strong><span className="mt-1 block text-[9px] text-slate-500">{product.stock} en stock</span></td><td className="px-4 py-4"><select aria-label={`Statut de modération ${product.name}`} value={product.status} onChange={(event) => changeProductStatus(product.id, event.target.value as typeof productStatuses[number])} className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[10px] font-bold">{productStatuses.map((status) => <option key={status}>{status}</option>)}</select></td><td className="px-4 py-4"><div className="flex justify-end gap-1.5"><button type="button" aria-pressed={Boolean(product.featured)} onClick={() => toggleFeatured(product.id)} aria-label={`${product.featured ? 'Retirer la mise en avant' : 'Mettre en avant'} ${product.name}`} className={`grid h-9 w-9 place-items-center rounded-lg border ${product.featured ? 'border-amber-200 bg-amber-50 text-amber-800' : 'border-slate-200 text-slate-600'}`}><Star size={13} fill={product.featured ? 'currentColor' : 'none'} /></button><button type="button" onClick={() => beginProductEdit(product.id)} aria-label={`Modifier ${product.name}`} className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:text-indigo-700"><Pencil size={13} /></button><button type="button" onClick={() => deleteProduct(product.id)} aria-label={`Supprimer ${product.name}`} className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:border-rose-200 hover:text-rose-700"><Trash2 size={13} /></button></div></td></tr>)}</tbody></table>{filteredProducts.length === 0 && <p className="p-8 text-center text-xs text-slate-500">Aucun produit trouvé.</p>}</div>
      </section>
    </>}
    {tab === 'Catégories' && <div className="grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(280px,.9fr)]">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center gap-2"><Tags size={17} className="text-indigo-600" /><h3 className="text-sm font-extrabold">Arborescence des catégories</h3></div><div className="mt-4 space-y-2">{categories.map((category) => <div key={category.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 p-3"><span className="text-slate-300">{category.parent === 'Racine' ? '●' : '↳'}</span>{editingCategoryId === category.id ? <form onSubmit={(event) => saveCategoryName(event, category.id)} className="flex min-w-0 flex-1 gap-2"><input autoFocus required value={editingCategoryName} onChange={(event) => setEditingCategoryName(event.target.value)} className="min-w-0 flex-1 rounded-lg border border-slate-200 px-2.5 py-2 text-xs" /><button className="rounded-lg bg-indigo-600 px-3 text-[9px] font-bold text-white">Enregistrer</button><button type="button" onClick={() => setEditingCategoryId('')} className="rounded-lg border border-slate-200 px-3 text-[9px] font-bold">Annuler</button></form> : <span className="min-w-0 flex-1"><strong className="block text-xs">{category.name}</strong><span className="text-[9px] text-slate-400">{category.parent === 'Racine' ? 'Catégorie principale' : `Sous-catégorie de ${category.parent}`}</span></span>}<button type="button" aria-label={`Renommer ${category.name}`} onClick={() => { setEditingCategoryId(category.id); setEditingCategoryName(category.name); }} className="rounded-lg p-2 text-slate-400 hover:bg-indigo-50 hover:text-indigo-700"><Pencil size={14} /></button><button type="button" aria-label={`Supprimer ${category.name}`} onClick={() => removeCategory(category.id)} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-700"><Trash2 size={14} /></button></div>)}</div></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h3 className="text-sm font-extrabold">Créer une catégorie</h3><p className="mt-1 text-[10px] text-slate-500">L’ajout reste local à cette maquette.</p><form onSubmit={addCategory} className="mt-4 space-y-3"><label className="block text-xs font-bold">Nom<input required value={categoryName} onChange={(event) => setCategoryName(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal" placeholder="Ex. Sports & loisirs" /></label><label className="block text-xs font-bold">Catégorie parente<select value={categoryParent} onChange={(event) => setCategoryParent(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs">{['Racine', ...categories.map((category) => category.name)].map((parent) => <option key={parent}>{parent}</option>)}</select></label><button className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-xs font-extrabold text-white"><Plus size={14} /> Ajouter à l’arborescence</button></form></section>
    </div>}
    {tab === 'Publicités & promotions' && <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(280px,.8fr)]">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="border-b border-slate-100 p-4"><div className="flex items-center gap-2"><Megaphone size={17} className="text-indigo-600" /><h3 className="text-sm font-extrabold">Campagnes et emplacements sponsorisés</h3></div></div><div className="divide-y divide-slate-100">{ads.map((ad) => <article key={ad.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-700"><PackageCheck size={18} /></span><div className="min-w-0 flex-1"><p className="truncate text-xs font-extrabold">{ad.title}</p><p className="mt-1 text-[9px] text-slate-500">{ad.placement} · {ad.advertiser} · {money(ad.budget)}</p><p className="mt-1 truncate text-[9px] text-slate-400">{ad.starts} → {ad.ends} · {ad.target}</p></div><div className="flex items-center gap-2"><select aria-label={`Statut de ${ad.title}`} value={ad.status} onChange={(event) => updateAdStatus(ad.id, event.target.value as typeof ad.status)} className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-[9px] font-bold"><option>Actif</option><option>Planifié</option><option>Terminé</option></select><button type="button" onClick={() => beginAdEdit(ad.id)} aria-label={`Modifier ${ad.title}`} className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:text-indigo-700"><Pencil size={14} /></button><button type="button" onClick={() => removeAd(ad.id)} aria-label={`Supprimer ${ad.title}`} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-700"><Trash2 size={14} /></button></div></article>)}</div>{ads.length === 0 && <p className="p-8 text-center text-xs text-slate-500">Aucune campagne enregistrée.</p>}</section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h3 className="text-sm font-extrabold">{editingAdId ? 'Modifier la campagne' : 'Créer une campagne'}</h3><p className="mt-1 text-[10px] text-slate-500">Bannière, pop-up ou placement produit sponsorisé.</p><form onSubmit={saveAd} className="mt-4 space-y-3"><label className="block text-xs font-bold">Titre<input required value={adTitle} onChange={(event) => setAdTitle(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-normal" placeholder="Campagne de décembre" /></label><label className="block text-xs font-bold">Emplacement<select value={adPlacement} onChange={(event) => setAdPlacement(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs"><option>Bannière accueil</option><option>Produit sponsorisé</option><option>Pop-up promotionnel</option></select></label><label className="block text-xs font-bold">Vendeur / annonceur<input required value={adAdvertiser} onChange={(event) => setAdAdvertiser(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-normal" placeholder="Nom de l’annonceur" /></label><label className="block text-xs font-bold">Lien cible<input required value={adTarget} onChange={(event) => setAdTarget(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-normal" placeholder="/promotions/..." /></label><label className="block text-xs font-bold">Budget (FCFA)<input required type="number" min="1" value={adBudget} onChange={(event) => setAdBudget(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-normal" placeholder="75000" /></label><div className="grid grid-cols-2 gap-2"><label className="text-[9px] font-bold">Début<input type="date" value={adStarts} onChange={(event) => setAdStarts(event.target.value)} className="mt-1 block w-full rounded-lg border border-slate-200 px-2 py-2 text-[10px]" /></label><label className="text-[9px] font-bold">Fin<input type="date" value={adEnds} onChange={(event) => setAdEnds(event.target.value)} className="mt-1 block w-full rounded-lg border border-slate-200 px-2 py-2 text-[10px]" /></label></div><div className="flex gap-2"><button className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-xs font-extrabold text-white"><Plus size={14} /> {editingAdId ? 'Enregistrer la campagne' : 'Planifier la campagne'}</button>{editingAdId && <button type="button" onClick={() => { setEditingAdId(''); setAdTitle(''); setAdAdvertiser(''); setAdTarget(''); setAdBudget(''); setAdStarts(''); setAdEnds(''); }} className="min-h-11 rounded-xl border border-slate-200 px-3 text-xs font-bold">Annuler</button>}</div></form></section>
    </div>}
  </>;
}
