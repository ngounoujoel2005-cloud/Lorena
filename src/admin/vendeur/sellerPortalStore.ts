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
  vacationMode: boolean;
  configured: boolean;
}

export interface SellerPortalState {
  store: SellerStoreProfile;
  contractAccepted: boolean;
  representative: string;
  acceptedAt: string;
  contractHistory: { version: string; date: string; representative: string }[];
  subOrderStatuses: Record<string, SellerSubOrderStatus>;
  returns: SellerReturn[];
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
}

const STORAGE_KEY = 'lorena-demo-seller-portal-v1';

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
  contractAccepted: true,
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
      inspection: 'Ouvert · conformité à vérifier',
      status: 'Réponse attendue',
      detail: 'Le contrôle qualité demande votre retour avant le 02/12.',
      evidence: 'photos-inspection-RET-031.jpg',
    },
  ],
};

function isSellerPortalState(value: unknown): value is SellerPortalState {
  if (!value || typeof value !== 'object') return false;
  const state = value as Partial<SellerPortalState>;
  return Boolean(state.store && Array.isArray(state.contractHistory) && state.subOrderStatuses && Array.isArray(state.returns));
}

function readInitialState(): SellerPortalState {
  if (typeof localStorage === 'undefined') return initialState;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return initialState;
    const parsed: unknown = JSON.parse(saved);
    return isSellerPortalState(parsed) ? parsed : initialState;
  } catch {
    return initialState;
  }
}

let state = readInitialState();
const listeners = new Set<() => void>();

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
      const parsed: unknown = JSON.parse(event.newValue);
      if (isSellerPortalState(parsed)) {
        state = parsed;
        notify();
      }
    } catch {
      // Keep the last valid local snapshot.
    }
  });
}

export function updateSellerPortal(updater: (current: SellerPortalState) => SellerPortalState) {
  state = updater(state);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Keep the in-memory prototype usable when browser storage is unavailable.
  }
  notify();
}

export function useSellerPortal() {
  return useSyncExternalStore(subscribe, () => state, () => initialState);
}
