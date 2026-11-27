import { OperationListPage } from '../shared/adminPages';

export function StockMovementsPage() {
  return <OperationListPage config={{ title: 'Mouvements de stock', subtitle: 'Gardez une trace des réceptions, réservations, transferts et ajustements.', storageKey: 'lorena-demo-logistics-movements', addLabel: 'Enregistrer un mouvement', statuses: ['Entrée', 'Sortie', 'Réservation', 'Ajustement'], metricLabel: 'Mouvements récents', rows: [{ id: 'mv1', title: 'Réception fournisseur · Infinix Note 40', reference: 'MVT-0931', status: 'Entrée', note: '+12 unités · bon de réception BR-104' }, { id: 'mv2', title: 'Commande client LM-2407', reference: 'MVT-0930', status: 'Réservation', note: '1 unité · colis en préparation' }, { id: 'mv3', title: 'Inventaire écouteurs TWS Pro', reference: 'MVT-0929', status: 'Ajustement', note: '-1 unité · motif : produit endommagé' }] }} />;
}
