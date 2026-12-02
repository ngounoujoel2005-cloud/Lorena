import { useState } from 'react';
import { Check, Eye, MessageSquareWarning, X, FilePenLine } from 'lucide-react';
import { MetricCards, PageHeading } from '../shared/adminPages';
import { updateMarketplaceDemo, useMarketplaceDemo, type SharedProduct } from '../shared/marketplaceDemoStore';
import { CatalogProductEditor, toCatalogDraft, type CatalogDraft } from '../shared/CatalogProductEditor';

const inputClass = 'mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-indigo-400';

export function VendorModerationPage() {
  const { products } = useMarketplaceDemo();
  const pending = products.filter((product) => product.status === 'En attente');
  const [selectedId, setSelectedId] = useState(pending[0]?.id ?? '');
  const selected = products.find((product) => product.id === selectedId);
  const [comment, setComment] = useState('');
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState<CatalogDraft | null>(null);

  const review = (status: 'Publié' | 'Modifications demandées' | 'Rejeté', message: string) => {
    if (!selected) return;
    if (status !== 'Publié' && !comment.trim()) {
      setNotice('Ajoutez un motif ciblé avant de demander une correction ou de rejeter la fiche.');
      return;
    }
    updateMarketplaceDemo((current) => ({ ...current, products: current.products.map((product) => product.id === selected.id ? { ...product, status, moderationNote: status === 'Publié' ? undefined : comment.trim() } : product) }));
    setNotice(`${selected.name} : ${message} Le catalogue conseiller est mis à jour.`);
    setComment('');
    const next = pending.find((product) => product.id !== selected.id);
    setSelectedId(next?.id ?? '');
  };
  const saveFullProduct = () => {
    if (!selected || !editing) return;
    if (!editing.name.trim() || !editing.sku.trim() || editing.price <= 0 || !Number.isInteger(editing.stock) || editing.stock < 0 || (editing.promoPrice !== null && editing.promoPrice <= editing.price)) {
      setNotice('Renseignez le nom, un SKU, un prix valide et un stock entier. Le prix comparatif doit dépasser le prix de vente.');
      return;
    }
    if (products.some((product) => product.sku.toLocaleLowerCase('fr') === editing.sku.trim().toLocaleLowerCase('fr') && product.id !== editing.id)) {
      setNotice('Ce SKU existe déjà. Choisissez une référence unique.');
      return;
    }
    const updatedProduct: SharedProduct = {
      ...selected,
      name: editing.name.trim(),
      sku: editing.sku.trim(),
      category: editing.category,
      price: editing.price,
      stock: editing.stock,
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
      visibility: editing.visibility,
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
    updateMarketplaceDemo((current) => ({ ...current, products: current.products.map((product) => product.id === selected.id ? updatedProduct : product) }));
    setEditing(null);
    setNotice(`${updatedProduct.name} : fiche complète enregistrée, statut de modération conservé.`);
  };

  return <>
    <PageHeading title="Validation des produits vendeurs" subtitle="Inspectez et ajustez les fiches partenaires avant publication. Les statuts sont partagés instantanément avec le catalogue du Conseiller." />
    <MetricCards items={[
      { label: 'En attente de validation', value: String(pending.length), note: 'Fiches partenaires', tone: 'text-amber-700' },
      { label: 'Produits publiés', value: String(products.filter((product) => product.status === 'Publié').length), note: 'Catalogue commun', tone: 'text-emerald-700' },
      { label: 'Masqués / brouillons', value: String(products.filter((product) => ['Masqué', 'Brouillon'].includes(product.status)).length), note: 'Non visibles côté client' },
    ]} />
    {notice && <p role="status" className="mb-4 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-xs font-semibold text-indigo-800">{notice}</p>}
    <div className="grid gap-5 xl:grid-cols-[minmax(280px,.7fr)_minmax(0,1.3fr)]">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="border-b border-slate-100 p-4"><h3 className="text-sm font-extrabold">File de modération</h3><p className="mt-1 text-[10px] text-slate-500">Sélectionnez une fiche à inspecter.</p></div><div className="divide-y divide-slate-100">{pending.map((product) => <button key={product.id} type="button" onClick={() => { setSelectedId(product.id); setNotice(''); }} className={`w-full p-4 text-left ${selectedId === product.id ? 'bg-indigo-50' : 'hover:bg-slate-50'}`}><div className="flex items-center justify-between gap-2"><strong className="text-xs">{product.name}</strong><span className="rounded-full bg-amber-50 px-2 py-1 text-[8px] font-bold text-amber-800">À vérifier</span></div><p className="mt-1 text-[9px] text-slate-500">{product.seller} · SKU {product.sku}</p><p className="mt-1 text-[9px] font-semibold text-slate-600">{new Intl.NumberFormat('fr-FR').format(product.price)} FCFA · stock {product.stock}</p></button>)}{pending.length === 0 && <p className="p-8 text-center text-xs text-slate-500">Aucune fiche en attente.</p>}</div></section>
      {selected ? <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[9px] font-bold uppercase tracking-wider text-indigo-600">Inspection fiche vendeur</p><h3 className="mt-1 text-base font-extrabold">{selected.name}</h3><p className="mt-1 text-[10px] text-slate-500">{selected.seller} · {selected.sku}</p></div><span className="rounded-full bg-amber-50 px-2.5 py-1 text-[9px] font-bold text-amber-800">{selected.status}</span></div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2"><div className="rounded-xl border border-slate-100 p-4"><div className="flex items-center gap-2 text-xs font-bold"><Eye size={14} className="text-indigo-600" />Visuels soumis</div><div className="mt-3 grid h-28 place-items-center overflow-hidden rounded-lg bg-slate-50">{selected.image ? <img src={selected.image} alt={`Visuel soumis : ${selected.name}`} className="h-full w-full object-contain p-2" /> : <span className="text-[10px] text-slate-400">Aucun visuel soumis</span>}</div><p className="mt-2 text-center text-[9px] text-slate-500">SKU {selected.sku} · vérifier l’authenticité et la qualité</p></div><div className="rounded-xl border border-slate-100 p-4"><p className="text-xs font-bold">Contrôles avant publication</p><ul className="mt-3 space-y-2 text-[10px] text-slate-600"><li>✓ Prix et stock vérifiés</li><li>✓ Vendeur partenaire : {selected.seller}</li><li>! Vérifier conformité des photos et garantie</li><li>! Confirmer les informations techniques</li></ul><button type="button" onClick={() => setEditing(toCatalogDraft(selected))} className="mt-4 inline-flex items-center gap-2 rounded-lg border border-indigo-200 px-3 py-2 text-[10px] font-bold text-indigo-700"><FilePenLine size={13} />Ouvrir la fiche produit complète</button></div></div>
        <label className="mt-4 block text-[10px] font-bold">Commentaire ciblé (requis pour demander correction)<textarea rows={2} value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Ex. ajouter la durée de garantie et une photo nette de l’étiquette..." className={inputClass} /></label>
        <div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={() => review('Publié', 'approuvé et publié.')} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2.5 text-[10px] font-bold text-white"><Check size={13} />Approuver & publier</button><button type="button" onClick={() => review('Modifications demandées', 'correction demandée au vendeur.')} className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 px-3 py-2.5 text-[10px] font-bold text-amber-800"><MessageSquareWarning size={13} />Demander correction</button><button type="button" onClick={() => review('Rejeté', 'rejeté par la modération.')} className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-3 py-2.5 text-[10px] font-bold text-rose-700"><X size={13} />Rejeter / dépublier</button></div>
      </section> : <section className="grid min-h-64 place-items-center rounded-2xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-500">Sélectionnez une fiche en attente pour la contrôler.</section>}
    </div>
    {editing && <CatalogProductEditor editing={editing} setEditing={(updater) => setEditing((current) => current ? updater(current) : current)} onClose={() => setEditing(null)} onSave={saveFullProduct} notice={notice} onNotice={setNotice} inspectionMode />}
  </>;
}
