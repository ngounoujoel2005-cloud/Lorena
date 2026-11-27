import { OperationListPage } from '../shared/adminPages';

export function CashCollectionPage() {
  return <OperationListPage config={{ title: 'Encaissements & remise de caisse', subtitle: 'Déclarez les espèces reçues au moment de la livraison et suivez leur remise au point de collecte.', storageKey: 'lorena-demo-courier-cash', addLabel: 'Déclarer un encaissement', statuses: ['À remettre', 'Remis en caisse', 'Écart à vérifier'], metricLabel: 'Encaissements à remettre', rows: [{ id: 'cc1', title: 'Commande LM-2408 · Paul M.', reference: 'COD-2408', status: 'À remettre', amount: 189900, note: 'Espèces collectées · Akwa' }, { id: 'cc2', title: 'Commande LM-2401 · Ruth N.', reference: 'COD-2401', status: 'Remis en caisse', amount: 46500, note: 'Reçu caisse RC-031 · 13 mai' }, { id: 'cc3', title: 'Commande LM-2396 · Marc E.', reference: 'COD-2396', status: 'Écart à vérifier', amount: 124000, note: 'Montant déclaré différent du dû' }] }} />;
}
