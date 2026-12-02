import { DashboardHome } from '../shared/adminPages';
import type { WorkRow } from '../shared/adminTypes';
import { useAdminDemo } from './adminDemoStore';

export function AccountantDashboard({ onNavigate }: { onNavigate: (id: string) => void }) {
  const { transactions, payouts } = useAdminDemo();
  const financeActivity: WorkRow[] = transactions.slice(0, 5).map((transaction) => ({ id: transaction.id, title: `${transaction.channel} · ${transaction.payer}`, reference: transaction.id, status: transaction.status, amount: transaction.amount, note: `${transaction.orderId} · ${transaction.seller}` }));
  const pending = transactions.filter((item) => item.status === 'En attente').length;
  const discrepancy = transactions.filter((item) => item.status === 'Écart détecté').length;
  const currency = (amount: number) => `${new Intl.NumberFormat('fr-FR').format(amount)} FCFA`;
  return <DashboardHome title="Espace comptabilité" subtitle="Contrôlez les encaissements, rapprochez les opérations et préparez les reversements vendeurs." metrics={[
    { label: 'Encaissements à rapprocher', value: String(pending), note: 'Transactions en attente', tone: 'text-amber-700' },
    { label: 'Reversements à valider', value: String(payouts.filter((item) => item.status === 'À valider').length), note: `${currency(payouts.filter((item) => item.status === 'À valider').reduce((sum, item) => sum + item.net, 0))} nets`, tone: 'text-indigo-700' },
    { label: 'Transactions du journal', value: String(transactions.length), note: 'Canaux de paiement réunis' },
    { label: 'Écarts de caisse', value: String(discrepancy), note: 'À contrôler', tone: 'text-rose-700' },
  ]} quickLinks={[
    { label: 'Rapprocher les paiements', pageId: 'finance', description: 'Grand livre MTN MoMo, Orange Money, COD et virements' },
    { label: 'Clôture & reversements', pageId: 'settlements', description: 'Comparer les soldes et contrôler les lots vendeurs' },
    { label: 'Paiements & remboursements', pageId: 'payments', description: 'Suivre les dossiers de paiement' },
    { label: 'Journal d’audit', pageId: 'accountant-audit', description: 'Consulter les événements sensibles en lecture seule' },
    { label: 'Commandes', pageId: 'accountant-orders', description: 'Consulter les commandes sans les modifier' },
  ]} rows={financeActivity} onNavigate={onNavigate} />;
}
