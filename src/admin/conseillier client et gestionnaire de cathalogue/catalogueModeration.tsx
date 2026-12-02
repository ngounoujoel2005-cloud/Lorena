import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, ImagePlus, Plus, Search, X } from 'lucide-react';
import { CATEGORIES_META, PRODUCTS } from '../../user/data/catalog';
import type { CategorySlug } from '../../user/types/store';
import { MetricCards, PageHeading } from '../shared/adminPages';
import { recordAdvisorActivity } from '../shared/advisorActivityStore';
import { updateMarketplaceDemo, useMarketplaceDemo, type SharedProduct } from '../shared/marketplaceDemoStore';

type CatalogStatus = SharedProduct['status'];
interface CatalogItem {
  id: string;
  name: string;
  sku: string;
  category: CategorySlug;
  price: number;
  promoPrice: number | null;
  stock: number;
  status: CatalogStatus;
  seller?: string;
  description: string;
  images: string[];
  variants: string[];
  condition: NonNullable<SharedProduct['condition']>;
  authenticity: NonNullable<SharedProduct['authenticity']>;
  brand: string;
  gender: NonNullable<SharedProduct['gender']>;
  parentCategory: string;
  visibility: NonNullable<SharedProduct['visibility']>;
  publishDate: string;
  sellingType: NonNullable<SharedProduct['sellingType']>;
  weight: number;
  packageLength: number;
  packageWidth: number;
  packageHeight: number;
  discountValue: number;
  discountType: NonNullable<SharedProduct['discountType']>;
  pageTitle: string;
  metaDescription: string;
}
type CatalogDraft = Omit<CatalogItem, 'id'> & { id?: string };

const initialItems: CatalogItem[] = PRODUCTS.slice(0, 9).map((product, index) => ({
  id: product.id,
  name: product.nameFr,
  sku: product.sku,
  category: product.category,
  price: product.price,
  promoPrice: product.oldPrice ?? null,
  stock: product.stockQty,
  status: index === 7 ? 'Brouillon' : 'Publié',
  description: product.descriptionFr,
  images: [product.image],
  variants: product.variants.map((variant) => variant.labelFr),
  condition: 'Neuf scellé',
  authenticity: 'Original',
  brand: '',
  gender: 'Unisexe',
  parentCategory: '',
  visibility: 'Publié',
  publishDate: '',
  sellingType: 'En ligne',
  weight: 0,
  packageLength: 0,
  packageWidth: 0,
  packageHeight: 0,
  discountValue: 0,
  discountType: 'Pourcentage',
  pageTitle: product.nameFr,
  metaDescription: product.descriptionFr,
}));

const blankDraft: CatalogDraft = {
  name: '',
  sku: '',
  category: 'electronique',
  price: 0,
  promoPrice: null,
  stock: 0,
  status: 'Brouillon',
  description: '',
  images: [],
  variants: [],
  condition: 'Neuf scellé',
  authenticity: 'Original',
  brand: '',
  gender: 'Unisexe',
  parentCategory: '',
  visibility: 'Publié',
  publishDate: '',
  sellingType: 'En ligne',
  weight: 0,
  packageLength: 0,
  packageWidth: 0,
  packageHeight: 0,
  discountValue: 0,
  discountType: 'Pourcentage',
  pageTitle: '',
  metaDescription: '',
};
const inputClass = 'mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-indigo-400';
const money = (value: number) => `${new Intl.NumberFormat('fr-FR').format(value)} FCFA`;

function readImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Format d’image non pris en charge.'));
    reader.onerror = () => reject(new Error(`Impossible de lire ${file.name}.`));
    reader.readAsDataURL(file);
  });
}

