import { OperationListPage } from '../shared/adminPages';

export function AdministrationOrdersPage({ readOnly = false }: { readOnly?: boolean }) {
  return <OperationListPage config={{ title: 'Commandes', subtitle: 'Consultez les commandes, les paiements associés et leur état de préparation.', storageKey: 'lorena-demo-admin-orders', addLabel: 'Créer une commande test', readOnly, statuses: ['Nouvelle', 'Confirmée', 'En préparation', 'Expédiée', 'Livrée'], rows: [{ id: 'o1', title: 'Aïcha M. · Smartphone Infinix', reference: 'LM-2408', status: 'Confirmée', amount: 189900, note: 'Paiement Orange Money · Douala' }, { id: 'o2', title: 'Paul N. · Congélateur Innova', reference: 'LM-2407', status: 'En préparation', amount: 245000, note: 'Livraison domicile · Yaoundé' }, { id: 'o3', title: 'Nadège T. · Écouteurs TWS Pro', reference: 'LM-2406', status: 'Expédiée', amount: 32900, note: 'Livreur : Samuel · Bonanjo' }, { id: 'o4', title: 'Marc E. · Smart TV 43 pouces', reference: 'LM-2405', status: 'Nouvelle', amount: 214900, note: 'Paiement à la livraison' }] }} />;
}

export function AccountantOrdersPage() {
  return <AdministrationOrdersPage readOnly />;
}
