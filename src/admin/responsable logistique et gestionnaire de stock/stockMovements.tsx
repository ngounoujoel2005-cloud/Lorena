import { useMemo, useState } from 'react';
import { ArrowDownToLine, ArrowUpFromLine, ClipboardPlus } from 'lucide-react';
import { PageHeading } from '../shared/adminPages';
import { updateMarketplaceDemo, useMarketplaceDemo } from '../shared/marketplaceDemoStore';

type Movement = { id: string; product: string; sku: string; kind: 'Réception' | 'Sortie' | 'Ajustement'; quantity: number; reference: string; location: string; date: string };
const initialMovements: Movement[] = [
  { id: 'm1', product: 'Smartphone Infinix Note 40', sku: 'INF-N40-256', kind: 'Réception', quantity: 12, reference: 'BR-104 · Infinix Cameroun', location: 'Hub Douala · A-03', date: 'Aujourd’hui · 09:14' },
  { id: 'm2', product: 'Écouteurs TWS Pro', sku: 'TWS-PRO-BK', kind: 'Sortie', quantity: -1, reference: 'CMD LM-2408', location: 'Hub Douala · B-11', date: 'Aujourd’hui · 08:42' },
  { id: 'm3', product: 'Powerbank 20 000 mAh', sku: 'PB-20K', kind: 'Ajustement', quantity: -1, reference: 'INV-0929 · endommagé', location: 'Hub Douala · C-02', date: 'Hier · 16:30' },
];
const input = 'w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-indigo-400';

export function StockMovementsPage() {
  const { products } = useMarketplaceDemo();
  const [movements, setMovements] = useState(initialMovements);
  const [productId, setProductId] = useState(products[0]?.id ?? '');
  const [kind, setKind] = useState<'Réception' | 'Ajustement'>('Réception');
  const [quantity, setQuantity] = useState(1);
  const [reference, setReference] = useState('');
  const [location, setLocation] = useState('Hub Douala · A-01');
  const [notice, setNotice] = useState('');
  const selected = products.find((product) => product.id === productId);
  const categorySummary = useMemo(() => Object.entries(products.reduce<Record<string, number>>((summary, product) => {
    summary[product.category] = (summary[product.category] ?? 0) + product.stock;
    return summary;
  }, {})), [products]);

  const submitMovement = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected || quantity < 1 || !reference.trim()) {
      setNotice('Choisissez un produit, une quantité valide et une référence.');
      return;
    }
    const delta = kind === 'Réception' ? quantity : -quantity;
    if (selected.stock + delta < 0) {
      setNotice('Stock insuffisant pour cet ajustement sortant.');
      return;
    }
    updateMarketplaceDemo((current) => ({ ...current, products: current.products.map((product) => product.id === selected.id ? { ...product, stock: product.stock + delta } : product) }));
    setMovements((current) => [{ id: `m-${Date.now()}`, product: selected.name, sku: selected.sku, kind, quantity: delta, reference: reference.trim(), location, date: new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date()) }, ...current]);
    setNotice(`${kind} enregistrée. Le stock est actualisé sur le catalogue partagé.`);
    setReference('');
    setQuantity(1);
  };
  return <>
    <PageHeading title="Réception & mouvements de stock" subtitle="Enregistrez les arrivages, sorties et ajustements. Chaque variation se répercute sur le stock affiché au Conseiller." />
    <div className="grid gap-4 xl:grid-cols-[minmax(280px,.75fr)_minmax(0,1.25fr)]">
      <form onSubmit={submitMovement} className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center gap-2"><ClipboardPlus size={16} className="text-indigo-600" /><h3 className="text-sm font-extrabold">Enregistrer une opération</h3></div><p className="mt-1 text-[9px] text-slate-500">Entrée fournisseur / vendeur ou ajustement d'inventaire.</p><div className="mt-4 space-y-3"><label className="block text-[10px] font-bold">Type d’opération<select value={kind} onChange={(event) => setKind(event.target.value as typeof kind)} className={`${input} mt-1.5`}><option>Réception</option><option>Ajustement</option></select></label><label className="block text-[10px] font-bold">Produit / variante<select value={productId} onChange={(event) => setProductId(event.target.value)} className={`${input} mt-1.5`}>{products.map((product) => <option key={product.id} value={product.id}>{product.name} · {product.sku} · stock {product.stock}</option>)}</select></label><div className="grid grid-cols-2 gap-3"><label className="block text-[10px] font-bold">Quantité<input type="number" min="1" value={quantity} onChange={(event) => setQuantity(Number(event.target.value))} className={`${input} mt-1.5`} /></label><label className="block text-[10px] font-bold">Emplacement<input value={location} onChange={(event) => setLocation(event.target.value)} className={`${input} mt-1.5`} /></label></div><label className="block text-[10px] font-bold">Référence du bon / commande<input required value={reference} onChange={(event) => setReference(event.target.value)} placeholder="BR-105 ou CMD-..." className={`${input} mt-1.5`} /></label><button className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-[10px] font-bold text-white">{kind === 'Réception' ? 'Enregistrer la réception' : 'Enregistrer l’ajustement'}</button>{notice && <p role="status" className="text-[9px] font-semibold text-indigo-700">{notice}</p>}</div></form>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h3 className="text-sm font-extrabold">Niveaux par catégorie</h3><div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{categorySummary.map(([category, stock]) => <div key={category} className="rounded-xl bg-slate-50 p-3"><p className="text-[9px] text-slate-500">{category}</p><p className="mt-1 text-base font-extrabold">{stock} <span className="text-[9px] font-normal text-slate-500">unités</span></p></div>)}</div><div className="mt-5 grid grid-cols-2 gap-2 text-[9px] sm:grid-cols-4">{[['> 15', 'En stock', 'text-emerald-700'], ['6–15', 'Stock faible', 'text-amber-700'], ['1–5', 'Critique', 'text-orange-700'], ['0', 'Épuisé', 'text-rose-700']].map(([range, label, color]) => <div key={label} className="rounded-lg border border-slate-100 p-2"><span className={`font-extrabold ${color}`}>{label}</span><p className="mt-1 text-slate-500">Seuil : {range}</p></div>)}</div></section>
    </div>
    <section className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="border-b border-slate-100 p-4"><h3 className="text-sm font-extrabold">Journal des mouvements</h3></div><div className="divide-y divide-slate-100">{movements.map((movement) => <div key={movement.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"><div className="flex items-center gap-3"><span className={`grid h-8 w-8 place-items-center rounded-lg ${movement.quantity > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-orange-50 text-orange-700'}`}>{movement.quantity > 0 ? <ArrowDownToLine size={15} /> : <ArrowUpFromLine size={15} />}</span><div><p className="text-[10px] font-bold">{movement.product}</p><p className="mt-1 text-[9px] text-slate-500">{movement.sku} · {movement.reference}</p></div></div><div className="flex items-center gap-5 text-right"><div><p className="text-[9px] text-slate-500">{movement.location}</p><p className="mt-1 text-[9px] text-slate-400">{movement.date}</p></div><span className={`min-w-10 text-right text-xs font-extrabold ${movement.quantity > 0 ? 'text-emerald-700' : 'text-orange-700'}`}>{movement.quantity > 0 ? '+' : ''}{movement.quantity}</span></div></div>)}</div></section>
  </>;
}
