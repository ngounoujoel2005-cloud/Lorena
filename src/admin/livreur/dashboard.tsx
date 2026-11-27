import { DashboardHome } from '../shared/adminPages';
import type { WorkRow } from '../shared/adminTypes';

const missionRows: WorkRow[] = [{ id: 'd1', title: 'Paul M. · Smartphone Infinix', reference: 'LIV-2408', status: 'À livrer', note: 'Akwa · paiement à la livraison' }, { id: 'd2', title: 'Dr Henriette E. · Réfrigérateur', reference: 'LIV-2407', status: 'En route', note: 'Bonanjo · remise avec code' }, { id: 'd3', title: 'Cabinet Me Noah · Accessoires', reference: 'LIV-2406', status: 'À livrer', note: 'Deido · Orange Money confirmé' }];

export function CourierDashboard({ onNavigate }: { onNavigate: (id: string) => void }) {
  return <DashboardHome title="Ma tournée du jour" subtitle="Retrouvez vos missions, les instructions clients et le suivi des encaissements de la journée." metrics={[{ label: 'Missions attribuées', value: '12', note: 'Tournée de démonstration' }, { label: 'Remises effectuées', value: '08', note: 'Exemple local', tone: 'text-emerald-700' }, { label: 'Missions restantes', value: '04', note: 'Ordre de tournée' }, { label: 'Espèces à remettre', value: '68 500', note: 'FCFA · exemple', tone: 'text-amber-700' }]} quickLinks={[{ label: 'Ouvrir ma tournée', pageId: 'route', description: 'Voir les adresses et instructions' }, { label: 'Confirmer une remise', pageId: 'proof', description: 'Enregistrer un colis livré ou un échec' }, { label: 'Remise de caisse', pageId: 'cash', description: 'Déclarer les espèces collectées' }]} rows={missionRows} onNavigate={onNavigate} />;
}
