import { useSyncExternalStore } from 'react';
import { PRODUCTS } from '../../user/data/catalog';

export type SharedDeliveryStatus =
  | 'À préparer'
  | 'En attente d’acceptation'
  | 'Assignée'
  | 'En cours de livraison'
  | 'Livrée'
  | 'Échec / reportée'
  | 'À consolider'
  | 'Prête à expédier';

export interface SharedDelivery {
  id: string;
  orderId: string;
  customer: string;
  phone: string;
  address: string;
  zone: string;
  status: SharedDeliveryStatus;
  courier: string;
  eta: string;
  multiVendor: boolean;
  urgency: 'Normale' | 'Prioritaire' | 'Urgente';
  timeline: string[];
  incident?: string;
  courierResponse?: 'En attente' | 'Acceptée' | 'Refusée';
  proofName?: string;
  proofData?: string;
}

export interface SharedProduct {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
  seller: string;
  status: 'Publié' | 'Brouillon' | 'En attente' | 'Masqué' | 'Modifications demandées' | 'Rejeté';
  description?: string;
  image?: string;
  images?: string[];
  comparePrice?: number;
  condition?: 'Neuf scellé' | 'Reconditionné' | 'Deuxième main';
  authenticity?: 'Original' | 'Générique';
  variants?: string[];
  moderationNote?: string;
  featured?: boolean;
  brand?: string;
  gender?: 'Homme' | 'Femme' | 'Unisexe';
  parentCategory?: string;
  visibility?: 'Publié' | 'Planifié' | 'Masqué';
  publishDate?: string;
  sellingType?: 'En magasin' | 'En ligne' | 'En magasin et en ligne';
  weight?: number;
  packageLength?: number;
  packageWidth?: number;
  packageHeight?: number;
  discountValue?: number;
  discountType?: 'Pourcentage' | 'Montant fixe';
  pageTitle?: string;
  metaDescription?: string;
}

export interface SharedOrderLine {
  product: string;
  sku: string;
  seller: string;
  quantity: number;
  variant?: string;
  collectionStatus: 'En attente vendeur' | 'Reçu au hub' | 'Vérifié' | 'Emballé';
}

export interface SharedOrder {
  id: string;
  customer: string;
  zone: string;
  status: 'Paiement en attente' | 'À assigner' | 'En attente livreur' | 'Assignée' | 'En préparation' | 'Expédiée' | 'Livrée';
  amount: number;
  payment: string;
  multiVendor: boolean;
  urgency: 'Normale' | 'Prioritaire' | 'Urgente';
  courier: string;
  lines: SharedOrderLine[];
  sellerFulfillment?: Record<string, string>;
  source?: 'Client' | 'Assistée';
}

export interface SharedCustomer {
  id: string;
  name: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone: string;
  address: string;
  orderCount: number;
}

export interface SharedCartLine {
  productId: string;
  sku: string;
  productName: string;
  seller: string;
  quantity: number;
  unitPrice: number;
  variant?: string;
}

export interface SharedCartSnapshot {
  id: string;
  customer: string;
  phone: string;
  email?: string;
  zone: string;
  updatedAt: string;
  lines: SharedCartLine[];
}

export interface SharedReceipt {
  id: string;
  orderId: string;
  customer: string;
  phone: string;
  method: string;
  reference: string;
  createdAt: string;
  expectedAmount: number;
  declaredAmount: number;
  status: 'En attente de paiement' | 'En attente de validation' | 'Validé' | 'Rejeté';
  deliveryRequested: boolean;
  proofName?: string;
  proofData?: string;
  rejectionReason?: string;
}

export interface SharedCategory {
  id: string;
  slug: string;
  name: string;
}

export interface SharedCourier {
  id: string;
  name: string;
  phone: string;
  idNumber: string;
  vehicle: 'Moto' | 'Voiture' | 'Utilitaire';
  zones: string[];
  capacity: number;
  status: 'Disponible' | 'En tournée' | 'En pause' | 'Hors ligne' | 'Suspendu';
  delivered: number;
  successRate: number;
  late: number;
}

export interface SharedCashEntry {
  id: string;
  orderId: string;
  customer: string;
  amount: number;
  receivedAt: string;
  status: 'En main' | 'Reversé au dépôt';
  depositReference?: string;
}

export interface SharedCashDeposit {
  id: string;
  amount: number;
  method: 'Espèces au hub' | 'Remise au gestionnaire';
  reference: string;
  depositedAt: string;
}

