import { useSyncExternalStore } from 'react';
import type { AdminRole } from '../shared/adminTypes';

export type AdminUserRole = AdminRole | 'client';
export type AdminUserStatus = 'Actif' | 'Suspendu' | 'Invitation envoyée';
export type StoreApplicationStatus = 'En attente de vérification' | 'Approuvée' | 'Rejetée' | 'Informations complémentaires requises';
export type PaymentChannel = 'MTN MoMo' | 'Orange Money' | 'Espèces / COD' | 'Virement';
export type ReconciliationStatus = 'Rapproché' | 'En attente' | 'Écart détecté';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminUserRole;
  status: AdminUserStatus;
  lastActive: string;
}

export interface StoreApplication {
  id: string;
  owner: string;
  email: string;
  storeName: string;
  description: string;
  niu: string;
  rccm: string;
  phone: string;
  pickupAddress: string;
  payoutAccount: string;
  documents: string[];
  contractAccepted: boolean;
  status: StoreApplicationStatus;
  vendorStatus?: 'Actif' | 'Suspendu' | 'Désactivé';
  decisionNote: string;
  submittedAt: string;
}

export interface AdminTransaction {
  id: string;
  orderId: string;
  payer: string;
  customerId: string;
  products: string;
  seller: string;
  channel: PaymentChannel;
  operatorReference: string;
  courier?: string;
  amount: number;
  commission: number;
  status: ReconciliationStatus;
  date: string;
}

export interface AdminAuditEvent {
  id: string;
  actor: string;
  role: string;
  action: string;
  target: string;
  before: string;
  after: string;
  timestamp: string;
  status: 'Journalisé' | 'À examiner' | 'Signalé';
}

export interface AdminSessionRecord {
  id: string;
  actor: string;
  role: string;
  device: string;
  ip: string;
  login: string;
  logout: string;
  duration: string;
}

export interface AdminAd {
  id: string;
  title: string;
  placement: string;
  advertiser: string;
  target: string;
  budget: number;
  starts: string;
  ends: string;
  status: 'Actif' | 'Planifié' | 'Terminé';
}

export interface AdminVendorPayout {
  id: string;
  seller: string;
  gross: number;
  commission: number;
  returns: number;
  net: number;
  account: string;
  status: 'À valider' | 'Approuvé' | 'Payé';
  confirmed?: boolean;
}

export interface AdminDemoState {
  users: AdminUser[];
  categories: { id: string; name: string; parent: string }[];
  storeApplications: StoreApplication[];
  transactions: AdminTransaction[];
  auditEvents: AdminAuditEvent[];
  sessions: AdminSessionRecord[];
  ads: AdminAd[];
  payouts: AdminVendorPayout[];
  weeklyClose: {
    period: string;
    mtnExpected: number;
    mtnActual: number;
    orangeExpected: number;
    orangeActual: number;
    cashExpected: number;
    cashActual: number;
    observation: string;
    locked: boolean;
  };
}

const STORAGE_KEY = 'lorena-admin-finance-audit-demo-v1';

