import { OperationListPage } from '../shared/adminPages';

export function PaymentsPage() {
  return <OperationListPage config={{ title: 'Paiements & remboursements', subtitle: 'Préparez le suivi des tentatives de paiement, remboursements et encaissements à la livraison.', storageKey: 'lorena-demo-admin-payments', addLabel: 'Ajouter une opération', statuses: ['À vérifier', 'Confirmé', 'Remboursé', 'Échec'], rows: [{ id: 'm1', title: 'Orange Money · Aïcha M.', reference: 'PAY-OM-2408', status: 'Confirmé', amount: 89500, note: 'Réf. commande LM-2408' }, { id: 'm2', title: 'MTN MoMo · Paul N.', reference: 'PAY-MM-2407', status: 'À vérifier', amount: 124000, note: 'Attente de rapprochement' }, { id: 'm3', title: 'Remboursement · Nadège T.', reference: 'REF-0118', status: 'Remboursé', amount: 32900, note: 'Traité dans la maquette' }] }} />;
}
