import { useState } from 'react';
import { Check, FileText, Image, MessageSquareText, Megaphone } from 'lucide-react';
import { PageHeading } from '../shared/adminPages';

const tabs = [
  { id: 'banners', label: 'Bannières', icon: Megaphone },
  { id: 'pages', label: 'Pages de contenu', icon: FileText },
  { id: 'faq', label: 'FAQ', icon: MessageSquareText },
  { id: 'legal', label: 'Pages légales', icon: FileText },
] as const;

type ContentTab = typeof tabs[number]['id'];

const inputClass = 'mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-normal outline-none focus:border-indigo-400';

export function ContentManagementPage() {
  const [activeTab, setActiveTab] = useState<ContentTab>('banners');
  const [notice, setNotice] = useState('');
  const save = () => setNotice('Modifications enregistrées localement pour la démonstration.');

  return (
    <>
      <PageHeading title="Contenus de la boutique" subtitle="Préparez les bannières, pages éditoriales, questions fréquentes et informations légales de Lorena Market." />
      <div role="tablist" aria-label="Type de contenu" className="mb-5 flex flex-wrap gap-2">
        {tabs.map(({ id, label, icon: Icon }) => <button key={id} type="button" role="tab" aria-selected={activeTab === id} onClick={() => { setActiveTab(id); setNotice(''); }} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold ${activeTab === id ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}><Icon size={15} />{label}</button>)}
      </div>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        {activeTab === 'banners' && <div>
          <div className="flex items-start justify-between gap-3"><div><h3 className="text-sm font-extrabold">Campagnes visibles sur la boutique</h3><p className="mt-1 text-xs text-slate-500">Gérez le texte, la période et l’état de publication des bannières.</p></div><span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold text-emerald-700">2 actives</span></div>
          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            {[['Soldes maison & confort', 'Jusqu’à -25 % sur une sélection'], ['La rentrée connectée', 'Accessoires et appareils à prix doux']].map(([title, subtitle]) => <article key={title} className="overflow-hidden rounded-xl border border-slate-200"><div className="flex min-h-32 items-center justify-center bg-gradient-to-br from-amber-100 to-indigo-100"><Image size={28} className="text-indigo-500" /></div><div className="space-y-3 p-4"><label className="block text-xs font-bold">Titre<input className={inputClass} defaultValue={title} /></label><label className="block text-xs font-bold">Accroche<input className={inputClass} defaultValue={subtitle} /></label><div className="grid grid-cols-2 gap-3"><label className="text-xs font-bold">Début<input type="date" defaultValue="2025-05-20" className={inputClass} /></label><label className="text-xs font-bold">Fin<input type="date" defaultValue="2025-06-10" className={inputClass} /></label></div><label className="flex items-center gap-2 text-xs font-semibold"><input type="checkbox" defaultChecked className="accent-indigo-600" /> Bannière publiée</label></div></article>)}
          </div>
          <button type="button" onClick={save} className="mt-5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-indigo-700">Ajouter une bannière de démonstration</button>
        </div>}
        {activeTab === 'pages' && <div>
          <h3 className="text-sm font-extrabold">Pages éditoriales</h3><p className="mt-1 text-xs text-slate-500">Contenus institutionnels affichés dans la boutique.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">{[['À propos de Lorena', 'Publié · modifié le 18/05/2025'], ['Nos engagements', 'Publié · modifié le 12/05/2025'], ['Livraison & zones desservies', 'Brouillon · dernière modification le 21/05/2025']].map(([title, status]) => <article key={title} className="rounded-xl border border-slate-200 p-4"><div className="flex items-center justify-between gap-2"><h4 className="text-xs font-extrabold">{title}</h4><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-bold">{status.split(' · ')[0]}</span></div><p className="mt-2 text-[10px] text-slate-500">{status.split(' · ')[1] ?? 'Aucune modification enregistrée'}</p><button type="button" onClick={save} className="mt-3 text-[10px] font-bold text-indigo-700">Modifier le contenu</button></article>)}</div>
          <label className="mt-5 block text-xs font-bold">Contenu de la page sélectionnée<textarea rows={6} defaultValue="Bienvenue chez Lorena Market, votre destination pour l’équipement de la maison et les produits du quotidien." className={inputClass} /></label>
          <button type="button" onClick={save} className="mt-4 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white">Enregistrer la page</button>
        </div>}
        {activeTab === 'faq' && <div>
          <h3 className="text-sm font-extrabold">Questions fréquentes</h3><p className="mt-1 text-xs text-slate-500">Préparez les réponses affichées dans la boutique et le centre d’aide.</p>
          <div className="mt-5 space-y-4">{[['Quels sont les délais de livraison ?', 'Les délais estimés sont indiqués au moment de la commande et varient selon la zone.'], ['Comment effectuer un retour ?', 'Contactez notre support dans le délai indiqué sur votre commande.'], ['Quels moyens de paiement sont acceptés ?', 'Les options actives sont présentées avant la validation du panier.']].map(([question, answer]) => <article key={question} className="rounded-xl border border-slate-200 p-4"><label className="block text-xs font-bold">Question<input className={inputClass} defaultValue={question} /></label><label className="mt-3 block text-xs font-bold">Réponse<textarea rows={2} className={inputClass} defaultValue={answer} /></label><button type="button" onClick={save} className="mt-3 text-[10px] font-bold text-rose-600">Retirer cette question (maquette)</button></article>)}</div>
          <button type="button" onClick={save} className="mt-4 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white">Ajouter une question</button>
        </div>}
        {activeTab === 'legal' && <div>
          <h3 className="text-sm font-extrabold">Informations et documents légaux</h3><p className="mt-1 text-xs text-slate-500">Prévisualisez et mettez à jour les textes présentés aux clients.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">{['Conditions générales de vente', 'Politique de confidentialité', 'Politique de retours', 'Mentions légales'].map((title, index) => <article key={title} className="rounded-xl border border-slate-200 p-4"><h4 className="text-xs font-extrabold">{title}</h4><p className="mt-1 text-[10px] text-slate-500">Version {index + 2}.0 · en vigueur depuis le 01/05/2025</p><button type="button" onClick={save} className="mt-3 text-[10px] font-bold text-indigo-700">Ouvrir l’aperçu</button></article>)}</div>
          <label className="mt-5 block text-xs font-bold">Texte légal sélectionné<textarea rows={7} defaultValue="Version de démonstration. Les conditions complètes seront publiées après validation par l’administration." className={inputClass} /></label>
          <button type="button" onClick={save} className="mt-4 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white">Enregistrer la version brouillon</button>
        </div>}
      </section>
      {notice && <p role="status" className="mt-4 inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800"><Check size={15} />{notice}</p>}
    </>
  );
}