export interface MarketplaceDemoState {
  deliveries: SharedDelivery[];
  products: SharedProduct[];
  orders: SharedOrder[];
  couriers: SharedCourier[];
  cashEntries: SharedCashEntry[];
  cashDeposits: SharedCashDeposit[];
  customers: SharedCustomer[];
  carts: SharedCartSnapshot[];
  receipts: SharedReceipt[];
  categories: SharedCategory[];
}

const STORAGE_KEY = 'lorena-marketplace-operations-v1';
const demoProducts: SharedProduct[] = PRODUCTS.slice(0, 12).map((product, index) => ({
  id: product.id,
  name: product.nameFr,
  sku: product.sku,
  category: product.category,
  price: product.price,
  stock: index === 3 ? 2 : product.stockQty,
  seller: index % 3 === 0 ? 'Douala Tech' : index % 3 === 1 ? 'Maison & Confort' : 'Lorena Market',
  status: index === 5 ? 'En attente' : index === 8 ? 'Brouillon' : 'Publié',
  description: product.descriptionFr,
  image: product.image,
  images: [product.image],
  comparePrice: product.oldPrice,
  variants: product.variants.map((variant) => variant.labelFr),
}));

const vendorDemoProducts: SharedProduct[] = [
  { id: 'vendor-inf-n40', sku: 'INF-N40-256', name: 'Smartphone Infinix Note 40', seller: 'Douala Tech', category: 'electronique', price: 189900, stock: 8, status: 'Publié', description: '256 Go · double SIM · garantie vendeur 12 mois.' },
  { id: 'vendor-tws-pro', sku: 'TWS-PRO-BK', name: 'Écouteurs TWS Pro', seller: 'Mobile Center', category: 'electronique', price: 32900, stock: 18, status: 'Publié', description: 'Écouteurs sans fil avec boîtier de recharge.' },
  { id: 'vendor-pb-20k', sku: 'PB-20K', name: 'Powerbank 20 000 mAh', seller: 'Énergie Plus', category: 'electronique', price: 18900, stock: 4, status: 'En attente', description: 'Batterie externe 20 000 mAh · fiche soumise pour validation.' },
  { id: 'vendor-inn-cf250', sku: 'INN-CF250', name: 'Congélateur Innova 250 L', seller: 'Maison & Confort', category: 'gros-electromenager', price: 245000, stock: 3, status: 'Publié', description: 'Congélateur coffre 250 L · livraison sur rendez-vous.' },
  { id: 'vendor-mx-600', sku: 'MX-600-WH', name: 'Mixeur Moulinex 600 W', seller: 'Douala Tech', category: 'petit-electromenager', price: 39500, stock: 12, status: 'Publié', description: 'Mixeur 600 W avec bol gradué.' },
  { id: 'vendor-dt-hub', sku: 'DT-HUB-01', name: 'Hub USB-C 7-en-1', seller: 'Douala Tech', category: 'electronique', price: 24500, stock: 7, status: 'En attente', description: 'Hub USB-C avec HDMI, USB 3.0 et lecteur de cartes.', comparePrice: 29900, condition: 'Neuf scellé', authenticity: 'Original', variants: ['Gris sidéral'] },
  { id: 'vendor-dt-cable', sku: 'DT-CBL-100', name: 'Câble USB-C tressé 2 m', seller: 'Douala Tech', category: 'electronique', price: 7500, stock: 14, status: 'Modifications demandées', description: 'Câble de charge rapide USB-C.', comparePrice: 8900, condition: 'Neuf scellé', authenticity: 'Original', variants: ['Noir', '2 m'], moderationNote: 'Ajoutez la puissance maximale supportée et une photo lisible de l’emballage.' },
  { id: 'vendor-tv-43', sku: 'TV-LR-43', name: 'Smart TV 43 pouces Lorena Edition', seller: 'Lorena Market', category: 'electronique', price: 214900, stock: 4, status: 'Publié', description: 'Téléviseur connecté 43 pouces.' },
];

