import { OperationListPage } from '../shared/adminPages';

export function AssistedOrdersPage() {
  return <OperationListPage config={{ title: 'Commandes assistées', subtitle: 'Suivez les commandes préparées après un appel ou une conversation avec un client.', storageKey: 'lorena-demo-advisor-assisted-orders', addLabel: 'Nouvelle commande assistée', statuses: ['Brouillon', 'À confirmer', 'Confirmée', 'Annulée'], rows: [{ id: 'ca1', title: 'Mme Fokou · Mixeur Moulinex', reference: 'CMD-A-030', status: 'À confirmer', amount: 76500, note: 'Appel · Yaoundé Bastos' }, { id: 'ca2', title: 'M. Ebong · Smartphone Infinix', reference: 'CMD-A-029', status: 'Confirmée', amount: 189900, note: 'WhatsApp · Douala Akwa' }, { id: 'ca3', title: 'Mme Njoya · Congélateur Innova', reference: 'CMD-A-028', status: 'Brouillon', amount: 245000, note: 'Adresse à compléter' }] }} />;
}
