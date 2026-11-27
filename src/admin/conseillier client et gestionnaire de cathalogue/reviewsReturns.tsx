import { OperationListPage } from '../shared/adminPages';

export function ReviewsReturnsPage() {
  return <OperationListPage config={{ title: 'Retours, garanties & avis', subtitle: 'Centralisez les dossiers SAV, demandes de garantie et avis à modérer.', storageKey: 'lorena-demo-advisor-returns-reviews', addLabel: 'Ouvrir un dossier test', statuses: ['Nouveau', 'À inspecter', 'Décision requise', 'Clôturé'], rows: [{ id: 'rr1', title: 'Retour · Écouteurs TWS Pro', reference: 'RET-114', status: 'À inspecter', note: 'Commande LM-2382 · défaut signalé' }, { id: 'rr2', title: 'Garantie · Réfrigérateur Silver', reference: 'GAR-073', status: 'Décision requise', note: 'Facture reçue · 6 mois' }, { id: 'rr3', title: 'Avis produit · Smart TV 43 pouces', reference: 'AVI-208', status: 'Nouveau', note: 'Modération avant publication' }] }} />;
}
