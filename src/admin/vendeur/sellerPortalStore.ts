import { useSyncExternalStore } from 'react';

export type SellerStoreStatus = 'Active' | 'En attente de validation' | 'Suspendue';
export type SellerSubOrderStatus = 'Nouvelle' | 'Confirmée / En préparation' | 'Prête pour collecte / remise au hub' | 'Expédiée' | 'Livrée' | 'Annulée / Rupture';

export interface SellerStoreProfile {
  name: string;
  slug: string;
  description: string;
  category: string;
  pickupAddress: string;
  phone: string;
  email: string;
  payoutMethod: string;
  payoutDetails: string;
  logoName: string;
  bannerName: string;
  openingHours: string;
  returnPolicy: string;
  status: SellerStoreStatus;
  statusReason?: string;
  vacationMode: boolean;
  configured: boolean;
}

export interface SellerDispute {
  id: string;
  type: 'Refus produit/commande' | 'Suspension boutique' | 'Fermeture boutique';
  subject: string;
  orderId?: string;
  productId?: string;
  reason: string;
  status: 'En cours' | 'Résolu' | 'Demande transmise';
  createdAt: string;
}

export interface SellerShipment {
  id: string;
  cartId: string;
  customer: string;
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  depositedAt: string;
}

export interface SellerPortalState {
  store: SellerStoreProfile;
  contractAccepted: boolean;
  currentContractVersion: string;
  acceptedContractVersion: string;
  contractUpdatedAt: string;
  representative: string;
  acceptedAt: string;
  contractHistory: { version: string; date: string; representative: string }[];
  subOrderStatuses: Record<string, SellerSubOrderStatus>;
  returns: SellerReturn[];
  disputes: SellerDispute[];
  shipments: SellerShipment[];
  closureRequest?: { reason: string; requestedAt: string; status: 'En attente' | 'Approuvée' | 'Refusée' };
}

export interface SellerReturn {
  id: string;
  orderId: string;
  product: string;
  customer: string;
  reason: string;
  inspection: string;
  status: 'Réponse attendue' | 'Retour accepté' | 'Contestation envoyée' | 'Article reçu';
  detail: string;
  evidence: string;
  receiptId?: string;
  receiptStatus?: 'En attente' | 'Validé' | 'Rejeté';
  receiptReason?: string;
  receivedAt?: string;
}

const STORAGE_KEY = 'lorena-demo-seller-portal-v1';
const LEGACY_STORAGE_KEY = STORAGE_KEY;
const ADMIN_SESSION_KEY = 'lorena_admin_demo_session_v1';
const SELLER_STORES: Record<string, Pick<SellerStoreProfile, 'name' | 'slug' | 'description' | 'category' | 'pickupAddress' | 'phone' | 'email' | 'payoutDetails' | 'logoName' | 'bannerName'>> = {
  'seller-douala-tech': {
    name: 'Douala Tech', slug: 'douala-tech',
    description: 'Équipements électroniques et accessoires sélectionnés, avec garantie et assistance locale.',
    category: 'Électronique', pickupAddress: 'Akwa, rue Joss, Douala',
    phone: '+237 6 90 12 34 56', email: 'contact@doualatech.example',
    payoutDetails: '+237 6 90 12 34 56 · MTN MoMo',
    logoName: 'douala-tech-logo.png', bannerName: 'douala-tech-cover.jpg',
  },
  'seller-mobile-center': {
    name: 'Mobile Center', slug: 'mobile-center',
    description: 'Téléphones, accessoires mobiles et objets connectés.',
    category: 'Électronique', pickupAddress: 'Akwa, Douala',
    phone: '+237 6 90 44 12 08', email: 'contact@mobilecenter.example',
    payoutDetails: '+237 6 90 44 12 08 · Orange Money',
    logoName: 'mobile-center-logo.png', bannerName: 'mobile-center-cover.jpg',
  },
  'seller-maison-confort': {
    name: 'Maison & Confort', slug: 'maison-confort',
    description: 'Équipement de la maison, cuisine et confort au quotidien.',
    category: 'Maison', pickupAddress: 'Bonamoussadi, Douala',
    phone: '+237 6 77 30 18 03', email: 'contact@maisonconfort.example',
    payoutDetails: '+237 6 77 30 18 03 · MTN MoMo',
    logoName: 'maison-confort-logo.png', bannerName: 'maison-confort-cover.jpg',
  },
  'seller-energie-plus': {
    name: 'Énergie Plus', slug: 'energie-plus',
    description: 'Solutions d’énergie, éclairage et alimentation électrique.',
    category: 'Énergie', pickupAddress: 'Mvan, Yaoundé',
    phone: '+237 6 99 42 17 30', email: 'contact@energieplus.example',
    payoutDetails: '+237 6 99 42 17 30 · Orange Money',
    logoName: 'energie-plus-logo.png', bannerName: 'energie-plus-cover.jpg',
  },
};

