import { OperationListPage } from '../shared/adminPages';

export function AuditPage({ readOnly = false }: { readOnly?: boolean }) {
  return <OperationListPage config={{ title: 'Journal d’audit', subtitle: 'Journal de consultation des actions sensibles. Les événements ne peuvent pas être modifiés ou supprimés dans cette maquette.', storageKey: 'lorena-demo-admin-audit', readOnly: true, statuses: ['Journalisé', 'À examiner', 'Signalé'], metricLabel: 'Événements sensibles', rows: [
    { id: 'a1', title: 'Prix modifié · Smartphone Infinix', reference: 'AUD-5824', status: 'Journalisé', note: 'Admin Démo · 27/11/2026 10:42 · 189 900 → 179 900 FCFA' },
    { id: 'a2', title: 'Permissions modifiées · rôle comptable', reference: 'AUD-5823', status: 'À examiner', note: 'Admin Démo · 27/11/2026 09:18 · module remboursements' },
    { id: 'a3', title: 'Remboursement validé · LM-2371', reference: 'AUD-5822', status: 'Journalisé', amount: 32900, note: 'Comptable Démo · 26/11/2026 16:06 · motif : retour client' },
    { id: 'a4', title: 'Paramètre de livraison modifié', reference: 'AUD-5821', status: 'Journalisé', note: 'Admin Démo · 26/11/2026 14:31 · tarif express 2 500 → 3 000 FCFA' },
    { id: 'a5', title: 'Remboursement exceptionnel signalé', reference: 'AUD-5820', status: 'Signalé', amount: 245000, note: 'Comptable Démo · 26/11/2026 11:04 · validation supplémentaire requise' },
  ] }} />;
}

export function AccountantAuditPage() {
  return <AuditPage readOnly />;
}
