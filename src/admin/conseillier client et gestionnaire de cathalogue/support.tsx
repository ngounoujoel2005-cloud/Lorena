import { useMemo, useState } from 'react';
import { Clock3, MessageSquareText, Search, Send, UserRound } from 'lucide-react';
import { MetricCards, PageHeading } from '../shared/adminPages';

type TicketStatus = 'Nouveau' | 'En cours' | 'En attente client' | 'Résolu';
type TicketPriority = 'Normale' | 'Prioritaire' | 'Urgente';
interface SupportTicket {
  id: string;
  subject: string;
  customer: string;
  channel: string;
  status: TicketStatus;
  priority: TicketPriority;
  assignee: string;
  history: string[];
}

const initialTickets: SupportTicket[] = [
  { id: 'SAV-118', subject: 'Produit endommagé à la réception', customer: 'Paul M.', channel: 'Téléphone', status: 'En cours', priority: 'Urgente', assignee: 'Samuel M.', history: ['22/05 · Client signale un écran fissuré.', '22/05 · Photos demandées par Samuel M.'] },
  { id: 'SUP-204', subject: 'Question sur le délai de livraison', customer: 'Aline T.', channel: 'WhatsApp', status: 'Nouveau', priority: 'Prioritaire', assignee: 'Non assigné', history: ['23/05 · Livraison attendue à Bafoussam.'] },
  { id: 'GAR-073', subject: 'Demande de prise en charge garantie', customer: 'Jean F.', channel: 'E-mail', status: 'En attente client', priority: 'Normale', assignee: 'Nadine E.', history: ['21/05 · Justificatif d’achat demandé.', '22/05 · En attente de la facture.'] },
  { id: 'SUP-202', subject: 'Information sur la disponibilité', customer: 'Ruth N.', channel: 'Boutique', status: 'Résolu', priority: 'Normale', assignee: 'Samuel M.', history: ['20/05 · Disponibilité confirmée par e-mail.'] },
];

const statusOptions: TicketStatus[] = ['Nouveau', 'En cours', 'En attente client', 'Résolu'];
const agents = ['Non assigné', 'Samuel M.', 'Nadine E.', 'Marie K.'];

