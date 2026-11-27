import { OperationListPage } from '../shared/adminPages';

export function SellerStockPage() {
  return <OperationListPage config={{ title: 'Stock de ma boutique', subtitle: 'Mettez à jour les quantités de vos références et repérez les articles à réapprovisionner.', storageKey: 'lorena-demo-seller-stock', addLabel: 'Enregistrer un ajustement', statuses: ['Disponible', 'À réapprovisionner', 'Indisponible'], metricLabel: 'Références suivies', rows: [{ id: 'ss1', title: 'Écouteurs sans fil TWS Pro', reference: 'TWS-PRO-BK', status: 'Disponible', note: '18 unités · seuil 5' }, { id: 'ss2', title: 'Smart TV 43 pouces Lorena Edition', reference: 'TV-LR-43', status: 'À réapprovisionner', note: '4 unités · seuil 5' }, { id: 'ss3', title: 'Câble Fast Charge USB-C 65 W', reference: 'CBL-USBC-65', status: 'À réapprovisionner', note: '2 unités · seuil 5' }] }} />;
}
