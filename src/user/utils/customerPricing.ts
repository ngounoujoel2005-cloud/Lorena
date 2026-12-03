import type { Product } from '../types/store';

const SESSION_STORAGE_KEY = 'lorena_market_session_v1';

export function hasCustomerAccount() {
  try {
    return Boolean(sessionStorage.getItem(SESSION_STORAGE_KEY));
  } catch {
    return false;
  }
}

export function productPriceForCustomer(product: Product, eligible: boolean) {
  if (eligible) return product;
  const hasDiscount = Boolean(product.oldPrice && product.oldPrice > product.price);
  return {
    ...product,
    price: hasDiscount && product.oldPrice ? product.oldPrice : product.price,
    oldPrice: undefined,
    discountPct: undefined,
    badgeType: product.badgeType === 'clearance' ? undefined : product.badgeType,
  };
}

export function getCustomerUnitPrice(product: Product, eligible: boolean) {
  return eligible || !product.oldPrice || product.oldPrice <= product.price
    ? product.price
    : product.oldPrice;
}