export function CatalogueModerationPage() {
  const { products: sharedProducts } = useMarketplaceDemo();
  const [items, setItems] = useState(initialItems);
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Toutes les catégories');
  const [statusFilter, setStatusFilter] = useState('Tous les statuts');
  const [stockFilter, setStockFilter] = useState('Tous les stocks');
  const [sortBy, setSortBy] = useState('name');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editing, setEditing] = useState<CatalogDraft | null>(null);
  const [variantInput, setVariantInput] = useState('');
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState('');
  const descriptionRef = useRef<HTMLTextAreaElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const formScrollRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!editing) return;
    requestAnimationFrame(() => {
      dialogRef.current?.focus({ preventScroll: true });
      formScrollRef.current?.scrollTo(0, 0);
    });
  }, [Boolean(editing)]);

  useEffect(() => {
    setItems((current) => sharedProducts.map((product) => {
      const existing = current.find((item) => item.id === product.id) ?? initialItems.find((item) => item.id === product.id);
      return {
        ...(existing ?? { description: '', images: [], variants: [], promoPrice: null }),
        ...product,
        promoPrice: product.comparePrice ?? existing?.promoPrice ?? null,
        images: product.images ?? (product.image ? [product.image] : existing?.images ?? []),
        variants: product.variants ?? existing?.variants ?? [],
        condition: product.condition ?? existing?.condition ?? 'Neuf scellé',
        authenticity: product.authenticity ?? existing?.authenticity ?? 'Original',
        brand: product.brand ?? existing?.brand ?? '',
        gender: product.gender ?? existing?.gender ?? 'Unisexe',
        parentCategory: product.parentCategory ?? existing?.parentCategory ?? '',
        visibility: product.visibility ?? existing?.visibility ?? (product.status === 'Masqué' ? 'Masqué' : product.status === 'Publié' ? 'Publié' : 'Masqué'),
        publishDate: product.publishDate ?? existing?.publishDate ?? '',
        sellingType: product.sellingType ?? existing?.sellingType ?? 'En ligne',
        weight: product.weight ?? existing?.weight ?? 0,
        packageLength: product.packageLength ?? existing?.packageLength ?? 0,
        packageWidth: product.packageWidth ?? existing?.packageWidth ?? 0,
        packageHeight: product.packageHeight ?? existing?.packageHeight ?? 0,
        discountValue: product.discountValue ?? existing?.discountValue ?? 0,
        discountType: product.discountType ?? existing?.discountType ?? 'Pourcentage',
        pageTitle: product.pageTitle ?? existing?.pageTitle ?? '',
        metaDescription: product.metaDescription ?? existing?.metaDescription ?? '',
        category: product.category as CategorySlug,
        seller: product.seller,
      };
    }));
  }, [sharedProducts]);

  const filteredItems = useMemo(() => items.filter((item) => {
    const matchesText = `${item.name} ${item.sku}`.toLocaleLowerCase('fr').includes(query.trim().toLocaleLowerCase('fr'));
    const matchesCategory = categoryFilter === 'Toutes les catégories' || item.category === categoryFilter;
    const matchesStatus = statusFilter === 'Tous les statuts' || item.status === statusFilter;
    const matchesStock = stockFilter === 'Tous les stocks' || (stockFilter === 'Rupture' ? item.stock === 0 : stockFilter === 'Stock faible' ? item.stock > 0 && item.stock <= 5 : item.stock > 5);
    return matchesText && matchesCategory && matchesStatus && matchesStock;
  }).sort((a, b) => sortBy === 'stock' ? a.stock - b.stock : sortBy === 'price' ? a.price - b.price : a.name.localeCompare(b.name, 'fr')), [categoryFilter, items, query, sortBy, statusFilter, stockFilter]);
  const pageSize = 20;
  const pageCount = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const paginatedItems = filteredItems.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => {
    setPage(1);
  }, [categoryFilter, query, sortBy, statusFilter, stockFilter]);

  useEffect(() => {
    setPage((current) => Math.min(current, pageCount));
  }, [pageCount]);

  const toggleSelected = (id: string) => setSelectedIds((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  const saveItem = (mode: 'save' | 'draft' | 'schedule' | 'publish' = 'save') => {
    if (!editing || !editing.name.trim() || !editing.sku.trim() || !Number.isFinite(editing.price) || editing.price <= 0 || !Number.isInteger(editing.stock) || editing.stock < 0 || (editing.promoPrice !== null && (!Number.isFinite(editing.promoPrice) || editing.promoPrice <= editing.price))) {
      setNotice('Renseignez le titre, le SKU, un prix positif et un prix barré supérieur au prix courant.');
      return;
    }
    if (items.some((item) => item.sku.toLocaleLowerCase('fr') === editing.sku.trim().toLocaleLowerCase('fr') && item.id !== editing.id)) {
      setNotice('Ce SKU existe déjà dans le catalogue. Choisissez une référence unique.');
      return;
    }
    if ([editing.weight, editing.packageLength, editing.packageWidth, editing.packageHeight, editing.discountValue].some((value) => !Number.isFinite(value) || value < 0)) {
      setNotice('Le poids, les dimensions et la remise doivent être des valeurs positives ou nulles.');
      return;
    }
    if (editing.discountType === 'Pourcentage' && editing.discountValue > 100) {
      setNotice('La remise en pourcentage ne peut pas dépasser 100 %.');
      return;
    }
    if (mode === 'schedule' && (!editing.publishDate || editing.publishDate < new Date().toISOString().slice(0, 10))) {
      setNotice('Choisissez une date de publication future pour planifier ce produit.');
      return;
    }
    const visibility = mode === 'draft' ? 'Masqué' : mode === 'schedule' ? 'Planifié' : mode === 'publish' ? 'Publié' : editing.visibility;
    const status: CatalogStatus = mode === 'draft' ? 'Brouillon' : mode === 'schedule' ? 'En attente' : mode === 'publish' ? 'Publié' : visibility === 'Masqué' ? 'Masqué' : visibility === 'Planifié' ? 'En attente' : editing.status;
    const savedDraft = { ...editing, visibility, status };
    if (editing.id) {
      setItems((current) => current.map((item) => item.id === editing.id ? { ...savedDraft, id: editing.id! } : item));
      updateMarketplaceDemo((current) => ({
        ...current,
        products: current.products.map((product) => product.id === editing.id ? { ...product, name: savedDraft.name, sku: savedDraft.sku, category: savedDraft.category, price: savedDraft.price, comparePrice: savedDraft.promoPrice ?? undefined, stock: savedDraft.stock, status: savedDraft.status, description: savedDraft.description, image: savedDraft.images[0], images: savedDraft.images, variants: savedDraft.variants, condition: savedDraft.condition, authenticity: savedDraft.authenticity, brand: savedDraft.brand, gender: savedDraft.gender, parentCategory: savedDraft.parentCategory, visibility: savedDraft.visibility, publishDate: savedDraft.publishDate || undefined, sellingType: savedDraft.sellingType, weight: savedDraft.weight, packageLength: savedDraft.packageLength, packageWidth: savedDraft.packageWidth, packageHeight: savedDraft.packageHeight, discountValue: savedDraft.discountValue, discountType: savedDraft.discountType, pageTitle: savedDraft.pageTitle, metaDescription: savedDraft.metaDescription } : product),
      }));
      setNotice(`${savedDraft.name} modifié localement.`);
      recordAdvisorActivity('Produit modifié', `${savedDraft.name} · ${savedDraft.sku}`);
    } else {
      const newItem: CatalogItem = { ...savedDraft, id: `demo-${Date.now()}` };
      setItems((current) => [newItem, ...current]);
      updateMarketplaceDemo((current) => ({
        ...current,
        products: [{ id: newItem.id, name: newItem.name, sku: newItem.sku, category: newItem.category, price: newItem.price, comparePrice: newItem.promoPrice ?? undefined, stock: newItem.stock, status: newItem.status, seller: 'Lorena Market', description: newItem.description, image: newItem.images[0], images: newItem.images, variants: newItem.variants, condition: newItem.condition, authenticity: newItem.authenticity, brand: newItem.brand, gender: newItem.gender, parentCategory: newItem.parentCategory, visibility: newItem.visibility, publishDate: newItem.publishDate || undefined, sellingType: newItem.sellingType, weight: newItem.weight, packageLength: newItem.packageLength, packageWidth: newItem.packageWidth, packageHeight: newItem.packageHeight, discountValue: newItem.discountValue, discountType: newItem.discountType, pageTitle: newItem.pageTitle, metaDescription: newItem.metaDescription }, ...current.products],
      }));
      setNotice(`${newItem.name} ajouté au catalogue de démonstration.`);
      recordAdvisorActivity('Produit ajouté au catalogue', `${newItem.name} · ${newItem.sku}`);
    }
    setEditing(null);
  };
  const bulkUpdate = (status: CatalogStatus) => {
    setItems((current) => current.map((item) => selectedIds.includes(item.id) ? { ...item, status } : item));
    updateMarketplaceDemo((current) => ({
      ...current,
      products: current.products.map((product) => selectedIds.includes(product.id) ? { ...product, status } : product),
    }));
    setNotice(`${selectedIds.length} fiche(s) mises à jour localement.`);
    recordAdvisorActivity('Modération catalogue groupée', `${selectedIds.length} produit(s) · statut ${status}`);
    setSelectedIds([]);
  };
  const addImages = async (files: FileList | null) => {
    if (!files || !editing) return;
    try {
      const selectedFiles = Array.from(files);
      if (selectedFiles.some((file) => !file.type.startsWith('image/'))) {
        setNotice('Sélectionnez uniquement des fichiers image.');
        return;
      }
      if (selectedFiles.some((file) => file.size > 2 * 1024 * 1024)) {
        setNotice('Chaque image doit faire moins de 2 Mo.');
        return;
      }
      const images = await Promise.all(selectedFiles.map(readImage));
      setEditing((current) => current ? { ...current, images: [...current.images, ...images] } : current);
      setNotice(`${images.length} aperçu(s) ajouté(s) à la fiche.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Erreur lors de la lecture des images.');
    }
  };
  const importDescription = async (file?: File) => {
    if (!file || !editing) return;
    if (file.size > 512 * 1024) {
      setNotice('Le fichier texte dépasse 512 Ko.');
      return;
    }
    try {
      const description = await file.text();
      setEditing((current) => current ? { ...current, description } : current);
      setNotice(`Description importée depuis ${file.name}.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Impossible de lire ce fichier texte.');
    }
  };
  const formatDescription = (prefix: string, suffix = '') => {
    const textarea = descriptionRef.current;
    const value = editing?.description ?? '';
    const start = textarea?.selectionStart ?? value.length;
    const end = textarea?.selectionEnd ?? value.length;
    const selected = value.slice(start, end);
    const replacement = `${prefix}${selected}${suffix}`;
    const nextDescription = `${value.slice(0, start)}${replacement}${value.slice(end)}`;
    setEditing((current) => current ? { ...current, description: nextDescription } : current);
    requestAnimationFrame(() => {
      textarea?.focus();
      const cursor = start + prefix.length + selected.length;
      textarea?.setSelectionRange(cursor, cursor);
    });
  };

  return <>
    <PageHeading title="Catalogue produits" subtitle="Recherchez, filtrez et modérez les fiches du catalogue. Les changements et les actions groupées restent locaux à cette maquette." action={<button type="button" onClick={() => { setEditing({ ...blankDraft, images: [], variants: [] }); setNotice(''); }} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white"><Plus size={15} />Ajouter un produit</button>} />
    <MetricCards items={[
      {label: 'Produits visibles', value: String(items.length), note: 'Catalogue partagé avec la Logistique'},
      { label: 'Publiés', value: String(items.filter((item) => item.status === 'Publié').length), note: 'Actifs en boutique', tone: 'text-emerald-700' },
      { label: 'Stock faible', value: String(items.filter((item) => item.stock > 0 && item.stock <= 5).length), note: '5 unités ou moins', tone: 'text-amber-700' },
      { label: 'Ruptures', value: String(items.filter((item) => item.stock === 0).length), note: 'Réapprovisionnement', tone: 'text-rose-700' },
    ]} />
    {notice && <p role="status" className="mb-4 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-xs font-semibold text-indigo-800">{notice}</p>}
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="space-y-3 border-b border-slate-100 p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between"><div><h3 className="text-sm font-extrabold">Inventaire catalogue</h3><p className="mt-1 text-[10px] text-slate-400">{filteredItems.length} résultat(s) · sélectionnés : {selectedIds.length}</p></div><label className="relative block"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><span className="sr-only">Rechercher un produit ou SKU</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nom ou SKU..." className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs md:w-64" /></label></div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4"><label className="text-[9px] font-bold text-slate-500">Catégorie<select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className={inputClass}><option>Toutes les catégories</option>{CATEGORIES_META.map((category) => <option key={category.slug} value={category.slug}>{category.labelFr}</option>)}</select></label><label className="text-[9px] font-bold text-slate-500">Statut<select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className={inputClass}><option>Tous les statuts</option><option>Publié</option><option>Brouillon</option><option>En attente</option><option>Modifications demandées</option><option>Rejeté</option><option>Masqué</option></select></label><label className="text-[9px] font-bold text-slate-500">Niveau de stock<select value={stockFilter} onChange={(event) => setStockFilter(event.target.value)} className={inputClass}><option>Tous les stocks</option><option>Stock faible</option><option>Rupture</option><option>Disponible</option></select></label><label className="text-[9px] font-bold text-slate-500">Trier par<select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className={inputClass}><option value="name">Nom</option><option value="stock">Stock croissant</option><option value="price">Prix croissant</option></select></label></div>
        {selectedIds.length > 0 && <div className="flex flex-wrap gap-2 rounded-xl bg-indigo-50 p-3"><span className="mr-auto self-center text-[10px] font-bold text-indigo-900">{selectedIds.length} produit(s) sélectionné(s)</span><button type="button" onClick={() => bulkUpdate('Publié')} className="rounded-lg bg-white px-3 py-2 text-[10px] font-bold text-indigo-700">Publier la sélection</button><button type="button" onClick={() => bulkUpdate('Brouillon')} className="rounded-lg bg-white px-3 py-2 text-[10px] font-bold text-slate-700">Mettre en brouillon</button></div>}
      </div>
      <div className="overflow-x-auto"><table className="w-full min-w-[850px] text-left text-xs"><thead className="bg-slate-50 text-[10px] uppercase text-slate-400"><tr><th className="px-4 py-3"><span className="sr-only">Sélection</span></th><th className="px-4 py-3">Produit</th><th className="px-4 py-3">Vendeur</th><th className="px-4 py-3">Catégorie</th><th className="px-4 py-3">Prix</th><th className="px-4 py-3">Stock</th><th className="px-4 py-3">Statut</th><th className="px-4 py-3"></th></tr></thead><tbody className="divide-y divide-slate-100">{paginatedItems.map((item) => <tr key={item.id} className="hover:bg-slate-50/60"><td className="px-4 py-3"><input type="checkbox" checked={selectedIds.includes(item.id)} onChange={() => toggleSelected(item.id)} aria-label={`Sélectionner ${item.name}`} className="accent-indigo-600" /></td><td className="px-4 py-3"><div className="flex items-center gap-3"><img src={item.images[0]} alt="" className="h-11 w-11 rounded-lg bg-slate-100 object-contain p-1" /><div><p className="font-bold">{item.name}</p><p className="mt-1 font-mono text-[9px] text-slate-400">{item.sku}</p></div></div></td><td className="px-4 py-3">{item.seller ?? 'Lorena Market'}</td><td className="px-4 py-3">{CATEGORIES_META.find((category) => category.slug === item.category)?.labelFr ?? item.category}</td><td className="px-4 py-3 font-semibold">{money(item.price)}{item.promoPrice && <><span className="ml-1 text-[9px] text-slate-400 line-through">{money(item.promoPrice)}</span><span className="ml-1 rounded bg-rose-50 px-1 py-0.5 text-[8px] font-bold text-rose-700">Promo</span></>}</td><td className="px-4 py-3"><span className={item.stock === 0 ? 'font-bold text-rose-700' : item.stock <= 5 ? 'font-bold text-amber-700' : ''}>{item.stock} unités</span>{item.stock === 0 ? <span className="mt-1 block text-[9px] text-rose-600">Rupture</span> : item.stock <= 5 && <span className="mt-1 block text-[9px] text-amber-700">Stock faible</span>}</td><td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-[9px] font-bold ${item.status === 'Publié' ? 'bg-emerald-50 text-emerald-700' : item.status === 'En attente' ? 'bg-amber-50 text-amber-800' : 'bg-slate-100 text-slate-600'}`}>{item.status}</span></td><td className="px-4 py-3 text-right"><button type="button" onClick={() => { setEditing({ ...item, images: [...item.images], variants: [...item.variants] }); setNotice(''); }} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold hover:border-indigo-200">Modifier</button></td></tr>)}</tbody></table>{filteredItems.length === 0 && <p className="p-10 text-center text-xs text-slate-500">Aucun produit ne correspond à ces filtres.</p>}</div>
      <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-3 sm:flex-row sm:items-center"><p className="mr-auto text-[10px] text-slate-500">Affichage de {filteredItems.length === 0 ? 0 : (page - 1) * pageSize + 1} à {Math.min(page * pageSize, filteredItems.length)} sur {filteredItems.length} produit(s) · 20 par page</p><div className="flex items-center gap-2"><button type="button" disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))} className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-[10px] font-bold disabled:opacity-40"><ChevronLeft size={13} />Précédent</button><span className="text-[10px] font-bold">{page} / {pageCount}</span><button type="button" disabled={page >= pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))} className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-[10px] font-bold disabled:opacity-40">Suivant<ChevronRight size={13} /></button></div></div>
    </section>
    {editing && <div role="presentation" className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/55 p-2 sm:p-5" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditing(null); }}>
      <section ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="catalog-drawer-title" className="flex max-h-[96vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-slate-50 shadow-2xl outline-none">
        <header className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4 sm:px-7"><div><p className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600">Catalogue Lorena · Fiche produit</p><h2 id="catalog-drawer-title" className="mt-1 text-lg font-black sm:text-xl">{editing.id ? 'Modifier le produit' : 'Ajouter un produit'}</h2></div><div className="flex items-center gap-2">{editing.id && <button type="button" onClick={() => setEditing({ ...editing, id: undefined, sku: `${editing.sku}-COPIE` })} className="hidden rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold sm:inline-flex">Dupliquer</button>}<button type="button" onClick={() => setEditing(null)} aria-label="Fermer le formulaire" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={18} /></button></div></header>
        <form ref={formScrollRef} onSubmit={(event) => { event.preventDefault(); saveItem('publish'); }} className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
          {notice && <p role="status" className="mb-4 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-xs font-semibold text-indigo-800">{notice}</p>}
          <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(300px,.8fr)]">
            <div className="space-y-4">
              <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                <h3 className="text-sm font-extrabold">Informations générales</h3>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <label className="text-[10px] font-bold text-slate-600">Marque<input value={editing.brand} onChange={(event) => setEditing({ ...editing, brand: event.target.value })} placeholder="Ex. Samsung, Apple..." className={inputClass} /></label>
                  <label className="text-[10px] font-bold text-slate-600">Genre<select value={editing.gender} onChange={(event) => setEditing({ ...editing, gender: event.target.value as CatalogItem['gender'] })} className={inputClass}><option>Unisexe</option><option>Homme</option><option>Femme</option></select></label>
                  <label className="text-[10px] font-bold text-slate-600">Catégorie<select value={editing.category} onChange={(event) => setEditing({ ...editing, category: event.target.value as CategorySlug })} className={inputClass}>{CATEGORIES_META.map((category) => <option key={category.slug} value={category.slug}>{category.labelFr}</option>)}</select></label>
                  <label className="text-[10px] font-bold text-slate-600">Catégorie parente<select value={editing.parentCategory} onChange={(event) => setEditing({ ...editing, parentCategory: event.target.value })} className={inputClass}><option value="">Rayon principal</option>{CATEGORIES_META.map((category) => <option key={category.slug} value={category.slug}>{category.labelFr}</option>)}</select></label>
                  <label className="text-[10px] font-bold text-slate-600 sm:col-span-2">Nom du produit<input required value={editing.name} onChange={(event) => setEditing({ ...editing, name: event.target.value })} placeholder="Nom affiché dans le catalogue" className={inputClass} /></label>
                  <div className="sm:col-span-2">
                    <div className="flex flex-wrap items-center justify-between gap-2"><label htmlFor="catalog-description" className="text-[10px] font-bold text-slate-600">Description détaillée</label><label className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 px-2 py-1.5 text-[9px] font-bold text-indigo-700">Importer .txt<input type="file" accept=".txt,text/plain" className="sr-only" onChange={(event) => { void importDescription(event.target.files?.[0]); event.target.value = ''; }} /></label></div>
                    <div className="mt-1.5 flex flex-wrap gap-1 rounded-t-lg border border-b-0 border-slate-200 bg-slate-50 p-1.5"><button type="button" onClick={() => formatDescription('**', '**')} aria-label="Mettre en gras" className="h-7 min-w-8 rounded px-2 text-xs font-black hover:bg-white">B</button><button type="button" onClick={() => formatDescription('*', '*')} aria-label="Mettre en italique" className="h-7 min-w-8 rounded px-2 text-xs italic hover:bg-white">I</button><button type="button" onClick={() => formatDescription('## ')} aria-label="Insérer un titre" className="h-7 rounded px-2 text-[10px] font-bold hover:bg-white">H2</button><button type="button" onClick={() => formatDescription('• ')} aria-label="Insérer une puce" className="h-7 rounded px-2 text-xs hover:bg-white">• Liste</button></div>
                    <textarea id="catalog-description" ref={descriptionRef} rows={7} value={editing.description} onChange={(event) => setEditing({ ...editing, description: event.target.value })} placeholder="Décrivez les caractéristiques, le contenu de la boîte et la garantie..." className="w-full resize-y rounded-b-lg border border-slate-200 px-3 py-3 text-xs leading-5 outline-none focus:border-indigo-400" />
                  </div>
                </div>
              </section>
              <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2"><h3 className="text-sm font-extrabold">Prix & inventaire</h3><span className="text-[9px] text-slate-400">Montants en FCFA</span></div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <label className="text-[10px] font-bold text-slate-600">Prix de vente<input required type="number" min="1" value={editing.price || ''} onChange={(event) => setEditing({ ...editing, price: Number(event.target.value) })} className={inputClass} /></label>
                  <label className="text-[10px] font-bold text-slate-600">Prix comparatif / barré<input type="number" min="0" value={editing.promoPrice ?? ''} onChange={(event) => setEditing({ ...editing, promoPrice: event.target.value ? Number(event.target.value) : null })} className={inputClass} /></label>
                  <label className="text-[10px] font-bold text-slate-600">Remise<input type="number" min="0" value={editing.discountValue || ''} onChange={(event) => setEditing({ ...editing, discountValue: Number(event.target.value) })} className={inputClass} /></label>
                  <label className="text-[10px] font-bold text-slate-600">Type de remise<select value={editing.discountType} onChange={(event) => setEditing({ ...editing, discountType: event.target.value as CatalogItem['discountType'] })} className={inputClass}><option>Pourcentage</option><option>Montant fixe</option></select></label>
                  <label className="text-[10px] font-bold text-slate-600">Quantité en stock<input required type="number" min="0" value={editing.stock} onChange={(event) => setEditing({ ...editing, stock: Number(event.target.value) })} className={inputClass} /></label>
                  <label className="text-[10px] font-bold text-slate-600">SKU / référence<input required value={editing.sku} onChange={(event) => setEditing({ ...editing, sku: event.target.value.toUpperCase() })} placeholder="Ex. LOR-ART-001" className={inputClass} /></label>
                </div>
              </section>
              <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                <h3 className="text-sm font-extrabold">Variantes & type de vente</h3>
                <div className="mt-4"><p className="text-[10px] font-bold text-slate-600">Tailles, couleurs, capacité ou autres attributs</p><div className="mt-2 flex gap-2"><input value={variantInput} onChange={(event) => setVariantInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); if (variantInput.trim()) { setEditing({ ...editing, variants: [...editing.variants, variantInput.trim()] }); setVariantInput(''); } } }} placeholder="Ex. Noir, 256 Go, taille M..." className={`min-w-0 flex-1 ${inputClass}`} /><button type="button" onClick={() => { if (variantInput.trim()) { setEditing({ ...editing, variants: [...editing.variants, variantInput.trim()] }); setVariantInput(''); } }} className="mt-1.5 inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 text-[10px] font-bold"><Plus size={13} />Ajouter</button></div><div className="mt-2 flex flex-wrap gap-2">{editing.variants.map((variant, index) => <span key={`${variant}-${index}`} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[9px]">{variant}<button type="button" onClick={() => setEditing({ ...editing, variants: editing.variants.filter((_, i) => i !== index) })} aria-label={`Retirer ${variant}`}><X size={11} /></button></span>)}</div></div>
                <div className="mt-4 border-t border-slate-100 pt-4"><p className="text-[10px] font-bold text-slate-600">Canal de vente</p><div className="mt-2 grid gap-2 sm:grid-cols-3">{(['En magasin', 'En ligne', 'En magasin et en ligne'] as const).map((value) => <label key={value} className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-[9px] ${editing.sellingType === value ? 'border-indigo-300 bg-indigo-50 text-indigo-800' : 'border-slate-200 text-slate-600'}`}><input type="radio" name="selling-type" checked={editing.sellingType === value} onChange={() => setEditing({ ...editing, sellingType: value })} className="accent-indigo-600" />{value}</label>)}</div></div>
              </section>
              <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"><h3 className="text-sm font-extrabold">Référencement</h3><div className="mt-4 space-y-3"><label className="block text-[10px] font-bold text-slate-600">Titre de page<input value={editing.pageTitle} onChange={(event) => setEditing({ ...editing, pageTitle: event.target.value })} className={inputClass} /></label><label className="block text-[10px] font-bold text-slate-600">Méta-description<textarea rows={3} value={editing.metaDescription} onChange={(event) => setEditing({ ...editing, metaDescription: event.target.value })} className={inputClass} /></label></div></section>
            </div>
            <aside className="space-y-4">
              <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"><h3 className="text-sm font-extrabold">Visibilité</h3><div className="mt-3 space-y-2">{(['Publié', 'Planifié', 'Masqué'] as const).map((value) => <label key={value} className="flex cursor-pointer items-center gap-2 text-[10px] font-semibold text-slate-700"><input type="radio" name="product-visibility" checked={editing.visibility === value} onChange={() => setEditing({ ...editing, visibility: value })} className="accent-indigo-600" />{value === 'Publié' ? 'Publié maintenant' : value}</label>)}</div>{editing.visibility === 'Planifié' && <label className="mt-3 block text-[10px] font-bold text-slate-600">Date de publication<input type="date" value={editing.publishDate} onChange={(event) => setEditing({ ...editing, publishDate: event.target.value })} className={inputClass} /></label>}<label className="mt-3 block text-[10px] font-bold text-slate-600">Statut de modération<select value={editing.status} onChange={(event) => setEditing({ ...editing, status: event.target.value as CatalogStatus })} className={inputClass}><option>Publié</option><option>Brouillon</option><option>En attente</option><option>Masqué</option><option>Modifications demandées</option><option>Rejeté</option></select></label></section>
              <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"><div className="flex items-center justify-between gap-2"><div><h3 className="text-sm font-extrabold">Images du produit</h3><p className="mt-1 text-[9px] text-slate-500">Jusqu’à 2 Mo par image</p></div><ImagePlus size={17} className="text-indigo-600" /></div><label onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); void addImages(event.dataTransfer.files); }} className="mt-3 flex min-h-24 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 p-4 text-center hover:border-indigo-300"><ImagePlus size={22} className="text-indigo-600" /><span className="mt-2 text-[10px] font-bold">Cliquer ou glisser-déposer des images</span><span className="mt-1 text-[9px] text-slate-400">PNG, JPG ou WebP</span><input type="file" accept="image/*" multiple className="sr-only" onChange={(event) => { void addImages(event.target.files); event.target.value = ''; }} /></label>{editing.images[0] && <img src={editing.images[0]} alt={`Image principale de ${editing.name || 'produit'}`} className="mt-3 h-48 w-full rounded-lg bg-slate-100 object-contain p-2" />}<div className="mt-3 grid grid-cols-3 gap-2">{editing.images.map((image, index) => <div key={`${image.slice(0, 24)}-${index}`} className={`relative rounded-lg border p-1 ${index === 0 ? 'border-indigo-400 ring-1 ring-indigo-100' : 'border-slate-200'}`}><button type="button" onClick={() => { if (index === 0) return; const nextImages = [...editing.images]; nextImages.unshift(nextImages.splice(index, 1)[0]); setEditing({ ...editing, images: nextImages }); }} aria-label={`Définir l’image ${index + 1} comme principale`} className="block w-full"><img src={image} alt={`Aperçu produit ${index + 1}`} className="h-16 w-full object-contain" /></button><div className="mt-1 flex items-center justify-between"><span className="text-[8px] text-slate-500">{index === 0 ? 'Principale' : `Image ${index + 1}`}</span><button type="button" onClick={() => setEditing({ ...editing, images: editing.images.filter((_, i) => i !== index) })} aria-label={`Retirer l’image ${index + 1}`} className="rounded p-1 text-rose-600"><X size={12} /></button></div></div>)}</div></section>
              <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"><h3 className="text-sm font-extrabold">Livraison & dimensions</h3><label className="mt-3 block text-[10px] font-bold text-slate-600">Poids<input type="number" min="0" step="0.1" value={editing.weight || ''} onChange={(event) => setEditing({ ...editing, weight: Number(event.target.value) })} placeholder="0" className={inputClass} /><span className="mt-1 block text-[9px] font-normal text-slate-400">Kilogrammes (kg)</span></label><p className="mt-3 text-[10px] font-bold text-slate-600">Taille du colis (cm)</p><div className="mt-1 grid grid-cols-3 gap-2">{([{ key: 'packageLength', label: 'Longueur' }, { key: 'packageWidth', label: 'Largeur' }, { key: 'packageHeight', label: 'Hauteur' }] as const).map(({ key, label }) => <label key={key} className="text-[8px] font-semibold text-slate-500">{label}<input type="number" min="0" step="0.1" value={editing[key] || ''} onChange={(event) => setEditing({ ...editing, [key]: Number(event.target.value) })} className={inputClass} /></label>)}</div></section>
            </aside>
          </div>
          <footer className="sticky bottom-0 -mx-4 mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-4 py-3 sm:-mx-6 sm:px-6"><button type="button" onClick={() => setEditing(null)} className="rounded-lg border border-slate-200 px-4 py-2.5 text-[10px] font-bold">Annuler</button><div className="flex flex-wrap gap-2"><button type="button" onClick={() => saveItem('draft')} className="rounded-lg border border-slate-200 px-4 py-2.5 text-[10px] font-bold">Enregistrer brouillon</button><button type="button" onClick={() => saveItem('schedule')} className="rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-[10px] font-bold text-indigo-700">Planifier</button><button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2.5 text-[10px] font-extrabold text-white"><Check size={13} className="mr-1 inline" />{editing.id ? 'Enregistrer le produit' : 'Ajouter le produit'}</button></div></footer>
        </form>
      </section>
    </div>}
  </>;
}
