import { useRef, useState } from 'react';
import { Check, ImagePlus, Plus, X } from 'lucide-react';
import { CATEGORIES_META } from '../../user/data/catalog';
import type { CategorySlug } from '../../user/types/store';
import type { SharedProduct } from './marketplaceDemoStore';

export type CatalogStatus = SharedProduct['status'];
export interface CatalogDraft {
  id?: string;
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

export const blankCatalogDraft: CatalogDraft = {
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

export function toCatalogDraft(product: SharedProduct): CatalogDraft {
  const category = CATEGORIES_META.some((item) => item.slug === product.category)
    ? product.category as CategorySlug
    : 'electronique';
  return {
    ...blankCatalogDraft,
    ...product,
    category,
    promoPrice: product.comparePrice ?? null,
    description: product.description ?? '',
    images: product.images ?? (product.image ? [product.image] : []),
    variants: product.variants ?? [],
    condition: product.condition ?? 'Neuf scellé',
    authenticity: product.authenticity ?? 'Original',
    brand: product.brand ?? '',
    gender: product.gender ?? 'Unisexe',
    parentCategory: product.parentCategory ?? '',
    visibility: product.visibility ?? (product.status === 'Publié' ? 'Publié' : 'Masqué'),
    publishDate: product.publishDate ?? '',
    sellingType: product.sellingType ?? 'En ligne',
    weight: product.weight ?? 0,
    packageLength: product.packageLength ?? 0,
    packageWidth: product.packageWidth ?? 0,
    packageHeight: product.packageHeight ?? 0,
    discountValue: product.discountValue ?? 0,
    discountType: product.discountType ?? 'Pourcentage',
    pageTitle: product.pageTitle ?? product.name,
    metaDescription: product.metaDescription ?? product.description ?? '',
  };
}

const inputClass = 'mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-indigo-400';
type SaveMode = 'save' | 'draft' | 'schedule' | 'publish';

async function readImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Format d’image non pris en charge.'));
    reader.onerror = () => reject(new Error(`Impossible de lire ${file.name}.`));
    reader.readAsDataURL(file);
  });
}

interface CatalogProductEditorProps {
  editing: CatalogDraft;
  setEditing: (updater: (current: CatalogDraft) => CatalogDraft) => void;
  onClose: () => void;
  onSave: (mode: SaveMode) => void;
  notice?: string;
  onNotice?: (message: string) => void;
  sellerEditable?: boolean;
  inspectionMode?: boolean;
  sellerMode?: boolean;
}