const initialState: AdminDemoState = {
  users: [
    { id: 'ADM-001', name: 'Administrateur Lorena', email: 'admin@lorena.cm', role: 'admin', status: 'Actif', lastActive: 'En ligne · session actuelle' },
    { id: 'ACC-014', name: 'Nadine Essomba', email: 'comptable@lorena.cm', role: 'accountant', status: 'Actif', lastActive: 'Aujourd’hui · 14:02' },
    { id: 'ADV-021', name: 'Samuel Melingui', email: 'conseiller@lorena.cm', role: 'advisor', status: 'Actif', lastActive: 'Aujourd’hui · 13:47' },
    { id: 'LOG-008', name: 'Patrick Biloa', email: 'logistique@lorena.cm', role: 'logistics', status: 'Actif', lastActive: 'Aujourd’hui · 12:31' },
    { id: 'LIV-014', name: 'Aline Tchoumi', email: 'livreur@lorena.cm', role: 'courier', status: 'Actif', lastActive: 'Aujourd’hui · 11:52' },
    { id: 'VEN-014', name: 'Nadine Essomba', email: 'vendeur@lorena.cm', role: 'seller', status: 'Actif', lastActive: 'Aujourd’hui · 10:18' },
    { id: 'CLI-250', name: 'Armand Kotto', email: 'armand.k@example.cm', role: 'client', status: 'Actif', lastActive: 'Hier · 18:42' },
    { id: 'CLI-251', name: 'Aïcha Mballa', email: 'aicha.m@example.cm', role: 'client', status: 'Actif', lastActive: 'Aujourd’hui · 09:16' },
  ],
  categories: [
    { id: 'CAT-01', name: 'Électronique', parent: 'Racine' },
    { id: 'CAT-02', name: 'Téléphonie & accessoires', parent: 'Électronique' },
    { id: 'CAT-03', name: 'Informatique', parent: 'Électronique' },
    { id: 'CAT-04', name: 'Maison & confort', parent: 'Racine' },
    { id: 'CAT-05', name: 'Petit électroménager', parent: 'Maison & confort' },
    { id: 'CAT-06', name: 'Beauté & soins', parent: 'Racine' },
  ],
  storeApplications: [
    { id: 'APP-023', owner: 'Nadine Essomba', email: 'vendeur@lorena.cm', storeName: 'Douala Tech', description: 'Équipements électroniques et accessoires sélectionnés, avec garantie et assistance locale.', niu: 'M052300014560N', rccm: 'RC/DLA/2023/B/0456', phone: '+237 6 90 12 34 56', pickupAddress: 'Akwa, rue Joss, Douala', payoutAccount: 'MTN MoMo ···· 3456', documents: ['CNI propriétaire · vérifiée', 'Attestation NIU · vérifiée', 'Extrait RCCM · vérifié'], contractAccepted: true, status: 'Approuvée', vendorStatus: 'Actif', decisionNote: 'Dossier vérifié · accès vendeur activé.', submittedAt: '20/05/2025 · 10:42' },
    { id: 'APP-026', owner: 'Estelle Nguemo', email: 'estelle@energieplus.example', storeName: 'Énergie Plus', description: 'Batteries, énergie solaire et accessoires de recharge.', niu: 'M052600078921K', rccm: 'RC/YDE/2024/B/0712', phone: '+237 6 99 42 17 30', pickupAddress: 'Mvan, avenue de l’Indépendance, Yaoundé', payoutAccount: 'Orange Money ···· 1730', documents: ['CNI propriétaire · vérifiée', 'Attestation NIU · reçue', 'Extrait RCCM · reçu'], contractAccepted: true, status: 'En attente de vérification', decisionNote: '', submittedAt: '30/11/2026 · 09:12' },
    { id: 'APP-025', owner: 'Jean-Paul Fokou', email: 'jp@maisonconfort.example', storeName: 'Maison & Confort', description: 'Mobilier, décoration et équipements pour la maison.', niu: 'M052400019834F', rccm: 'RC/DLA/2023/B/1803', phone: '+237 6 77 30 18 03', pickupAddress: 'Bonamoussadi, Douala', payoutAccount: 'MTN MoMo ···· 1803', documents: ['CNI propriétaire · vérifiée', 'Attestation NIU · à renouveler', 'Extrait RCCM · reçu'], contractAccepted: false, status: 'Informations complémentaires requises', decisionNote: 'Fournir une attestation NIU valide et accepter la version active du contrat.', submittedAt: '29/11/2026 · 16:40' },
    { id: 'APP-024', owner: 'Chantal Moukouri', email: 'cm@mobilecenter.example', storeName: 'Mobile Center', description: 'Téléphonie mobile et accessoires certifiés.', niu: 'M052200043612A', rccm: 'RC/DLA/2022/B/0231', phone: '+237 6 90 44 12 08', pickupAddress: 'Akwa, boulevard de la Liberté, Douala', payoutAccount: 'Compte bancaire ···· 6021', documents: ['CNI propriétaire · vérifiée', 'Attestation NIU · vérifiée', 'Extrait RCCM · vérifié'], contractAccepted: true, status: 'Approuvée', decisionNote: 'Dossier vérifié.', submittedAt: '25/11/2026 · 11:20' },
  ],
  transactions: [
    { id: 'TX-81120', orderId: 'LM-2408', payer: 'Aïcha Mballa', customerId: 'CLI-251', products: 'Infinix Note 40 × 1', seller: 'Douala Tech', channel: 'Orange Money', operatorReference: 'OM-237-844921', amount: 189900, commission: 18990, status: 'Rapproché', date: '30/11/2026 · 14:22' },
    { id: 'TX-81119', orderId: 'LM-2407', payer: 'Paul Nguema', customerId: 'CLI-244', products: 'Mixeur Moulinex 600 W × 1', seller: 'Douala Tech', channel: 'MTN MoMo', operatorReference: 'MM-237-120579', amount: 39500, commission: 3160, status: 'En attente', date: '30/11/2026 · 13:16' },
    { id: 'TX-81118', orderId: 'LM-2404', payer: 'Nadine Fopa', customerId: 'CLI-238', products: 'Mixeur Moulinex 600 W × 1', seller: 'Douala Tech', channel: 'Espèces / COD', operatorReference: 'COD-2404', courier: 'Aline T. · LIV-014', amount: 46500, commission: 3720, status: 'Écart détecté', date: '30/11/2026 · 12:45' },
    { id: 'TX-81117', orderId: 'LM-2403', payer: 'Jean Penda', customerId: 'CLI-232', products: 'Écouteurs TWS Pro × 1', seller: 'Mobile Center', channel: 'Orange Money', operatorReference: 'OM-237-844807', amount: 32900, commission: 3290, status: 'Rapproché', date: '30/11/2026 · 11:08' },
    { id: 'TX-81116', orderId: 'LM-2402', payer: 'Sonia Kengne', customerId: 'CLI-229', products: 'Powerbank 20 000 mAh × 1', seller: 'Énergie Plus', channel: 'Virement', operatorReference: 'VIR-BC-90127', amount: 18900, commission: 1890, status: 'En attente', date: '29/11/2026 · 16:52' },
    { id: 'TX-81115', orderId: 'LM-2398', payer: 'Armand Kotto', customerId: 'CLI-250', products: 'Infinix Note 40 × 1', seller: 'Douala Tech', channel: 'MTN MoMo', operatorReference: 'MM-237-120401', amount: 189900, commission: 18990, status: 'Rapproché', date: '28/11/2026 · 17:20' },
    { id: 'TX-81114', orderId: 'LM-2396', payer: 'Grace Nono', customerId: 'CLI-221', products: 'Congélateur Innova 250 L × 1', seller: 'Maison & Confort', channel: 'Espèces / COD', operatorReference: 'COD-2396', courier: 'Samuel M. · LIV-013', amount: 245000, commission: 19600, status: 'Rapproché', date: '28/11/2026 · 14:02' },
  ],
  auditEvents: [
    { id: 'AUD-5824', actor: 'Administrateur Lorena', role: 'Administrateur', action: 'Modification du prix', target: 'Infinix Note 40 · INF-N40-256', before: '189 900 FCFA', after: '179 900 FCFA', timestamp: '30/11/2026 · 14:42:18', status: 'Journalisé' },
    { id: 'AUD-5823', actor: 'Nadine Essomba', role: 'Gestionnaire de catalogue', action: 'Publication produit', target: 'Mixeur Moulinex 600 W · MX-600-WH', before: 'En attente', after: 'Publié', timestamp: '30/11/2026 · 14:08:06', status: 'Journalisé' },
    { id: 'AUD-5822', actor: 'Nadine Essomba', role: 'Comptable', action: 'Validation reçu', target: 'LM-2398 · REC-207', before: 'En attente', after: 'Validé · 189 900 FCFA', timestamp: '30/11/2026 · 13:51:40', status: 'Journalisé' },
    { id: 'AUD-5821', actor: 'Patrick Biloa', role: 'Responsable logistique', action: 'Assignation livreur', target: 'COL-2408 · LM-2408', before: 'Non assigné', after: 'Aline T. · LIV-014', timestamp: '30/11/2026 · 12:32:11', status: 'Journalisé' },
    { id: 'AUD-5820', actor: 'Nadine Essomba', role: 'Comptable', action: 'Écart caisse signalé', target: 'COD-2404 · LM-2404', before: '46 500 FCFA théorique', after: '45 000 FCFA compté · écart −1 500 FCFA', timestamp: '30/11/2026 · 12:20:09', status: 'Signalé' },
  ],
  sessions: [
    { id: 'SES-941', actor: 'Samuel Melingui', role: 'Gestionnaire de catalogue', device: 'Windows · Chrome 131', ip: '192.0.2.18', login: '30/11/2026 · 10:00:12', logout: '30/11/2026 · 14:00:07', duration: '4 h 00 min' },
    { id: 'SES-940', actor: 'Aline Tchoumi', role: 'Livreur', device: 'Android · Chrome Mobile', ip: '198.51.100.90', login: '30/11/2026 · 07:15:21', logout: 'En cours', duration: '8 h 42 min' },
    { id: 'SES-939', actor: 'Nadine Essomba', role: 'Comptable', device: 'Windows · Edge 130', ip: '192.0.2.18', login: '30/11/2026 · 08:32:04', logout: 'En cours', duration: '7 h 25 min' },
  ],
  ads: [
    { id: 'ADS-014', title: 'Rentrée connectée', placement: 'Bannière accueil', advertiser: 'Lorena Market', target: '/promotions/rentree-connectee', budget: 180000, starts: '2026-11-25', ends: '2026-12-10', status: 'Actif' },
    { id: 'ADS-013', title: 'Énergie solaire · Énergie Plus', placement: 'Produit sponsorisé', advertiser: 'Énergie Plus', target: '/boutique/energie-plus/solaire', budget: 75000, starts: '2026-12-02', ends: '2026-12-16', status: 'Planifié' },
    { id: 'ADS-012', title: 'Black Friday maison', placement: 'Pop-up promotionnel', advertiser: 'Maison & Confort', target: '/promotions/black-friday-maison', budget: 120000, starts: '2026-11-20', ends: '2026-11-29', status: 'Terminé' },
  ],
  payouts: [
    { id: 'REV-042', seller: 'Douala Tech', gross: 312000, commission: 31200, returns: 15800, net: 265000, account: 'MTN MoMo ···· 3456', status: 'À valider' },
    { id: 'REV-041', seller: 'Maison & Confort', gross: 204000, commission: 16320, returns: 10180, net: 187500, account: 'MTN MoMo ···· 1803', status: 'À valider' },
    { id: 'REV-040', seller: 'Mobile Center', gross: 546000, commission: 54600, returns: 0, net: 491400, account: 'Compte bancaire ···· 6021', status: 'Approuvé' },
  ],
  weeklyClose: {
    period: '23/11/2026 – 29/11/2026',
    mtnExpected: 488000,
    mtnActual: 488000,
    orangeExpected: 621500,
    orangeActual: 621500,
    cashExpected: 198000,
    cashActual: 196500,
    observation: 'Écart espèces de 1 500 FCFA lié au reçu COD-2404 à vérifier.',
    locked: false,
  },
};

function isAdminDemoState(value: unknown): value is AdminDemoState {
  if (!value || typeof value !== 'object') return false;
  const state = value as Partial<AdminDemoState>;
  return Array.isArray(state.users) && Array.isArray(state.categories) && Array.isArray(state.storeApplications) && Array.isArray(state.transactions) && Boolean(state.weeklyClose);
}

function readInitialState(): AdminDemoState {
  if (typeof localStorage === 'undefined') return initialState;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return initialState;
    const parsed: unknown = JSON.parse(saved);
    return isAdminDemoState(parsed) ? parsed : initialState;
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
      if (isAdminDemoState(parsed)) {
        state = parsed;
        notify();
      }
    } catch {
      // Keep the last valid snapshot.
    }
  });
}

export function updateAdminDemo(updater: (current: AdminDemoState) => AdminDemoState) {
  state = updater(state);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Keep the in-memory demo usable if browser storage is unavailable.
  }
  notify();
}

export function useAdminDemo() {
  return useSyncExternalStore(subscribe, () => state, () => initialState);
}