const initialState: SellerPortalState = {
  store: {
    name: 'Douala Tech',
    slug: 'douala-tech',
    description: 'Équipements électroniques et accessoires sélectionnés, avec garantie et assistance locale.',
    category: 'Électronique',
    pickupAddress: 'Akwa, rue Joss, Douala',
    phone: '+237 6 90 12 34 56',
    email: 'contact@doualatech.example',
    payoutMethod: 'Mobile Money',
    payoutDetails: '+237 6 90 12 34 56 · MTN MoMo',
    logoName: 'douala-tech-logo.png',
    bannerName: 'douala-tech-cover.jpg',
    openingHours: 'Lun–Sam · 08:00–18:00',
    returnPolicy: 'Retours selon les conditions communes Lorena Market, sous 7 jours après livraison.',
    status: 'Active',
    vacationMode: false,
    configured: true,
  },
  contractAccepted: false,
  currentContractVersion: 'v2.2',
  acceptedContractVersion: 'v2.1',
  contractUpdatedAt: '02/12/2026',
  representative: 'Nadine Essomba',
  acceptedAt: '20/05/2025 · 10:42',
  contractHistory: [
    { version: 'v2.0', date: '12/02/2025', representative: 'Nadine Essomba' },
    { version: 'v2.1', date: '20/05/2025 · 10:42', representative: 'Nadine Essomba' },
  ],
  subOrderStatuses: {
    'LM-2408': 'Confirmée / En préparation',
    'LM-2407': 'Nouvelle',
  },
  returns: [
    {
      id: 'RET-031',
      orderId: 'LM-2398',
      product: 'Smartphone Infinix Note 40',
      customer: 'Armand K.',
      reason: 'Produit déclaré neuf, emballage déjà ouvert',
      inspection: 'Contrôle logistique effectué · conformité à confirmer avec le vendeur',
      status: 'Réponse attendue',
      detail: 'Le bon de réception est créé; votre réponse est attendue avant le 02/12.',
      evidence: 'photos-inspection-RET-031.jpg',
      receiptId: 'BR-RET-031',
      receiptStatus: 'Validé',
      receiptReason: 'Produit reçu et contrôlé; conformité à confirmer avec le vendeur.',
      receivedAt: '30/11/2026 · 14:25',
    },
  ],
  disputes: [
    {
      id: 'LIT-318',
      type: 'Refus produit/commande',
      subject: 'Mixeur Moulinex 600 W · commande LM-2407',
      orderId: 'LM-2407',
      productId: 'vendor-mx-600',
      reason: 'Carton arrivé endommagé au point de collecte; photos transmises à la logistique.',
      status: 'En cours',
      createdAt: '30/11/2026 · 10:42',
    },
    {
      id: 'LIT-312',
      type: 'Suspension boutique',
      subject: 'Vérification administrative',
      reason: 'RCCM arrivé à expiration; accès rétabli après réception du document renouvelé.',
      status: 'Résolu',
      createdAt: '12/10/2026 · 09:15',
    },
  ],
  shipments: [],
};

function isSellerPortalState(value: unknown): value is SellerPortalState {
  if (!value || typeof value !== 'object') return false;
  const state = value as Partial<SellerPortalState>;
  return Boolean(state.store && Array.isArray(state.contractHistory) && state.subOrderStatuses && Array.isArray(state.returns));
}