export function SupportPage() {
  const [tickets, setTickets] = useState(initialTickets);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('Tous les tickets');
  const [selectedId, setSelectedId] = useState('SAV-118');
  const [reply, setReply] = useState('');
  const [notice, setNotice] = useState('');
  const visibleTickets = useMemo(() => tickets.filter((ticket) => {
    const matchesText = `${ticket.id} ${ticket.subject} ${ticket.customer} ${ticket.assignee}`.toLocaleLowerCase('fr').includes(query.trim().toLocaleLowerCase('fr'));
    return matchesText && (filter === 'Tous les tickets' || ticket.status === filter || ticket.priority === filter);
  }), [filter, query, tickets]);
  const selectedTicket = tickets.find((ticket) => ticket.id === selectedId);

  const updateTicket = (id: string, changes: Partial<SupportTicket>) => {
    setTickets((current) => current.map((ticket) => ticket.id === id ? { ...ticket, ...changes } : ticket));
  };
  const addReply = () => {
    const message = reply.trim();
    if (!selectedTicket || !message) return;
    updateTicket(selectedTicket.id, { history: [...selectedTicket.history, `À l’instant · Note interne : ${message}`] });
    setReply('');
    setNotice(`Note ajoutée au ticket ${selectedTicket.id} (démo locale).`);
  };

  return <>
    <PageHeading title="Centre de support" subtitle="Centralisez les tickets clients, consultez leur historique, assignez un responsable et gérez les priorités. Données fictives." />
    <MetricCards items={[
      { label: 'Tickets ouverts', value: String(tickets.filter((ticket) => ticket.status !== 'Résolu').length), note: 'Tous canaux confondus', tone: 'text-indigo-700' },
      { label: 'Prioritaires / urgents', value: String(tickets.filter((ticket) => ticket.priority !== 'Normale' && ticket.status !== 'Résolu').length), note: 'À traiter en premier', tone: 'text-rose-700' },
      { label: 'En attente client', value: String(tickets.filter((ticket) => ticket.status === 'En attente client').length), note: 'Relance nécessaire', tone: 'text-amber-700' },
      { label: 'Résolus', value: String(tickets.filter((ticket) => ticket.status === 'Résolu').length), note: 'Historique démo', tone: 'text-emerald-700' },
    ]} />
    {notice && <p role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">{notice}</p>}
    <div className="grid gap-5 xl:grid-cols-[minmax(300px,.8fr)_minmax(0,1.2fr)]">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="space-y-3 border-b border-slate-100 p-4"><div><h3 className="text-sm font-extrabold">File des tickets</h3><p className="mt-1 text-[10px] text-slate-400">Filtrez les demandes par statut ou priorité.</p></div><label className="relative block"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><span className="sr-only">Rechercher un ticket</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Référence, client, sujet..." className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs outline-none focus:border-indigo-400" /></label><label><span className="sr-only">Filtrer les tickets</span><select value={filter} onChange={(event) => setFilter(event.target.value)} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"><option>Tous les tickets</option>{statusOptions.map((status) => <option key={status}>{status}</option>)}<option>Prioritaire</option><option>Urgente</option></select></label></div>
        <div className="max-h-[620px] divide-y divide-slate-100 overflow-y-auto">{visibleTickets.map((ticket) => <button key={ticket.id} type="button" onClick={() => { setSelectedId(ticket.id); setNotice(''); }} aria-current={selectedId === ticket.id ? 'true' : undefined} className={`w-full p-4 text-left transition hover:bg-indigo-50/60 ${selectedId === ticket.id ? 'bg-indigo-50' : ''}`}><div className="flex items-start justify-between gap-2"><span className="text-[10px] font-mono font-bold text-indigo-700">{ticket.id}</span><span className={`rounded-full px-2 py-1 text-[9px] font-bold ${ticket.priority === 'Urgente' ? 'bg-rose-100 text-rose-700' : ticket.priority === 'Prioritaire' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'}`}>{ticket.priority}</span></div><p className="mt-2 text-xs font-extrabold">{ticket.subject}</p><p className="mt-1 text-[10px] text-slate-500">{ticket.customer} · {ticket.channel}</p><div className="mt-2 flex items-center justify-between gap-2"><span className="inline-flex items-center gap-1 text-[9px] text-slate-500"><UserRound size={11} />{ticket.assignee}</span><span className="text-[9px] font-semibold text-slate-600">{ticket.status}</span></div></button>)}{visibleTickets.length === 0 && <p className="p-8 text-center text-xs text-slate-500">Aucun ticket correspondant.</p>}</div>
      </section>
      {selectedTicket ? <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[10px] font-mono font-bold text-indigo-700">{selectedTicket.id} · {selectedTicket.channel}</p><h3 className="mt-1 text-base font-extrabold">{selectedTicket.subject}</h3><p className="mt-1 text-xs text-slate-500">Client : {selectedTicket.customer}</p></div><span className="inline-flex items-center gap-1 text-[10px] text-slate-400"><Clock3 size={13} /> Dernière activité aujourd’hui</span></div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2"><label className="text-[10px] font-bold text-slate-600">Statut<select value={selectedTicket.status} onChange={(event) => updateTicket(selectedTicket.id, { status: event.target.value as TicketStatus })} className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs">{statusOptions.map((status) => <option key={status}>{status}</option>)}</select></label><label className="text-[10px] font-bold text-slate-600">Priorité<select value={selectedTicket.priority} onChange={(event) => updateTicket(selectedTicket.id, { priority: event.target.value as TicketPriority })} className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs">{['Normale', 'Prioritaire', 'Urgente'].map((priority) => <option key={priority}>{priority}</option>)}</select></label><label className="text-[10px] font-bold text-slate-600 sm:col-span-2">Assigné à<select value={selectedTicket.assignee} onChange={(event) => updateTicket(selectedTicket.id, { assignee: event.target.value })} className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs">{agents.map((agent) => <option key={agent}>{agent}</option>)}</select></label></div>
        <div className="mt-5"><h4 className="text-xs font-extrabold">Historique du ticket</h4><div className="mt-3 space-y-2">{selectedTicket.history.map((entry, index) => <p key={`${selectedTicket.id}-${index}`} className="rounded-xl bg-slate-50 p-3 text-[10px] leading-5 text-slate-600">{entry}</p>)}</div></div>
        <div className="mt-5 border-t border-slate-100 pt-4"><label htmlFor="support-reply" className="text-xs font-extrabold">Ajouter une note interne</label><textarea id="support-reply" rows={3} value={reply} onChange={(event) => setReply(event.target.value)} placeholder="Note visible par l’équipe..." className="mt-2 w-full resize-y rounded-xl border border-slate-200 px-3.5 py-3 text-xs outline-none focus:border-indigo-400" /><button type="button" onClick={addReply} disabled={!reply.trim()} className="mt-2 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white disabled:opacity-40"><Send size={14} /> Ajouter à l’historique</button><span className="ml-3 text-[9px] text-slate-400"><MessageSquareText size={12} className="mr-1 inline" />Démonstration locale, aucun message client n’est envoyé.</span></div>
      </section> : <section className="grid min-h-64 place-items-center rounded-2xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-500">Sélectionnez un ticket pour consulter son historique.</section>}
    </div>
  </>;
}
