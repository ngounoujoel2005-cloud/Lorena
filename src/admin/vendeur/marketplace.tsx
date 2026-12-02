import { useState } from 'react';
import { ArrowRight, BadgeCheck, CircleAlert, FileCheck2, MapPin, Package, Store } from 'lucide-react';
import { MetricCards, PageHeading } from '../shared/adminPages';
import { useMarketplaceDemo } from '../shared/marketplaceDemoStore';
import { updateSellerPortal, useSellerPortal } from './sellerPortalStore';

const fieldClass = 'mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-normal outline-none focus:border-indigo-400';
const cardClass = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm';

export function SellerApplicationPage() {
  const [accepted, setAccepted] = useState(false);
  const [notice, setNotice] = useState('');

  return (
    <>
      <PageHeading title="Adhésion & contrat vendeur" subtitle="Suivez votre dossier partenaire, les justificatifs transmis et la version du contrat applicable." />
      <MetricCards items={[
        { label: 'Dossier vendeur', value: 'Validé', note: 'VEN-014 · Douala Tech' },
        { label: 'Pièces justificatives', value: '3 / 3', note: 'NIU, RCCM et identité' },
        { label: 'Contrat applicable', value: 'v2.1', note: 'Mis à jour le 15/05/2025', tone: 'text-indigo-700' },
      ]} />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(300px,.85fr)]">
        <section className={cardClass}>
          <div className="flex items-start justify-between gap-3">
            <div><h3 className="text-sm font-extrabold">Mon dossier d’adhésion</h3><p className="mt-1 text-xs text-slate-500">Identité légale et coordonnées de votre entreprise.</p></div>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-extrabold text-emerald-700">Validé · 20/05/2025</span>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="text-xs font-bold text-slate-700">Raison sociale<input className={fieldClass} defaultValue="Douala Tech SARL" /></label>
            <label className="text-xs font-bold text-slate-700">Nom du représentant<input className={fieldClass} defaultValue="Nadine Essomba" /></label>
            <label className="text-xs font-bold text-slate-700">NIU<input className={fieldClass} defaultValue="M052500012345A" /></label>
            <label className="text-xs font-bold text-slate-700">Numéro RCCM<input className={fieldClass} defaultValue="RC/DLA/2021/B/1842" /></label>
            <label className="text-xs font-bold text-slate-700">Téléphone professionnel<input className={fieldClass} defaultValue="+237 6 90 12 34 56" /></label>
            <label className="text-xs font-bold text-slate-700">Adresse e-mail<input className={fieldClass} defaultValue="contact@doualatech.example" /></label>
            <label className="text-xs font-bold text-slate-700 sm:col-span-2">Adresse de l’entreprise<input className={fieldClass} defaultValue="Akwa, Douala, Cameroun" /></label>
          </div>
          <div className="mt-5">
            <h4 className="text-xs font-extrabold">Pièces justificatives</h4>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {['Pièce d’identité · vérifiée', 'Attestation NIU · vérifiée', 'Extrait RCCM · vérifié'].map((document) => (
                <div key={document} className="flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-[10px] font-semibold text-slate-600"><FileCheck2 size={15} className="shrink-0 text-emerald-600" />{document}</div>
              ))}
            </div>
          </div>
          <button type="button" onClick={() => setNotice('Modifications enregistrées localement pour la démonstration.')} className="mt-5 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50">Enregistrer les modifications</button>
        </section>

        <div className="space-y-5">
          <section className={cardClass}>
            <h3 className="text-sm font-extrabold">Décisions de l’administration</h3>
            <div className="mt-4 space-y-3">
              <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4">
                <p className="inline-flex items-center gap-2 text-xs font-extrabold text-emerald-800"><BadgeCheck size={15} /> Dossier accepté</p>
                <p className="mt-2 text-[11px] leading-5 text-emerald-900">Identité, NIU et RCCM vérifiés. Votre boutique partenaire est active.</p>
                <p className="mt-2 text-[10px] text-emerald-700">Exemple de décision · Administration · 20/05/2025</p>
              </div>
              <div className="rounded-xl border border-rose-100 bg-rose-50 p-4">
                <p className="inline-flex items-center gap-2 text-xs font-extrabold text-rose-800"><CircleAlert size={15} /> Exemple de refus avec motif</p>
                <p className="mt-2 text-[11px] leading-5 text-rose-900">Un justificatif est illisible ou expiré. Remplacez-le avant une nouvelle soumission.</p>
              </div>
            </div>
          </section>
          <section className={cardClass}>
            <div className="flex items-center justify-between gap-3"><h3 className="text-sm font-extrabold">Contrat vendeur v2.1</h3><span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-bold text-indigo-700">Version active</span></div>
            <p className="mt-3 text-xs leading-5 text-slate-600">Le contrat décrit les commissions, les délais de préparation, les règles de retour et les conditions de reversement applicables à votre compte.</p>
            <button type="button" className="mt-3 text-xs font-bold text-indigo-700 underline underline-offset-2">Consulter le contrat (aperçu)</button>
            <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-xl bg-slate-50 p-3 text-[11px] leading-5 text-slate-700"><input type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} className="mt-1 accent-indigo-600" />J’accepte le contrat vendeur version 2.1 et ses conditions.</label>
            <button type="button" disabled={!accepted} onClick={() => setNotice('Acceptation du contrat v2.1 enregistrée localement.')} className="mt-3 w-full rounded-xl bg-indigo-600 px-4 py-3 text-xs font-extrabold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40">Accepter le contrat</button>
          </section>
        </div>
      </div>
      {notice && <p role="status" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">{notice}</p>}
    </>
  );
}

