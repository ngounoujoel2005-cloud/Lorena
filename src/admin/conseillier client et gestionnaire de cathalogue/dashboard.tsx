import { ArrowRight, Clock3, LogIn, LogOut, MousePointerClick } from 'lucide-react';
import { MetricCards, PageHeading } from '../shared/adminPages';
import { useAdvisorActivity } from '../shared/advisorActivityStore';
import { useMarketplaceDemo } from '../shared/marketplaceDemoStore';

const shortcuts = [
  { label: 'Créer une commande assistée', pageId: 'assisted-orders', description: 'Construire le panier avec le client' },
  { label: 'Messages & chat', pageId: 'support', description: 'Répondre aux conversations clients' },
  { label: 'Valider les reçus', pageId: 'receipts', description: 'Comparer la preuve au paiement attendu' },
  { label: 'Suivre les livraisons', pageId: 'advisor-deliveries', description: 'Assigner un livreur et suivre le colis' },
  { label: 'Gérer le catalogue', pageId: 'catalogue', description: 'Modifier les fiches et les stocks' },
  { label: 'Promotions & bons', pageId: 'campaigns', description: 'Sélectionner les produits en promotion' },
  { label: 'Modérer les avis', pageId: 'reviews-returns', description: 'Approuver, rejeter ou masquer les avis' },
  { label: 'Import & sauvegarde', pageId: 'data-tools', description: 'Exporter ou restaurer les données plateforme' },
];

function formatTime(value: string | null) {
  if (!value) return 'Aucune activité enregistrée';
  return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}

export function AdvisorDashboard({ onNavigate }: { onNavigate: (id: string) => void }) {
  const { orders, receipts, deliveries, products } = useMarketplaceDemo();
  const activity = useAdvisorActivity();
  const clientOrders = orders.filter((order) => order.source !== 'Assistée').length;
  const assistedOrders = orders.filter((order) => order.source === 'Assistée').length;
  const activeDeliveries = deliveries.filter((delivery) => !['Livrée', 'Échec / reportée'].includes(delivery.status)).length;

  return <>
    <PageHeading eyebrow="Vue d’ensemble" title="Service client & catalogue" subtitle="Suivez les commandes client et assistées séparément, les justificatifs et l’activité de cette session Conseiller." />
    <section className="mb-5 grid gap-3 sm:grid-cols-2">
      <article className="flex items-center gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-4">
        <span className="rounded-xl bg-white p-3 text-sky-700"><MousePointerClick size={18} /></span>
        <div><p className="text-[10px] font-bold text-sky-900">Commandes effectuées par les clients</p><p className="mt-1 text-2xl font-black text-sky-950">{clientOrders}</p></div>
      </article>
      <article className="flex items-center gap-3 rounded-2xl border border-indigo-200 bg-indigo-50 p-4">
        <span className="rounded-xl bg-white p-3 text-indigo-700"><LogIn size={18} /></span>
        <div><p className="text-[10px] font-bold text-indigo-900">Commandes assistées par le service</p><p className="mt-1 text-2xl font-black text-indigo-950">{assistedOrders}</p></div>
      </article>
    </section>
    <MetricCards items={[
      { label: 'Reçus à vérifier', value: String(receipts.filter((receipt) => receipt.status === 'En attente de validation').length), note: 'Preuves envoyées par les clients', tone: 'text-amber-700' },
      { label: 'Livraisons actives', value: String(activeDeliveries), note: 'Suivi partagé avec le livreur', tone: 'text-indigo-700' },
      { label: 'Produits en attente', value: String(products.filter((product) => product.status === 'En attente').length), note: 'À modérer dans le catalogue', tone: 'text-amber-700' },
      { label: 'Commandes totales', value: String(orders.length), note: 'Client + assistées' },
    ]} />
    <section className="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(300px,.7fr)]">
      <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><h3 className="text-sm font-extrabold">Activité de l’espace Conseiller</h3><p className="mt-1 text-[10px] text-slate-500">Connexions, navigation et opérations effectuées uniquement dans cet espace.</p></div>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-bold text-slate-600">{activity.activities.length} événements</span>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <div className="rounded-xl bg-emerald-50 p-3"><p className="inline-flex items-center gap-1 text-[9px] font-extrabold uppercase text-emerald-800"><LogIn size={12} />Dernière connexion</p><p className="mt-1 text-[10px] font-semibold text-emerald-950">{formatTime(activity.lastLogin)}</p></div>
          <div className="rounded-xl bg-slate-100 p-3"><p className="inline-flex items-center gap-1 text-[9px] font-extrabold uppercase text-slate-700"><LogOut size={12} />Dernière déconnexion</p><p className="mt-1 text-[10px] font-semibold text-slate-800">{formatTime(activity.lastLogout)}</p></div>
        </div>
        <div className="mt-3 divide-y divide-slate-100">
          {activity.activities.slice(0, 7).map((entry) => <div key={entry.id} className="flex items-start gap-3 py-3">
            <span className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg ${entry.action === 'Connexion' ? 'bg-emerald-50 text-emerald-700' : entry.action === 'Déconnexion' ? 'bg-slate-100 text-slate-600' : 'bg-indigo-50 text-indigo-700'}`}>
              {entry.action === 'Connexion' ? <LogIn size={14} /> : entry.action === 'Déconnexion' ? <LogOut size={14} /> : <Clock3 size={14} />}
            </span>
            <span className="min-w-0 flex-1"><span className="block text-xs font-bold">{entry.action}</span><span className="mt-1 block text-[10px] leading-4 text-slate-500">{entry.detail}</span></span>
            <time className="shrink-0 text-[9px] text-slate-400">{formatTime(entry.occurredAt)}</time>
          </div>)}
          {activity.activities.length === 0 && <p className="py-6 text-center text-xs text-slate-500">Les opérations de cet espace apparaîtront ici.</p>}
        </div>
      </article>
      <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-extrabold">Raccourcis</h3><p className="mt-1 text-[10px] text-slate-400">Accédez directement aux tâches fréquentes.</p>
        <div className="mt-4 space-y-2">{shortcuts.map((link) => <button type="button" key={link.pageId} onClick={() => onNavigate(link.pageId)} className="flex w-full items-center gap-3 rounded-xl border border-slate-100 p-3 text-left transition hover:border-indigo-200 hover:bg-indigo-50"><span className="min-w-0 flex-1"><span className="block text-xs font-extrabold">{link.label}</span><span className="mt-1 block text-[10px] leading-4 text-slate-500">{link.description}</span></span><ArrowRight size={15} className="shrink-0 text-indigo-600" /></button>)}</div>
      </article>
    </section>
  </>;
}
