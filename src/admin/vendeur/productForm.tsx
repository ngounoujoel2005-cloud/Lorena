import { useState } from 'react';
import { Check, ImagePlus, Save, Send } from 'lucide-react';
import { PageHeading } from '../shared/adminPages';
import { updateMarketplaceDemo, useMarketplaceDemo, type SharedProduct } from '../shared/marketplaceDemoStore';
import { useSellerPortal } from './sellerPortalStore';

type ProductDraft = {
  name: string;
  description: string;
  category: string;
  sku: string;
  price: string;
  comparePrice: string;
  stock: string;
  condition: NonNullable<SharedProduct['condition']>;
  authenticity: NonNullable<SharedProduct['authenticity']>;
  variants: string;
  gallery: string;
};

const fieldClass = 'mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-normal outline-none focus:border-indigo-400';
const categories = ['Électronique', 'Petit électroménager', 'Gros électroménager', 'Informatique', 'Maison & bureau', 'Beauté & soins'];
const categoriesBySlug: Record<string, string> = { 'Petit électroménager': 'petit-electromenager', 'Gros électroménager': 'gros-electromenager', Informatique: 'informatique', 'Maison & bureau': 'maison-bureau', 'Beauté & soins': 'beaute-soins', Électronique: 'electronique' };
const slugToCategory: Record<string, string> = Object.fromEntries(Object.entries(categoriesBySlug).map(([label, slug]) => [slug, label]));
const emptyDraft: ProductDraft = { name: '', description: '', category: 'Électronique', sku: '', price: '', comparePrice: '', stock: '1', condition: 'Neuf scellé', authenticity: 'Original', variants: '', gallery: '' };

function draftFromProduct(product: SharedProduct): ProductDraft {
  return {
    name: product.name,
    description: product.description ?? '',
    category: slugToCategory[product.category] ?? product.category,
    sku: product.sku,
    price: String(product.price),
    comparePrice: product.comparePrice ? String(product.comparePrice) : '',
    stock: String(product.stock),
    condition: product.condition ?? 'Neuf scellé',
    authenticity: product.authenticity ?? 'Original',
    variants: product.variants?.join(' · ') ?? '',
    gallery: product.images?.join('\n') ?? product.image ?? '',
  };
}

