import { OperationListPage } from '../shared/adminPages';

export function AuditPage({ readOnly = false }: { readOnly?: boolean }) {
  return <OperationListPage config={{ title: 'Journal d’audit', subtitle: 'Historique de démonstration des actions sensibles : prix, rôles, remboursements et paramètres.', storageKey: 'lorena-demo-admin-audit', addLabel: 'Ajouter une note', readOnly, statuses: ['À examiner', 'Consulté', 'Signalé'], metricLabel: 'Événements récents', rows: [{ id: 'a1', title: 'Modification du prix · Smartphone Infinix', reference: 'AUD-5824', status: 'À examiner', note: 'Admin Démo · aujourd’hui à 10:42' }, { id: 'a2', title: 'Rôle comptable attribué', reference: 'AUD-5823', status: 'Consulté', note: 'Admin Démo · aujourd’hui à 09:18' }, { id: 'a3', title: 'Remboursement validé · LM-2371', reference: 'AUD-5822', status: 'Consulté', note: 'Comptable Démo · hier à 16:06' }] }} />;
}

export function AccountantAuditPage() {
  return <AuditPage readOnly />;
}