const demoCouriers: SharedCourier[] = [
  { id: 'LIV-014', name: 'Aline T.', phone: '+237 6 77 12 34 56', idNumber: 'CNI-890241', vehicle: 'Moto', zones: ['Douala', 'Bafoussam'], capacity: 8, status: 'En tournée', delivered: 142, successRate: 96, late: 6 },
  { id: 'LIV-013', name: 'Samuel M.', phone: '+237 6 90 44 12 08', idNumber: 'CNI-771034', vehicle: 'Voiture', zones: ['Yaoundé', 'Bafoussam'], capacity: 12, status: 'Disponible', delivered: 118, successRate: 93, late: 9 },
  { id: 'LIV-012', name: 'Patrick B.', phone: '+237 6 98 21 07 33', idNumber: 'CNI-602118', vehicle: 'Utilitaire', zones: ['Douala', 'Yaoundé'], capacity: 18, status: 'Disponible', delivered: 207, successRate: 98, late: 3 },
  { id: 'LIV-011', name: 'Marie K.', phone: '+237 6 55 31 27 80', idNumber: 'CNI-431005', vehicle: 'Moto', zones: ['Douala'], capacity: 6, status: 'Hors ligne', delivered: 64, successRate: 89, late: 12 },
];

const sellerArchiveDelivery: SharedDelivery = {
  id: 'COL-2398',
  orderId: 'LM-2398',
  customer: 'Armand K.',
  phone: '+237 6 79 21 54 08',
  address: 'Bonapriso, Douala',
  zone: 'Douala',
  status: 'Livrée',
  courier: 'Historique · Aline T.',
  eta: 'Livrée · 25/11',
  multiVendor: false,
  urgency: 'Normale',
  timeline: ['25/11 · Colis remis au client', '28/11 · Retour ouvert · inspection qualité demandée'],
};

const courierDemoDeliveries: SharedDelivery[] = [
  { id: 'COL-2404', orderId: 'LM-2404', customer: 'Nadine F.', phone: '+237 6 71 24 18 03', address: 'Rue des Manguiers, Akwa Nord, près de la pharmacie du Centre', zone: 'Douala', status: 'Assignée', courier: 'Aline T.', eta: 'Aujourd’hui · 15:00–17:00', multiVendor: false, urgency: 'Normale', timeline: ['11:10 · Colis remis au livreur'] },
  { id: 'COL-2403', orderId: 'LM-2403', customer: 'Jean P.', phone: '+237 6 89 40 77 21', address: 'Bonanjo, immeuble CNPS, entrée côté boulevard', zone: 'Douala', status: 'Assignée', courier: 'Aline T.', eta: 'Aujourd’hui · 16:00–18:00', multiVendor: true, urgency: 'Prioritaire', timeline: ['11:45 · Colis multi-vendeurs consolidé au hub'] },
  { id: 'COL-2402', orderId: 'LM-2402', customer: 'Sonia K.', phone: '+237 6 55 31 90 44', address: 'Deido, face collège Alfred Saker, portail vert', zone: 'Douala', status: 'Livrée', courier: 'Aline T.', eta: 'Livrée · 10:35', multiVendor: false, urgency: 'Normale', timeline: ['09:05 · Tournée démarrée', '10:35 · Remise confirmée · OTP · GPS simulé'] },
  { id: 'COL-2401', orderId: 'LM-2401', customer: 'Ruth N.', phone: '+237 6 90 02 34 71', address: 'Bonamoussadi, Denver, résidence Les Palmiers', zone: 'Douala', status: 'Assignée', courier: 'Aline T.', eta: 'Aujourd’hui · 17:00–19:00', multiVendor: false, urgency: 'Urgente', timeline: ['12:05 · Client demande appel à l’arrivée'] },
  sellerArchiveDelivery,
];

const courierDemoOrders: SharedOrder[] = [
  { id: 'LM-2404', customer: 'Nadine F.', zone: 'Douala', status: 'Assignée', amount: 46500, payment: 'Paiement à la livraison · espèces', multiVendor: false, urgency: 'Normale', courier: 'Aline T.', lines: [{ product: 'Mixeur Moulinex 600 W', sku: 'MX-600-WH', seller: 'Douala Tech', quantity: 1, collectionStatus: 'Emballé' }] },
  { id: 'LM-2403', customer: 'Jean P.', zone: 'Douala', status: 'Assignée', amount: 98700, payment: 'Paiement à la livraison · espèces', multiVendor: true, urgency: 'Prioritaire', courier: 'Aline T.', lines: [{ product: 'Écouteurs TWS Pro', sku: 'TWS-PRO-BK', seller: 'Mobile Center', quantity: 1, collectionStatus: 'Emballé' }, { product: 'Powerbank 20 000 mAh', sku: 'PB-20K', seller: 'Énergie Plus', quantity: 1, collectionStatus: 'Emballé' }] },
  { id: 'LM-2402', customer: 'Sonia K.', zone: 'Douala', status: 'Livrée', amount: 32900, payment: 'Paiement à la livraison · espèces', multiVendor: false, urgency: 'Normale', courier: 'Aline T.', lines: [{ product: 'Écouteurs TWS Pro', sku: 'TWS-PRO-BK', seller: 'Mobile Center', quantity: 1, collectionStatus: 'Emballé' }] },
  { id: 'LM-2401', customer: 'Ruth N.', zone: 'Douala', status: 'Assignée', amount: 76500, payment: 'Paiement à la livraison · espèces', multiVendor: false, urgency: 'Urgente', courier: 'Aline T.', lines: [{ product: 'Bouilloire électrique Inox', sku: 'LR-KIT-108', seller: 'Douala Tech', quantity: 1, collectionStatus: 'Emballé' }] },
];

