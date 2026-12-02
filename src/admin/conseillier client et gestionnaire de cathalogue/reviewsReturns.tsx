import { useEffect, useMemo, useState } from 'react';
import { Check, EyeOff, FileImage, MessageSquareText, Search, Star, X } from 'lucide-react';
import { PRODUCTS } from '../../user/data/catalog';
import { MetricCards, PageHeading } from '../shared/adminPages';
import { recordAdvisorActivity } from '../shared/advisorActivityStore';
import { useMarketplaceDemo } from '../shared/marketplaceDemoStore';

type ReviewStatus = 'En attente' | 'Approuvé' | 'Masqué';
interface ProductReview {
  id: string;
  customer: string;
  product: string;
  rating: number;
  comment: string;
  date: string;
  photos: string[];
  status: ReviewStatus;
  reply: string;
}

const STORAGE_KEY = 'lorena-advisor-product-reviews-v1';
const initialReviews: ProductReview[] = [
  { id: 'AVI-208', customer: 'Nadège T.', product: 'Smart TV 43 pouces Lorena Edition', rating: 5, comment: 'Belle image et installation très simple. La livraison a été rapide.', date: '30/11/2026', photos: ['photo_tv_client.jpg'], status: 'En attente', reply: '' },
  { id: 'AVI-207', customer: 'Paul N.', product: 'Congélateur Innova 250 L', rating: 2, comment: 'Le produit fonctionne mais l’emballage était abîmé à l’arrivée.', date: '29/11/2026', photos: [], status: 'En attente', reply: '' },
  { id: 'AVI-206', customer: 'Aïcha M.', product: 'Écouteurs sans fil TWS Pro', rating: 4, comment: 'Très bon son pour le prix, autonomie correcte.', date: '28/11/2026', photos: ['ecouteurs_avis.jpg', 'boite_avis.jpg'], status: 'Approuvé', reply: 'Merci pour votre retour, Aïcha !' },
  { id: 'AVI-205', customer: 'Marc E.', product: 'Mixeur Moulinex 600 W', rating: 1, comment: 'Produit jamais reçu, je veux un remboursement immédiatement.', date: '27/11/2026', photos: [], status: 'Masqué', reply: '' },
];

function readReviews(): ProductReview[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return initialReviews;
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed as ProductReview[] : initialReviews;
  } catch {
    return initialReviews;
  }
}

