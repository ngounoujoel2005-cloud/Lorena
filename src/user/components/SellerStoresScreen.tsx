import { ArrowLeft, MapPin, Search, Store } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useAdminDemo } from '../../admin/comptable et administration/adminDemoStore';
import { useMarketplaceDemo, type SharedProduct } from '../../admin/shared/marketplaceDemoStore';
import { PRODUCTS } from '../data/catalog';
import type { CategorySlug, Locale, Product } from '../types/store';
import { ProductCard } from './ProductCard';
import { mapServerProduct, type ServerProduct } from '../utils/mapServerCatalog';

interface StoreCardData { id: string; storeName: string; description: string; pickupAddress: string; owner: string; slug?: string; productCount?: number }

interface SellerStoresScreenProps {
  locale: Locale;
  wishlistIds: string[];
  compareIds: string[];
  waitlistIds: string[];
  recentlyAddedId: string | null;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onToggleCompare: (productId: string) => void;
  onNotifyMe: (product: Product) => void;
  onBackHome: () => void;
  initialStoreName?: string | null;
}

export function toStoreProduct(shared: SharedProduct): Product {
  const catalogProduct = PRODUCTS.find((product) => product.id === shared.id || product.sku === shared.sku);
  if (catalogProduct) {
    return {
      ...catalogProduct,
      id: shared.id,
      nameFr: shared.name,
      nameEn: shared.name,
      brand: shared.brand || shared.seller,
      seller: shared.seller,
      price: shared.price,
      oldPrice: shared.comparePrice && shared.comparePrice > shared.price ? shared.comparePrice : undefined,
      discountPct: shared.comparePrice && shared.comparePrice > shared.price
        ? Math.round((1 - shared.price / shared.comparePrice) * 100)
        : undefined,
      image: shared.image || shared.images?.[0] || catalogProduct.image,
      stockQty: shared.stock,
    };
  }
  const category: CategorySlug = [
    'all', 'electronique', 'fashion', 'gros-electromenager', 'sante-beaute',
    'maison-bureau', 'telephones-tablettes', 'petit-electromenager', 'informatique',
    'bebe', 'supermarche', 'autres',
  ].includes(shared.category) ? shared.category as CategorySlug : 'electronique';
  const rawVariants: unknown[] = Array.isArray(shared.variants) ? shared.variants : [];
  const variants = rawVariants.length
    ? rawVariants.map((variant) => {
      if (typeof variant === 'string') return variant;
      if (variant && typeof variant === 'object' && 'labelFr' in variant && typeof variant.labelFr === 'string') return variant.labelFr;
      return 'Standard';
    })
    : ['Standard'];
  return {
    id: shared.id,
    sku: shared.sku,
    brand: shared.brand || shared.seller,
    seller: shared.seller,
    category,
    sections: ['best_offers_new'],
    nameFr: shared.name,
    nameEn: shared.name,
    shortNoteFr: shared.description || `Vendu par ${shared.seller}`,
    shortNoteEn: shared.description || `Sold by ${shared.seller}`,
    descriptionFr: shared.description || `Produit proposé par ${shared.seller}.`,
    descriptionEn: shared.description || `Product offered by ${shared.seller}.`,
    price: shared.price,
    oldPrice: shared.comparePrice && shared.comparePrice > shared.price ? shared.comparePrice : undefined,
    discountPct: shared.comparePrice && shared.comparePrice > shared.price
      ? Math.round((1 - shared.price / shared.comparePrice) * 100)
      : undefined,
    image: shared.image || shared.images?.[0] || '',
    warrantyMonths: 0,
    stockQty: shared.stock,
    variants: variants.map((label, index) => ({
      id: `${shared.id}-variant-${index}`,
      labelFr: label,
      labelEn: label,
      priceDelta: 0,
    })),
    specs: [],
  };
}

