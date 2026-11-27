import { DashboardHome } from '../shared/adminPages';
import type { WorkRow } from '../shared/adminTypes';

const queue: WorkRow[] = [
  { id: 'c1', title: 'Ticket SAV · commande LM-2402', reference: 'SAV-118', status: 'Prioritaire', note: 'Produit reçu endommagé' },
  { id: 'c2', title: 'Produit à modérer · Infinix Note 40', reference: 'CAT-084', status: 'À vérifier', note: 'Nouvelle fiche vendeur' },
  { id: 'c3', title: 'Commande assistée · Mme Fokou', reference: 'CMD-A-030', status: 'En attente', amount: 76500, note: 'Rappel téléphonique demandé' },
];

export function AdvisorDashboard({ onNavigate }: { onNavigate: (id: string) => void }) {
  return <DashboardHome title="Service client & catalogue" subtitle="Centralisez les demandes clients, la modération des produits et les campagnes commerciales." metrics={[{ label: 'Tickets à traiter', value: '08', note: 'Données d’exemple', tone: 'text-amber-700' }, { label: 'Articles à modérer', value: '04', note: 'Données d’exemple', tone: 'text-indigo-700' }, { label: 'Commandes assistées', value: '06', note: 'Cette semaine' }, { label: 'Campagnes actives', value: '03', note: 'Données d’exemple' }]} quickLinks={[{ label: 'Ouvrir la file support', pageId: 'support', description: 'Répondre aux demandes et tickets' }, { label: 'Modérer les produits', pageId: 'catalogue', description: 'Vérifier les fiches soumises' }, { label: 'Commandes assistées', pageId: 'assisted-orders', description: 'Créer une commande avec un client' }, { label: 'Promotions', pageId: 'campaigns', description: 'Gérer les campagnes en cours' }]} rows={queue} onNavigate={onNavigate} />;
}
