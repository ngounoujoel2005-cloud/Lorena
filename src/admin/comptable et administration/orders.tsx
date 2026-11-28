import { useMemo, useState } from 'react';
import { ClipboardCheck, FileText, MessageSquareText, Printer, Search } from 'lucide-react';
import { MetricCards, PageHeading } from '../shared/adminPages';

type OrderStatus = 'Nouvelle' | 'Confirmée' | 'En préparation' | 'Expédiée' | 'Livrée' | 'Annulée' | 'Retour demandé' | 'Retournée' | 'Remboursée';
interface AdminOrder {
  id: string;
  customer: string;
  reference: string;
  status: OrderStatus;
  amount: number;
  payment: string;
  location: string;
  prepTime: string;
  notes: string[];
}

const transitions: Record<OrderStatus, OrderStatus[]> = {
  Nouvelle: ['Confirmée', 'Annulée'],
  Confirmée: ['En préparation', 'Annulée'],
  'En préparation': ['Expédiée', 'Annulée'],
  Expédiée: ['Livrée', 'Retour demandé'],
  Livrée: ['Retour demandé'],
  Annulée: [],
  'Retour demandé': ['Retournée', 'Remboursée'],
  Retournée: ['Remboursée'],
  Remboursée: [],
};

const initialOrders: AdminOrder[] = [
  { id: 'o1', customer: 'Aïcha M.', reference: 'LM-2408', status: 'Confirmée', amount: 189900, payment: 'Orange Money · payé', location: 'Douala', prepTime: '1 h 42', notes: ['Vérifier la disponibilité avant emballage · Admin Démo · 10:42'] },
  { id: 'o2', customer: 'Paul N.', reference: 'LM-2407', status: 'En préparation', amount: 245000, payment: 'Paiement à la livraison', location: 'Yaoundé', prepTime: '2 h 15', notes: ['Client disponible après 16 h · Conseiller Démo · 09:18'] },
  { id: 'o3', customer: 'Nadège T.', reference: 'LM-2406', status: 'Expédiée', amount: 32900, payment: 'MTN MoMo · payé', location: 'Douala', prepTime: '3 h 05', notes: [] },
  { id: 'o4', customer: 'Marc E.', reference: 'LM-2405', status: 'Nouvelle', amount: 214900, payment: 'À la livraison', location: 'Bafoussam', prepTime: '—', notes: [] },
  { id: 'o5', customer: 'Ruth N.', reference: 'LM-2404', status: 'Retour demandé', amount: 18900, payment: 'Orange Money · payé', location: 'Douala', prepTime: '1 h 25', notes: ['Motif déclaré : article non conforme · SAV-114'] },
];

const money = (amount: number) => `${new Intl.NumberFormat('fr-FR').format(amount)} FCFA`;