const sellerArchiveOrder: SharedOrder = {
  id: 'LM-2398',
  customer: 'Armand K.',
  zone: 'Douala',
  status: 'Livrée',
  amount: 189900,
  payment: 'Orange Money · payé',
  multiVendor: false,
  urgency: 'Normale',
  courier: 'Historique · Aline T.',
  lines: [{ product: 'Smartphone Infinix Note 40', sku: 'INF-N40-256', seller: 'Douala Tech', quantity: 1, collectionStatus: 'Emballé' }],
};

const initialState: MarketplaceDemoState = {
  couriers: demoCouriers,
  products: [...demoProducts, ...vendorDemoProducts],
  orders: [
    { id: 'LM-2408', customer: 'Aïcha M.', zone: 'Douala', status: 'Assignée', amount: 278900, payment: 'Orange Money · payé', multiVendor: true, urgency: 'Prioritaire', courier: 'Aline T.', lines: [{ product: 'Smartphone Infinix Note 40', sku: 'INF-N40-256', seller: 'Douala Tech', quantity: 1, collectionStatus: 'Emballé' }, { product: 'Écouteurs TWS Pro', sku: 'TWS-PRO-BK', seller: 'Mobile Center', quantity: 1, collectionStatus: 'Emballé' }, { product: 'Powerbank 20 000 mAh', sku: 'PB-20K', seller: 'Énergie Plus', quantity: 1, collectionStatus: 'Emballé' }] },
    { id: 'LM-2407', customer: 'Paul N.', zone: 'Yaoundé', status: 'À assigner', amount: 245000, payment: 'Virement · à valider', multiVendor: true, urgency: 'Normale', courier: 'Non assigné', lines: [{ product: 'Congélateur Innova 250 L', sku: 'INN-CF250', seller: 'Maison & Confort', quantity: 1, collectionStatus: 'Reçu au hub' }, { product: 'Mixeur Moulinex 600 W', sku: 'MX-600-WH', seller: 'Douala Tech', quantity: 1, collectionStatus: 'En attente vendeur' }] },
    { id: 'LM-2406', customer: 'Nadège T.', zone: 'Douala', status: 'À assigner', amount: 32900, payment: 'MTN MoMo · payé', multiVendor: false, urgency: 'Urgente', courier: 'Non assigné', lines: [{ product: 'Écouteurs TWS Pro', sku: 'TWS-PRO-BK', seller: 'Mobile Center', quantity: 1, collectionStatus: 'Vérifié' }] },
    { id: 'LM-2405', customer: 'Marc E.', zone: 'Bafoussam', status: 'Expédiée', amount: 214900, payment: 'À la livraison', multiVendor: false, urgency: 'Normale', courier: 'Aline T.', lines: [{ product: 'Smart TV 43 pouces', sku: 'TV-LR-43', seller: 'Lorena Market', quantity: 1, collectionStatus: 'Emballé' }] },
    ...courierDemoOrders,
    sellerArchiveOrder,
  ],
  deliveries: [
    { id: 'COL-2408', orderId: 'LM-2408', customer: 'Aïcha M.', phone: '+237 6 77 12 34 56', address: 'Bonapriso, Douala', zone: 'Douala', status: 'En cours de livraison', courier: 'Aline T.', eta: 'Aujourd’hui · 14:30', multiVendor: true, urgency: 'Prioritaire', timeline: ['09:12 · Commande confirmée', '10:04 · Colis consolidé au hub', '11:20 · Pris en charge par Aline T.', '13:05 · En route vers Bonapriso'] },
    { id: 'COL-2407', orderId: 'LM-2407', customer: 'Paul N.', phone: '+237 6 90 44 12 08', address: 'Bastos, Yaoundé', zone: 'Yaoundé', status: 'À préparer', courier: 'Non assigné', eta: 'Demain · 09:00–12:00', multiVendor: true, urgency: 'Normale', timeline: ['10:42 · Paiement confirmé'] },
    { id: 'COL-2406', orderId: 'LM-2406', customer: 'Nadège T.', phone: '+237 6 98 21 07 33', address: 'Akwa, Douala', zone: 'Douala', status: 'Assignée', courier: 'Samuel M.', eta: 'Aujourd’hui · 16:00', multiVendor: false, urgency: 'Urgente', timeline: ['08:10 · Commande confirmée', '09:35 · Colis prêt', '10:12 · Assigné à Samuel M.'] },
    { id: 'COL-2405', orderId: 'LM-2405', customer: 'Marc E.', phone: '+237 6 77 11 22 33', address: 'Centre, Bafoussam', zone: 'Bafoussam', status: 'Échec / reportée', courier: 'Aline T.', eta: 'Reportée · 01/12', multiVendor: false, urgency: 'Normale', timeline: ['Hier 15:10 · Client injoignable'], incident: 'Client injoignable lors du premier passage.' },
    ...courierDemoDeliveries,
  ],
  cashEntries: [{ id: 'COD-2402', orderId: 'LM-2402', customer: 'Sonia K.', amount: 32900, receivedAt: 'Aujourd’hui · 10:35', status: 'En main' }],
  cashDeposits: [],
  customers: [
    { id: 'cl-01', name: 'Mme Fokou', phone: '+237 6 77 12 34 56', address: 'Yaoundé, Bastos', orderCount: 4 },
    { id: 'cl-02', name: 'M. Ebong', phone: '+237 6 90 44 12 08', address: 'Douala, Akwa', orderCount: 2 },
    { id: 'cl-03', name: 'Mme Njoya', phone: '+237 6 98 21 07 33', address: 'Bafoussam, Centre', orderCount: 7 },
  ],
  carts: [
    {
      id: 'PAN-CLI-251',
      customer: 'Aïcha Mballa',
      phone: '+237 6 77 12 34 56',
      zone: 'Douala · Bonapriso',
      updatedAt: '02/12/2026 · 10:18',
      lines: [
        { productId: 'vendor-inf-n40', sku: 'INF-N40-256', productName: 'Smartphone Infinix Note 40', seller: 'Douala Tech', quantity: 1, unitPrice: 189900, variant: '256 Go' },
        { productId: 'vendor-tws-pro', sku: 'TWS-PRO-BK', productName: 'Écouteurs TWS Pro', seller: 'Mobile Center', quantity: 1, unitPrice: 32900 },
      ],
    },
    {
      id: 'PAN-VIS-088',
      customer: 'Visiteur · session 088',
      phone: '',
      zone: 'Douala · Akwa',
      updatedAt: '02/12/2026 · 09:46',
      lines: [
        { productId: 'vendor-mx-600', sku: 'MX-600-WH', productName: 'Mixeur Moulinex 600 W', seller: 'Douala Tech', quantity: 1, unitPrice: 39500 },
      ],
    },
  ],
  receipts: [
    { id: 'REC-207', customer: 'Paul N.', orderId: 'LM-2407', phone: '+237 6 90 44 12 08', method: 'Virement bancaire', reference: 'TRX-890241', createdAt: '30/11/2026 · 10:14', expectedAmount: 245000, declaredAmount: 245000, status: 'En attente de validation', deliveryRequested: true, proofName: 'preuve_virement_lm2407.jpg' },
    { id: 'REC-206', customer: 'Aïcha M.', orderId: 'LM-2408', phone: '+237 6 77 12 34 56', method: 'Orange Money', reference: 'OM-8841207', createdAt: '30/11/2026 · 09:42', expectedAmount: 278900, declaredAmount: 278900, status: 'En attente de validation', deliveryRequested: true, proofName: 'capture_paiement_2408.jpg' },
    { id: 'REC-205', customer: 'Jean F.', orderId: 'LM-2401', phone: '+237 6 71 24 18 03', method: 'Dépôt espèces', reference: 'DEP-77381', createdAt: '29/11/2026 · 16:08', expectedAmount: 76500, declaredAmount: 75000, status: 'Validé', deliveryRequested: true, proofName: 'recu_guichet_77381.jpg' },
    { id: 'REC-204', customer: 'Sonia K.', orderId: 'LM-2402', phone: '+237 6 55 31 90 44', method: 'MTN MoMo', reference: 'MM-120558', createdAt: '29/11/2026 · 14:25', expectedAmount: 32900, declaredAmount: 32900, status: 'Rejeté', deliveryRequested: true, proofName: 'capture_momo.png', rejectionReason: 'Référence de transaction non lisible.' },
  ],
  categories: [
    { id: 'electronique', slug: 'electronique', name: 'Électronique' },
    { id: 'fashion', slug: 'fashion', name: 'Mode & accessoires' },
    { id: 'gros-electromenager', slug: 'gros-electromenager', name: 'Gros électroménager' },
    { id: 'petit-electromenager', slug: 'petit-electromenager', name: 'Petit électroménager' },
    { id: 'maison-bureau', slug: 'maison-bureau', name: 'Maison & bureau' },
    { id: 'sante-beaute', slug: 'sante-beaute', name: 'Santé & beauté' },
    { id: 'informatique', slug: 'informatique', name: 'Informatique' },
  ],
};

