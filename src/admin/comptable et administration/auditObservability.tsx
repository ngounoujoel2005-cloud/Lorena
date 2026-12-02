import { useMemo, useState } from 'react';
import { Activity, Clock3, Eye, FileClock, MessageCircle, Search, ShieldCheck } from 'lucide-react';
import { MetricCards, PageHeading } from '../shared/adminPages';
import { useAdminDemo } from './adminDemoStore';
import { useAdvisorActivity } from '../shared/advisorActivityStore';
import { useMarketplaceDemo } from '../shared/marketplaceDemoStore';
import type { AdminAuditEvent, AdminSessionRecord } from './adminDemoStore';

const supportConversation = [
  { time: '30/11/2026 · 10:12:04', author: 'Samuel Melingui · Conseiller', message: 'Bonjour Paul, je prends en charge votre signalement concernant la commande LM-2398. Pouvez-vous préciser l’état du colis à la réception ?' },
  { time: '30/11/2026 · 10:15:31', author: 'Paul M. · Client CLI-244', message: 'Le carton était ouvert et le câble USB-C manque dans la boîte.' },
  { time: '30/11/2026 · 10:18:09', author: 'Samuel Melingui · Conseiller', message: 'Merci. Avez-vous une photo de l’emballage et de son étiquette de livraison ?' },
  { time: '30/11/2026 · 10:24:52', author: 'Paul M. · Client CLI-244', message: 'Oui, je viens de joindre deux photos. Le numéro sur l’étiquette est bien LM-2398.' },
  { time: '30/11/2026 · 10:29:16', author: 'Samuel Melingui · Conseiller', message: 'Les pièces sont enregistrées au dossier. Je transmets la demande au contrôle qualité et vous informe dès la décision.' },
];

const timestampValue = (value: string) => {
  const match = value.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?\s*[·,]?\s*(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (!match) return 0;
  const [, day, month, year = '2026', hour = '0', minute = '0', second = '0'] = match;
  return new Date(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute), Number(second)).getTime();
};

