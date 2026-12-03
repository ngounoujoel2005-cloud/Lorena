import { useSyncExternalStore } from 'react';
import { PRODUCTS } from '../../user/data/catalog';
import type { CategorySlug } from '../../user/types/store';

export type StorefrontSectionKind = 'daily-specials' | 'promo' | 'carousel' | 'categories';

export interface StorefrontSection {
  id: string;
  kind: StorefrontSectionKind;
  titleFr: string;
  titleEn: string;
  descriptionFr: string;
  descriptionEn: string;
  active: boolean;
  productIds: string[];
  categoryIds?: CategorySlug[];
  custom?: boolean;
}

function section(
  id: string,
  kind: StorefrontSectionKind,
  titleFr: string,
  titleEn: string,
  descriptionFr: string,
  descriptionEn: string,
  predicate: (product: (typeof PRODUCTS)[number]) => boolean,
): StorefrontSection {
  return {
    id,
    kind,
    titleFr,
    titleEn,
    descriptionFr,
    descriptionEn,
    active: true,
    productIds: PRODUCTS.filter(predicate).map((product) => product.id),
  };
}

const vipIds = [
  'watch-chronos-steel', 'headphones-studio-anc', 'earbuds-pro-anc',
  'titan-x5-pro', 'iphone-13-pro-sm', 'speaker-sonus-360', 'tv-lg-55-4k', 'ac-icona-125',
];

export const DEFAULT_STOREFRONT_SECTIONS: StorefrontSection[] = [
  section('daily-specials', 'daily-specials', 'Offres Spéciales du Jour', 'Daily Specials', 'Les produits mis à l’honneur aujourd’hui.', 'Products highlighted today.', (product) => (product.discountPct ?? 0) > 0),
  section('vip-accessories', 'promo', 'Accessoires VIP', 'VIP Accessories', 'Sélection luxe et prestige.', 'Luxury and prestige selection.', (product) => vipIds.includes(product.id)),
  section('flash-offers', 'promo', 'Mes Offres Flash', 'My Flash Deals', 'Les meilleures offres du moment.', 'The best deals right now.', (product) => product.sections.includes('top_discounts')),
  section('good-deals', 'promo', 'Good Deal & Loto', 'Good Deal & Loto', 'Les bons plans et avantages Lorena.', 'Lorena deals and benefits.', (product) => product.sections.includes('best_offers_new')),
  section('vip-products', 'carousel', 'Mes Offres & Accessoires VIP', 'My Offers & VIP Accessories', 'Produits sélectionnés pour la vitrine VIP.', 'Products selected for the VIP showcase.', (product) => vipIds.includes(product.id) || product.price >= 45000),
  { ...section('browse-categories', 'categories', 'Parcourir par catégorie', 'Browse by category', 'Accès rapide aux rayons.', 'Quick access to departments.', () => false), categoryIds: ['electronique', 'fashion', 'gros-electromenager', 'sante-beaute', 'maison-bureau', 'telephones-tablettes', 'petit-electromenager', 'informatique', 'bebe', 'supermarche', 'autres'] },
  section('best-offers-new', 'carousel', 'Meilleures offres · Nouveautés', 'Best deals · New arrivals', 'Découvrez les nouveautés disponibles.', 'Explore new arrivals.', (product) => product.sections.includes('best_offers_new')),
  section('best-offers-clearance', 'carousel', 'Meilleures offres · Déstockage', 'Best deals · Clearance', 'Offres de déstockage sélectionnées.', 'Selected clearance deals.', (product) => product.sections.includes('best_offers_clearance')),
  section('daily-selection', 'carousel', 'Sélection du Jour', 'Today’s Selection', 'La sélection du moment.', 'Today’s hand-picked selection.', (product) => product.sections.includes('daily_selection')),
  section('trending', 'carousel', 'Les Incontournables du Moment', 'Trending now', 'Les produits à ne pas manquer.', 'Products you should not miss.', (product) => product.sections.includes('cooling')),
  section('second-hand', 'carousel', 'L’Univers des Suspendus', 'Pre-owned Universe', 'Découvrez les produits de seconde main.', 'Discover pre-owned products.', (product) => product.sections.includes('second_hand')),
  section('smart-tv', 'carousel', 'Téléviseurs & Smart TV', 'TVs & Smart TVs', 'Le divertissement à la maison.', 'Home entertainment.', (product) => product.sections.includes('smart_tv')),
  section('freezers', 'carousel', 'Gardez au Frais', 'Keep it cool', 'Réfrigérateurs et congélateurs.', 'Refrigerators and freezers.', (product) => product.sections.includes('freezers')),
  section('blenders', 'carousel', 'Mélangez & Savourez', 'Mix & enjoy', 'Équipement cuisine et petits appareils.', 'Kitchen gear and small appliances.', (product) => product.sections.includes('blenders') || product.sections.includes('kitchen')),
  section('top-discounts', 'carousel', 'Promotions à ne pas manquer', 'Top discounts', 'Les réductions mises en avant.', 'Featured discounts.', (product) => product.sections.includes('top_discounts')),
];

const STORAGE_KEY = 'lorena-storefront-merchandising-v1';
const listeners = new Set<() => void>();

function normalizeSections(value: unknown): StorefrontSection[] | null {
  if (!Array.isArray(value)) return null;
  const saved = value.filter((item): item is StorefrontSection =>
    Boolean(item && typeof item === 'object'
      && typeof item.id === 'string'
      && typeof item.titleFr === 'string'
      && typeof item.titleEn === 'string'
      && Array.isArray(item.productIds))
  );
  const savedById = new Map(saved.map((item) => [item.id, item]));
  const defaults = DEFAULT_STOREFRONT_SECTIONS.map((item) => {
    const changed = savedById.get(item.id);
    if (!changed) return item;
    savedById.delete(item.id);
    return { ...item, ...changed };
  });
  return [...defaults, ...savedById.values()];
}

function readSections() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return DEFAULT_STOREFRONT_SECTIONS;
    return normalizeSections(JSON.parse(saved)) ?? DEFAULT_STOREFRONT_SECTIONS;
  } catch {
    return DEFAULT_STOREFRONT_SECTIONS;
  }
}

let sections = readSections();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notify() {
  listeners.forEach((listener) => listener());
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY || !event.newValue) return;
    try {
      const next = normalizeSections(JSON.parse(event.newValue));
      if (next) {
        sections = next;
        notify();
      }
    } catch {
      // Ignore malformed cross-tab demo data and keep the last valid snapshot.
    }
  });
}

export function updateStorefrontSections(updater: (current: StorefrontSection[]) => StorefrontSection[]) {
  sections = updater(sections);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sections));
  } catch {
    // Keep the storefront preview usable if local storage is unavailable.
  }
  notify();
}

export function useStorefrontSections() {
  return useSyncExternalStore(subscribe, () => sections, () => DEFAULT_STOREFRONT_SECTIONS);
}
