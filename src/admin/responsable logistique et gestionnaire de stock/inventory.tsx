import { useMemo, useState } from 'react';
import { Download, PackagePlus, Pencil, Search, Trash2 } from 'lucide-react';
import { PageHeading } from '../shared/adminPages';
import { updateMarketplaceDemo, useMarketplaceDemo, type SharedProduct } from '../shared/marketplaceDemoStore';
import { blankCatalogDraft, CatalogProductEditor, toCatalogDraft, type CatalogDraft } from '../shared/CatalogProductEditor';

const inputClass = 'rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-400';
const stockState = (stock: number) => stock <= 0 ? ['Épuisé', 'bg-rose-50 text-rose-700'] : stock <= 5 ? ['Critique', 'bg-orange-50 text-orange-700'] : stock <= 15 ? ['Stock faible', 'bg-amber-50 text-amber-700'] : ['En stock', 'bg-emerald-50 text-emerald-700'];

export function InventoryPage() {
  const { products } = useMarketplaceDemo();
  const [query, setQuery] = useState('');
  const [seller, setSeller] = useState('Tous');
  const [category, setCategory] = useState('Toutes');
  const [publication, setPublication] = useState('Tous');
  const [level, setLevel] = useState('Tous');
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState<CatalogDraft | null>(null);
  const filtered = useMemo(() => products.filter((product) => {
    const matchesQuery = `${product.name} ${product.sku} ${product.seller} ${product.category}`.toLowerCase().includes(query.toLowerCase());
    const matchesSeller = seller === 'Tous' || (seller === 'Plateforme' ? product.seller === 'Plateforme' : product.seller === seller);
    const matchesCategory = category === 'Toutes' || product.category === category;
    const matchesPublication = publication === 'Tous' || product.status === publication;
    const [state] = stockState(product.stock);
    return matchesQuery && matchesSeller && matchesCategory && matchesPublication && (level === 'Tous' || state === level);
  }), [products, query, seller, category, publication, level]);
  const sellers = [...new Set(products.map((product) => product.seller))];
  const categories = [...new Set(products.map((product) => product.category))];
  const updateStock = (id: string, stock: number) => updateMarketplaceDemo((current) => ({ ...current, products: current.products.map((product) => product.id === id ? { ...product, stock: Math.max(0, stock) } : product) }));
  const setStatus = (id: string, status: 'Publié' | 'Masqué') => {
    updateMarketplaceDemo((current) => ({ ...current, products: current.products.map((product) => product.id === id ? { ...product, status } : product) }));
    setNotice('Visibilité mise à jour dans le catalogue partagé.');
  };
  const exportCsv = () => {
    const rows = [['SKU', 'Produit', 'Vendeur', 'Catégorie', 'Stock', 'Prix', 'Statut'], ...filtered.map((product) => [product.sku, product.name, product.seller, product.category, String(product.stock), String(product.price), product.status])];
    const csv = rows.map((row) => row.map((field) => `"${field.replace(/"/g, '""')}"`).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'inventaire-marketplace.csv';
    anchor.click();
    URL.revokeObjectURL(url);
  };
  const addProduct = () => {
    setEditing({ ...blankCatalogDraft, category: 'maison-bureau', seller: 'Plateforme' });
  };
  const saveProduct = (mode: 'save' | 'draft' | 'schedule' | 'publish') => {
    if (!editing || !editing.name.trim() || !editing.sku.trim() || editing.price <= 0 || !Number.isInteger(editing.stock) || editing.stock < 0 || (editing.promoPrice !== null && editing.promoPrice <= editing.price)) {
      setNotice('Renseignez le nom, un SKU unique, un prix positif et un stock entier valide. Le prix comparatif doit dépasser le prix de vente.');
      return;
    }
    if (products.some((product) => product.sku.toLocaleLowerCase('fr') === editing.sku.trim().toLocaleLowerCase('fr') && product.id !== editing.id)) {
      setNotice('Ce SKU existe déjà. Choisissez une référence unique.');
      return;
    }
    if ([editing.weight, editing.packageLength, editing.packageWidth, editing.packageHeight, editing.discountValue].some((value) => !Number.isFinite(value) || value < 0) || (editing.discountType === 'Pourcentage' && editing.discountValue > 100)) {
      setNotice('Vérifiez les dimensions, le poids et la remise (0 à 100 %).');
      return;
    }
    if (mode === 'schedule' && (!editing.publishDate || editing.publishDate < new Date().toISOString().slice(0, 10))) {
      setNotice('Choisissez une date de publication future.');
      return;
    }
    const visibility = mode === 'draft' ? 'Masqué' : mode === 'schedule' ? 'Planifié' : mode === 'publish' ? 'Publié' : editing.visibility;
    const status = mode === 'draft' ? 'Brouillon' : mode === 'schedule' ? 'En attente' : mode === 'publish' ? 'Publié' : visibility === 'Masqué' ? 'Masqué' : visibility === 'Planifié' ? 'En attente' : editing.status;
    const productId = editing.id || `prod-${Date.now()}`;
    const savedProduct: SharedProduct = {
      id: productId,
      sku: editing.sku.trim(),
      name: editing.name.trim(),
      seller: editing.seller?.trim() || 'Plateforme',
      category: editing.category,
      price: editing.price,
      stock: editing.stock,
      status,
      description: editing.description,
      image: editing.images[0],
      images: editing.images,
      comparePrice: editing.promoPrice ?? undefined,
      variants: editing.variants,
      condition: editing.condition,
      authenticity: editing.authenticity,
      brand: editing.brand,
      gender: editing.gender,
      parentCategory: editing.parentCategory,
      visibility,
      publishDate: editing.publishDate || undefined,
      sellingType: editing.sellingType,
      weight: editing.weight,
      packageLength: editing.packageLength,
      packageWidth: editing.packageWidth,
      packageHeight: editing.packageHeight,
      discountValue: editing.discountValue,
      discountType: editing.discountType,
      pageTitle: editing.pageTitle,
      metaDescription: editing.metaDescription,
    };
    updateMarketplaceDemo((current) => ({
      ...current,
      products: editing.id
        ? current.products.map((product) => product.id === editing.id ? savedProduct : product)
        : [savedProduct, ...current.products],
    }));
    setNotice(editing.id ? 'Produit modifié dans le catalogue partagé.' : 'Produit ajouté au catalogue partagé.');
    setEditing(null);
  };
  const deleteProduct = (product: SharedProduct) => {
    if (!window.confirm(`Supprimer ${product.name} (${product.sku}) du catalogue de démonstration ?`)) return;
    updateMarketplaceDemo((current) => ({ ...current, products: current.products.filter((item) => item.id !== product.id) }));
    setNotice(`${product.name} supprimé du catalogue partagé.`);
  };
  return <>
    <PageHeading title="Catalogue & inventaire global" subtitle="Vue unifiée des stocks internes et vendeurs partenaires. Les ajustements sont partagés avec le Conseiller et les autres modules logistiques." />
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div className="flex flex-wrap gap-2"><label className="relative"><Search size={14} className="absolute left-3 top-2.5 text-slate-400" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Produit, SKU, vendeur..." className={`${inputClass} pl-8`} /></label><select aria-label="Filtrer par vendeur" value={seller} onChange={(event) => setSeller(event.target.value)} className={inputClass}><option>Tous</option>{sellers.map((name) => <option key={name}>{name}</option>)}</select><select aria-label="Filtrer par catégorie" value={category} onChange={(event) => setCategory(event.target.value)} className={inputClass}><option value="Toutes">Toutes catégories</option>{categories.map((name) => <option key={name}>{name}</option>)}</select><select aria-label="Filtrer par publication" value={publication} onChange={(event) => setPublication(event.target.value)} className={inputClass}><option>Tous</option>{['Publié', 'Masqué', 'En attente', 'Brouillon'].map((status) => <option key={status}>{status}</option>)}</select><select aria-label="Filtrer par niveau de stock" value={level} onChange={(event) => setLevel(event.target.value)} className={inputClass}><option>Tous</option><option>En stock</option><option>Stock faible</option><option>Critique</option><option>Épuisé</option></select></div><div className="flex gap-2"><button type="button" onClick={exportCsv} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px] font-bold"><Download size={13} />Exporter CSV</button><button type="button" onClick={addProduct} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-[10px] font-bold text-white"><PackagePlus size={13} />Nouveau produit</button></div></div>
    {notice && <p role="status" className="mb-3 rounded-lg bg-indigo-50 px-3 py-2 text-[10px] font-semibold text-indigo-800">{notice}</p>}
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left"><thead className="bg-slate-50 text-[9px] uppercase tracking-wide text-slate-500"><tr>{['Produit / SKU', 'Vendeur', 'Catégorie', 'Prix', 'Stock disponible', 'Niveau', 'Publication', 'Actions'].map((head) => <th key={head} className="px-4 py-3 font-bold">{head}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{filtered.map((product) => { const [state, color] = stockState(product.stock); return <tr key={product.id} className="hover:bg-slate-50/70"><td className="px-4 py-3"><p className="text-[11px] font-bold">{product.name}</p><p className="mt-1 text-[9px] text-slate-500">{product.sku}</p></td><td className="px-4 py-3 text-[10px]">{product.seller}</td><td className="px-4 py-3 text-[10px]">{product.category}</td><td className="px-4 py-3 text-[10px] font-semibold">{new Intl.NumberFormat('fr-FR').format(product.price)} FCFA</td><td className="px-4 py-3"><input aria-label={`Stock ${product.name}`} type="number" min="0" value={product.stock} onChange={(event) => updateStock(product.id, Number(event.target.value))} className={`${inputClass} w-20`} /></td><td className="px-4 py-3"><span className={`rounded-full px-2 py-1 text-[8px] font-bold ${color}`}>{state}</span></td><td className="px-4 py-3"><button type="button" onClick={() => setStatus(product.id, product.status === 'Publié' ? 'Masqué' : 'Publié')} className={`rounded-full px-2.5 py-1 text-[8px] font-bold ${product.status === 'Publié' ? 'bg-emerald-50 text-emerald-700' : product.status === 'En attente' ? 'bg-amber-50 text-amber-800' : 'bg-slate-100 text-slate-600'}`}>{product.status} · modifier</button></td><td className="px-4 py-3"><div className="flex gap-1"><button type="button" onClick={() => setEditing(toCatalogDraft(product))} aria-label={`Modifier ${product.name}`} className="rounded-lg border border-slate-200 p-2"><Pencil size={12} /></button><button type="button" onClick={() => deleteProduct(product)} aria-label={`Supprimer ${product.name}`} className="rounded-lg border border-slate-200 p-2 text-rose-600"><Trash2 size={12} /></button></div></td></tr>; })}{filtered.length === 0 && <tr><td colSpan={8} className="p-10 text-center text-xs text-slate-500">Aucun produit ne correspond à ces filtres.</td></tr>}</tbody></table></div><div className="border-t border-slate-100 px-4 py-3 text-[9px] text-slate-500">{filtered.length} produit(s) affiché(s) · stock et publication partagés avec le catalogue conseiller.</div></div>
    {editing && <CatalogProductEditor editing={editing} setEditing={(updater) => setEditing((current) => current ? updater(current) : current)} onClose={() => setEditing(null)} onSave={saveProduct} notice={notice} onNotice={setNotice} sellerEditable />}
  </>;
}
