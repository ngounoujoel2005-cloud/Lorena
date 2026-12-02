import { useEffect, useState } from 'react';
import { CheckCircle2, Clock3, FileText, Printer, ShieldCheck } from 'lucide-react';
import { MetricCards, PageHeading } from '../shared/adminPages';
import { updateSellerPortal, useSellerPortal } from './sellerPortalStore';

const terms = [
  ['1. Objet et périmètre', 'Le vendeur autorise Lorena Market à présenter ses offres et à transmettre les commandes correspondant à ses produits. Le vendeur ne consulte et ne traite que les sous-commandes de sa boutique.'],
  ['2. Fiches, prix et disponibilité', 'Les descriptions, caractéristiques, état déclaré, authenticité, prix, variantes et stocks doivent être exacts et tenus à jour. Toute nouvelle fiche ou modification majeure est soumise à la modération avant publication.'],
  ['3. Préparation et remise des colis', 'Le vendeur confirme les nouvelles sous-commandes, prépare les articles et remet le colis dans le délai indiqué. Pour un panier multivendeur, les colis destinés au hub sont identifiés et remis séparément au point de consolidation.'],
  ['4. Qualité, conformité et authenticité', 'Le vendeur garantit la conformité de l’article à sa fiche. Les produits contrefaits, modifiés sans déclaration ou présentés comme neufs alors qu’ils sont reconditionnés ou usagés peuvent être bloqués et faire l’objet d’un litige.'],
  ['5. Livraison, retours et remboursements', 'Les règles communes de paiement, livraison et retour sont communiquées au client avant l’achat. Le vendeur répond aux demandes de retour, coopère avec l’inspection qualité et supporte les remboursements qui lui sont imputables après examen du dossier.'],
  ['6. Commissions et reversements', 'La commission est calculée sur la vente de chaque sous-commande selon le barème de catégorie ci-dessous. Les frais applicables, remboursements et ajustements sont détaillés dans le relevé vendeur avant reversement.'],
  ['7. Litiges et suspension', 'Le vendeur peut répondre et joindre des preuves à un litige dans le délai indiqué. Lorena Market peut suspendre une fiche ou une boutique en cas de non-conformité, fraude présumée ou manquement répété, avec notification du motif.'],
  ['8. Données et responsabilités', 'Les données de commande sont utilisées uniquement pour exécuter la vente, préparer le colis et traiter le service après-vente. Les exemples de ce portail ne constituent pas une signature contractuelle ou un engagement juridique réel.'],
];