export function AuditObservabilityPage({ readOnly = false }: { readOnly?: boolean }) {
  const { auditEvents, sessions, users, transactions } = useAdminDemo();
  const { activities: advisorActivities, activeSessionId, lastLogin, lastLogout } = useAdvisorActivity();
  const { deliveries } = useMarketplaceDemo();
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('Tous les rôles');
  const [action, setAction] = useState('Tous les types');
  const [status, setStatus] = useState('Tous les états');
  const [period, setPeriod] = useState('Toutes les dates');
  const allEvents = useMemo<AdminAuditEvent[]>(() => {
    const advisorEvents: AdminAuditEvent[] = advisorActivities.map((item) => ({
      id: `advisor-${item.id}`,
      actor: item.detail.split(' s’est connecté')[0].split(' s’est déconnecté')[0],
      role: 'Conseiller client & catalogue',
      action: item.action,
      target: item.detail,
      before: '—',
      after: item.detail,
      timestamp: new Date(item.occurredAt).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'medium' }),
      status: 'Journalisé',
    }));
    const deliveryEvents: AdminAuditEvent[] = deliveries.flatMap((delivery) => delivery.timeline.map((entry, index) => {
      const [time, ...description] = entry.split(' · ');
      const detail = description.join(' · ') || entry;
      const courierAction = /livreur|livraison|tournée|remise|client|otp|route|refus/i.test(detail);
      return {
        id: `delivery-${delivery.id}-${index}`,
        actor: courierAction && delivery.courier !== 'Non assigné' ? delivery.courier : 'Équipe logistique',
        role: courierAction ? 'Livreur' : 'Responsable logistique',
        action: 'Mise à jour de livraison',
        target: `${delivery.id} · ${delivery.orderId}`,
        before: '—',
        after: detail,
        timestamp: time,
        status: 'Journalisé',
      };
    }));
    return [...auditEvents, ...advisorEvents, ...deliveryEvents].sort((a, b) => timestampValue(b.timestamp) - timestampValue(a.timestamp));
  }, [advisorActivities, auditEvents, deliveries]);
  const filteredEvents = useMemo(() => allEvents.filter((item) => {
    const text = `${item.actor} ${item.role} ${item.action} ${item.target} ${item.before} ${item.after} ${item.timestamp}`.toLocaleLowerCase('fr');
    const dateMatches = period === 'Toutes les dates' || (period === 'Aujourd’hui' ? item.timestamp.includes('30/11/2026') : item.timestamp.includes('30/11/2026') || item.timestamp.includes('29/11/2026') || item.timestamp.includes('28/11/2026'));
    return text.includes(query.trim().toLocaleLowerCase('fr')) && (role === 'Tous les rôles' || item.role === role) && (action === 'Tous les types' || item.action === action) && (status === 'Tous les états' || item.status === status) && dateMatches;
  }), [action, allEvents, period, query, role, status]);
  const advisorSession = useMemo<AdminSessionRecord | null>(() => {
    if (!lastLogin) return null;
    const loginActivity = advisorActivities.find((item) => item.action === 'Connexion');
    const logoutActivity = advisorActivities.find((item) => item.action === 'Déconnexion');
    const loginDate = new Date(lastLogin);
    const logoutDate = activeSessionId ? null : lastLogout ? new Date(lastLogout) : null;
    const elapsedMinutes = Math.max(0, Math.floor(((logoutDate ?? new Date()).getTime() - loginDate.getTime()) / 60_000));
    const actor = loginActivity?.detail.split(' s’est connecté')[0] ?? 'Conseiller';
    return {
      id: activeSessionId ?? 'advisor-last-session',
      actor,
      role: 'Conseiller client & catalogue',
      device: 'Non renseigné',
      ip: 'Non collectée',
      login: loginDate.toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'medium' }),
      logout: activeSessionId ? 'En cours' : logoutActivity ? new Date(lastLogout ?? '').toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'medium' }) : 'Non renseignée',
      duration: `${Math.floor(elapsedMinutes / 60)} h ${String(elapsedMinutes % 60).padStart(2, '0')} min`,
    };
  }, [activeSessionId, advisorActivities, lastLogin, lastLogout]);
  const allSessions = advisorSession ? [advisorSession, ...sessions] : sessions;
  const activeNow = allSessions.filter((item) => item.logout === 'En cours').length;
  const totalSessionMinutes = allSessions.reduce((sum, item) => {
    const match = item.duration.match(/(\d+)\s*h(?:\s*(\d+)\s*min)?/);
    return sum + (match ? Number(match[1]) * 60 + Number(match[2] ?? 0) : 0);
  }, 0);
  const avgSession = allSessions.length ? Math.round(totalSessionMinutes / allSessions.length) : 0;

  return <>
    <PageHeading eyebrow="Analytique & audit" title={readOnly ? 'Journal d’audit · consultation' : 'Audit, sessions & traçabilité'} subtitle="Historique chronologique des actions sensibles, sessions des acteurs et conversations de support horodatées. Les événements affichés sont fictifs et en lecture seule." />
    <MetricCards items={[
      { label: 'Actions journalisées', value: String(allEvents.length), note: 'Audit admin, conseiller et livraisons' },
      { label: 'Sessions actives', value: String(activeNow), note: `${allSessions.length} sessions recensées`, tone: 'text-emerald-700' },
      { label: 'Durée moyenne session', value: `${Math.floor(avgSession / 60)} h ${String(avgSession % 60).padStart(2, '0')} min`, note: 'Sur les sessions affichées' },
      { label: 'Anomalies paiement', value: String(transactions.filter((item) => item.status === 'Écart détecté').length), note: 'Transactions à contrôler', tone: 'text-rose-700' },
    ]} />
    <div className="mb-5 grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(300px,.7fr)]">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="border-b border-slate-100 p-4"><div className="flex items-center gap-2"><FileClock size={17} className="text-indigo-600" /><h3 className="text-sm font-extrabold">Journal chronologique des activités</h3></div><p className="mt-1 text-[9px] text-slate-500">Inclut les opérations de gestion, les activités conseiller et l’historique des colis livreurs/logistique.</p><div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-5"><label className="relative"><Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><span className="sr-only">Rechercher dans le journal</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Acteur, cible..." className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-[10px]" /></label><select aria-label="Filtrer par rôle" value={role} onChange={(event) => setRole(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[10px]"><option>Tous les rôles</option>{[...new Set(allEvents.map((item) => item.role))].map((item) => <option key={item}>{item}</option>)}</select><select aria-label="Filtrer par type d’action" value={action} onChange={(event) => setAction(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[10px]"><option>Tous les types</option>{[...new Set(allEvents.map((item) => item.action))].map((item) => <option key={item}>{item}</option>)}</select><select aria-label="Filtrer par statut" value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[10px]"><option>Tous les états</option>{['Journalisé', 'À examiner', 'Signalé'].map((item) => <option key={item}>{item}</option>)}</select><select aria-label="Filtrer par période" value={period} onChange={(event) => setPeriod(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[10px]"><option>Toutes les dates</option><option>Aujourd’hui</option><option>30 derniers jours</option></select></div></div><div className="divide-y divide-slate-100">{filteredEvents.map((item) => <article key={item.id} className="p-4"><div className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-xs font-extrabold">{item.action}</p><p className="mt-1 text-[10px] text-slate-600">{item.target}</p></div><span className={`rounded-full px-2.5 py-1 text-[9px] font-bold ${item.status === 'Journalisé' ? 'bg-emerald-50 text-emerald-700' : item.status === 'Signalé' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-800'}`}>{item.status}</span></div><div className="mt-3 grid gap-2 rounded-xl bg-slate-50 p-3 sm:grid-cols-2"><p className="text-[9px] text-slate-500"><strong className="block text-slate-700">Avant</strong>{item.before || '—'}</p><p className="text-[9px] text-slate-500"><strong className="block text-slate-700">Après</strong>{item.after || '—'}</p></div><div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[9px] text-slate-400"><span>{item.actor} · {item.role}</span><span className="inline-flex items-center gap-1"><Clock3 size={11} />{item.timestamp}</span></div></article>)}{filteredEvents.length === 0 && <p className="p-8 text-center text-xs text-slate-500">Aucune action ne correspond aux filtres.</p>}</div></section>
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="border-b border-slate-100 p-4"><div className="flex items-center gap-2"><Activity size={17} className="text-indigo-600" /><h3 className="text-sm font-extrabold">Sessions & connexions</h3></div><p className="mt-1 text-[9px] text-slate-500">Identité, rôle, appareil, IP et durée de connexion.</p></div><div className="divide-y divide-slate-100">{allSessions.map((item) => <article key={item.id} className="p-4"><div className="flex items-start justify-between gap-2"><div><strong className="text-xs">{item.actor}</strong><p className="mt-1 text-[9px] text-indigo-700">{item.role} · {item.id}</p></div><span className={`rounded-full px-2 py-1 text-[8px] font-bold ${item.logout === 'En cours' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{item.logout === 'En cours' ? 'Connecté' : 'Déconnecté'}</span></div><div className="mt-3 space-y-1.5 text-[9px] text-slate-500"><p><strong className="text-slate-700">Appareil :</strong> {item.device}</p><p><strong className="text-slate-700">Adresse IP :</strong> {item.ip}</p><p><strong className="text-slate-700">Connexion :</strong> {item.login}</p><p><strong className="text-slate-700">Déconnexion :</strong> {item.logout}</p><p><strong className="text-slate-700">Durée :</strong> {item.duration}</p></div></article>)}</div><div className="border-t border-slate-100 p-4"><p className="text-[9px] text-slate-500">Comptes connus : {users.length} · IP et appareils non collectés par les activités conseiller.</p></div></section>
    </div>
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="border-b border-slate-100 p-4"><div className="flex items-center gap-2"><MessageCircle size={17} className="text-indigo-600" /><h3 className="text-sm font-extrabold">Conversation SAV · ticket SAV-118</h3></div><p className="mt-1 text-[9px] text-slate-500">Inspection administrative de la conversation complète avec horodatage exact · commande LM-2398.</p></div><div className="space-y-3 p-4 sm:p-5">{supportConversation.map((message, index) => <article key={`${message.time}-${index}`} className={`max-w-3xl rounded-xl p-3 ${message.author.includes('Client') ? 'ml-auto bg-slate-100' : 'bg-indigo-50'}`}><div className="flex flex-wrap items-center justify-between gap-2"><strong className="text-[9px]">{message.author}</strong><span className="inline-flex items-center gap-1 text-[8px] text-slate-400"><Clock3 size={10} />{message.time}</span></div><p className="mt-2 text-[10px] leading-5 text-slate-700">{message.message}</p></article>)}</div><div className="flex items-start gap-2 border-t border-slate-100 bg-slate-50 p-4 text-[9px] leading-5 text-slate-500"><Eye size={13} className="mt-0.5 shrink-0 text-indigo-600" />Accès en lecture seule pour traçabilité. Les données de conversation présentées sont des exemples de démonstration, sans connexion au service client réel.</div></section>
    <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h3 className="text-sm font-extrabold">Audience & temps passé par type de page</h3><p className="mt-1 text-[9px] text-slate-500">Mesures d’exemple, sans suivi des visiteurs ni collecte réelle.</p><div className="mt-4 grid gap-3 sm:grid-cols-3">{[{ page: 'Accueil & recherche', duration: '2 min 18 s', share: 82 }, { page: 'Fiches produit', duration: '4 min 42 s', share: 100 }, { page: 'Panier & paiement', duration: '3 min 06 s', share: 66 }].map((item) => <article key={item.page} className="rounded-xl bg-slate-50 p-3"><div className="flex items-center justify-between gap-2"><strong className="text-[10px]">{item.page}</strong><span className="text-[9px] font-bold text-indigo-700">{item.duration}</span></div><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-200"><span className="block h-full rounded-full bg-indigo-500" style={{ width: `${item.share}%` }} /></div></article>)}</div></section>
    <p className="mt-4 flex items-center gap-2 text-[9px] text-slate-400"><ShieldCheck size={12} />{readOnly ? 'Mode consultation comptable.' : 'Journal consultable; les entrées existantes ne peuvent pas être altérées depuis cette vue.'} Les adresses IP et durées sont fictives.</p>
  </>;
}
