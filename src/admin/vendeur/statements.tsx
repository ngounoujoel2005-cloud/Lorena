import { OperationListPage } from '../shared/adminPages';

export function SellerStatementsPage() {
  return <OperationListPage config={{ title: 'Relevés & reversements', subtitle: 'Consultez les montants dus sur vos sous-commandes et l’état des reversements.', storageKey: 'lorena-demo-seller-statements', addLabel: 'Ajouter une note', statuses: ['En préparation', 'À valider', 'Programmé', 'Payé'], metricLabel: 'Relevés disponibles', rows: [{ id: 'st1', title: 'Relevé vendeur · semaine 19', reference: 'REL-019', status: 'À valider', amount: 265000, note: 'Commandes livrées · commission indiquée' }, { id: 'st2', title: 'Relevé vendeur · semaine 18', reference: 'REL-018', status: 'Payé', amount: 187500, note: 'Reversement du 10 mai' }, { id: 'st3', title: 'Relevé vendeur · semaine 17', reference: 'REL-017', status: 'Programmé', amount: 142000, note: 'Date prévisionnelle : 20 mai' }] }} />;
}
