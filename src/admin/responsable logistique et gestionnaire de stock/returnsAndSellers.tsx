import { OperationListPage } from '../shared/adminPages';

export function ReturnsAndSellersPage() {
  return <OperationListPage config={{ title: 'Retours logistiques', subtitle: 'Contrôlez l’état des colis retournés avant de les réintégrer dans le stock ou de les isoler.', storageKey: 'lorena-demo-logistics-returns', addLabel: 'Enregistrer un retour', statuses: ['À réceptionner', 'En inspection', 'Réintégré', 'À isoler'], metricLabel: 'Dossiers de retour', rows: [{ id: 'rs1', title: 'Retour client · Écouteurs TWS Pro', reference: 'RET-114', status: 'À réceptionner', note: 'Vendeur : Douala Tech' }, { id: 'rs2', title: 'Retour · Smartphone Infinix', reference: 'RET-113', status: 'En inspection', note: 'Contrôle fonctionnel à réaliser' }, { id: 'rs3', title: 'Retour endommagé · Blender Moulinex', reference: 'RET-112', status: 'À isoler', note: 'Ne pas remettre en stock vendable' }] }} />;
}
