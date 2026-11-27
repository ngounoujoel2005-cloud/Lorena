import { OperationListPage } from '../shared/adminPages';

export function SettlementsPage() {
  return <OperationListPage config={{ title: 'Reversements vendeurs', subtitle: 'Contrôlez les montants, les commissions et les lots de reversement avant validation.', storageKey: 'lorena-demo-admin-settlements', addLabel: 'Ajouter un reversement', statuses: ['À préparer', 'À valider', 'Validé', 'Payé'], rows: [{ id: 'r1', title: 'Douala Tech', reference: 'REV-0341', status: 'À valider', amount: 265000, note: 'Période du 06 au 12 mai · commission 8 %' }, { id: 'r2', title: 'Maison & Confort', reference: 'REV-0340', status: 'À préparer', amount: 187500, note: 'Période du 06 au 12 mai · 14 commandes' }, { id: 'r3', title: 'Mobile Center Yaoundé', reference: 'REV-0339', status: 'Payé', amount: 492000, note: 'Virement confirmé · 13 mai' }] }} />;
}