export function AdministrationOrdersPage({ readOnly = false }: { readOnly?: boolean }) {
  const [orders, setOrders] = useState(initialOrders);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('Tous les statuts');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [notice, setNotice] = useState('');
  const visibleOrders = useMemo(() => orders.filter((order) => {
    const matchesText = `${order.customer} ${order.reference} ${order.status} ${order.location}`.toLocaleLowerCase('fr').includes(query.trim().toLocaleLowerCase('fr'));
    return matchesText && (statusFilter === 'Tous les statuts' || order.status === statusFilter);
  }), [orders, query, statusFilter]);
  const selectedOrder = orders.find((order) => order.id === selectedId);

  const updateStatus = (id: string, status: OrderStatus) => {
    setOrders((current) => current.map((order) => order.id === id ? { ...order, status } : order));
    setNotice(`Statut de la commande mis à jour en « ${status} » (démo locale).`);
  };
  const addNote = () => {
    const cleanNote = noteDraft.trim();
    if (!selectedId || !cleanNote) return;
    setOrders((current) => current.map((order) => order.id === selectedId ? { ...order, notes: [...order.notes, `${cleanNote} · Admin Démo · à l’instant`] } : order));
    setNoteDraft('');
    setNotice('Note interne ajoutée à la commande (démo locale).');
  };

  return <>
    <PageHeading title={readOnly ? 'Commandes · consultation' : 'Gestion des commandes'} subtitle={readOnly ? 'Consultez les commandes sans modifier leur statut ni leurs notes.' : 'Filtrez les commandes, suivez leur préparation et appliquez uniquement les transitions autorisées. Les changements sont locaux à cette maquette.'} />
    <MetricCards items={[
      { label: 'Commandes affichées', value: String(orders.length), note: 'Données fictives' },
      { label: 'À confirmer', value: String(orders.filter((order) => order.status === 'Nouvelle').length), note: 'À examiner', tone: 'text-amber-700' },
      { label: 'En préparation', value: String(orders.filter((order) => order.status === 'En préparation').length), note: 'Commandes actives', tone: 'text-indigo-700' },
      { label: 'Retours à traiter', value: String(orders.filter((order) => order.status === 'Retour demandé').length), note: 'Suivi SAV', tone: 'text-rose-700' },
    ]} />
    {notice && <p role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">{notice}</p>}
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h3 className="text-sm font-extrabold">Liste des commandes</h3><p className="mt-1 text-[10px] text-slate-400">Une commande ne peut avancer que vers les étapes autorisées de son parcours.</p></div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="relative"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><span className="sr-only">Rechercher une commande</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Client, référence, zone" className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs outline-none focus:border-indigo-400 sm:w-52" /></label>
          <label><span className="sr-only">Filtrer par statut</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold sm:w-48"><option>Tous les statuts</option>{Object.keys(transitions).map((status) => <option key={status}>{status}</option>)}</select></label>
        </div>
      </div>
      <div className="overflow-x-auto"><table className="w-full min-w-[980px] text-left text-xs"><thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-400"><tr><th className="px-5 py-3">Commande / client</th><th className="px-4 py-3">Montant / paiement</th><th className="px-4 py-3">Préparation</th><th className="px-4 py-3">Statut</th><th className="px-4 py-3 text-right">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{visibleOrders.map((order) => <tr key={order.id} className="hover:bg-slate-50/60"><td className="px-5 py-4"><p className="font-extrabold">{order.reference} · {order.customer}</p><p className="mt-1 text-[10px] text-slate-500">{order.location}</p></td><td className="px-4 py-4"><p className="font-bold">{money(order.amount)}</p><p className="mt-1 text-[10px] text-slate-500">{order.payment}</p></td><td className="px-4 py-4">{order.prepTime}</td><td className="px-4 py-4">{readOnly ? <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-bold text-indigo-700">{order.status}</span> : <label><span className="sr-only">Statut de {order.reference}</span><select value={order.status} onChange={(event) => updateStatus(order.id, event.target.value as OrderStatus)} className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[10px] font-bold"><option value={order.status}>{order.status}</option>{transitions[order.status].map((status) => <option key={status} value={status}>{status}</option>)}</select></label>}</td><td className="px-4 py-4"><div className="flex justify-end gap-2"><button type="button" onClick={() => { setSelectedId(selectedId === order.id ? null : order.id); setNoteDraft(''); }} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-[10px] font-bold hover:border-indigo-200 hover:text-indigo-700"><MessageSquareText size={13} /> Notes</button><button type="button" onClick={() => { setSelectedId(order.id); window.print(); }} title="Imprimer les bons de commande" className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:border-indigo-200 hover:text-indigo-700"><Printer size={14} /><span className="sr-only">Imprimer les bons de préparation et livraison</span></button></div></td></tr>)}</tbody></table></div>
      {visibleOrders.length === 0 && <p className="px-5 py-12 text-center text-xs text-slate-500">Aucune commande ne correspond aux filtres.</p>}
    </section>
    {selectedOrder && <section className="mt-5 rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="text-sm font-extrabold">Suivi interne · {selectedOrder.reference}</h3><p className="mt-1 text-[10px] text-slate-500">Historique et notes visibles par l’équipe autorisée.</p></div><div className="flex gap-2"><button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold"><ClipboardCheck size={14} /> Bon de préparation</button><button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold"><FileText size={14} /> Bon de livraison</button></div></div>
      <div className="mt-4 space-y-2">{selectedOrder.notes.length ? selectedOrder.notes.map((note, index) => <p key={`${selectedOrder.id}-${index}`} className="rounded-lg bg-slate-50 px-3 py-2.5 text-[10px] leading-5 text-slate-600">{note}</p>) : <p className="text-xs text-slate-400">Aucune note interne pour cette commande.</p>}</div>
      {!readOnly && <div className="mt-4 flex flex-col gap-2 sm:flex-row"><label className="sr-only" htmlFor="order-internal-note">Nouvelle note interne</label><input id="order-internal-note" value={noteDraft} onChange={(event) => setNoteDraft(event.target.value)} placeholder="Ajouter une note interne..." className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs outline-none focus:border-indigo-400" /><button type="button" onClick={addNote} disabled={!noteDraft.trim()} className="rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white disabled:opacity-40">Ajouter une note</button></div>}
    </section>}
  </>;
}

export function AccountantOrdersPage() {
  return <AdministrationOrdersPage readOnly />;
}
