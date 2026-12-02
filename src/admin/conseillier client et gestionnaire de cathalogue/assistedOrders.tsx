import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, ChevronLeft, ChevronRight, CreditCard, Download, Search, Truck, UserRoundPlus, X } from 'lucide-react';
import { CartPageScreen, getPromoDiscount } from '../../user/components/CartPageScreen';
import { CATEGORIES_META, FREE_DELIVERY_THRESHOLD, PRODUCTS } from '../../user/data/catalog';
import type { CartItem, Product } from '../../user/types/store';
import { MetricCards, PageHeading } from '../shared/adminPages';
import { recordAdvisorActivity } from '../shared/advisorActivityStore';
import { downloadLorenaDocument, openLorenaDocument } from '../shared/documentPdf';
import { updateMarketplaceDemo, useMarketplaceDemo, type SharedCustomer, type SharedProduct } from '../shared/marketplaceDemoStore';

interface SellableProduct extends SharedProduct {
  image: string;
  originalPrice?: number;
  variants: string[];
}

interface AssistedLine {
  product: SellableProduct;
  variant: string;
  quantity: number;
}

const money = (amount: number) => `${new Intl.NumberFormat('fr-FR').format(amount)} FCFA`;
const inputClass = 'mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-indigo-400';
const variantId = (value: string) => value.toLocaleLowerCase('fr').replace(/[^a-z0-9]+/g, '-');

function getCustomerProfiles(customers: SharedCustomer[], orders: ReturnType<typeof useMarketplaceDemo>['orders'], deliveries: ReturnType<typeof useMarketplaceDemo>['deliveries']) {
  const profiles = new Map(customers.map((customer) => [customer.name.toLocaleLowerCase('fr'), customer]));
  for (const order of orders) {
    const delivery = deliveries.find((item) => item.orderId === order.id);
    const key = order.customer.toLocaleLowerCase('fr');
    const current = profiles.get(key);
    profiles.set(key, {
      id: current?.id ?? `client-${order.id}`,
      name: order.customer,
      phone: current?.phone ?? delivery?.phone ?? '',
      address: current?.address ?? delivery?.address ?? order.zone,
      firstName: current?.firstName,
      lastName: current?.lastName,
      email: current?.email,
      orderCount: (current?.orderCount ?? 0) + (current ? 0 : 1),
    });
  }
  return [...profiles.values()];
}

