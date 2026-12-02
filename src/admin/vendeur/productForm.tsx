import { useState } from 'react';
import { PageHeading } from '../shared/adminPages';
import { CatalogProductEditor, blankCatalogDraft, toCatalogDraft, type CatalogDraft } from '../shared/CatalogProductEditor';
import { updateMarketplaceDemo, useMarketplaceDemo, type SharedProduct } from '../shared/marketplaceDemoStore';
import { useSellerPortal } from './sellerPortalStore';

export function SellerProductFormPage({ onClose }: { onClose: () => void }) {
  const { products } = useMarketplaceDemo();
  const { store } = useSellerPortal();
  const editId = sessionStorage.getItem('seller-edit-product-id');
  const initialProduct = products.find((product) => product.id === editId && product.seller === store.name);
  const [draft, setDraft] = useState<CatalogDraft>(() => ({
    ...(initialProduct ? toCatalogDraft(initialProduct) : blankCatalogDraft),
    seller: store.name,
    visibility: 'Masqué',
  }));
  const [notice, setNotice] = useState('');
  const existingProduct = products.find((product) => product.id === draft.id && product.seller === store.name);

  const saveProduct = (mode: 'draft' | 'publish') => {
    const sku = draft.sku.trim();
    if (!draft.name.trim() || !sku || !Number.isFinite(draft.price) || draft.price <= 0 ||
      !Number.isInteger(draft.stock) || draft.stock < 0 ||
      (draft.promoPrice !== null && draft.promoPrice < draft.price)) {
      setNotice('Vérifiez le titre, le SKU, le prix, le stock et le prix comparatif (supérieur ou égal au prix de vente).');
      return;
    }
    if (products.some((product) => product.sku.toLocaleLowerCase('fr') === sku.toLocaleLowerCase('fr') && product.id !== draft.id)) {
      setNotice('Ce SKU existe déjà dans le catalogue partagé. Choisissez une référence unique.');
      return;
    }

    const product: SharedProduct = {
      id: draft.id ?? `seller-${Date.now()}`,
      name: draft.name.trim(),
      sku,
      category: draft.category,
      price: draft.price,
      stock: draft.stock,
      seller: store.name,
      status: mode === 'draft' ? 'Brouillon' : 'En attente',
      description: draft.description.trim(),
      image: draft.images[0],
      images: draft.images,
      comparePrice: draft.promoPrice ?? undefined,
      condition: draft.condition,
      authenticity: draft.authenticity,
      variants: draft.variants,
      moderationNote: undefined,
      featured: existingProduct?.featured,
      brand: draft.brand,
      gender: draft.gender,
      parentCategory: draft.parentCategory,
      visibility: 'Masqué',
      publishDate: draft.publishDate,
      sellingType: draft.sellingType,
      weight: draft.weight,
      packageLength: draft.packageLength,
      packageWidth: draft.packageWidth,
      packageHeight: draft.packageHeight,
      discountValue: draft.discountValue,
      discountType: draft.discountType,
      pageTitle: draft.pageTitle,
      metaDescription: draft.metaDescription,
    };

    updateMarketplaceDemo((current) => ({
      ...current,
      products: draft.id
        ? current.products.map((item) => item.id === draft.id ? product : item)
        : [product, ...current.products],
    }));
    sessionStorage.removeItem('seller-edit-product-id');
    setNotice(mode === 'publish'
      ? 'Fiche soumise à la modération. Elle restera masquée jusqu’à sa validation.'
      : 'Brouillon enregistré dans le catalogue partagé.');
    if (!draft.id) {
      setDraft({ ...blankCatalogDraft, seller: store.name, visibility: 'Masqué' });
    }
  };

  return <>
    <PageHeading title={existingProduct ? 'Modifier le produit' : 'Créer une fiche produit'} subtitle="Formulaire catalogue complet partagé avec la logistique. Toute nouvelle fiche ou modification reste masquée jusqu’à la validation." />
    {existingProduct?.moderationNote && <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900"><strong>Correction demandée par la modération :</strong> {existingProduct.moderationNote}</div>}
    <CatalogProductEditor
      editing={draft}
      setEditing={setDraft}
      onClose={onClose}
      onSave={(mode) => saveProduct(mode === 'draft' ? 'draft' : 'publish')}
      notice={notice}
      onNotice={setNotice}
      sellerMode
    />
  </>;
}