function createInitialState(accountId = 'seller-douala-tech', storeName?: string): SellerPortalState {
  const storeConfig = SELLER_STORES[accountId];
  if (!storeConfig && !storeName) return initialState;
  const name = storeName ?? storeConfig?.name ?? 'Nouvelle boutique';
  const store = storeConfig ?? {
    ...initialState.store,
    name,
    slug: name.toLocaleLowerCase('fr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    status: 'En attente de validation' as const,
    configured: false,
  };
  if (accountId === 'seller-douala-tech') return { ...initialState, store: { ...initialState.store, ...store } };
  return {
    ...initialState,
    store: { ...initialState.store, ...store, status: 'Active', configured: true },
    contractAccepted: false,
    acceptedContractVersion: '',
    representative: 'Compte vendeur partenaire',
    acceptedAt: '',
    contractHistory: [],
    subOrderStatuses: {},
    returns: [],
    disputes: [],
    shipments: [],
  };
}

function normalizeSellerPortalState(value: SellerPortalState, accountId: string): SellerPortalState {
  const saved = value as Partial<SellerPortalState>;
  const defaults = createInitialState(accountId);
  const historyVersion = saved.contractHistory?.slice().reverse().find((item) => item.version)?.version ?? '';
  const acceptedContractVersion = saved.acceptedContractVersion ?? (saved.contractAccepted ? historyVersion : '');
  const currentContractVersion = defaults.currentContractVersion;
  return {
    ...defaults,
    ...saved,
    store: { ...defaults.store, ...saved.store },
    currentContractVersion,
    acceptedContractVersion,
    contractAccepted: acceptedContractVersion === currentContractVersion,
    contractUpdatedAt: defaults.contractUpdatedAt,
    contractHistory: saved.contractHistory ?? defaults.contractHistory,
    subOrderStatuses: saved.subOrderStatuses ?? defaults.subOrderStatuses,
    returns: saved.returns ?? defaults.returns,
    disputes: saved.disputes ?? defaults.disputes,
    shipments: saved.shipments ?? [],
  };
}

function storageKey(accountId: string) {
  return `${STORAGE_KEY}:${accountId}`;
}

function readState(accountId: string): SellerPortalState {
  const defaults = createInitialState(accountId);
  if (typeof localStorage === 'undefined') return defaults;
  try {
    const saved = localStorage.getItem(storageKey(accountId))
      ?? (accountId === 'seller-douala-tech' ? localStorage.getItem(LEGACY_STORAGE_KEY) : null);
    if (!saved) return defaults;
    const parsed: unknown = JSON.parse(saved);
    return isSellerPortalState(parsed) ? normalizeSellerPortalState(parsed, accountId) : defaults;
  } catch {
    return defaults;
  }
}

const states = new Map<string, SellerPortalState>();
const listeners = new Map<string, Set<() => void>>();

function getState(accountId: string) {
  if (!states.has(accountId)) states.set(accountId, readState(accountId));
  return states.get(accountId) ?? createInitialState(accountId);
}

function getActiveSellerAccountId() {
  if (typeof sessionStorage === 'undefined') return 'seller-douala-tech';
  try {
    const session = JSON.parse(sessionStorage.getItem(ADMIN_SESSION_KEY) ?? 'null') as {
      accountId?: string;
      role?: string;
      storeName?: string;
    } | null;
    if (session?.role !== 'seller') return 'seller-douala-tech';
    if (session.accountId?.startsWith('seller-')) return session.accountId;
    return getSellerAccountIdForStore(session.storeName ?? 'Douala Tech');
  } catch {
    return 'seller-douala-tech';
  }
}

export function getSellerAccountIdForStore(storeName: string) {
  const existing = Object.entries(SELLER_STORES).find(([, store]) => store.name.toLocaleLowerCase('fr') === storeName.toLocaleLowerCase('fr'));
  if (existing) return existing[0];
  return `seller-${storeName.toLocaleLowerCase('fr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
}

function subscribe(accountId: string, listener: () => void) {
  const accountListeners = listeners.get(accountId) ?? new Set<() => void>();
  accountListeners.add(listener);
  listeners.set(accountId, accountListeners);
  return () => accountListeners.delete(listener);
}

function notify(accountId: string) {
  listeners.get(accountId)?.forEach((listener) => listener());
}

export function updateSellerPortalForAccount(accountId: string, updater: (current: SellerPortalState) => SellerPortalState) {
  const state = updater(getState(accountId));
  states.set(accountId, state);
  try {
    localStorage.setItem(storageKey(accountId), JSON.stringify(state));
  } catch {
    // Keep the in-memory prototype usable when browser storage is unavailable.
  }
  notify(accountId);
}

export function updateSellerPortalForStore(storeName: string, updater: (current: SellerPortalState) => SellerPortalState) {
  const accountId = getSellerAccountIdForStore(storeName);
  updateSellerPortalForAccount(accountId, updater);
}

export function updateSellerPortal(updater: (current: SellerPortalState) => SellerPortalState) {
  updateSellerPortalForAccount(getActiveSellerAccountId(), updater);
}

export function useSellerPortal(accountId = getActiveSellerAccountId()) {
  return useSyncExternalStore(
    (listener) => subscribe(accountId, listener),
    () => getState(accountId),
    () => createInitialState(accountId),
  );
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (!event.key?.startsWith(`${STORAGE_KEY}:`) || !event.newValue) return;
    const accountId = event.key.slice(STORAGE_KEY.length + 1);
    try {
      const parsed: unknown = JSON.parse(event.newValue);
      if (isSellerPortalState(parsed)) {
        states.set(accountId, normalizeSellerPortalState(parsed, accountId));
        notify(accountId);
      }
    } catch {
      // Keep the last valid local snapshot.
    }
  });
}
