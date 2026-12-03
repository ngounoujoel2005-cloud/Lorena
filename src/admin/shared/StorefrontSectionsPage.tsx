import { useEffect, useMemo, useState } from 'react';
import { Check, Eye, EyeOff, Plus, Save, Search, Store, Trash2 } from 'lucide-react';
import { CATEGORIES_META, PRODUCTS } from '../../user/data/catalog';
import type { CategorySlug } from '../../user/types/store';
import { updateStorefrontSections, useStorefrontSections, type StorefrontSection } from './storefrontMerchandisingStore';
import { useMarketplaceDemo } from './marketplaceDemoStore';
import { PageHeading } from './adminPages';
import { mapServerProduct, type ServerProduct } from '../../user/utils/mapServerCatalog';

interface ProductOption {
  id: string;
  name: string;
  sku: string;
  seller: string;
  category: string;
  price: number;
  stock: number;
  status: string;
}

const money = (amount: number) => `${new Intl.NumberFormat('fr-FR').format(amount)} FCFA`;

export function StorefrontSectionsPage() {
  const sections = useStorefrontSections();
  const { products: sharedProducts } = useMarketplaceDemo();
  const [drafts, setDrafts] = useState(sections);
  const [selectedId, setSelectedId] = useState(sections[0]?.id ?? '');
  const [productQuery, setProductQuery] = useState('');
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [serverSlugs, setServerSlugs] = useState<Set<string>>(new Set());
  const [serverCustomSlugs, setServerCustomSlugs] = useState<Set<string>>(new Set());
  const [serverProducts, setServerProducts] = useState<ProductOption[] | null>(null);

  useEffect(() => setDrafts(sections), [sections]);

  useEffect(() => {
    let active = true;
    Promise.all([fetch('/api/admin/storefront/sections'), fetch('/api/catalog/products?limit=100')]).then(async ([sectionResponse, productResponse]) => {
      if (!sectionResponse.ok || !productResponse.ok) return;
      const sectionPayload = await sectionResponse.json() as { sections: Array<{ id: string; slug: string; kind: StorefrontSection['kind']; titleFr: string; titleEn: string; descriptionFr: string; descriptionEn: string; active: boolean; custom?: boolean; categoryIds?: CategorySlug[]; products: ServerProduct[] }> };
      const productPayload = await productResponse.json() as { products: ServerProduct[] };
      if (!active) return;
      const fetched = sectionPayload.sections.map((item) => ({ id: item.slug, kind: item.kind, titleFr: item.titleFr, titleEn: item.titleEn, descriptionFr: item.descriptionFr, descriptionEn: item.descriptionEn, active: item.active, custom: item.custom, categoryIds: item.categoryIds ?? [], productIds: item.products.map((product) => product.id) }));
      updateStorefrontSections((current) => [...fetched, ...current.filter((item) => !fetched.some((entry) => entry.id === item.id))]);
      setServerSlugs(new Set(sectionPayload.sections.map((item) => item.slug)));
      setServerCustomSlugs(new Set(sectionPayload.sections.filter((item) => item.custom).map((item) => item.slug)));
      setServerProducts(productPayload.products.map((item) => { const product = mapServerProduct(item); return { id: product.id, name: product.nameFr, sku: product.sku, seller: product.seller ?? 'Lorena Market', category: product.category, price: product.price, stock: product.stockQty, status: product.stockQty > 0 ? 'PUBLISHED' : 'Rupture' }; }));
    }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  const productOptions = useMemo<ProductOption[]>(() => {
    if (serverProducts) return serverProducts;
    const sharedSkus = new Set(sharedProducts.map((product) => product.sku));
    const fromMarketplace = sharedProducts.map((product) => ({
      id: product.id,
      name: product.name,
      sku: product.sku,
      seller: product.seller,
      category: product.category,
      price: product.price,
      stock: product.stock,
      status: product.status,
    }));
    const catalogOnly = PRODUCTS.filter((product) => !sharedSkus.has(product.sku)).map((product) => ({
      id: product.id,
      name: product.nameFr,
      sku: product.sku,
      seller: 'Lorena Market',
      category: product.category,
      price: product.price,
      stock: product.stockQty,
      status: 'Publié',
    }));
    return [...fromMarketplace, ...catalogOnly].sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  }, [sharedProducts, serverProducts]);

  const selected = drafts.find((section) => section.id === selectedId);
  const filteredProducts = productOptions.filter((product) =>
    `${product.name} ${product.sku} ${product.seller} ${product.category}`
      .toLocaleLowerCase('fr')
      .includes(productQuery.trim().toLocaleLowerCase('fr'))
  );
  const updateSelected = (update: (section: StorefrontSection) => StorefrontSection) => {
    setDrafts((current) => current.map((section) => section.id === selectedId ? update(section) : section));
    setSaved(false);
  };
  const addSection = () => {
    const id = `custom-${Date.now()}`;
    const custom: StorefrontSection = {
      id,
      kind: 'carousel',
      titleFr: 'Nouvelle sélection',
      titleEn: 'New selection',
      descriptionFr: 'Une sélection de produits pour la page d’accueil.',
      descriptionEn: 'A product selection for the home page.',
      active: true,
      productIds: [],
      custom: true,
    };
    setDrafts((current) => [...current, custom]);
    setSelectedId(id);
    setProductQuery('');
    setSaved(false);
  };
  const save = async () => {
    setSaving(true); setNotice('');
    try {
      for (const [index, section] of drafts.entries()) {
        const body = { slug: section.id, titleFr: section.titleFr, titleEn: section.titleEn, descriptionFr: section.descriptionFr, descriptionEn: section.descriptionEn, active: section.active, sortOrder: index, productIds: section.productIds, categoryIds: section.categoryIds ?? [] };
        const response = section.custom && !serverSlugs.has(section.id)
          ? await fetch('/api/admin/storefront/sections', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
          : await fetch(`/api/admin/storefront/sections/${encodeURIComponent(section.id)}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        if (!response.ok) { const payload = await response.json().catch(() => ({})) as { error?: string }; throw new Error(payload.error || 'Enregistrement refusé. Connectez-vous avec un compte autorisé et vérifiez que les produits sont publiés.'); }
      }
      for (const slug of serverCustomSlugs) if (!drafts.some((section) => section.id === slug)) {
        const response = await fetch(`/api/admin/storefront/sections/${encodeURIComponent(slug)}`, { method: 'DELETE' });
        if (!response.ok) throw new Error('Impossible de supprimer une section personnalisée.');
      }
      updateStorefrontSections(() => drafts); setServerSlugs(new Set(drafts.map((section) => section.id))); setServerCustomSlugs(new Set(drafts.filter((section) => section.custom).map((section) => section.id))); setSaved(true); setNotice('Les vitrines sont enregistrées et visibles sur la page d’accueil.');
    } catch (error) { setSaved(false); setNotice(error instanceof Error ? error.message : 'Erreur lors de l’enregistrement.'); }
    finally { setSaving(false); }
  };

  return (
    <div>
      <PageHeading
        title="Sections de la page d’accueil"
        subtitle="Activez les espaces de la boutique, choisissez leurs produits et créez de nouvelles sélections visibles par les clients. Les changements sont partagés avec le site utilisateur dans ce navigateur."
      />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4">
        <div className="flex items-start gap-3"><Store className="mt-0.5 text-indigo-700" size={18} /><p className="text-xs leading-5 text-indigo-950"><strong>Catalogue public uniquement.</strong> Seuls les produits publiés avec du stock apparaissent sur la page d’accueil. Les produits en attente, masqués ou en rupture restent indisponibles pour les sélections publiques.</p></div>
        <div className="flex items-center gap-2"><button type="button" onClick={addSection} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-indigo-200 bg-white px-3 py-2 text-xs font-bold text-indigo-800"><Plus size={15} />Créer une section</button><button type="button" disabled={saving} onClick={() => void save()} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-indigo-700 px-4 py-2 text-xs font-extrabold text-white"><Save size={15} />{saving ? 'Enregistrement�' : saved ? 'Enregistré' : 'Enregistrer'}</button></div>
      </div>

      {notice && <p role="status" className={`mb-4 text-xs font-semibold ${saved ? 'text-emerald-700' : 'text-amber-700'}`}>{notice}</p>}
      <div className="grid gap-5 xl:grid-cols-[minmax(240px,0.8fr)_minmax(0,1.8fr)]">
        <nav aria-label="Sections de la boutique" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-4"><h2 className="text-sm font-extrabold">Espaces d’accueil</h2><p className="mt-1 text-[10px] text-slate-500">{drafts.length} section(s)</p></div>
          <div className="max-h-[70vh] divide-y divide-slate-100 overflow-y-auto">
            {drafts.map((section) => <button key={section.id} type="button" onClick={() => { setSelectedId(section.id); setProductQuery(''); }}
              aria-current={selectedId === section.id ? 'page' : undefined}
              className={`w-full px-4 py-3 text-left ${selectedId === section.id ? 'bg-indigo-50' : 'hover:bg-slate-50'}`}>
              <span className="flex items-center justify-between gap-2"><strong className="text-xs">{section.titleFr}</strong><span className={`rounded-full px-2 py-1 text-[9px] font-bold ${section.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>{section.active ? 'Actif' : 'Masqué'}</span></span>
              <span className="mt-1 block text-[10px] text-slate-500">{section.kind === 'categories' ? `${section.categoryIds?.length ?? 0} catégories` : `${section.productIds.length} produit(s)`}</span>
            </button>)}
          </div>
        </nav>

        {selected ? <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div><p className="text-[10px] font-black uppercase tracking-wider text-indigo-600">{selected.custom ? 'Section personnalisée' : selected.kind === 'categories' ? 'Rayons de navigation' : selected.kind === 'promo' ? 'Vitrine promotionnelle' : 'Carrousel de produits'}</p><h2 className="mt-1 text-lg font-black">{selected.titleFr}</h2></div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => updateSelected((section) => ({ ...section, active: !section.active }))} className={`inline-flex min-h-10 items-center gap-2 rounded-lg border px-3 text-xs font-bold ${selected.active ? 'border-amber-200 text-amber-800' : 'border-emerald-200 text-emerald-800'}`}>
                {selected.active ? <EyeOff size={14} /> : <Eye size={14} />}{selected.active ? 'Masquer' : 'Publier'}
              </button>
              {selected.custom && <button type="button" onClick={() => { setDrafts((current) => current.filter((section) => section.id !== selected.id)); setSelectedId(drafts.find((section) => section.id !== selected.id)?.id ?? ''); }} aria-label="Supprimer la section" className="grid h-10 w-10 place-items-center rounded-lg border border-rose-200 text-rose-700"><Trash2 size={15} /></button>}
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="text-[10px] font-bold text-slate-600">Titre affiché (français)<input value={selected.titleFr} onChange={(event) => updateSelected((section) => ({ ...section, titleFr: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs" /></label>
            <label className="text-[10px] font-bold text-slate-600">Title shown (English)<input value={selected.titleEn} onChange={(event) => updateSelected((section) => ({ ...section, titleEn: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs" /></label>
            <label className="text-[10px] font-bold text-slate-600 sm:col-span-2">Description courte<textarea rows={2} value={selected.descriptionFr} onChange={(event) => updateSelected((section) => ({ ...section, descriptionFr: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs" /></label>
          </div>

          {selected.kind === 'categories' ? <div className="mt-5">
            <h3 className="text-xs font-extrabold">Catégories visibles</h3>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{CATEGORIES_META.map((category) => {
              const checked = selected.categoryIds?.includes(category.slug) ?? false;
              return <label key={category.slug} className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 p-3 text-xs">
                <input type="checkbox" checked={checked} onChange={() => updateSelected((section) => {
                  const categories = section.categoryIds ?? [];
                  return { ...section, categoryIds: checked ? categories.filter((id) => id !== category.slug) : [...categories, category.slug] };
                })} />
                <span>{category.labelFr}</span>
              </label>;
            })}</div>
          </div> : <div className="mt-5">
            <div className="flex flex-wrap items-end justify-between gap-3"><div><h3 className="text-xs font-extrabold">Produits de cette section</h3><p className="mt-1 text-[10px] text-slate-500">{selected.productIds.length} produit(s) sélectionné(s)</p></div><label className="relative block w-full sm:max-w-xs"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><span className="sr-only">Rechercher un produit</span><input value={productQuery} onChange={(event) => setProductQuery(event.target.value)} placeholder="Nom, SKU, vendeur..." className="min-h-10 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-xs" /></label></div>
            <div className="mt-3 max-h-[440px] divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200">
              {filteredProducts.map((product) => {
                const checked = selected.productIds.includes(product.id);
                const available = (product.status === 'PUBLISHED' || product.status === 'Publié') && product.stock > 0;
                return <label key={`${product.id}-${product.sku}`} className={`flex items-center gap-3 p-3 ${available || checked ? 'cursor-pointer hover:bg-slate-50' : 'cursor-not-allowed bg-slate-50 opacity-60'}`}>
                  <input type="checkbox" checked={checked} disabled={!available && !checked} onChange={() => updateSelected((section) => ({
                    ...section,
                    productIds: checked ? section.productIds.filter((id) => id !== product.id) : [...section.productIds, product.id],
                  }))} />
                  <span className="min-w-0 flex-1"><strong className="block truncate text-xs">{product.name}</strong><span className="mt-1 block truncate text-[9px] text-slate-500">{product.sku} · {product.seller} · {product.category}</span></span>
                  <span className="shrink-0 text-right"><strong className="block text-[10px]">{money(product.price)}</strong><span className={`mt-1 block text-[9px] ${available ? 'text-emerald-700' : 'text-slate-500'}`}>{available ? `${product.stock} en stock` : product.status === 'Publié' ? 'Rupture' : product.status}</span></span>
                </label>;
              })}
              {filteredProducts.length === 0 && <p className="p-6 text-center text-xs text-slate-500">Aucun produit correspondant.</p>}
            </div>
          </div>}
          {saved && <p role="status" className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-emerald-700"><Check size={15} />Modifications enregistrées et partagées avec la boutique.</p>}
        </section> : <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">Sélectionnez une section pour la configurer.</div>}
      </div>
    </div>
  );
}