export function SellerProductFormPage() {
  const { products } = useMarketplaceDemo();
  const { store } = useSellerPortal();
  const editId = sessionStorage.getItem('seller-edit-product-id');
  const editing = products.find((product) => product.id === editId && product.seller === store.name);
  const [draft, setDraft] = useState<ProductDraft>(() => editing ? draftFromProduct(editing) : emptyDraft);
  const [notice, setNotice] = useState('');
  const set = <K extends keyof ProductDraft>(key: K, value: ProductDraft[K]) => setDraft((current) => ({ ...current, [key]: value }));

  const saveProduct = (status: SharedProduct['status']) => {
    const price = Number(draft.price);
    const stock = Number(draft.stock);
    const comparePrice = draft.comparePrice ? Number(draft.comparePrice) : undefined;
    if (!draft.name.trim() || !draft.sku.trim() || !Number.isFinite(price) || price <= 0 || !Number.isInteger(stock) || stock < 0 || (comparePrice !== undefined && comparePrice < price)) {
      setNotice('Vérifiez le titre, le SKU, le prix, le stock et le prix barré (supérieur au prix de vente).');
      return;
    }
    if (products.some((product) => product.sku.toLocaleLowerCase() === draft.sku.trim().toLocaleLowerCase() && product.id !== editing?.id)) {
      setNotice('Ce SKU existe déjà dans le catalogue partagé. Choisissez une référence unique.');
      return;
    }
    const product: SharedProduct = {
      id: editing?.id ?? `seller-${Date.now()}`,
      name: draft.name.trim(),
      sku: draft.sku.trim(),
      seller: store.name,
      category: categoriesBySlug[draft.category] ?? draft.category.toLocaleLowerCase().replaceAll(' ', '-'),
      price,
      stock,
      status,
      description: draft.description.trim(),
      image: draft.gallery.split(/[,\n]/).map((image) => image.trim()).filter(Boolean)[0],
      images: draft.gallery.split(/[,\n]/).map((image) => image.trim()).filter(Boolean),
      comparePrice,
      condition: draft.condition,
      authenticity: draft.authenticity,
      variants: draft.variants.split(/[,;·]/).map((variant) => variant.trim()).filter(Boolean),
      moderationNote: undefined,
    };
    updateMarketplaceDemo((current) => ({
      ...current,
      products: editing
        ? current.products.map((item) => item.id === editing.id ? { ...item, ...product } : item)
        : [product, ...current.products],
    }));
    sessionStorage.removeItem('seller-edit-product-id');
    setNotice(status === 'En attente' ? 'Produit soumis à la modération Logistique et partagé avec le catalogue.' : 'Brouillon enregistré dans le catalogue partagé.');
    if (!editing) setDraft(emptyDraft);
  };

  return <>
    <PageHeading title={editing ? 'Modifier le produit' : 'Créer une fiche produit'} subtitle="Complétez la fiche vendeur. Les brouillons et soumissions sont enregistrés dans le catalogue partagé; la publication reste soumise à modération." />
    {editing?.moderationNote && <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900"><strong>Correction demandée par la modération :</strong> {editing.moderationNote}</div>}
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,.7fr)]">
      <form onSubmit={(event) => { event.preventDefault(); saveProduct('En attente'); }} className="space-y-5">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"><h3 className="text-sm font-extrabold">Informations du produit</h3><div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-bold text-slate-700 sm:col-span-2">Titre<input required value={draft.name} onChange={(event) => set('name', event.target.value)} placeholder="Ex. Casque Bluetooth à réduction de bruit" className={fieldClass} /></label>
          <label className="text-xs font-bold text-slate-700 sm:col-span-2">Description détaillée<textarea rows={4} value={draft.description} onChange={(event) => set('description', event.target.value)} placeholder="Caractéristiques, contenu de la boîte, garantie..." className={fieldClass} /></label>
          <label className="text-xs font-bold text-slate-700">Catégorie<select value={draft.category} onChange={(event) => set('category', event.target.value)} className={fieldClass}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
          <label className="text-xs font-bold text-slate-700">SKU / référence<input required value={draft.sku} onChange={(event) => set('sku', event.target.value)} placeholder="Ex. DT-CASQ-001" className={fieldClass} /></label>
          <label className="text-xs font-bold text-slate-700">État déclaré<select value={draft.condition} onChange={(event) => set('condition', event.target.value as ProductDraft['condition'])} className={fieldClass}><option>Neuf scellé</option><option>Reconditionné</option><option>Deuxième main</option></select></label>
          <label className="text-xs font-bold text-slate-700">Authenticité<select value={draft.authenticity} onChange={(event) => set('authenticity', event.target.value as ProductDraft['authenticity'])} className={fieldClass}><option>Original</option><option>Générique</option></select></label>
          <label className="text-xs font-bold text-slate-700 sm:col-span-2">Variantes (taille, couleur, capacité)<input value={draft.variants} onChange={(event) => set('variants', event.target.value)} placeholder="Ex. Noir · 256 Go · tailles disponibles" className={fieldClass} /></label>
        </div></section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"><h3 className="text-sm font-extrabold">Prix & inventaire</h3><div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-bold text-slate-700">Prix de vente (FCFA)<input required type="number" min="1" value={draft.price} onChange={(event) => set('price', event.target.value)} className={fieldClass} /></label>
          <label className="text-xs font-bold text-slate-700">Prix barré (FCFA)<input type="number" min="0" value={draft.comparePrice} onChange={(event) => set('comparePrice', event.target.value)} className={fieldClass} /></label>
          <label className="text-xs font-bold text-slate-700">Stock disponible<input required type="number" min="0" value={draft.stock} onChange={(event) => set('stock', event.target.value)} className={fieldClass} /></label>
          <div className="rounded-xl bg-slate-50 p-3 text-[10px] leading-5 text-slate-600"><strong>Visibilité catalogue</strong><p>Une fiche soumise sera placée en attente; seul un responsable peut la publier.</p></div>
        </div></section>
        <div className="flex flex-wrap items-center gap-3"><button type="submit" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-xs font-extrabold text-white hover:bg-indigo-700"><Send size={15} /> Soumettre pour publication</button><button type="button" onClick={() => saveProduct('Brouillon')} className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-bold text-slate-700"><Save size={15} /> Enregistrer en brouillon</button>{notice && <span role="status" className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700"><Check size={15} /> {notice}</span>}</div>
      </form>
      <aside className="space-y-5">
        <section className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="text-sm font-extrabold">Galerie d’images</h3><label className="mt-4 flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 p-4 text-center hover:border-indigo-300"><ImagePlus size={24} className="text-indigo-600" /><span className="mt-3 text-xs font-bold text-slate-700">Choisir des images</span><span className="mt-1 text-[10px] text-slate-400">Fichiers de démonstration · aucun téléversement serveur</span><input type="file" accept="image/*" multiple className="sr-only" onChange={(event) => { const files = Array.from(event.target.files ?? []).map((file) => file.name).join(', '); if (files) setNotice(`Images sélectionnées : ${files}. Ajoutez leurs URL pour les enregistrer dans cette maquette.`); }} /></label><label className="mt-4 block text-xs font-bold text-slate-700">URL d’images (séparées par virgules ou retours à la ligne)<textarea rows={3} value={draft.gallery} onChange={(event) => set('gallery', event.target.value)} placeholder="https://.../photo-1.jpg&#10;https://.../photo-2.jpg" className={fieldClass} /></label>{draft.gallery.split(/[,\n]/).map((image) => image.trim()).filter(Boolean)[0] && <img src={draft.gallery.split(/[,\n]/).map((image) => image.trim()).filter(Boolean)[0]} alt={`Aperçu de ${draft.name || 'produit'}`} className="mt-3 h-40 w-full rounded-xl bg-slate-100 object-contain" />}</section>
        <section className="rounded-2xl border border-indigo-100 bg-indigo-50 p-4 text-xs leading-5 text-indigo-900"><strong>Modération catalogue</strong><p className="mt-1">Les changements de prix, de stock et de publication sont répercutés dans les espaces Logistique et catalogue client.</p></section>
      </aside>
    </div>
  </>;
}