export function CatalogProductEditor({ editing, setEditing, onClose, onSave, notice, onNotice, sellerEditable = false, inspectionMode = false, sellerMode = false }: CatalogProductEditorProps) {
  const [variantInput, setVariantInput] = useState('');
  const descriptionRef = useRef<HTMLTextAreaElement>(null);

  const change = <K extends keyof CatalogDraft>(key: K, value: CatalogDraft[K]) => {
    setEditing((current) => ({ ...current, [key]: value }));
  };
  const addImages = async (files: FileList | null) => {
    if (!files) return;
    const selectedFiles = Array.from(files);
    if (selectedFiles.some((file) => !file.type.startsWith('image/'))) {
      onNotice?.('Sélectionnez uniquement des fichiers image.');
      return;
    }
    if (selectedFiles.some((file) => file.size > 2 * 1024 * 1024)) {
      onNotice?.('Chaque image doit faire moins de 2 Mo.');
      return;
    }
    try {
      const images = await Promise.all(selectedFiles.map(readImage));
      setEditing((current) => ({ ...current, images: [...current.images, ...images] }));
      onNotice?.(`${images.length} aperçu(s) ajouté(s) à la fiche.`);
    } catch (error) {
      onNotice?.(error instanceof Error ? error.message : 'Erreur lors de la lecture des images.');
    }
  };
  const importDescription = async (file?: File) => {
    if (!file) return;
    if (file.size > 512 * 1024) {
      onNotice?.('Le fichier texte dépasse 512 Ko.');
      return;
    }
    try {
      change('description', await file.text());
      onNotice?.(`Description importée depuis ${file.name}.`);
    } catch {
      onNotice?.('Impossible de lire ce fichier texte.');
    }
  };
  const formatDescription = (prefix: string, suffix = '') => {
    const value = editing.description;
    const start = descriptionRef.current?.selectionStart ?? value.length;
    const end = descriptionRef.current?.selectionEnd ?? value.length;
    const selected = value.slice(start, end);
    change('description', `${value.slice(0, start)}${prefix}${selected}${suffix}${value.slice(end)}`);
    requestAnimationFrame(() => {
      descriptionRef.current?.focus();
      const cursor = start + prefix.length + selected.length;
      descriptionRef.current?.setSelectionRange(cursor, cursor);
    });
  };
  const addVariant = () => {
    const value = variantInput.trim();
    if (!value) return;
    change('variants', [...editing.variants, value]);
    setVariantInput('');
  };

  return <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }} className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/55 p-2 sm:p-5">
    <section tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="catalog-drawer-title" className="flex max-h-[96vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-slate-50 shadow-2xl outline-none">
      <header className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4 sm:px-7"><div><p className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600">Catalogue Lorena · Fiche produit</p><h2 id="catalog-drawer-title" className="mt-1 text-lg font-black sm:text-xl">{inspectionMode ? 'Inspection de la fiche vendeur' : editing.id ? 'Modifier le produit' : 'Ajouter un produit'}</h2></div><button type="button" onClick={onClose} aria-label="Fermer le formulaire" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={18} /></button></header>
      <form onSubmit={(event) => { event.preventDefault(); onSave('publish'); }} className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
        {notice && <p role="status" className="mb-4 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-xs font-semibold text-indigo-800">{notice}</p>}
        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(300px,.8fr)]">
          <div className="space-y-4">
            <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"><h3 className="text-sm font-extrabold">Informations générales</h3><div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="text-[10px] font-bold text-slate-600">Marque<input value={editing.brand} onChange={(event) => change('brand', event.target.value)} placeholder="Ex. Samsung, Apple..." className={inputClass} /></label>
              <label className="text-[10px] font-bold text-slate-600">Genre<select value={editing.gender} onChange={(event) => change('gender', event.target.value as CatalogDraft['gender'])} className={inputClass}><option>Unisexe</option><option>Homme</option><option>Femme</option></select></label>
              <label className="text-[10px] font-bold text-slate-600">Catégorie<select value={editing.category} onChange={(event) => change('category', event.target.value as CategorySlug)} className={inputClass}>{CATEGORIES_META.map((category) => <option key={category.slug} value={category.slug}>{category.labelFr}</option>)}</select></label>
              <label className="text-[10px] font-bold text-slate-600">Catégorie parente<select value={editing.parentCategory} onChange={(event) => change('parentCategory', event.target.value)} className={inputClass}><option value="">Rayon principal</option>{CATEGORIES_META.map((category) => <option key={category.slug} value={category.slug}>{category.labelFr}</option>)}</select></label>
              {sellerEditable && <label className="text-[10px] font-bold text-slate-600 sm:col-span-2">Vendeur<input value={editing.seller ?? 'Plateforme'} onChange={(event) => change('seller', event.target.value)} className={inputClass} /></label>}
              <label className="text-[10px] font-bold text-slate-600 sm:col-span-2">Nom du produit<input required value={editing.name} onChange={(event) => change('name', event.target.value)} placeholder="Nom affiché dans le catalogue" className={inputClass} /></label>
              <div className="sm:col-span-2"><div className="flex flex-wrap items-center justify-between gap-2"><label htmlFor="catalog-description" className="text-[10px] font-bold text-slate-600">Description détaillée</label><label className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 px-2 py-1.5 text-[9px] font-bold text-indigo-700">Importer .txt<input type="file" accept=".txt,text/plain" className="sr-only" onChange={(event) => { void importDescription(event.target.files?.[0]); event.target.value = ''; }} /></label></div><div className="mt-1.5 flex flex-wrap gap-1 rounded-t-lg border border-b-0 border-slate-200 bg-slate-50 p-1.5"><button type="button" onClick={() => formatDescription('**', '**')} className="h-7 min-w-8 rounded px-2 text-xs font-black hover:bg-white">B</button><button type="button" onClick={() => formatDescription('*', '*')} className="h-7 min-w-8 rounded px-2 text-xs italic hover:bg-white">I</button><button type="button" onClick={() => formatDescription('## ')} className="h-7 rounded px-2 text-[10px] font-bold hover:bg-white">H2</button><button type="button" onClick={() => formatDescription('• ')} className="h-7 rounded px-2 text-xs hover:bg-white">• Liste</button></div><textarea id="catalog-description" ref={descriptionRef} rows={7} value={editing.description} onChange={(event) => change('description', event.target.value)} placeholder="Décrivez les caractéristiques, le contenu de la boîte et la garantie..." className="w-full resize-y rounded-b-lg border border-slate-200 px-3 py-3 text-xs leading-5 outline-none focus:border-indigo-400" /></div>
            </div></section>
            <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"><div className="flex items-center justify-between gap-2"><h3 className="text-sm font-extrabold">Prix & inventaire</h3><span className="text-[9px] text-slate-400">Montants en FCFA</span></div><div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="text-[10px] font-bold text-slate-600">Prix de vente<input required type="number" min="1" value={editing.price || ''} onChange={(event) => change('price', Number(event.target.value))} className={inputClass} /></label>
              <label className="text-[10px] font-bold text-slate-600">Prix comparatif / barré<input type="number" min="0" value={editing.promoPrice ?? ''} onChange={(event) => change('promoPrice', event.target.value ? Number(event.target.value) : null)} className={inputClass} /></label>
              <label className="text-[10px] font-bold text-slate-600">Remise<input type="number" min="0" value={editing.discountValue || ''} onChange={(event) => change('discountValue', Number(event.target.value))} className={inputClass} /></label>
              <label className="text-[10px] font-bold text-slate-600">Type de remise<select value={editing.discountType} onChange={(event) => change('discountType', event.target.value as CatalogDraft['discountType'])} className={inputClass}><option>Pourcentage</option><option>Montant fixe</option></select></label>
              <label className="text-[10px] font-bold text-slate-600">Quantité en stock<input required type="number" min="0" value={editing.stock} onChange={(event) => change('stock', Number(event.target.value))} className={inputClass} /></label>
              <label className="text-[10px] font-bold text-slate-600">SKU / référence<input required value={editing.sku} onChange={(event) => change('sku', event.target.value.toUpperCase())} placeholder="Ex. LOR-ART-001" className={inputClass} /></label>
            </div></section>
            <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"><h3 className="text-sm font-extrabold">Variantes & type de vente</h3><div className="mt-4"><p className="text-[10px] font-bold text-slate-600">Tailles, couleurs, capacité ou autres attributs</p><div className="mt-2 flex gap-2"><input value={variantInput} onChange={(event) => setVariantInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); addVariant(); } }} placeholder="Ex. Noir, 256 Go, taille M..." className={`min-w-0 flex-1 ${inputClass}`} /><button type="button" onClick={addVariant} className="mt-1.5 inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 text-[10px] font-bold"><Plus size={13} />Ajouter</button></div><div className="mt-2 flex flex-wrap gap-2">{editing.variants.map((variant, index) => <span key={`${variant}-${index}`} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[9px]">{variant}<button type="button" onClick={() => change('variants', editing.variants.filter((_, i) => i !== index))} aria-label={`Retirer ${variant}`}><X size={11} /></button></span>)}</div></div><div className="mt-4 border-t border-slate-100 pt-4"><p className="text-[10px] font-bold text-slate-600">Canal de vente</p><div className="mt-2 grid gap-2 sm:grid-cols-3">{(['En magasin', 'En ligne', 'En magasin et en ligne'] as const).map((value) => <label key={value} className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-[9px] ${editing.sellingType === value ? 'border-indigo-300 bg-indigo-50 text-indigo-800' : 'border-slate-200 text-slate-600'}`}><input type="radio" name="selling-type" checked={editing.sellingType === value} onChange={() => change('sellingType', value)} className="accent-indigo-600" />{value}</label>)}</div></div></section>
            <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"><h3 className="text-sm font-extrabold">Référencement</h3><div className="mt-4 space-y-3"><label className="block text-[10px] font-bold text-slate-600">Titre de page<input value={editing.pageTitle} onChange={(event) => change('pageTitle', event.target.value)} className={inputClass} /></label><label className="block text-[10px] font-bold text-slate-600">Méta-description<textarea rows={3} value={editing.metaDescription} onChange={(event) => change('metaDescription', event.target.value)} className={inputClass} /></label></div></section>
          </div>
          <aside className="space-y-4">
            <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"><h3 className="text-sm font-extrabold">Visibilité</h3><div className="mt-3 space-y-2">{(['Publié', 'Planifié', 'Masqué'] as const).map((value) => <label key={value} className="flex cursor-pointer items-center gap-2 text-[10px] font-semibold text-slate-700"><input type="radio" name="product-visibility" disabled={sellerMode} checked={editing.visibility === value} onChange={() => change('visibility', value)} className="accent-indigo-600" />{value === 'Publié' ? 'Publié maintenant' : value}</label>)}</div>{editing.visibility === 'Planifié' && <label className="mt-3 block text-[10px] font-bold text-slate-600">Date de publication<input type="date" value={editing.publishDate} onChange={(event) => change('publishDate', event.target.value)} className={inputClass} /></label>}<label className="mt-3 block text-[10px] font-bold text-slate-600">Statut de modération<select disabled={inspectionMode || sellerMode} value={editing.status} onChange={(event) => change('status', event.target.value as CatalogStatus)} className={`${inputClass} disabled:bg-slate-100`}><option>Publié</option><option>Brouillon</option><option>En attente</option><option>Masqué</option><option>Modifications demandées</option><option>Rejeté</option></select></label>{sellerMode && <p className="mt-3 rounded-lg bg-indigo-50 p-3 text-[9px] leading-4 text-indigo-800">La publication reste bloquée jusqu’à la validation par la modération.</p>}</section>
            <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"><div className="flex items-center justify-between gap-2"><div><h3 className="text-sm font-extrabold">Images du produit</h3><p className="mt-1 text-[9px] text-slate-500">Jusqu’à 2 Mo par image</p></div><ImagePlus size={17} className="text-indigo-600" /></div><label onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); void addImages(event.dataTransfer.files); }} className="mt-3 flex min-h-24 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 p-4 text-center hover:border-indigo-300"><ImagePlus size={22} className="text-indigo-600" /><span className="mt-2 text-[10px] font-bold">Cliquer ou glisser-déposer des images</span><span className="mt-1 text-[9px] text-slate-400">PNG, JPG ou WebP</span><input type="file" accept="image/*" multiple className="sr-only" onChange={(event) => { void addImages(event.target.files); event.target.value = ''; }} /></label>{editing.images[0] && <img src={editing.images[0]} alt={`Image principale de ${editing.name || 'produit'}`} className="mt-3 h-48 w-full rounded-lg bg-slate-100 object-contain p-2" />}<div className="mt-3 grid grid-cols-3 gap-2">{editing.images.map((image, index) => <div key={`${image.slice(0, 24)}-${index}`} className={`relative rounded-lg border p-1 ${index === 0 ? 'border-indigo-400 ring-1 ring-indigo-100' : 'border-slate-200'}`}><button type="button" onClick={() => { if (index === 0) return; const nextImages = [...editing.images]; nextImages.unshift(nextImages.splice(index, 1)[0]); change('images', nextImages); }} aria-label={`Définir l’image ${index + 1} comme principale`} className="block w-full"><img src={image} alt={`Aperçu produit ${index + 1}`} className="h-16 w-full object-contain" /></button><div className="mt-1 flex items-center justify-between"><span className="text-[8px] text-slate-500">{index === 0 ? 'Principale' : `Image ${index + 1}`}</span><button type="button" onClick={() => change('images', editing.images.filter((_, i) => i !== index))} aria-label={`Retirer l’image ${index + 1}`} className="rounded p-1 text-rose-600"><X size={12} /></button></div></div>)}</div></section>
            <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"><h3 className="text-sm font-extrabold">Livraison & dimensions</h3><label className="mt-3 block text-[10px] font-bold text-slate-600">Poids<input type="number" min="0" step="0.1" value={editing.weight || ''} onChange={(event) => change('weight', Number(event.target.value))} placeholder="0" className={inputClass} /><span className="mt-1 block text-[9px] font-normal text-slate-400">Kilogrammes (kg)</span></label><p className="mt-3 text-[10px] font-bold text-slate-600">Taille du colis (cm)</p><div className="mt-1 grid grid-cols-3 gap-2">{([{ key: 'packageLength', label: 'Longueur' }, { key: 'packageWidth', label: 'Largeur' }, { key: 'packageHeight', label: 'Hauteur' }] as const).map(({ key, label }) => <label key={key} className="text-[8px] font-semibold text-slate-500">{label}<input type="number" min="0" step="0.1" value={editing[key] || ''} onChange={(event) => change(key, Number(event.target.value))} className={inputClass} /></label>)}</div></section>
          </aside>
        </div>
        <footer className="sticky bottom-0 -mx-4 mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-4 py-3 sm:-mx-6 sm:px-6">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2.5 text-[10px] font-bold">Annuler</button>
          <div className="flex flex-wrap gap-2">
            {inspectionMode
              ? <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2.5 text-[10px] font-extrabold text-white"><Check size={13} className="mr-1 inline" />Enregistrer la fiche</button>
              : sellerMode
                ? <><button type="button" onClick={() => onSave('draft')} className="rounded-lg border border-slate-200 px-4 py-2.5 text-[10px] font-bold">Enregistrer brouillon</button><button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2.5 text-[10px] font-extrabold text-white"><Check size={13} className="mr-1 inline" />Soumettre pour publication</button></>
                : <><button type="button" onClick={() => onSave('draft')} className="rounded-lg border border-slate-200 px-4 py-2.5 text-[10px] font-bold">Enregistrer brouillon</button><button type="button" onClick={() => onSave('schedule')} className="rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-[10px] font-bold text-indigo-700">Planifier</button><button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2.5 text-[10px] font-extrabold text-white"><Check size={13} className="mr-1 inline" />{editing.id ? 'Enregistrer le produit' : 'Ajouter le produit'}</button></>}
          </div>
        </footer>
      </form>
    </section>
  </div>;
}
