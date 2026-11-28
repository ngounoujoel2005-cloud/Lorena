import { DashboardHome } from '../shared/adminPages';
import type { WorkRow } from '../shared/adminTypes';

const activity: WorkRow[] = [
  { id: '1', title: 'Commande #LM-2408', reference: 'CMD-2408', status: 'Payée', amount: 89500, note: 'Orange Money · Douala' },
  { id: '2', title: 'Rapprochement MTN MoMo', reference: 'PAY-1082', status: 'À vérifier', amount: 124000, note: 'Écart à contrôler' },
  { id: '3', title: 'Reversement Douala Tech', reference: 'REV-0341', status: 'À valider', amount: 265000, note: 'Lot hebdomadaire' },
  { id: '4', title: 'Remboursement #LM-2371', reference: 'REF-0118', status: 'En attente', amount: 32900, note: 'Retour client' },
];

export function AdministrationDashboard({ onNavigate }: { onNavigate: (id: string) => void }) {
  return <DashboardHome
    title="Pilotage de Lorena"
    subtitle="Vue opérationnelle des commandes, paiements, livraisons, stocks et performances. Chiffres fictifs pour la maquette."
    metrics={[
      { label: 'Commandes créées', value: '128', note: 'Aujourd’hui · démo' },
      { label: 'Commandes confirmées', value: '112', note: '87,5 % des commandes', tone: 'text-indigo-700' },
      { label: 'Paiements réussis', value: '96,4 %', note: 'Taux de réussite · démo', tone: 'text-emerald-700' },
      { label: 'Livraisons réussies', value: '88,1 %', note: 'Sur les livraisons terminées', tone: 'text-emerald-700' },
      { label: 'Annulations', value: '6', note: 'Aujourd’hui', tone: 'text-rose-700' },
      { label: 'Retours ouverts', value: '4', note: 'Demandes à traiter', tone: 'text-amber-700' },
      { label: 'Délai de préparation', value: '2 h 24', note: 'Moyenne · démo' },
      { label: 'Écart de caisse', value: '68 500 FCFA', note: 'À rapprocher', tone: 'text-rose-700' },
      { label: 'Panier moyen', value: '42 750 FCFA', note: 'Commandes confirmées' },
      { label: 'Marge brute', value: '18,6 %', note: 'Estimation sur la période', tone: 'text-emerald-700' },
      { label: 'Ruptures de stock', value: '3', note: 'Références à réapprovisionner', tone: 'text-rose-700' },
    ]}
    quickLinks={[
      { label: 'Commandes', pageId: 'orders', description: 'Filtrer les commandes, gérer les statuts et imprimer les bons' },
      { label: 'Collaborateurs & permissions', pageId: 'team', description: 'Gérer les utilisateurs, rôles et accès par module' },
      { label: 'Centre de support', pageId: 'support', description: 'Assigner les tickets, priorités et suivis' },
      { label: 'Contenus de la boutique', pageId: 'admin-content', description: 'Administrer les bannières, FAQ et pages légales' },
      { label: 'Paramètres', pageId: 'settings', description: 'Régler les zones, tarifs, retours et paiements' },
      { label: 'Journal d’audit', pageId: 'audit', description: 'Consulter les actions sensibles et leur historique' },
      { label: 'Rapports & exports', pageId: 'admin-reports', description: 'Analyser marges, vendeurs et cohortes; exporter les rapports' },
      { label: 'Trésorerie', pageId: 'finance', description: 'Contrôler les paiements, rapprochements et écarts de caisse' },
    ]}
    rows={activity}
    onNavigate={onNavigate}
  />;
}