export function SellerStorePage() {
  const [notice, setNotice] = useState('');

  return (
    <>
      <PageHeading title="Ma boutique publique" subtitle="Configurez les informations visibles par les clients et prévisualisez votre vitrine partenaire." action={<button type="button" onClick={() => setNotice('Aperçu de la boutique actualisé (démonstration locale).')} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-indigo-700"><Store size={15} /> Prévisualiser</button>} />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(300px,.8fr)]">
        <section className={cardClass}>
          <h3 className="text-sm font-extrabold">Informations de la vitrine</h3>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="text-xs font-bold text-slate-700 sm:col-span-2">Nom de la boutique<input className={fieldClass} defaultValue="Douala Tech" /></label>
            <label className="text-xs font-bold text-slate-700">Téléphone professionnel<input className={fieldClass} defaultValue="+237 6 90 12 34 56" /></label>
            <label className="text-xs font-bold text-slate-700">E-mail de contact<input className={fieldClass} defaultValue="contact@doualatech.example" /></label>
            <label className="text-xs font-bold text-slate-700 sm:col-span-2">Localisation<input className={fieldClass} defaultValue="Akwa, Douala" /></label>
            <label className="text-xs font-bold text-slate-700 sm:col-span-2">Présentation<textarea rows={3} className={fieldClass} defaultValue="Équipements électroniques et accessoires sélectionnés, avec garantie et assistance locale." /></label>
            <label className="text-xs font-bold text-slate-700 sm:col-span-2">Politique de boutique<input className={fieldClass} defaultValue="Retours selon les conditions communes Lorena Market." /></label>
          </div>
          <div className="mt-5 flex flex-wrap gap-3"><button type="button" onClick={() => setNotice('Profil de boutique enregistré localement.')} className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-extrabold text-white">Enregistrer ma boutique</button><span className="self-center text-[10px] text-slate-400">Logo : aperçu de démonstration · Publication simulée</span></div>
        </section>
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="bg-gradient-to-br from-indigo-700 to-slate-900 p-6 text-white">
            <div className="flex items-center gap-4"><span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/15"><Store size={25} /></span><div><p className="text-lg font-black">Douala Tech</p><p className="mt-1 inline-flex items-center gap-1 text-[11px] text-indigo-100"><MapPin size={12} /> Akwa, Douala</p></div></div>
            <p className="mt-4 text-xs leading-5 text-indigo-100">Équipements électroniques et accessoires sélectionnés, avec garantie et assistance locale.</p>
            <div className="mt-4 flex gap-2"><span className="rounded-full bg-white/15 px-3 py-1 text-[10px]">Vendeur vérifié</span><span className="rounded-full bg-white/15 px-3 py-1 text-[10px]">4,8 ★ · 126 avis</span></div>
          </div>
          <div className="p-5"><div className="flex items-center justify-between"><h3 className="text-sm font-extrabold">Produits de la boutique</h3><span className="text-[10px] font-semibold text-slate-400">Aperçu public</span></div><div className="mt-4 space-y-3">
            {[['Écouteurs sans fil TWS Pro', '32 900 FCFA'], ['Smart TV 43 pouces Lorena Edition', '214 900 FCFA'], ['Powerbank 20 000 mAh', '18 900 FCFA']].map(([name, price]) => <div key={name} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3"><span className="grid h-10 w-10 place-items-center rounded-lg bg-indigo-50 text-indigo-600"><Package size={17} /></span><span className="min-w-0 flex-1"><span className="block truncate text-xs font-bold">{name}</span><span className="mt-1 block text-[10px] text-slate-500">{price}</span></span><ArrowRight size={14} className="text-slate-400" /></div>)}
          </div></div>
        </section>
      </div>
      {notice && <p role="status" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">{notice}</p>}
    </>
  );
}

export function SellerMarketplaceTermsPage() {
  const { carts } = useMarketplaceDemo();
  const { store } = useSellerPortal();
  const activeCarts = carts
    .map((cart) => ({ ...cart, lines: cart.lines.filter((line) => line.seller === store.name) }))
    .filter((cart) => cart.lines.length > 0);

  return (
    <>
      <PageHeading title="Conditions & paniers clients" subtitle={`Consultez uniquement les produits de ${store.name} actuellement ajoutés aux paniers des clients et visiteurs.`} />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(300px,.85fr)]">
        <section className={cardClass}>
          <h3 className="text-sm font-extrabold">Règles communes applicables à tous les vendeurs</h3>
          <p className="mt-1 text-xs text-slate-500">Les mêmes conditions de paiement, livraison et retour sont présentées avant la commande.</p>
          <div className="mt-5 space-y-3">
            {[
              ['Paiement', 'Paiement à la livraison ou moyen électronique proposé au paiement. Le montant total est confirmé avant validation.'],
              ['Livraison', 'Chaque vendeur prépare son colis. Les frais et fenêtres de livraison sont affichés séparément.'],
              ['Retours & remboursements', 'Demande de retour selon le délai et les motifs affichés sur la fiche produit; remboursement après contrôle du retour.'],
            ].map(([title, detail]) => <article key={title} className="rounded-xl border border-slate-100 p-4"><h4 className="text-xs font-extrabold">{title}</h4><p className="mt-1.5 text-[11px] leading-5 text-slate-600">{detail}</p></article>)}
          </div>
          <div className="mt-4 rounded-xl bg-indigo-50 p-4 text-[11px] leading-5 text-indigo-900"><strong>Information client requise :</strong> le récapitulatif des conditions et le total par colis doivent être visibles avant la confirmation.</div>
        </section>
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3"><div><h3 className="text-sm font-extrabold">Paniers actifs de la boutique</h3><p className="mt-1 text-xs text-slate-500">{activeCarts.length} client(s) ou visiteur(s) · produits filtrés par vendeur</p></div><span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-bold text-indigo-700">{store.name}</span></div>
          {activeCarts.map((cart) => {
            const subtotal = cart.lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);
            return <article key={cart.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3">
                <div><p className="text-[9px] font-bold uppercase tracking-wider text-indigo-600">{cart.id} · panier non commandé</p><h4 className="mt-1 text-xs font-extrabold">{cart.customer}</h4><p className="mt-1 text-[10px] text-slate-500">{cart.phone || 'Visiteur sans téléphone'}{cart.email ? ` · ${cart.email}` : ''} · {cart.zone}</p></div>
                <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[9px] font-bold text-amber-800">Mis à jour {cart.updatedAt}</span>
              </div>
              <div className="mt-3 space-y-2">{cart.lines.map((line) => <div key={`${cart.id}-${line.sku}`} className="flex items-start justify-between gap-3 rounded-xl bg-slate-50 p-3"><div className="min-w-0"><p className="text-[10px] font-bold">{line.productName}</p><p className="mt-1 text-[9px] text-slate-500">{line.sku}{line.variant ? ` · ${line.variant}` : ''} · Qté {line.quantity}</p></div><strong className="shrink-0 text-[10px]">{new Intl.NumberFormat('fr-FR').format(line.unitPrice * line.quantity)} FCFA</strong></div>)}</div>
              <div className="mt-3 flex justify-between border-t border-slate-100 pt-3 text-xs"><span className="text-slate-500">Sous-total des produits de la boutique</span><strong>{new Intl.NumberFormat('fr-FR').format(subtotal)} FCFA</strong></div>
            </article>;
          })}
          {activeCarts.length === 0 && <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">Aucun produit de votre boutique n’est actuellement présent dans un panier client.</p>}
        </section>
      </div>
    </>
  );
}

export function SellerDisputesPage() {
  const [notice, setNotice] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState('LM-2407');
  const [selectedSku, setSelectedSku] = useState('');
  const [refusalReason, setRefusalReason] = useState('');
  const [closureReason, setClosureReason] = useState('');
  const { products, orders } = useMarketplaceDemo();
  const portal = useSellerPortal();
  const { store, disputes, closureRequest } = portal;
  const sellerProducts = products.filter((product) => product.seller === store.name);
  const correctionProducts = sellerProducts.filter((product) => ['Modifications demandées', 'Rejeté'].includes(product.status));
  const sellerOrders = orders.filter((order) => order.lines.some((line) => line.seller === store.name));
  const selectedOrder = sellerOrders.find((order) => order.id === selectedOrderId) ?? sellerOrders[0];
  const orderLines = selectedOrder?.lines.filter((line) => line.seller === store.name) ?? [];
  const selectedLine = orderLines.find((line) => line.sku === selectedSku) ?? orderLines[0];

  const recordProductRefusal = () => {
    if (!selectedOrder || !selectedLine || !refusalReason.trim()) {
      setNotice('Sélectionnez une sous-commande, un produit et indiquez le motif du refus.');
      return;
    }
    const product = products.find((item) => item.sku === selectedLine.sku);
    const createdAt = new Date().toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });
    updateSellerPortal((current) => ({
      ...current,
      disputes: [{
        id: `LIT-${String(Date.now()).slice(-6)}`,
        type: 'Refus produit/commande',
        subject: `${selectedLine.product} · commande ${selectedOrder.id}`,
        orderId: selectedOrder.id,
        productId: product?.id,
        reason: refusalReason.trim(),
        status: 'En cours',
        createdAt,
      }, ...current.disputes],
    }));
    setRefusalReason('');
    setNotice(`Le refus de ${selectedLine.product} pour ${selectedOrder.id} a été enregistré.`);
  };

  const submitClosureRequest = () => {
    if (!closureReason.trim()) {
      setNotice('Indiquez le motif de votre demande de fermeture.');
      return;
    }
    const requestedAt = new Date().toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });
    const reason = closureReason.trim();
    updateSellerPortal((current) => ({
      ...current,
      closureRequest: { reason, requestedAt, status: 'En attente' },
      disputes: [{
        id: `LIT-${String(Date.now()).slice(-6)}`,
        type: 'Fermeture boutique',
        subject: `Demande de fermeture · ${current.store.name}`,
        reason,
        status: 'Demande transmise',
        createdAt: requestedAt,
      }, ...current.disputes],
    }));
    setClosureReason('');
    setNotice('Votre demande de fermeture et son motif ont été transmis à l’administration.');
  };

  return (
    <>
      <PageHeading title="Litiges & statut vendeur" subtitle="Suivez les corrections produits, refus liés aux commandes, décisions de suspension et demandes de fermeture." />
      <MetricCards items={[
        { label: 'Dossiers ouverts', value: String(disputes.filter((item) => item.status !== 'Résolu').length + correctionProducts.length), note: 'Litiges et corrections', tone: 'text-amber-700' },
        { label: 'Corrections produit', value: String(correctionProducts.length), note: 'Demandées par la modération' },
        { label: 'Statut boutique', value: store.status, note: store.statusReason || 'Aucun motif de suspension actif', tone: store.status === 'Active' ? 'text-emerald-700' : 'text-rose-700' },
      ]} />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(300px,.9fr)]">
        <div className="space-y-5">
          <section className={cardClass}>
            <h3 className="text-sm font-extrabold">Corrections demandées sur mes produits</h3>
            <div className="mt-4 space-y-3">{correctionProducts.map((product) => <article key={product.id} className="rounded-xl border border-amber-100 bg-amber-50/60 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-extrabold">{product.name}</p><span className="rounded-full bg-amber-100 px-2.5 py-1 text-[9px] font-bold text-amber-900">{product.status}</span></div><p className="mt-2 text-[10px] leading-5 text-amber-900">{product.moderationNote || 'La fiche doit être corrigée avant toute publication.'}</p><p className="mt-1 text-[9px] text-slate-500">Référence {product.sku} · dossier conservé dans le catalogue partagé</p></article>)}{correctionProducts.length === 0 && <p className="rounded-xl bg-slate-50 p-4 text-xs text-slate-500">Aucune correction produit en attente.</p>}</div>
          </section>
          <section className={cardClass}>
            <h3 className="text-sm font-extrabold">Dossiers de litige et décisions</h3>
            <div className="mt-4 space-y-3">{disputes.map((dispute) => <article key={dispute.id} className="rounded-xl border border-slate-100 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-[9px] font-bold uppercase tracking-wider text-indigo-600">{dispute.type}</p><p className="mt-1 text-xs font-extrabold">{dispute.subject}</p></div><span className={`rounded-full px-2.5 py-1 text-[9px] font-bold ${dispute.status === 'Résolu' ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}>{dispute.status}</span></div><p className="mt-2 text-[10px] leading-5 text-slate-600">{dispute.reason}</p><p className="mt-2 text-[9px] text-slate-400">{dispute.id} · {dispute.createdAt}{dispute.orderId ? ` · commande ${dispute.orderId}` : ''}</p></article>)}</div>
          </section>
          <section className={cardClass}>
            <h3 className="text-sm font-extrabold">Signaler un refus de produit reçu</h3>
            <p className="mt-1 text-[10px] leading-5 text-slate-500">Le motif est enregistré dans l’historique des litiges et rattaché à la sous-commande concernée.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="text-[10px] font-bold">Sous-commande<select value={selectedOrder?.id ?? ''} onChange={(event) => { setSelectedOrderId(event.target.value); setSelectedSku(''); }} className={fieldClass}>{sellerOrders.map((order) => <option key={order.id} value={order.id}>{order.id} · {order.customer}</option>)}</select></label>
              <label className="text-[10px] font-bold">Produit<select value={selectedLine?.sku ?? ''} onChange={(event) => setSelectedSku(event.target.value)} className={fieldClass}>{orderLines.map((line) => <option key={line.sku} value={line.sku}>{line.product} × {line.quantity}</option>)}</select></label>
              <label className="text-[10px] font-bold sm:col-span-2">Motif du refus<textarea rows={3} value={refusalReason} onChange={(event) => setRefusalReason(event.target.value)} placeholder="Décrivez l’état constaté, l’écart ou le problème de conformité..." className={fieldClass} /></label>
            </div>
            <button type="button" disabled={!selectedOrder || !selectedLine} onClick={recordProductRefusal} className="mt-3 rounded-xl bg-indigo-600 px-4 py-3 text-xs font-extrabold text-white disabled:opacity-50">Enregistrer le refus lié à la commande</button>
          </section>
        </div>
        <section className={cardClass}>
          <h3 className="text-sm font-extrabold">Suspension & fermeture</h3>
          <p className="mt-2 text-xs leading-5 text-slate-500">Toute suspension administrative est affichée avec son motif. Une demande de fermeture est transmise à l’administration pour traitement des commandes et reversements en cours.</p>
          <div className={`mt-4 rounded-xl border p-4 ${store.status === 'Active' ? 'border-emerald-100 bg-emerald-50' : 'border-rose-100 bg-rose-50'}`}><p className={`text-xs font-extrabold ${store.status === 'Active' ? 'text-emerald-800' : 'text-rose-800'}`}>Statut actuel : {store.status}</p><p className="mt-1 text-[10px] leading-5 text-slate-700">{store.statusReason || 'Aucun motif de suspension en cours.'}</p></div>
          {closureRequest && <div className="mt-3 rounded-xl border border-amber-100 bg-amber-50 p-4"><p className="text-xs font-extrabold text-amber-900">Demande de fermeture · {closureRequest.status}</p><p className="mt-1 text-[10px] leading-5 text-amber-900">{closureRequest.reason}</p><p className="mt-1 text-[9px] text-amber-700">Transmise le {closureRequest.requestedAt}</p></div>}
          <label className="mt-4 block text-[10px] font-bold">Motif de fermeture<textarea rows={4} value={closureReason} onChange={(event) => setClosureReason(event.target.value)} placeholder="Expliquez pourquoi vous souhaitez fermer votre boutique..." className={fieldClass} /></label>
          <button type="button" disabled={closureRequest?.status === 'En attente'} onClick={submitClosureRequest} className="mt-3 w-full rounded-xl border border-rose-200 px-4 py-3 text-left text-xs font-bold text-rose-700 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50">{closureRequest?.status === 'En attente' ? 'Demande de fermeture transmise' : 'Demander la fermeture de ma boutique'}</button>
          {store.status === 'Suspendue' && <p className="mt-3 rounded-xl bg-rose-50 p-3 text-[10px] leading-5 text-rose-800">L’accès vendeur est suspendu. Contactez l’administration en répondant au motif indiqué.</p>}
        </section>
      </div>
      {notice && <p role="status" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">{notice}</p>}
    </>
  );
}
