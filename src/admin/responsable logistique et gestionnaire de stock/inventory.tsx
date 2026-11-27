import { OperationListPage } from '../shared/adminPages';

export function InventoryPage() {
  return <OperationListPage config={{ title: 'Inventaire & alertes', subtitle: 'Suivez le stock physique, les réservations, la disponibilité et les seuils de réassort.', storageKey: 'lorena-demo-logistics-inventory', addLabel: 'Ajouter un article', statuses: ['En stock', 'Stock bas', 'Rupture', 'En contrôle'], metricLabel: 'Références inventoriées', rows: [{ id: 'i1', title: 'Smartphone Infinix Note 40 Pro', reference: 'INF-N40-256', status: 'En stock', note: '18 disponibles · Douala' }, { id: 'i2', title: 'Écouteurs sans fil TWS Pro', reference: 'TWS-PRO-BK', status: 'Stock bas', note: '2 disponibles · seuil 5' }, { id: 'i3', title: 'Congélateur Coffre Innova 250 L', reference: 'INN-CF250', status: 'En contrôle', note: 'Retour reçu · inspection requise' }, { id: 'i4', title: 'Panneau solaire 400 W', reference: 'SOL-400M', status: 'Rupture', note: 'Réassort fournisseur à planifier' }] }} />;
}
