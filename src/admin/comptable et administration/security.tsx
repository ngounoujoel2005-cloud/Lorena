import { OperationListPage } from '../shared/adminPages';

export function SecurityPage() {
  return <OperationListPage config={{ title: 'Sécurité & incidents', subtitle: 'Consultez les alertes de connexion et événements système fictifs de cette maquette.', storageKey: 'lorena-demo-admin-security', addLabel: 'Ajouter un suivi', statuses: ['À analyser', 'En cours', 'Clôturé'], metricLabel: 'Alertes de sécurité', rows: [{ id: 's1', title: 'Connexion depuis un nouvel appareil', reference: 'SOC-0081', status: 'À analyser', note: 'Compte comptable · Yaoundé' }, { id: 's2', title: 'Tentative de connexion répétée', reference: 'SOC-0080', status: 'En cours', note: 'Compte vendeur · Douala' }, { id: 's3', title: 'Session administrateur clôturée', reference: 'SOC-0079', status: 'Clôturé', note: 'Déconnexion normale' }] }} />;
}
