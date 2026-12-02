import { DashboardHome } from '../shared/adminPages';
import type { WorkRow } from '../shared/adminTypes';
import { useMarketplaceDemo } from '../shared/marketplaceDemoStore';

export function LogisticsDashboard({ onNavigate }: { onNavigate: (id: string) => void }) {
  const { deliveries, orders, products, couriers } = useMarketplaceDemo();
  const criticalStock = products.filter((product) => product.stock <= 5).length;
  const pendingVendorProducts = products.filter((product) => product.status === 'En attente').length;
  const activeOrders = orders.filter((order) => !['Expédiée', 'Livrée'].includes(order.status));
  const rows: WorkRow[] = [
    { id: 'inbound-br104', title: 'Réception · Infinix Cameroun', reference: 'BR-104', status: 'Entrée de stock', note: 'Hub Douala · +12 unités' },
    ...orders.filter((order) => order.status === 'En préparation').slice(0, 1).map((order) => ({ id: `prep-${order.id}`, title: `Préparation · ${order.id}`, reference: order.id, status: 'Picking & packing', note: `${order.lines.length} article(s) · ${order.multiVendor ? 'multi-vendeurs' : order.zone}` })),
    ...deliveries.slice(0, 3).map((delivery) => ({ id: delivery.id, title: `${delivery.id} · ${delivery.customer}`, reference: delivery.orderId, status: delivery.status, note: `${delivery.zone} · ${delivery.courier}` })),
    ...products.filter((product) => product.stock <= 5).slice(0, 2).map((product) => ({ id: `stock-${product.id}`, title: `Alerte stock · ${product.name}`, reference: product.sku, status: product.stock === 0 ? 'Épuisé' : 'Stock critique', note: `${product.stock} unité(s) · ${product.seller}` })),
  ];
  return <DashboardHome title="Logistique & gestion des stocks" subtitle="Suivez les opérations de livraison, les flux vendeurs, les stocks critiques et les contrôles qualité depuis des données communes avec le Conseiller." metrics={[
    { label: 'Commandes à assigner', value: String(orders.filter((order) => order.status === 'À assigner').length), note: 'File d’expédition', tone: 'text-indigo-700' },
    { label: 'Colis multi-vendeurs', value: String(activeOrders.filter((order) => order.multiVendor).length), note: 'À consolider', tone: 'text-violet-700' },
    { label: 'Livraisons actives', value: String(deliveries.filter((delivery) => ['Assignée', 'En cours de livraison'].includes(delivery.status)).length), note: 'Suivi partagé', tone: 'text-emerald-700' },
    { label: 'Livreurs actifs / disponibles', value: `${couriers.filter((courier) => ['Disponible', 'En tournée'].includes(courier.status)).length} / ${couriers.filter((courier) => courier.status === 'Disponible').length}`, note: 'Profils dans le store partagé', tone: 'text-sky-700' },
    { label: 'Produits vendeurs à valider', value: String(pendingVendorProducts), note: 'File de modération', tone: 'text-amber-700' },
    { label: 'Stocks critiques / épuisés', value: String(criticalStock), note: 'Tous vendeurs confondus', tone: 'text-rose-700' },
    { label: 'Retours à inspecter', value: '03', note: 'Contrôle qualité', tone: 'text-orange-700' },
  ]} quickLinks={[
    { label: 'Assigner les commandes', pageId: 'dispatch', description: 'Comparer les livreurs et affecter les tournées.' },
    { label: 'Préparer les colis', pageId: 'shipments', description: 'Consolider les commandes multi-vendeurs.' },
    { label: 'Valider les produits vendeurs', pageId: 'vendor-moderation', description: 'Inspecter les fiches avant publication.' },
    { label: 'Réceptionner du stock', pageId: 'movements', description: 'Enregistrer entrées, sorties et ajustements.' },
    { label: 'Contrôler un retour', pageId: 'returns-logistics', description: 'Qualifier l’état et l’authenticité.' },
  ]} rows={rows} onNavigate={onNavigate} />;
}