function isMarketplaceState(value: unknown): value is MarketplaceDemoState {
  if (!value || typeof value !== 'object') return false;
  const state = value as Partial<MarketplaceDemoState>;
  return Array.isArray(state.deliveries) && Array.isArray(state.products) && Array.isArray(state.orders);
}

function addDemoDefaults(value: MarketplaceDemoState): MarketplaceDemoState {
  const knownSkus = new Set(value.products.map((product) => product.sku));
  const knownDeliveryIds = new Set(value.deliveries.map((delivery) => delivery.id));
  const knownOrderIds = new Set(value.orders.map((order) => order.id));
  const customers = new Map((Array.isArray(value.customers) ? value.customers : initialState.customers).map((customer) => [customer.name.toLocaleLowerCase('fr'), customer]));
  for (const order of value.orders) {
    const key = order.customer.toLocaleLowerCase('fr');
    if (customers.has(key)) continue;
    const delivery = value.deliveries.find((item) => item.orderId === order.id);
    customers.set(key, {
      id: `client-${order.id}`,
      name: order.customer,
      phone: delivery?.phone ?? '',
      address: delivery?.address ?? order.zone,
      orderCount: value.orders.filter((item) => item.customer.toLocaleLowerCase('fr') === key).length,
    });
  }
  return {
    ...value,
    couriers: Array.isArray(value.couriers) ? value.couriers : demoCouriers,
    products: [...value.products, ...vendorDemoProducts.filter((product) => !knownSkus.has(product.sku))],
    deliveries: [...value.deliveries, ...courierDemoDeliveries.filter((delivery) => !knownDeliveryIds.has(delivery.id)), ...(!knownDeliveryIds.has(sellerArchiveDelivery.id) ? [sellerArchiveDelivery] : [])],
    orders: [...value.orders, ...courierDemoOrders.filter((order) => !knownOrderIds.has(order.id)), ...(!knownOrderIds.has(sellerArchiveOrder.id) ? [sellerArchiveOrder] : [])],
    cashEntries: Array.isArray(value.cashEntries) ? value.cashEntries : initialState.cashEntries,
    cashDeposits: Array.isArray(value.cashDeposits) ? value.cashDeposits : [],
    customers: [...customers.values()],
    carts: Array.isArray(value.carts) ? value.carts : initialState.carts,
    receipts: Array.isArray(value.receipts) ? value.receipts : initialState.receipts,
    categories: Array.isArray(value.categories) ? value.categories : initialState.categories,
  };
}

function readInitialState(): MarketplaceDemoState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return addDemoDefaults(initialState);
    const parsed: unknown = JSON.parse(saved);
    return isMarketplaceState(parsed) ? addDemoDefaults(parsed) : addDemoDefaults(initialState);
  } catch {
    return addDemoDefaults(initialState);
  }
}

let state = readInitialState();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return state;
}

function notify() {
  listeners.forEach((listener) => listener());
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY || !event.newValue) return;
    try {
      const next: unknown = JSON.parse(event.newValue);
      if (isMarketplaceState(next)) {
        state = addDemoDefaults(next);
        notify();
      }
    } catch {
      // Ignore malformed cross-tab demo data and keep the last valid snapshot.
    }
  });
}

export function updateMarketplaceDemo(updater: (current: MarketplaceDemoState) => MarketplaceDemoState) {
  state = updater(state);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Keep the in-memory demo usable when browser storage is unavailable.
  }
  notify();
}

export function useMarketplaceDemo() {
  return useSyncExternalStore(subscribe, getSnapshot, () => initialState);
}
