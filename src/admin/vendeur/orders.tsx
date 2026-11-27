import { OperationListPage } from '../shared/adminPages';

export function SellerOrdersPage() {
  return <OperationListPage config={{ title: 'Mes sous-commandes', subtitle: 'Consultez les lignes de commande associées aux produits de votre boutique.', storageKey: 'lorena-demo-seller-orders', addLabel: 'Ajouter une commande test', statuses: ['À confirmer', 'À préparer', 'Expédiée', 'Livrée'], metricLabel: 'Commandes vendeur', rows: [{ id: 'so1', title: 'Aïcha M. · Écouteurs TWS Pro', reference: 'SC-1048', status: 'À préparer', amount: 32900, note: '1 unité · Douala' }, { id: 'so2', title: 'Paul N. · Smart TV 43 pouces', reference: 'SC-1047', status: 'Expédiée', amount: 214900, note: 'Livreur assigné' }, { id: 'so3', title: 'Ruth N. · Powerbank 20 000 mAh', reference: 'SC-1046', status: 'Livrée', amount: 18900, note: 'Livraison confirmée' }] }} />;
}
