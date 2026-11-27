import { OperationListPage } from '../shared/adminPages';

export function ShipmentsPage() {
  return <OperationListPage config={{ title: 'Préparation & expéditions', subtitle: 'Affectez un préparateur ou un livreur et suivez l’avancement des colis.', storageKey: 'lorena-demo-logistics-shipments', addLabel: 'Créer un colis test', statuses: ['À préparer', 'Préparation', 'Prêt à partir', 'En livraison', 'Livré'], metricLabel: 'Expéditions actives', rows: [{ id: 'sh1', title: 'Aïcha M. · CMD LM-2408', reference: 'COL-2408', status: 'À préparer', note: 'Douala Akwa · colis standard' }, { id: 'sh2', title: 'Paul N. · CMD LM-2407', reference: 'COL-2407', status: 'Préparation', note: 'Yaoundé Bastos · colis volumineux' }, { id: 'sh3', title: 'Nadège T. · CMD LM-2406', reference: 'COL-2406', status: 'En livraison', note: 'Livreur Aline · Deido' }] }} />;
}