export function SellerContractPage() {
  const { contractAccepted, currentContractVersion, acceptedContractVersion, contractUpdatedAt, representative, acceptedAt, contractHistory } = useSellerPortal();
  const [name, setName] = useState(representative);
  const [checked, setChecked] = useState(false);
  const [notice, setNotice] = useState('');
  useEffect(() => {
    setChecked(false);
    setNotice('');
  }, [currentContractVersion]);
  const accept = () => {
    if (!checked || !name.trim()) {
      setNotice('Cochez la case de lecture et saisissez le nom du représentant légal.');
      return;
    }
    const time = new Date().toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });
    updateSellerPortal((current) => ({
      ...current,
      contractAccepted: true,
      acceptedContractVersion: current.currentContractVersion,
      representative: name.trim(),
      acceptedAt: time,
      contractHistory: current.contractHistory.some((item) => item.version === current.currentContractVersion)
        ? current.contractHistory.map((item) => item.version === current.currentContractVersion ? { ...item, date: time, representative: name.trim() } : item)
        : [...current.contractHistory, { version: current.currentContractVersion, date: time, representative: name.trim() }],
    }));
    setNotice(`Acceptation de la version ${currentContractVersion} enregistrée le ${time} dans cette démonstration.`);
  };

  return <>
    <PageHeading title="Contrat vendeur & conditions" subtitle={`Version active ${currentContractVersion} · mise à jour le ${contractUpdatedAt}. Une nouvelle version doit être lue et acceptée explicitement.`} action={<button type="button" onClick={() => window.print()} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold print:hidden"><Printer size={15} /> Imprimer / PDF</button>} />
    <MetricCards items={[
      { label: 'Version applicable', value: currentContractVersion, note: 'Conditions partenaire' },
      { label: 'État du contrat', value: contractAccepted ? 'Accepté' : 'À accepter', note: contractAccepted ? `Le ${acceptedAt}` : `Version ${acceptedContractVersion || 'aucune'} à renouveler`, tone: contractAccepted ? 'text-emerald-700' : 'text-amber-700' },
      { label: 'Historique signé', value: String(contractHistory.length), note: 'Versions enregistrées' },
    ]} />
    {notice && <p role="status" className="mb-4 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-xs font-semibold text-indigo-800 print:hidden">{notice}</p>}
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(280px,.7fr)]">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      <div className="flex items-start gap-3 border-b border-slate-100 pb-4"><span className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-50 text-indigo-700"><FileText size={20} /></span><div><h3 className="text-base font-black">Contrat de partenariat vendeur · {currentContractVersion}</h3><p className="mt-1 text-[10px] text-slate-500">Mis à jour le {contractUpdatedAt} · Lorena Market Cameroun</p></div></div>
        <div className="mt-5 space-y-5">{terms.map(([title, detail]) => <article key={title}><h4 className="text-xs font-extrabold">{title}</h4><p className="mt-1.5 text-xs leading-6 text-slate-600">{detail}</p></article>)}</div>
        <div className="mt-6 overflow-hidden rounded-xl border border-slate-200"><div className="border-b border-slate-100 bg-slate-50 p-4"><h4 className="text-xs font-extrabold">Barème de commission indicatif par catégorie</h4><p className="mt-1 text-[9px] text-slate-500">Le barème signé et le relevé de chaque période prévalent.</p></div><div className="overflow-x-auto"><table className="w-full min-w-[380px] text-left text-xs"><thead className="text-[9px] uppercase text-slate-400"><tr><th className="px-4 py-3">Catégorie</th><th className="px-4 py-3">Commission</th><th className="px-4 py-3">Délai de préparation cible</th></tr></thead><tbody className="divide-y divide-slate-100">{[['Électronique', '10 %', '24 h'], ['Électroménager', '8 %', '48 h'], ['Maison & accessoires', '12 %', '24 h']].map(([category, rate, deadline]) => <tr key={category}><td className="px-4 py-3 font-bold">{category}</td><td className="px-4 py-3">{rate}</td><td className="px-4 py-3">{deadline}</td></tr>)}</tbody></table></div></div>
      </section>
      <aside className="space-y-5 print:hidden">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center gap-2"><ShieldCheck size={18} className="text-emerald-600" /><h3 className="text-sm font-extrabold">Acceptation électronique</h3></div>{contractAccepted ? <div className="mt-4 rounded-xl bg-emerald-50 p-4"><p className="flex items-center gap-2 text-xs font-extrabold text-emerald-800"><CheckCircle2 size={16} /> Contrat accepté · {acceptedContractVersion}</p><p className="mt-2 text-[10px] text-emerald-800">Représentant : {representative}</p><p className="mt-1 text-[10px] text-emerald-700">Horodatage : {acceptedAt}</p></div> : <><label className="mt-4 block text-xs font-bold">Nom du représentant légal<input value={name} onChange={(event) => setName(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal" /></label><label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-xl bg-slate-50 p-3 text-[10px] leading-5 text-slate-700"><input type="checkbox" checked={checked} onChange={(event) => setChecked(event.target.checked)} className="mt-1 accent-indigo-600" />J’ai lu et j’accepte l’ensemble des conditions du contrat vendeur {currentContractVersion}.</label><button type="button" onClick={accept} className="mt-3 min-h-11 w-full rounded-xl bg-indigo-600 px-4 text-xs font-extrabold text-white">Accepter le contrat {currentContractVersion}</button></>}</section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h3 className="text-sm font-extrabold">Historique des versions</h3><div className="mt-4 space-y-3">{contractHistory.map((item) => <div key={`${item.version}-${item.date}`} className="flex gap-3 rounded-xl bg-slate-50 p-3"><Clock3 size={15} className="mt-0.5 shrink-0 text-slate-400" /><div><p className="text-xs font-bold">{item.version} · acceptée</p><p className="mt-1 text-[9px] text-slate-500">{item.date} · {item.representative}</p></div></div>)}</div></section>
      </aside>
    </div>
  </>;
}
