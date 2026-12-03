import type { CategorySlug, HomeSectionKey, Product } from '../types/store';

export interface ServerProduct {
  id: string;
  sku: string;
  brand: string;
  nameFr: string;
  nameEn: string;
  descriptionFr: string;
  descriptionEn: string;
  imageUrl?: string | null;
  priceXaf: number;
  comparePriceXaf?: number | null;
  stock: number;
  warrantyMonths: number;
  homeSections: string[];
  category?: { slug: string };
  store?: { id: string; name: string; slug?: string } | null;
  variants?: Array<{ id: string; labelFr: string; labelEn: string; priceDelta: number; stock: number }>;
}

const validSections = new Set<HomeSectionKey>(['best_offers_new', 'best_offers_clearance', 'daily_selection', 'kitchen', 'cooling', 'second_hand', 'hightech', 'beauty', 'smart_tv', 'freezers', 'blenders', 'top_discounts']);
const validCategories = new Set<CategorySlug>(['all', 'electronique', 'fashion', 'gros-electromenager', 'sante-beaute', 'maison-bureau', 'telephones-tablettes', 'petit-electromenager', 'informatique', 'bebe', 'supermarche', 'autres']);

export function mapServerProduct(item: ServerProduct): Product {
  const oldPrice = item.comparePriceXaf && item.comparePriceXaf > item.priceXaf ? item.comparePriceXaf : undefined;
  const category = item.category?.slug as CategorySlug;
  return {
    id: item.id,
    sku: item.sku,
    brand: item.brand || item.store?.name || 'Lorena Market',
    seller: item.store?.name,
    category: validCategories.has(category) ? category : 'autres',
    sections: item.homeSections.filter((section): section is HomeSectionKey => validSections.has(section as HomeSectionKey)),
    nameFr: item.nameFr,
    nameEn: item.nameEn,
    shortNoteFr: item.descriptionFr.slice(0, 140),
    shortNoteEn: item.descriptionEn.slice(0, 140),
    descriptionFr: item.descriptionFr,
    descriptionEn: item.descriptionEn,
    price: item.priceXaf,
    oldPrice,
    discountPct: oldPrice ? Math.round((1 - item.priceXaf / oldPrice) * 100) : undefined,
    image: item.imageUrl || '',
    warrantyMonths: item.warrantyMonths,
    stockQty: item.stock,
    variants: item.variants?.length ? item.variants.map((variant) => ({ id: variant.id, labelFr: variant.labelFr, labelEn: variant.labelEn, priceDelta: variant.priceDelta })) : [{ id: `${item.id}-standard`, labelFr: 'Standard', labelEn: 'Standard', priceDelta: 0 }],
    specs: [],
  };
}