export function ReviewsReturnsPage() {
  const { products } = useMarketplaceDemo();
  const [reviews, setReviews] = useState(readReviews);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('Tous les statuts');
  const [ratingFilter, setRatingFilter] = useState('Toutes les notes');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const filteredReviews = useMemo(() => reviews.filter((review) => {
    const matchesText = `${review.id} ${review.customer} ${review.product} ${review.comment}`.toLocaleLowerCase('fr').includes(query.trim().toLocaleLowerCase('fr'));
    return matchesText && (statusFilter === 'Tous les statuts' || review.status === statusFilter) && (ratingFilter === 'Toutes les notes' || review.rating === Number(ratingFilter));
  }), [query, ratingFilter, reviews, statusFilter]);
  const pageCount = Math.max(1, Math.ceil(filteredReviews.length / pageSize));
  const paginatedReviews = filteredReviews.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
    } catch {
      setNotice('Les avis ont été modifiés dans cet onglet, mais le navigateur ne permet pas de les conserver.');
    }
  }, [reviews]);
  useEffect(() => setPage(1), [query, ratingFilter, statusFilter]);
  useEffect(() => setPage((current) => Math.min(current, pageCount)), [pageCount]);

  const setStatus = (id: string, status: ReviewStatus) => {
    setReviews((current) => current.map((review) => review.id === id ? { ...review, status } : review));
    setNotice(`${id} : statut « ${status} » enregistré.`);
    recordAdvisorActivity(status === 'Approuvé' ? 'Avis approuvé' : 'Avis masqué', id);
  };
  const rejectReview = (review: ProductReview) => {
    setReviews((current) => current.filter((item) => item.id !== review.id));
    setNotice(`${review.id} rejeté et supprimé de la file des avis.`);
    recordAdvisorActivity('Avis rejeté et supprimé', `${review.id} · ${review.product}`);
  };
  const saveReply = (review: ProductReview) => {
    const reply = (replyDrafts[review.id] ?? '').trim();
    if (!reply) return;
    setReviews((current) => current.map((item) => item.id === review.id ? { ...item, reply } : item));
    setReplyDrafts((current) => ({ ...current, [review.id]: '' }));
    setNotice(`Réponse officielle préparée pour ${review.id} (aucun client n’est contacté).`);
    recordAdvisorActivity('Réponse à un avis préparée', review.id);
  };

  return <>
    <PageHeading title="Modération des avis" subtitle="Chaque carte affiche la fiche et la photo du produit, puis l’avis client. Approuver le rend visible, rejeter le supprime et masquer le retire de l’affichage public." />
    <MetricCards items={[
      { label: 'À modérer', value: String(reviews.filter((review) => review.status === 'En attente').length), note: 'File de démonstration', tone: 'text-amber-700' },
      { label: 'Approuvés', value: String(reviews.filter((review) => review.status === 'Approuvé').length), note: 'Visibles en boutique', tone: 'text-emerald-700' },
      { label: 'Note moyenne', value: reviews.length ? `${(reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)} / 5` : '—', note: 'Sur les avis conservés', tone: 'text-indigo-700' },
    ]} />
    {notice && <p role="status" className="mb-4 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-xs font-semibold text-indigo-800">{notice}</p>}
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="grid gap-3 border-b border-slate-100 p-4 md:grid-cols-[1fr_auto_auto] md:items-center"><div><h3 className="text-sm font-extrabold">Avis clients</h3><p className="mt-1 text-[10px] text-slate-400">{filteredReviews.length} avis · page {page} / {pageCount}</p></div><label className="relative"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><span className="sr-only">Rechercher un avis</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Client, produit, commentaire..." className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs md:w-64" /></label><div className="flex gap-2"><label><span className="sr-only">Filtrer les avis par statut</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[10px]"><option>Tous les statuts</option>{(['En attente', 'Approuvé', 'Masqué'] as ReviewStatus[]).map((status) => <option key={status}>{status}</option>)}</select></label><label><span className="sr-only">Filtrer les avis par note</span><select value={ratingFilter} onChange={(event) => setRatingFilter(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[10px]"><option>Toutes les notes</option>{[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} étoile(s)</option>)}</select></label></div></div>
      <div className="grid gap-4 p-4 sm:grid-cols-2">{paginatedReviews.map((review) => {
        const sharedProduct = products.find((product) => product.name.toLocaleLowerCase('fr').includes(review.product.toLocaleLowerCase('fr')) || review.product.toLocaleLowerCase('fr').includes(product.name.toLocaleLowerCase('fr')));
        const catalogProduct = PRODUCTS.find((product) => product.nameFr.toLocaleLowerCase('fr').includes(review.product.toLocaleLowerCase('fr')) || review.product.toLocaleLowerCase('fr').includes(product.nameFr.toLocaleLowerCase('fr')));
        const productImage = sharedProduct?.images?.[0] ?? sharedProduct?.image ?? catalogProduct?.image;
        return <article key={review.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex gap-3 border-b border-slate-100 bg-slate-50 p-4"><div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-xl border border-slate-200 bg-white">{productImage ? <img src={productImage} alt={review.product} className="h-full w-full object-contain p-1" /> : <FileImage size={24} className="text-slate-400" />}</div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="font-mono text-[9px] font-bold text-indigo-700">{review.id}</span><span className={`rounded-full px-2 py-1 text-[9px] font-bold ${review.status === 'En attente' ? 'bg-amber-50 text-amber-800' : review.status === 'Approuvé' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>{review.status}</span></div><h4 className="mt-2 text-xs font-extrabold leading-5">{review.product}</h4><p className="mt-1 line-clamp-2 text-[9px] leading-4 text-slate-500">{sharedProduct?.description ?? catalogProduct?.descriptionFr ?? 'Fiche produit du catalogue plateforme.'}</p></div></div>
          <div className="p-4"><div className="flex items-center justify-between gap-2"><span className="text-xs font-bold">{review.customer}</span><span className="text-[9px] text-slate-400">{review.date}</span></div><div className="mt-2 flex items-center gap-1" aria-label={`${review.rating} étoiles sur 5`}>{[1, 2, 3, 4, 5].map((number) => <Star key={number} size={13} className={number <= review.rating ? 'fill-amber-400 text-amber-500' : 'text-slate-200'} />)}<span className="ml-1 text-[9px] font-bold text-slate-600">{review.rating}/5</span></div><p className="mt-3 rounded-xl bg-white text-xs leading-5 text-slate-700">{review.comment}</p>
            {review.photos.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{review.photos.map((photo) => <div key={photo} className="grid h-16 w-20 place-items-center rounded-lg border border-slate-200 bg-slate-50 p-1 text-center text-[8px] text-slate-500"><span><FileImage size={14} className="mx-auto mb-1" />Photo client<br />{photo}</span></div>)}</div>}
            {review.reply && <p className="mt-3 rounded-lg bg-indigo-50 p-3 text-[10px] text-indigo-900"><strong>Réponse officielle :</strong> {review.reply}</p>}
            <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">{review.status !== 'Approuvé' && <button type="button" onClick={() => setStatus(review.id, 'Approuvé')} className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-emerald-600 px-3 py-2 text-[9px] font-bold text-white"><Check size={12} />Approuver</button>}<button type="button" onClick={() => rejectReview(review)} className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-rose-200 px-3 py-2 text-[9px] font-bold text-rose-700"><X size={12} />Rejeter / supprimer</button>{review.status !== 'Masqué' && <button type="button" onClick={() => setStatus(review.id, 'Masqué')} className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-[9px] font-bold text-slate-600"><EyeOff size={12} />Masquer</button>}</div>
            <div className="mt-3 flex gap-2"><label className="sr-only" htmlFor={`reply-${review.id}`}>Réponse officielle pour {review.id}</label><input id={`reply-${review.id}`} value={replyDrafts[review.id] ?? ''} onChange={(event) => setReplyDrafts((current) => ({ ...current, [review.id]: event.target.value }))} placeholder="Réponse officielle..." className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-[10px]" /><button type="button" onClick={() => saveReply(review)} disabled={!(replyDrafts[review.id] ?? '').trim()} aria-label={`Enregistrer la réponse pour ${review.id}`} className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 px-2.5 py-2 text-[9px] font-bold text-indigo-700 disabled:opacity-40"><MessageSquareText size={13} />Répondre</button></div>
          </div>
        </article>;
      })}</div>
      {filteredReviews.length === 0 && <p className="p-10 text-center text-xs text-slate-500">Aucun avis pour ces filtres.</p>}
      <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3"><span className="text-[10px] text-slate-500">{filteredReviews.length} résultat(s) · 20 par page</span><div className="flex items-center gap-2"><button type="button" disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold disabled:opacity-40">Précédent</button><span className="text-[10px] font-bold">{page} / {pageCount}</span><button type="button" disabled={page >= pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold disabled:opacity-40">Suivant</button></div></div>
    </section>
  </>;
}
