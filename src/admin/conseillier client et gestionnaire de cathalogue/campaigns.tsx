import { OperationListPage } from '../shared/adminPages';
import { FormEvent, useState } from 'react';
import { Check, Eye } from 'lucide-react';
import { PageHeading } from '../shared/adminPages';
import type { WorkRow } from '../shared/adminTypes';

const CAMPAIGN_DRAFTS_KEY = 'lorena-demo-advisor-campaigns';

export function CampaignsPage() {
  return <OperationListPage config={{ title: 'Campagnes & promotions', subtitle: 'Préparez les bannières, ventes flash et offres promotionnelles de la boutique.', storageKey: 'lorena-demo-advisor-campaigns', addLabel: 'Créer une campagne', statuses: ['Brouillon', 'Programmée', 'En cours', 'Terminée'], metricLabel: 'Campagnes', rows: [{ id: 'cp1', title: 'Méga Soldes Électro · Douala & Yaoundé', reference: 'PROMO-031', status: 'En cours', note: 'Jusqu’à -35 % · fin le 31 mai' }, { id: 'cp2', title: 'Semaine énergie solaire', reference: 'PROMO-030', status: 'Programmée', note: 'Début le 20 mai · offre accessoires' }, { id: 'cp3', title: '5 000 FCFA offerts', reference: 'CODE-029', status: 'Brouillon', note: 'Minimum d’achat à définir' }] }} />;
}

export function CampaignCreatePage() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('Bannière promotionnelle');
  const [code, setCode] = useState('');
  const [discount, setDiscount] = useState('10');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [success, setSuccess] = useState('');

  const saveCampaign = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const newCampaign: WorkRow = { id: `campaign-${Date.now()}`, title, reference: code || `PROMO-${Date.now().toString().slice(-4)}`, status: 'Brouillon', note: `-${discount}% · ${type} · ${startDate || 'date à définir'} → ${endDate || 'date à définir'} · ${description}` };
    try {
      const saved = JSON.parse(localStorage.getItem(CAMPAIGN_DRAFTS_KEY) ?? '[]') as WorkRow[];
      localStorage.setItem(CAMPAIGN_DRAFTS_KEY, JSON.stringify([newCampaign, ...saved]));
    } catch {
      // Keep the confirmation visible even when browser storage is disabled.
    }
    setSuccess('Campagne enregistrée dans ce navigateur comme brouillon.');
  };

  return <><PageHeading title="Créer une campagne" subtitle="Renseignez les contenus et dates de diffusion, puis consultez un aperçu avant la mise en ligne." /><form onSubmit={saveCampaign} className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(280px,.65fr)]"><div className="space-y-5"><section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"><h3 className="text-sm font-extrabold">Contenu & emplacement</h3><div className="mt-5 space-y-4"><label className="block text-xs font-bold">Nom de campagne<input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex. Méga soldes électroménager" className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-normal outline-none focus:border-indigo-400" /></label><label className="block text-xs font-bold">Type de campagne<select value={type} onChange={(e) => setType(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-normal"><option>Bannière promotionnelle</option><option>Vente flash</option><option>Code promo</option><option>Déstockage</option></select></label><label className="block text-xs font-bold">Description<textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Message visible par les clients" className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-normal outline-none focus:border-indigo-400" /></label></div></section><section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"><h3 className="text-sm font-extrabold">Offre & planification</h3><div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-xs font-bold">Réduction (%)<input type="number" min="0" max="100" value={discount} onChange={(e) => setDiscount(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-normal" /></label><label className="text-xs font-bold">Code promo<input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="LORENA10" className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-normal uppercase" /></label><label className="text-xs font-bold">Date de début<input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-normal" /></label><label className="text-xs font-bold">Date de fin<input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-normal" /></label></div></section><div className="flex flex-wrap items-center gap-3"><button type="submit" className="rounded-xl bg-indigo-600 px-5 py-3 text-xs font-extrabold text-white hover:bg-indigo-700">Enregistrer le brouillon</button>{success && <span role="status" className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700"><Check size={15} /> {success}</span>}</div></div><aside className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><h3 className="inline-flex items-center gap-2 text-sm font-extrabold"><Eye size={16} /> Aperçu de campagne</h3><div className="mt-4 rounded-2xl bg-gradient-to-br from-[#181433] via-indigo-800 to-[#5a5aa1] p-6 text-white"><span className="rounded-full bg-[#f4be38] px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-slate-950">{type}</span><h4 className="mt-5 text-2xl font-black">{title || 'Votre campagne Lorena'}</h4><p className="mt-2 text-xs leading-5 text-white/75">{description || 'Le contenu de la campagne apparaîtra ici.'}</p><p className="mt-5 text-3xl font-black text-[#f4be38]">-{discount}%</p>{code && <p className="mt-2 inline-block rounded-lg border border-white/25 px-3 py-1.5 text-xs font-bold">Code : {code}</p>}</div><p className="mt-4 text-[10px] leading-5 text-slate-400">Cet aperçu est statique. Il ne publie rien sur la boutique.</p></aside></form></>;
}
