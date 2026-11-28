import { useState } from 'react';
import { ArrowRight, BadgeCheck, CircleAlert, FileCheck2, MapPin, Package, Store, WalletCards } from 'lucide-react';
import { MetricCards, PageHeading } from '../shared/adminPages';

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

const shippingPackages = [
  { vendor: 'Douala Tech', product: 'Écouteurs TWS Pro × 1', cost: '1 500 FCFA', eta: '28–29 mai', color: 'bg-indigo-100 text-indigo-700' },
  { vendor: 'Maison & Confort', product: 'Mixeur compact × 1', cost: '2 000 FCFA', eta: '29–30 mai', color: 'bg-amber-100 text-amber-800' },
];

export function SellerMarketplaceTermsPage() {
  const [notice, setNotice] = useState('');

  return (
    <>
      <PageHeading title="Conditions & panier multivendeur" subtitle="Aperçu des règles communes Lorena et de la répartition des colis, frais et délais avant validation du panier." />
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
        <section className={cardClass}>
          <div className="flex items-start justify-between gap-3"><div><h3 className="text-sm font-extrabold">Panier · commande CMD-2058</h3><p className="mt-1 text-xs text-slate-500">2 vendeurs · 2 colis · Douala</p></div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600">Simulation</span></div>
          <div className="mt-4 space-y-3">
            {shippingPackages.map((parcel, index) => <article key={parcel.vendor} className="rounded-xl border border-slate-200 p-4"><div className="flex items-center justify-between gap-2"><span className="text-xs font-extrabold">{parcel.vendor}</span><span className={`rounded-full px-2 py-1 text-[9px] font-bold ${parcel.color}`}>Colis {index + 1}</span></div><p className="mt-2 text-[11px] text-slate-600">{parcel.product}</p><div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-[10px]"><span className="text-slate-500">Livraison estimée</span><strong className="text-right">{parcel.eta}</strong><span className="text-slate-500">Frais de livraison</span><strong className="text-right">{parcel.cost}</strong></div></article>)}
          </div>
          <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs"><div className="flex justify-between"><span className="text-slate-500">Produits</span><strong>51 800 FCFA</strong></div><div className="flex justify-between"><span className="text-slate-500">Livraison</span><strong>3 500 FCFA</strong></div><div className="flex justify-between pt-2 text-sm"><span className="font-extrabold">Total à payer</span><strong>55 300 FCFA</strong></div></div>
          <label className="mt-4 flex items-start gap-2.5 rounded-xl bg-slate-50 p-3 text-[10px] leading-5 text-slate-600"><input type="checkbox" className="mt-1 accent-indigo-600" />Le client a consulté les règles de paiement, livraison et retour avant validation.</label>
          <button type="button" onClick={() => setNotice('Aperçu de validation du panier enregistré localement.')} className="mt-3 w-full rounded-xl bg-indigo-600 px-4 py-3 text-xs font-extrabold text-white hover:bg-indigo-700"><WalletCards size={15} className="mr-2 inline" />Continuer vers le paiement (aperçu)</button>
        </section>
      </div>
      {notice && <p role="status" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">{notice}</p>}
    </>
  );
}

export function SellerDisputesPage() {
  const [notice, setNotice] = useState('');
  const [accountStatus, setAccountStatus] = useState('Actif');

  return (
    <>
      <PageHeading title="Litiges & statut vendeur" subtitle="Consultez les demandes liées à vos ventes et les informations de suspension ou de fermeture du compte." />
      <MetricCards items={[
        { label: 'Litiges ouverts', value: '2', note: 'Réponse vendeur attendue', tone: 'text-amber-700' },
        { label: 'Résolus ce mois', value: '4', note: 'Données fictives' },
        { label: 'Statut de la boutique', value: accountStatus, note: 'Aucun changement serveur' },
      ]} />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(300px,.9fr)]">
        <section className={cardClass}>
          <h3 className="text-sm font-extrabold">Litiges récents</h3>
          <div className="mt-4 space-y-3">
            {[
              { id: 'LIT-208', subject: 'Produit reçu endommagé · Smart TV 43 pouces', date: '22/05/2025', status: 'Réponse attendue', detail: 'Le client demande un échange. Ajouter les éléments de suivi du colis.' },
              { id: 'LIT-201', subject: 'Retard de livraison · Écouteurs TWS Pro', date: '18/05/2025', status: 'En cours d’examen', detail: 'Le colis est arrivé au point de distribution; vérification logistique en cours.' },
              { id: 'LIT-184', subject: 'Demande de remboursement · Powerbank', date: '09/05/2025', status: 'Résolu', detail: 'Retour contrôlé et remboursement imputé au relevé vendeur.' },
            ].map((dispute) => <article key={dispute.id} className="rounded-xl border border-slate-100 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs font-extrabold">{dispute.subject}</span><span className="rounded-full bg-amber-50 px-2.5 py-1 text-[9px] font-bold text-amber-800">{dispute.status}</span></div><p className="mt-2 text-[10px] leading-5 text-slate-500">{dispute.id} · {dispute.date} · {dispute.detail}</p><button type="button" onClick={() => setNotice(`Réponse ajoutée au dossier ${dispute.id} (simulation locale).`)} className="mt-3 rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-700 hover:bg-slate-50">Consulter / répondre</button></article>)}
          </div>
        </section>
        <section className={cardClass}>
          <h3 className="text-sm font-extrabold">Suspension & fermeture</h3>
          <p className="mt-2 text-xs leading-5 text-slate-500">Toute mesure est notifiée avec son motif. Une suspension bloque temporairement les nouvelles ventes; une fermeture désactive la boutique après traitement des commandes et reversements en cours.</p>
          <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50 p-4"><p className="text-xs font-extrabold text-emerald-800">Statut actuel : {accountStatus}</p><p className="mt-1 text-[10px] leading-5 text-emerald-700">Aucune mesure administrative en cours. Les exemples ci-dessous n’affectent que cette page.</p></div>
          <div className="mt-4 space-y-2">
            <button type="button" onClick={() => { setAccountStatus('Demande de pause'); setNotice('Demande de suspension transmise dans cette démonstration locale.'); }} className="w-full rounded-xl border border-amber-200 px-4 py-3 text-left text-xs font-bold text-amber-800 hover:bg-amber-50">Demander une suspension temporaire</button>
            <button type="button" onClick={() => { setAccountStatus('Demande de fermeture'); setNotice('Demande de fermeture simulée; aucun compte réel n’est modifié.'); }} className="w-full rounded-xl border border-rose-200 px-4 py-3 text-left text-xs font-bold text-rose-700 hover:bg-rose-50">Demander la fermeture de ma boutique</button>
          </div>
        </section>
      </div>
      {notice && <p role="status" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">{notice}</p>}
    </>
  );
}