export function SellerStoresScreen({
  locale,
  wishlistIds,
  compareIds,
  waitlistIds,
  recentlyAddedId,
  onSelectProduct,
  onQuickAdd,
  onToggleWishlist,
  onToggleCompare,
  onNotifyMe,
  onBackHome,
  initialStoreName = null,
}: SellerStoresScreenProps) {
  const { storeApplications } = useAdminDemo();
  const { products } = useMarketplaceDemo();
  const [selectedStoreName, setSelectedStoreName] = useState<string | null>(initialStoreName);
  const [query, setQuery] = useState('');
  const [databaseStores, setDatabaseStores] = useState<StoreCardData[] | null>(null);
  const [databaseStoreProducts, setDatabaseStoreProducts] = useState<Product[] | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    void fetch('/api/catalog/stores', { signal: controller.signal }).then(async (response) => response.ok ? response.json() : null).then((payload) => {
      if (Array.isArray(payload?.stores)) setDatabaseStores(payload.stores.map((store: { id: string; name: string; slug: string; description: string; productCount: number }) => ({ id: store.id, storeName: store.name, description: store.description, pickupAddress: '', owner: store.name, slug: store.slug, productCount: store.productCount })));
    }).catch(() => undefined);
    return () => controller.abort();
  }, []);
  const demoStores = useMemo(() => storeApplications.filter((application) =>
    application.status === 'Approuvée' && (application.vendorStatus ?? 'Actif') === 'Actif'
  ), [storeApplications]);
  const activeStores: StoreCardData[] = databaseStores ?? demoStores.map((store) => ({ id: store.id, storeName: store.storeName, description: store.description, pickupAddress: store.pickupAddress, owner: store.owner }));
  useEffect(() => setSelectedStoreName(initialStoreName), [initialStoreName]);
  useEffect(() => {
    const selected = databaseStores?.find((store) => store.storeName === selectedStoreName);
    if (!databaseStores || !selected?.slug) { setDatabaseStoreProducts(null); return; }
    const controller = new AbortController();
    setDatabaseStoreProducts([]);
    void fetch(`/api/catalog/products?store=${encodeURIComponent(selected.slug)}&limit=100`, { signal: controller.signal }).then(async (response) => response.ok ? response.json() : null).then((payload) => {
      if (Array.isArray(payload?.products)) setDatabaseStoreProducts(payload.products.map((product: ServerProduct) => mapServerProduct(product)));
    }).catch(() => undefined);
    return () => controller.abort();
  }, [databaseStores, selectedStoreName]);
  const storeProducts = useMemo(() => products.filter((product) =>
    product.status === 'Publié' && product.visibility !== 'Masqué' && product.stock > 0
  ), [products]);
  const visibleStores = activeStores.filter((store) =>
    `${store.storeName} ${store.description} ${store.pickupAddress}`
      .toLocaleLowerCase(locale)
      .includes(query.trim().toLocaleLowerCase(locale))
  );
  const selectedStore = activeStores.find((store) => store.storeName === selectedStoreName);
  const selectedProducts = selectedStore
    ? databaseStores ? databaseStoreProducts ?? [] : storeProducts.filter((product) => product.seller === selectedStore.storeName).map(toStoreProduct)
    : [];
  const filteredProducts = selectedProducts.filter((product) =>
    `${product.nameFr} ${product.brand} ${product.sku}`
      .toLocaleLowerCase(locale)
      .includes(query.trim().toLocaleLowerCase(locale))
  );

  return (
    <section className="mx-auto max-w-[1360px] px-3 py-6 sm:px-5 sm:py-8">
      <div className="ice-surface rounded-3xl p-5 sm:p-8">
        <button type="button" onClick={selectedStore ? () => { setSelectedStoreName(null); setQuery(''); } : onBackHome}
          className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/70 px-4 py-2 text-xs font-bold text-indigo-800">
          <ArrowLeft size={15} />{locale === 'fr' ? 'Retour' : 'Back'}
        </button>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[.18em] text-indigo-600">Lorena Market</p>
            <h1 className="mt-1 text-2xl font-black text-slate-950 sm:text-3xl">
              {selectedStore?.storeName ?? (locale === 'fr' ? 'Nos boutiques partenaires' : 'Partner stores')}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              {selectedStore?.description ?? (locale === 'fr'
                ? 'Découvrez les vendeurs partenaires vérifiés et leurs produits disponibles sur la plateforme.'
                : 'Discover verified partner sellers and the products available on the platform.')}
            </p>
          </div>
          <label className="relative block w-full sm:max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <span className="sr-only">{locale === 'fr' ? 'Rechercher une boutique ou un produit' : 'Search stores or products'}</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)}
              placeholder={locale === 'fr' ? 'Rechercher...' : 'Search...'}
              className="min-h-11 w-full rounded-xl border border-slate-200 bg-white/90 pl-9 pr-3 text-sm outline-none focus:border-indigo-400" />
          </label>
        </div>
      </div>

      {selectedStore ? (
        <div className="mt-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-700"><Store size={22} /></span>
              <div><p className="font-extrabold text-slate-900">{selectedStore.owner}</p><p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500"><MapPin size={13} />{selectedStore.pickupAddress}</p></div>
            </div>
            <p className="text-xs font-bold text-indigo-700">{filteredProducts.length} {locale === 'fr' ? 'produit(s)' : 'product(s)'}</p>
          </div>
          {filteredProducts.length ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {filteredProducts.map((product) => <ProductCard key={product.id} product={product} locale={locale}
              isWishlisted={wishlistIds.includes(product.id)} isCompared={compareIds.includes(product.id)}
              isWaitlisted={waitlistIds.includes(product.id)} justAdded={recentlyAddedId === product.id}
              onSelectProduct={onSelectProduct} onQuickAdd={onQuickAdd} onToggleWishlist={onToggleWishlist}
              onToggleCompare={onToggleCompare} onNotifyMe={onNotifyMe} />)}
          </div> : <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            {locale === 'fr' ? 'Aucun produit publié disponible dans cette boutique pour le moment.' : 'No published products are currently available in this store.'}
          </p>}
        </div>
      ) : visibleStores.length ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleStores.map((store) => {
            const count = store.productCount ?? storeProducts.filter((product) => product.seller === store.storeName).length;
            return <button key={store.id} type="button" onClick={() => { setSelectedStoreName(store.storeName); setQuery(''); }}
              className="group rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md">
              <div className="flex items-start justify-between gap-3">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-indigo-50 text-indigo-700"><Store size={25} /></span>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold text-emerald-700">{locale === 'fr' ? 'Vendeur vérifié' : 'Verified seller'}</span>
              </div>
              <h2 className="mt-4 text-lg font-black text-slate-900 group-hover:text-indigo-700">{store.storeName}</h2>
              <p className="mt-1 line-clamp-2 min-h-10 text-xs leading-5 text-slate-500">{store.description}</p>
              <p className="mt-3 inline-flex items-center gap-1 text-[10px] text-slate-500"><MapPin size={13} />{store.pickupAddress}</p>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-xs font-bold text-indigo-700">{count} {locale === 'fr' ? 'produit(s)' : 'product(s)'}</span>
                <span className="text-xs font-extrabold">{locale === 'fr' ? 'Voir la boutique →' : 'Visit store →'}</span>
              </div>
            </button>;
          })}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <Store className="mx-auto text-slate-400" size={28} />
          <p className="mt-3 font-bold text-slate-700">{locale === 'fr' ? 'Aucune boutique partenaire active trouvée.' : 'No active partner stores found.'}</p>
        </div>
      )}
    </section>
  );
}