export function AssistedOrdersPage() {
  const { products: sharedProducts, customers, orders, deliveries, receipts, couriers } = useMarketplaceDemo();
  const clients = useMemo(() => getCustomerProfiles(customers, orders, deliveries), [customers, deliveries, orders]);
  const [selectedClientId, setSelectedClientId] = useState(clients[0]?.id ?? '');
  const [clientQuery, setClientQuery] = useState('');
  const [showNewClient, setShowNewClient] = useState(false);
  const [newClient, setNewClient] = useState({ firstName: '', lastName: '', email: '', phone: '', address: '' });
  const [clientPage, setClientPage] = useState(1);
  const [productPage, setProductPage] = useState(1);
  const [productQuery, setProductQuery] = useState('');
  const [receiptPage, setReceiptPage] = useState(1);
  const [receiptQuery, setReceiptQuery] = useState('');
  const [variantSelections, setVariantSelections] = useState<Record<string, string>>({});
  const [cart, setCart] = useState<AssistedLine[]>([]);
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'payment'>('cart');
  const [paymentMethod, setPaymentMethod] = useState('Orange Money');
  const [deliveryRequested, setDeliveryRequested] = useState(false);
  const [deliveryMethod, setDeliveryMethod] = useState<'Standard' | 'Express'>('Standard');
  const [notice, setNotice] = useState('');
  const [createdOrder, setCreatedOrder] = useState<{ orderId: string; receiptId: string; amount: number; deliveryRequested: boolean; customerName: string; phone: string; address: string; method: string; subtotal: number; discount: number; shipping: number; lines: AssistedLine[] } | null>(null);
  const [assignmentByReceipt, setAssignmentByReceipt] = useState<Record<string, string>>({});

  const selectedClient = clients.find((client) => client.id === selectedClientId);
  const clientMatches = clients.filter((client) => `${client.name} ${client.phone}`.toLocaleLowerCase('fr').includes(clientQuery.trim().toLocaleLowerCase('fr')));
  const clientPageSize = 8;
  const clientPageCount = Math.max(1, Math.ceil(clientMatches.length / clientPageSize));
  const paginatedClients = clientMatches.slice((clientPage - 1) * clientPageSize, clientPage * clientPageSize);
  const sellableProducts = useMemo(() => sharedProducts.map((product) => {
    const catalogProduct = PRODUCTS.find((item) => item.sku === product.sku);
    return {
      ...product,
      image: product.images?.[0] ?? product.image ?? catalogProduct?.image ?? '',
      originalPrice: product.comparePrice ?? catalogProduct?.oldPrice,
      variants: product.variants?.length ? product.variants : catalogProduct?.variants.map((variant) => variant.labelFr) ?? ['Standard'],
    };
  }), [sharedProducts]);
  const matchingProducts = sellableProducts.filter((product) => `${product.name} ${product.sku} ${product.category} ${product.seller}`.toLocaleLowerCase('fr').includes(productQuery.trim().toLocaleLowerCase('fr')));
  const productPageSize = 10;
  const productPageCount = Math.max(1, Math.ceil(matchingProducts.length / productPageSize));
  const paginatedProducts = matchingProducts.slice((productPage - 1) * productPageSize, productPage * productPageSize);
  const assistedReceipts = receipts.filter((receipt) => orders.some((order) => order.id === receipt.orderId && order.source === 'Assistée'));
  const matchingReceipts = assistedReceipts.filter((receipt) =>
    `${receipt.id} ${receipt.orderId} ${receipt.customer} ${receipt.method} ${receipt.status} ${receipt.reference} ${receipt.expectedAmount} ${receipt.createdAt}`
      .toLocaleLowerCase('fr')
      .includes(receiptQuery.trim().toLocaleLowerCase('fr')),
  );
  const receiptPageSize = 6;
  const receiptPageCount = Math.max(1, Math.ceil(matchingReceipts.length / receiptPageSize));
  const paginatedReceipts = matchingReceipts.slice((receiptPage - 1) * receiptPageSize, receiptPage * receiptPageSize);
  useEffect(() => setClientPage(1), [clientQuery]);
  useEffect(() => setProductPage(1), [productQuery]);
  useEffect(() => setReceiptPage(1), [receiptQuery]);
  useEffect(() => setClientPage((current) => Math.min(current, clientPageCount)), [clientPageCount]);
  useEffect(() => setProductPage((current) => Math.min(current, productPageCount)), [productPageCount]);
  useEffect(() => setReceiptPage((current) => Math.min(current, receiptPageCount)), [receiptPageCount]);
  const assistedHistoryProducts = useMemo(() => {
    const skus = orders
      .filter((order) => order.source === 'Assistée')
      .flatMap((order) => order.lines.map((line) => line.sku));
    const uniqueSkus = [...new Set(skus)].reverse();
    return uniqueSkus
      .map((sku) => {
        const shared = sellableProducts.find((product) => product.sku === sku);
        const catalog = PRODUCTS.find((product) => product.sku === sku);
        if (!shared) return catalog;
        if (catalog) return catalog;
        return {
          id: shared.id,
          sku: shared.sku,
          brand: shared.seller,
          category: shared.category as Product['category'],
          nameFr: shared.name,
          nameEn: shared.name,
          shortNoteFr: shared.description ?? '',
          shortNoteEn: shared.description ?? '',
          descriptionFr: shared.description ?? '',
          descriptionEn: shared.description ?? '',
          price: shared.price,
          oldPrice: shared.originalPrice,
          image: shared.image,
          warrantyMonths: 12,
          stockQty: shared.stock,
          variants: shared.variants.map((label, index) => ({ id: `variant-${index}`, labelFr: label, labelEn: label, priceDelta: 0 })),
          specs: [],
          sections: [],
        } as Product;
      })
      .filter((product): product is Product => Boolean(product))
      .slice(0, 6);
  }, [orders, sellableProducts]);
  const cartItems: CartItem[] = cart.map((line) => ({
    productId: line.product.id,
    variantId: variantId(line.variant),
    variantLabel: line.variant,
    name: line.product.name,
    brand: line.product.seller,
    image: line.product.image,
    unitPrice: line.product.price,
    warrantyMonths: 12,
    quantity: line.quantity,
  }));
  const subtotal = cart.reduce((total, line) => total + line.product.price * line.quantity, 0);
  const discount = getPromoDiscount(subtotal, appliedPromo);
  const shipping = deliveryRequested ? subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : deliveryMethod === 'Express' ? 3000 : 1500 : 0;
  const total = Math.max(0, subtotal - discount + shipping);

  const addClient = () => {
    if (!newClient.firstName.trim() || !newClient.lastName.trim() || !newClient.phone.trim() || !newClient.address.trim()) {
      setNotice('Renseignez le prénom, le nom, le téléphone et l’adresse du nouveau client.');
      return;
    }
    const fullName = `${newClient.firstName.trim()} ${newClient.lastName.trim()}`;
    const client: SharedCustomer = { id: `cl-${Date.now()}`, name: fullName, firstName: newClient.firstName.trim(), lastName: newClient.lastName.trim(), email: newClient.email.trim() || undefined, phone: newClient.phone.trim(), address: newClient.address.trim(), orderCount: 0 };
    updateMarketplaceDemo((current) => ({ ...current, customers: [client, ...current.customers] }));
    setSelectedClientId(client.id);
    setShowNewClient(false);
    setNewClient({ firstName: '', lastName: '', email: '', phone: '', address: '' });
    setNotice('Client ajouté au répertoire partagé de démonstration.');
    recordAdvisorActivity('Création client', `${client.name} a été ajouté au répertoire`);
  };

  const addProduct = (product: SellableProduct, variant: string) => {
    if (product.stock < 1 || product.status === 'Masqué' || product.status === 'Rejeté') return;
    setCart((current) => {
      const existing = current.find((line) => line.product.id === product.id && line.variant === variant);
      if (existing) return current.map((line) => line.product.id === product.id && line.variant === variant
        ? { ...line, quantity: Math.min(product.stock, line.quantity + 1) }
        : line);
      return [...current, { product, variant, quantity: 1 }];
    });
    setNotice('');
    setCreatedOrder(null);
  };

  const updateQuantity = (productId: string, selectedVariant: string, delta: number) => {
    setCart((current) => current.flatMap((line) => {
      if (line.product.id !== productId || variantId(line.variant) !== selectedVariant) return [line];
      const quantity = line.quantity + delta;
      return quantity < 1 ? [] : [{ ...line, quantity: Math.min(quantity, line.product.stock) }];
    }));
  };

  const createOrderAndReceipt = () => {
    if (!selectedClient || cart.length === 0) {
      setNotice('Sélectionnez un client et ajoutez au moins un article.');
      return;
    }
    if (cart.some((line) => {
      const current = sharedProducts.find((product) => product.id === line.product.id);
      return !current || current.stock < line.quantity;
    })) {
      setNotice('Le stock partagé a changé. Vérifiez le panier avant de transmettre le reçu.');
      return;
    }

    const timestamp = new Date();
    const orderId = `CMD-A-${timestamp.getTime().toString().slice(-6)}`;
    const receiptId = `REC-${timestamp.getTime().toString().slice(-6)}`;
    const city = ['Douala', 'Yaoundé', 'Bafoussam', 'Garoua'].find((name) => selectedClient.address.toLocaleLowerCase('fr').includes(name.toLocaleLowerCase('fr'))) ?? 'Douala';
    const orderLines = cart.map((line) => ({
      product: line.product.name,
      sku: line.product.sku,
      seller: line.product.seller || 'Lorena Market',
      quantity: line.quantity,
      variant: line.variant,
      collectionStatus: 'En attente vendeur' as const,
    }));
    const multiVendor = new Set(orderLines.map((line) => line.seller)).size > 1;
    const formattedTime = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' }).format(timestamp);

    updateMarketplaceDemo((current) => ({
      ...current,
      orders: [{
        id: orderId,
        customer: selectedClient.name,
        zone: city,
        status: 'Paiement en attente',
        amount: total,
        payment: `${paymentMethod} · reçu transmis, paiement en attente`,
        multiVendor,
        urgency: 'Normale',
        courier: 'Non assigné',
        lines: orderLines,
        source: 'Assistée',
      }, ...current.orders],
      receipts: [{
        id: receiptId,
        orderId,
        customer: selectedClient.name,
        phone: selectedClient.phone,
        method: paymentMethod,
        reference: `PAY-${timestamp.getTime().toString().slice(-8)}`,
        createdAt: formattedTime,
        expectedAmount: total,
        declaredAmount: 0,
        status: 'En attente de paiement',
        deliveryRequested,
      }, ...current.receipts],
      deliveries: deliveryRequested ? [{
        id: `COL-${orderId}`,
        orderId,
        customer: selectedClient.name,
        phone: selectedClient.phone,
        address: selectedClient.address,
        zone: city,
        status: 'À préparer' as const,
        courier: 'Non assigné',
        eta: 'À planifier',
        multiVendor,
        urgency: 'Normale',
        timeline: [`${formattedTime} · Bon de livraison créé avec la commande assistée`],
      }, ...current.deliveries.filter((delivery) => delivery.orderId !== orderId)] : current.deliveries,
      customers: current.customers.map((client) => client.id === selectedClient.id ? { ...client, orderCount: client.orderCount + 1 } : client),
    }));

    setCreatedOrder({ orderId, receiptId, amount: total, deliveryRequested, customerName: selectedClient.name, phone: selectedClient.phone, address: selectedClient.address, method: paymentMethod, subtotal, discount, shipping, lines: cart.map((line) => ({ ...line })) });
    setCart([]);
    setAppliedPromo(null);
    setCheckoutStep('cart');
    setNotice(`Reçu ${receiptId} créé pour ${selectedClient.name}. En attente du paiement et de sa preuve.`);
    recordAdvisorActivity('Commande assistée créée', `${orderId} · ${selectedClient.name} · reçu ${receiptId} transmis par ${paymentMethod}`);
  };

  const assignCourierToAssistedReceipt = (receiptId: string, orderId: string, courierName: string) => {
    const courier = couriers.find((profile) => profile.name === courierName);
    if (!courier || courier.status !== 'Disponible') {
      setNotice(`${courierName} n’est pas disponible.`);
      return;
    }
    const time = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date());
    updateMarketplaceDemo((current) => ({
      ...current,
      deliveries: current.deliveries.map((delivery) => delivery.orderId === orderId
        ? { ...delivery, courier: courierName, status: 'En attente d’acceptation', courierResponse: 'En attente', timeline: [...delivery.timeline, `${time} · Livreur ${courierName} assigné depuis la commande assistée`] }
        : delivery),
      orders: current.orders.map((order) => order.id === orderId ? { ...order, courier: courierName, status: 'En attente livreur' } : order),
    }));
    setNotice(`Mission de livraison envoyée à ${courierName} pour la commande ${orderId}.`);
    recordAdvisorActivity('Livreur assigné depuis assistance', `${receiptId} · ${orderId} · ${courierName}`);
  };

  const catalogProductFromUserProduct = (product: Product) => sellableProducts.find((item) => item.sku === product.sku);

  return <>
    <div className="xl:pr-[360px]">
    <PageHeading title="Commandes assistées" subtitle="Le catalogue partagé alimente le même panier que la boutique client. Le reçu est lié à la commande et la livraison sera créée après validation du paiement si elle est demandée." />
    <MetricCards items={[
      { label: 'Commandes assistées', value: String(orders.filter((order) => order.source === 'Assistée').length), note: 'Enregistrées dans le flux partagé', tone: 'text-indigo-700' },
      { label: 'En attente de paiement', value: String(orders.filter((order) => order.source === 'Assistée' && order.status === 'Paiement en attente').length), note: 'Reçus transmis', tone: 'text-amber-700' },
      { label: 'Clients du répertoire', value: String(clients.length), note: 'Données locales partagées' },
    ]} />
    {notice && <p role="status" className="mb-4 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-xs font-semibold text-indigo-800">{notice}</p>}
    {createdOrder && <section className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-950"><div className="flex flex-wrap items-center justify-between gap-3"><div><strong>Commande {createdOrder.orderId} · reçu {createdOrder.receiptId}</strong><p className="mt-1">Montant attendu : {money(createdOrder.amount)} · paiement à confirmer dans « Validation des reçus ».</p><p className="mt-1 text-[10px]">{createdOrder.deliveryRequested ? 'Bon de livraison créé après validation du paiement.' : 'Aucun bon de livraison : livraison non demandée.'}</p></div><div className="flex flex-wrap gap-2"><button type="button" onClick={() => { void openLorenaDocument({ documentType: 'Reçu de commande', reference: createdOrder.receiptId, orderId: createdOrder.orderId, createdAt: new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date()), customer: createdOrder.customerName, phone: createdOrder.phone, address: createdOrder.address, method: createdOrder.method, paymentReference: `PAY-${createdOrder.receiptId.replace(/\D/g, '').slice(-8)}`, status: 'À vérifier', lines: createdOrder.lines.map((line) => ({ name: line.product.name, sku: line.product.sku, variant: line.variant, seller: line.product.seller, quantity: line.quantity, unitPrice: line.product.price })), subtotal: createdOrder.subtotal, discount: createdOrder.discount, shipping: createdOrder.shipping, total: createdOrder.amount, deliveryRequested: createdOrder.deliveryRequested }); }} className="rounded-lg border border-emerald-300 bg-white px-3 py-2 text-[10px] font-bold">Voir le reçu PDF</button><button type="button" onClick={() => { void downloadLorenaDocument({ documentType: 'Facture', reference: `FAC-${createdOrder.orderId}`, orderId: createdOrder.orderId, createdAt: new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date()), customer: createdOrder.customerName, phone: createdOrder.phone, address: createdOrder.address, method: createdOrder.method, paymentReference: `PAY-${createdOrder.receiptId.replace(/\D/g, '').slice(-8)}`, status: 'À payer / attendre vérification', lines: createdOrder.lines.map((line) => ({ name: line.product.name, sku: line.product.sku, variant: line.variant, seller: line.product.seller, quantity: line.quantity, unitPrice: line.product.price })), subtotal: createdOrder.subtotal, discount: createdOrder.discount, shipping: createdOrder.shipping, total: createdOrder.amount, deliveryRequested: createdOrder.deliveryRequested }); }} className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-2 text-[10px] font-bold text-white"><Download size={13} />Télécharger la facture PDF</button><button type="button" onClick={() => setCreatedOrder(null)} className="rounded-lg border border-emerald-300 px-3 py-2 text-[10px] font-bold">Nouvelle commande</button></div></div></section>}
    <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="text-sm font-extrabold">1. Client</h3><p className="mt-1 text-[10px] text-slate-500">Le profil choisi préremplit automatiquement les coordonnées de la commande.</p></div><button type="button" onClick={() => setShowNewClient((open) => !open)} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold"><UserRoundPlus size={14} />Nouveau client</button></div>
      <label className="relative mt-4 block max-w-xl"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><span className="sr-only">Rechercher un client</span><input value={clientQuery} onChange={(event) => setClientQuery(event.target.value)} placeholder="Nom ou téléphone..." className={`${inputClass} pl-9`} /></label>
      <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">{paginatedClients.map((client) => <button type="button" key={client.id} onClick={() => { setSelectedClientId(client.id); setCreatedOrder(null); }} className={`rounded-xl border p-3 text-left ${selectedClientId === client.id ? 'border-indigo-300 bg-indigo-50' : 'border-slate-100 hover:bg-slate-50'}`}><span className="block text-xs font-extrabold">{client.name}</span><span className="mt-1 block text-[10px] text-slate-500">{client.phone} · {client.address}</span>{client.email && <span className="mt-1 block truncate text-[9px] text-slate-400">{client.email}</span>}<span className="mt-1 block text-[9px] font-semibold text-indigo-700">{client.orderCount} commande(s) précédente(s)</span></button>)}</div>
      <div className="mt-3 flex items-center justify-between rounded-xl border border-slate-100 px-3 py-2"><p className="text-[9px] text-slate-500">{clientMatches.length === 0 ? 0 : (clientPage - 1) * clientPageSize + 1} à {Math.min(clientPage * clientPageSize, clientMatches.length)} sur {clientMatches.length} clients</p><div className="flex items-center gap-2"><button type="button" disabled={clientPage <= 1} onClick={() => setClientPage((page) => Math.max(1, page - 1))} className="rounded-lg border border-slate-200 p-2 disabled:opacity-40" aria-label="Page précédente clients"><ChevronLeft size={13} /></button><span className="text-[9px] font-bold">{clientPage} / {clientPageCount}</span><button type="button" disabled={clientPage >= clientPageCount} onClick={() => setClientPage((page) => Math.min(clientPageCount, page + 1))} className="rounded-lg border border-slate-200 p-2 disabled:opacity-40" aria-label="Page suivante clients"><ChevronRight size={13} /></button></div></div>
      {clientMatches.length === 0 && <p className="mt-3 text-xs text-slate-500">Aucun client correspondant.</p>}
      {showNewClient && <div role="presentation" className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/55 p-4" onMouseDown={(event) => { if (event.currentTarget === event.target) setShowNewClient(false); }}><section role="dialog" aria-modal="true" aria-labelledby="new-client-title" className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl sm:p-6"><div className="flex items-start justify-between"><div><p className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600">Nouveau client</p><h3 id="new-client-title" className="mt-1 text-lg font-black">Informations personnelles</h3></div><button type="button" onClick={() => setShowNewClient(false)} aria-label="Fermer" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={18} /></button></div><div className="mt-5 grid gap-3 sm:grid-cols-2"><label className="text-[10px] font-bold">Prénom<input required value={newClient.firstName} onChange={(event) => setNewClient((current) => ({ ...current, firstName: event.target.value }))} className={inputClass} /></label><label className="text-[10px] font-bold">Nom<input required value={newClient.lastName} onChange={(event) => setNewClient((current) => ({ ...current, lastName: event.target.value }))} className={inputClass} /></label><label className="text-[10px] font-bold sm:col-span-2">Adresse<input required value={newClient.address} onChange={(event) => setNewClient((current) => ({ ...current, address: event.target.value }))} className={inputClass} /></label><label className="text-[10px] font-bold">Email<input type="email" value={newClient.email} onChange={(event) => setNewClient((current) => ({ ...current, email: event.target.value }))} placeholder="client@email.com" className={inputClass} /></label><label className="text-[10px] font-bold">Numéro de téléphone<input required inputMode="tel" value={newClient.phone} onChange={(event) => setNewClient((current) => ({ ...current, phone: event.target.value }))} placeholder="+237..." className={inputClass} /></label></div><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setShowNewClient(false)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold">Annuler</button><button type="button" onClick={addClient} className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white">Créer et sélectionner</button></div></section></div>}
    </section>

    <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div><h3 className="text-sm font-extrabold">2. Produits de la plateforme</h3><p className="mt-1 text-[10px] text-slate-500">Tous les produits du catalogue partagé · prix promotionnel, caractéristiques, images et stock à jour.</p></div>
      <label className="relative mt-4 block max-w-xl"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><span className="sr-only">Rechercher un produit</span><input value={productQuery} onChange={(event) => setProductQuery(event.target.value)} placeholder="Nom, SKU, vendeur ou catégorie..." className={`${inputClass} pl-9`} /></label>
      <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full min-w-[1050px] text-left text-xs">
          <thead className="bg-slate-50 text-[9px] uppercase text-slate-400"><tr><th className="px-3 py-3">Produit</th><th className="px-3 py-3">Vendeur</th><th className="px-3 py-3">Catégorie</th><th className="px-3 py-3">Prix</th><th className="px-3 py-3">Stock</th><th className="px-3 py-3">Statut</th><th className="px-3 py-3">Couleur / caractéristique</th><th className="px-3 py-3"></th></tr></thead>
          <tbody className="divide-y divide-slate-100">{paginatedProducts.map((product) => {
            const selectedVariant = variantSelections[product.id] ?? product.variants[0];
            const unavailable = product.stock < 1 || product.status === 'Masqué' || product.status === 'Rejeté';
            return <tr key={product.id} className="hover:bg-slate-50/60">
              <td className="px-3 py-3"><div className="flex items-center gap-3"><img src={product.image || undefined} alt="" className="h-11 w-11 rounded-lg bg-slate-100 object-contain p-1" /><div className="min-w-0"><p className="max-w-52 font-bold">{product.name}</p><p className="mt-1 font-mono text-[9px] text-slate-400">{product.sku}</p>{product.description && <p className="mt-1 max-w-56 truncate text-[9px] text-slate-500" title={product.description}>{product.description}</p>}</div></div></td>
              <td className="px-3 py-3">{product.seller}</td>
              <td className="px-3 py-3">{CATEGORIES_META.find((category) => category.slug === product.category)?.labelFr ?? product.category}</td>
              <td className="px-3 py-3 font-semibold"><span className="whitespace-nowrap">{money(product.price)}</span>{product.originalPrice && product.originalPrice > product.price && <><span className="ml-1 block whitespace-nowrap text-[9px] text-slate-400 line-through">{money(product.originalPrice)}</span><span className="mt-1 inline-block rounded bg-rose-50 px-1.5 py-0.5 text-[8px] font-bold text-rose-700">Promo</span></>}</td>
              <td className="px-3 py-3"><span className={product.stock === 0 ? 'font-bold text-rose-700' : product.stock <= 5 ? 'font-bold text-amber-700' : ''}>{product.stock} unités</span>{product.stock === 0 ? <span className="mt-1 block text-[9px] text-rose-600">Rupture</span> : product.stock <= 5 && <span className="mt-1 block text-[9px] text-amber-700">Stock faible</span>}</td>
              <td className="px-3 py-3"><span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[9px] font-bold ${product.status === 'Publié' ? 'bg-emerald-50 text-emerald-700' : product.status === 'En attente' ? 'bg-amber-50 text-amber-800' : 'bg-slate-100 text-slate-600'}`}>{product.status}</span></td>
              <td className="px-3 py-3"><label className="sr-only" htmlFor={`assisted-variant-${product.id}`}>Couleur ou caractéristique pour {product.name}</label><select id={`assisted-variant-${product.id}`} value={selectedVariant} onChange={(event) => setVariantSelections((current) => ({ ...current, [product.id]: event.target.value }))} className="min-h-9 w-40 rounded-lg border border-slate-200 bg-white px-2 text-[10px]">{product.variants.map((option) => <option key={option}>{option}</option>)}</select></td>
              <td className="px-3 py-3 text-right"><button type="button" disabled={unavailable} onClick={() => addProduct(product, selectedVariant)} className="min-h-9 whitespace-nowrap rounded-lg bg-indigo-600 px-3 py-2 text-[10px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">{unavailable ? product.stock < 1 ? 'Rupture' : 'Indisponible' : 'Ajouter au panier'}</button></td>
            </tr>;
          })}</tbody>
        </table>
      </div>
      <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-100 px-3 py-2"><p className="text-[9px] text-slate-500">{matchingProducts.length === 0 ? 0 : (productPage - 1) * productPageSize + 1} à {Math.min(productPage * productPageSize, matchingProducts.length)} sur {matchingProducts.length} produits · 10 par page</p><div className="flex items-center gap-2"><button type="button" disabled={productPage <= 1} onClick={() => setProductPage((page) => Math.max(1, page - 1))} className="rounded-lg border border-slate-200 p-2 disabled:opacity-40" aria-label="Page précédente produits"><ChevronLeft size={13} /></button><span className="text-[9px] font-bold">{productPage} / {productPageCount}</span><button type="button" disabled={productPage >= productPageCount} onClick={() => setProductPage((page) => Math.min(productPageCount, page + 1))} className="rounded-lg border border-slate-200 p-2 disabled:opacity-40" aria-label="Page suivante produits"><ChevronRight size={13} /></button></div></div>
      {matchingProducts.length === 0 && <p className="py-8 text-center text-xs text-slate-500">Aucun produit ne correspond à la recherche.</p>}
    </section>

    <aside className="mb-5 rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4 shadow-sm sm:p-5 xl:fixed xl:right-6 xl:top-24 xl:z-20 xl:w-[320px] xl:max-h-[calc(100vh-7rem)] xl:overflow-y-auto xl:shadow-xl">
      <div className="mb-3 flex items-start justify-between gap-2"><div><h3 className="text-sm font-extrabold">3. Panier assisté</h3><p className="mt-1 text-[10px] text-slate-500">{cart.reduce((sum, line) => sum + line.quantity, 0)} article(s) · même panier que la boutique client</p></div>{checkoutStep === 'payment' && <button type="button" onClick={() => setCheckoutStep('cart')} className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[9px] font-bold text-indigo-700"><ArrowLeft size={13} />Retour</button>}</div>
      {checkoutStep === 'cart' ? <CartPageScreen
        locale="fr"
        items={cartItems}
        appliedPromoCode={appliedPromo}
        historyIds={[]}
        hideRecommendationSection
        compactLayout
        wishlistIds={[]}
        recentlyAddedId={null}
        onApplyPromoCode={setAppliedPromo}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={(productId, selectedVariant) => setCart((current) => current.filter((line) => line.product.id !== productId || variantId(line.variant) !== selectedVariant))}
        onProceedToCheckout={() => { setCheckoutStep('payment'); setNotice(''); }}
        onContinueShopping={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        onSelectProduct={() => undefined}
        onQuickAdd={(product) => {
          const shared = catalogProductFromUserProduct(product);
          if (shared) addProduct(shared, shared.variants[0]);
        }}
        onToggleWishlist={() => undefined}
      /> : <div className="space-y-3">
        <div className="max-h-60 space-y-2 overflow-y-auto">{cart.map((line) => <div key={`${line.product.id}-${line.variant}`} className="flex items-center gap-2 rounded-xl bg-white p-2"><img src={line.product.image || undefined} alt="" className="h-10 w-10 rounded-lg bg-slate-50 object-contain p-1" /><div className="min-w-0 flex-1"><p className="truncate text-[10px] font-bold">{line.product.name}</p><p className="mt-1 text-[9px] text-slate-500">{line.variant} · ×{line.quantity}</p></div><strong className="text-[9px]">{money(line.product.price * line.quantity)}</strong></div>)}</div>
        <div className="space-y-2 border-t border-indigo-100 pt-3 text-[10px]"><div className="flex justify-between"><span className="text-slate-500">Sous-total</span><strong>{money(subtotal)}</strong></div><div className="flex justify-between"><span className="text-slate-500">Remise{appliedPromo ? ` · ${appliedPromo}` : ''}</span><strong className="text-emerald-700">−{money(discount)}</strong></div><div className="flex justify-between"><span className="text-slate-500">Livraison</span><strong>{deliveryRequested ? money(shipping) : 'Non demandée'}</strong></div><div className="flex justify-between border-t border-indigo-100 pt-2 text-xs"><span className="font-extrabold">Total à payer</span><strong>{money(total)}</strong></div></div>
      </div>}
    </aside>

    {checkoutStep === 'payment' && <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="inline-flex items-center gap-2 text-sm font-extrabold"><CreditCard size={16} />4. Paiement & livraison</h3>
      {selectedClient && <div className="mt-4 rounded-xl bg-slate-50 p-4"><p className="text-[10px] font-extrabold uppercase text-slate-500">Coordonnées client préremplies</p><p className="mt-2 text-xs font-bold">{selectedClient.name}</p><p className="mt-1 text-[10px] text-slate-600">{selectedClient.phone} · {selectedClient.address}</p></div>}
      <label className="mt-4 block text-xs font-bold">Moyen de paiement<select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)} className={inputClass}><option>Orange Money</option><option>MTN MoMo</option><option>Espèces</option><option>Virement bancaire</option><option>Carte bancaire</option></select></label>
      <label className="mt-4 flex items-start gap-3 rounded-xl border border-slate-200 p-4"><input type="checkbox" checked={deliveryRequested} onChange={(event) => setDeliveryRequested(event.target.checked)} className="mt-0.5 accent-indigo-600" /><span><strong className="block text-xs">Le client demande une livraison</strong><span className="mt-1 block text-[10px] leading-4 text-slate-500">Le bon de livraison sera généré après validation du paiement.</span></span></label>
      {deliveryRequested && <label className="mt-3 block text-xs font-bold">Mode de livraison<select value={deliveryMethod} onChange={(event) => setDeliveryMethod(event.target.value as 'Standard' | 'Express')} className={inputClass}><option>Standard</option><option>Express</option></select></label>}
      <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[10px] leading-5 text-amber-900">Mode démonstration : aucun paiement n’est déclenché. Le reçu est créé dans « Validation des reçus » et attend la preuve du client.</p>
      <button type="button" onClick={createOrderAndReceipt} disabled={!cart.length || !selectedClient} className="mt-4 min-h-12 w-full rounded-xl bg-indigo-600 px-4 py-3 text-xs font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-40"><Check size={15} className="mr-2 inline" />Créer la commande et transmettre le reçu</button>
    </section>}

    <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="text-sm font-extrabold">Reçus & factures des commandes assistées</h3><p className="mt-1 text-[10px] text-slate-500">Ouvrez le document PDF créé pour chaque assistance et assignez directement un livreur si une livraison est demandée.</p></div><span className="rounded-full bg-indigo-50 px-3 py-1.5 text-[9px] font-bold text-indigo-700">{assistedReceipts.length} document(s)</span></div>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block w-full sm:max-w-sm"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><span className="sr-only">Rechercher un reçu ou une facture</span><input value={receiptQuery} onChange={(event) => setReceiptQuery(event.target.value)} placeholder="Référence, client, commande, paiement..." className={`${inputClass} pl-9`} /></label>
        <p className="text-[9px] text-slate-500">{matchingReceipts.length === 0 ? 0 : (receiptPage - 1) * receiptPageSize + 1}–{Math.min(receiptPage * receiptPageSize, matchingReceipts.length)} sur {matchingReceipts.length} document(s)</p>
      </div>
      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        {paginatedReceipts.map((receipt) => {
          const order = orders.find((item) => item.id === receipt.orderId);
          const delivery = deliveries.find((item) => item.orderId === receipt.orderId);
          const availableCouriers = couriers.filter((courier) => courier.status === 'Disponible');
          return <article key={receipt.id} className="rounded-xl border border-slate-200 p-4"><div className="flex flex-wrap items-start justify-between gap-2"><div><p className="font-mono text-[10px] font-bold text-indigo-700">{receipt.id}</p><h4 className="mt-1 text-xs font-extrabold">{receipt.customer} · {receipt.orderId}</h4><p className="mt-1 text-[9px] text-slate-500">{receipt.createdAt} · {receipt.method} · {money(receipt.expectedAmount)}</p></div><span className={`rounded-full px-2.5 py-1 text-[9px] font-bold ${receipt.status === 'Validé' ? 'bg-emerald-50 text-emerald-700' : receipt.status === 'Rejeté' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-800'}`}>{receipt.status}</span></div><div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={() => order && void openLorenaDocument({ documentType: 'Reçu de commande', reference: receipt.id, orderId: receipt.orderId, createdAt: receipt.createdAt, customer: receipt.customer, phone: receipt.phone, address: delivery?.address ?? order.zone, method: receipt.method, paymentReference: receipt.reference, status: receipt.status, lines: order.lines.map((line) => ({ name: line.product, sku: line.sku, variant: line.variant, seller: line.seller, quantity: line.quantity, unitPrice: sharedProducts.find((product) => product.sku === line.sku)?.price ?? 0 })), subtotal: order.amount, shipping: receipt.deliveryRequested ? 1500 : 0, total: receipt.expectedAmount, deliveryRequested: receipt.deliveryRequested })} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold">Voir le reçu PDF</button><button type="button" onClick={() => order && void downloadLorenaDocument({ documentType: 'Facture', reference: `FAC-${receipt.orderId}`, orderId: receipt.orderId, createdAt: receipt.createdAt, customer: receipt.customer, phone: receipt.phone, address: delivery?.address ?? order.zone, method: receipt.method, paymentReference: receipt.reference, status: receipt.status === 'Validé' ? 'Payée & vérifiée' : 'À payer / attente vérification', lines: order.lines.map((line) => ({ name: line.product, sku: line.sku, variant: line.variant, seller: line.seller, quantity: line.quantity, unitPrice: sharedProducts.find((product) => product.sku === line.sku)?.price ?? 0 })), subtotal: order.amount, shipping: receipt.deliveryRequested ? 1500 : 0, total: receipt.expectedAmount, deliveryRequested: receipt.deliveryRequested })} className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-2 text-[10px] font-bold text-white"><Download size={13} />Facture PDF</button></div>{receipt.deliveryRequested && order && <div className="mt-4 rounded-xl bg-slate-50 p-3"><p className="flex items-center gap-1 text-[10px] font-bold"><Truck size={13} /> Livraison demandée · {delivery?.status ?? 'Bon à préparer'}</p>{delivery?.courier && delivery.courier !== 'Non assigné' ? <p className="mt-2 text-[9px] text-slate-500">Livreur : {delivery.courier} · {delivery.courierResponse ?? delivery.status}</p> : <div className="mt-2 flex flex-wrap items-center gap-2"><select aria-label={`Livreur pour ${receipt.orderId}`} value={assignmentByReceipt[receipt.id] ?? ''} onChange={(event) => setAssignmentByReceipt((current) => ({ ...current, [receipt.id]: event.target.value }))} className="min-h-9 flex-1 rounded-lg border border-slate-200 bg-white px-2 text-[10px]"><option value="">Choisir un livreur disponible</option>{availableCouriers.map((courier) => <option key={courier.id} value={courier.name}>{courier.name} · {courier.zones.join(', ')}</option>)}</select><button type="button" disabled={!assignmentByReceipt[receipt.id]} onClick={() => assignCourierToAssistedReceipt(receipt.id, receipt.orderId, assignmentByReceipt[receipt.id])} className="min-h-9 rounded-lg bg-indigo-600 px-3 text-[10px] font-bold text-white disabled:opacity-40">Assigner</button></div>}</div>}</article>;
        })}
        {matchingReceipts.length === 0 && <p className="col-span-full rounded-xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-500">{assistedReceipts.length === 0 ? 'Aucun reçu de commande assistée créé pour le moment.' : 'Aucun document ne correspond à la recherche.'}</p>}
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
        <p className="text-[9px] text-slate-500">{receiptPageSize} documents par page</p>
        <div className="flex items-center gap-2"><button type="button" disabled={receiptPage <= 1} onClick={() => setReceiptPage((page) => Math.max(1, page - 1))} className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-[10px] font-bold disabled:opacity-40"><ChevronLeft size={13} />Précédent</button><span className="text-[10px] font-bold">{receiptPage} / {receiptPageCount}</span><button type="button" disabled={receiptPage >= receiptPageCount} onClick={() => setReceiptPage((page) => Math.min(receiptPageCount, page + 1))} className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-[10px] font-bold disabled:opacity-40">Suivant<ChevronRight size={13} /></button></div>
      </div>
    </section>
    </div>
  </>;
}
