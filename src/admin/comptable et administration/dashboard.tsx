import { DashboardHome } from '../shared/adminPages';
import type { WorkRow } from '../shared/adminTypes';

const activity: WorkRow[] = [
  { id: '1', title: 'Commande #LM-2408', reference: 'CMD-2408', status: 'Payée', amount: 89500, note: 'Orange Money · Douala' },
  { id: '2', title: 'Rapprochement MTN MoMo', reference: 'PAY-1082', status: 'À vérifier', amount: 124000, note: 'Écart à contrôler' },
  { id: '3', title: 'Reversement Douala Tech', reference: 'REV-0341', status: 'À valider', amount: 265000, note: 'Lot hebdomadaire' },
  { id: '4', title: 'Remboursement #LM-2371', reference: 'REF-0118', status: 'En attente', amount: 32900, note: 'Retour client' },
];

export function AdministrationDashboard({ onNavigate }: { onNavigate: (id: string) => void }) {
  return <DashboardHome title="Pilotage de Lorena" subtitle="Suivi de l’activité, des équipes et des opérations. L’administrateur dispose des modules de tous les espaces." metrics={[{ label: 'Commandes du jour', value: '128', note: 'Exemple de maquette' }, { label: 'Paiements à rapprocher', value: '14', note: 'Exemple de maquette', tone: 'text-amber-700' }, { label: 'Articles à valider', value: '07', note: 'Exemple de maquette', tone: 'text-indigo-700' }, { label: 'Alertes de stock', value: '03', note: 'Exemple de maquette', tone: 'text-rose-700' }]} quickLinks={[{ label: 'Trésorerie', pageId: 'finance', description: 'Contrôler les paiements et rapprochements' }, { label: 'Accès collaborateurs', pageId: 'team', description: 'Gérer les rôles et les habilitations' }, { label: 'Modération catalogue', pageId: 'catalogue', description: 'Consulter les articles soumis' }, { label: 'Stocks et livraisons', pageId: 'inventory', description: 'Ouvrir le suivi logistique' }]} rows={activity} onNavigate={onNavigate} />;
}
