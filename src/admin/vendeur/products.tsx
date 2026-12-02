import { useMemo, useState } from 'react';
import { ArrowDownToLine, Eye, EyeOff, MessageSquareWarning, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { MetricCards, PageHeading } from '../shared/adminPages';
import { updateMarketplaceDemo, useMarketplaceDemo } from '../shared/marketplaceDemoStore';
import { useSellerPortal } from './sellerPortalStore';

const money = (value: number) => new Intl.NumberFormat('fr-FR').format(value);

function exportCsv(rows: { name: string; sku: string; category: string; price: number; stock: number; status: string }[]) {
  const header = ['Produit', 'SKU', 'Catégorie', 'Prix FCFA', 'Stock', 'Statut'];
  const csv = [header, ...rows.map((product) => [product.name, product.sku, product.category, product.price, product.stock, product.status])]
    .map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(';'))
    .join('\n');
  const url = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'douala-tech-inventaire.csv';
  link.click();
  URL.revokeObjectURL(url);
}

export function SellerProductsPage({ onNavigate }: { onNavigate: (id: string) => void }) {
  const { products } = useMarketplaceDemo();
  const { store } = useSellerPortal();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('Tous les statuts');
  const [categoryFilter, setCategoryFilter] = useState('Toutes les catégories');
  const [notice, setNotice] = useState('');
  const ownProducts = products.filter((product) => product.seller === store.name);
  const categories = [...new Set(ownProducts.map((product) => product.category))];
  const filtered = useMemo(() => ownProducts.filter((product) => {
    const text = `${product.name} ${product.sku} ${product.category} ${product.status}`.toLocaleLowerCase('fr');
    return text.includes(query.trim().toLocaleLowerCase('fr'))
      && (statusFilter === 'Tous les statuts' || product.status === statusFilter)
      && (categoryFilter === 'Toutes les catégories' || product.category === categoryFilter);
  }), [categoryFilter, ownProducts, query, statusFilter]);
  const onlineCount = ownProducts.filter((product) => product.status === 'Publié').length;
  const pendingCount = ownProducts.filter((product) => product.status === 'En attente').length;

  const openEdit = (id: string) => {
    sessionStorage.setItem('seller-edit-product-id', id);
    onNavigate('seller-create');
  };
  const remove = (productId: string, name: string) => {
    if (!window.confirm(`Supprimer « ${name} » de la boutique de démonstration ?`)) return;
    updateMarketplaceDemo((current) => ({ ...current, products: current.products.filter((product) => product.id !== productId) }));
    setNotice(`${name} supprimé du catalogue vendeur local.`);
  };
  const toggleVisibility = (productId: string, status: 'Publié' | 'Masqué') => {
    updateMarketplaceDemo((current) => ({ ...current, products: current.products.map((product) => product.id === productId ? { ...product, status } : product) }));
    setNotice(status === 'Masqué' ? 'Produit masqué de la vitrine.' : 'Produit de nouveau visible dans la vitrine.');
  };

  return <>
    <PageHeading title="Mes produits" subtitle={`Catalogue et stock de ${store.name}. Les fiches soumises ou corrigées sont partagées avec la modération Logistique et le catalogue client.`} action={<div className="flex flex-wrap gap-2"><button type="button" onClick={() => exportCsv(filtered)} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold"><ArrowDownToLine size={15} /> Exporter CSV</button><button type="button" onClick={() => { sessionStorage.removeItem('seller-edit-product-id'); onNavigate('seller-create'); }} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white"><Plus size={15} /> Nouveau produit</button></div>} />
    <MetricCards items={[
      { label: 'Produits de la boutique', value: String(ownProducts.length), note: 'Catalogue vendeur partagé' },
      { label: 'En ligne', value: String(onlineCount), note: 'Visibles côté client', tone: 'text-emerald-700' },
      { label: 'En modération', value: String(pendingCount), note: 'Validation Logistique en attente', tone: 'text-amber-700' },
      { label: 'Corrections requises', value: String(ownProducts.filter((product) => product.status === 'Modifications demandées').length), note: 'Consultez les remarques ci-dessous', tone: 'text-rose-700' },
    ]} />
    {notice && <p role="status" className="mb-4 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-xs font-semibold text-indigo-800">{notice}</p>}
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h3 className="text-sm font-extrabold">Catalogue de {store.name}</h3><p className="mt-1 text-[10px] text-slate-500">Les produits des autres vendeurs ne sont pas visibles ici.</p></div>
        <div className="grid gap-2 sm:grid-cols-3">
          <label className="relative"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><span className="sr-only">Rechercher un produit ou SKU</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Produit ou SKU..." className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-xs sm:w-44" /></label>
          <label><span className="sr-only">Filtrer par catégorie</span><select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs"><option>Toutes les catégories</option>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
          <label><span className="sr-only">Filtrer par statut de modération</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs"><option>Tous les statuts</option>{['Publié', 'En attente', 'Brouillon', 'Modifications demandées', 'Rejeté', 'Masqué'].map((status) => <option key={status}>{status}</option>)}</select></label>
        </div>
      </div>
      <div className="overflow-x-auto"><table className="w-full min-w-[880px] text-left text-xs"><thead className="bg-slate-50 text-[9px] uppercase tracking-wide text-slate-500"><tr>{['Produit / SKU', 'Catégorie', 'Prix', 'Stock', 'Publication', 'Modération', 'Actions'].map((head) => <th key={head} className="px-4 py-3 font-bold">{head}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">
        {filtered.map((product) => {
          const statusTone = product.status === 'Publié' ? 'bg-emerald-50 text-emerald-800' : product.status === 'En attente' ? 'bg-amber-50 text-amber-800' : product.status === 'Modifications demandées' || product.status === 'Rejeté' ? 'bg-rose-50 text-rose-800' : 'bg-slate-100 text-slate-700';
          return <tr key={product.id} className="align-top hover:bg-slate-50/60">
            <td className="px-4 py-4"><div className="flex items-center gap-3">{product.image ? <img src={product.image} alt="" className="h-10 w-10 rounded-lg bg-slate-100 object-contain p-1" /> : <span className="grid h-10 w-10 place-items-center rounded-lg bg-indigo-50 font-black text-indigo-600">{product.name.slice(0, 1)}</span>}<div><p className="max-w-64 font-bold">{product.name}</p><p className="mt-1 font-mono text-[9px] text-slate-500">{product.sku}</p></div></div></td>
            <td className="px-4 py-4 text-[10px]">{product.category}</td>
            <td className="px-4 py-4 font-bold">{money(product.price)} FCFA{product.comparePrice && <span className="mt-1 block text-[9px] font-normal text-slate-400 line-through">{money(product.comparePrice)} FCFA</span>}</td>
            <td className="px-4 py-4"><span className={product.stock === 0 ? 'font-bold text-rose-700' : product.stock <= 5 ? 'font-bold text-amber-700' : ''}>{product.stock} unités</span><span className="mt-1 block text-[9px] text-slate-400">{product.stock === 0 ? 'Épuisé' : product.stock <= 5 ? 'Stock critique' : 'En stock'}</span></td>
            <td className="px-4 py-4"><span className={`rounded-full px-2.5 py-1 text-[9px] font-bold ${statusTone}`}>{product.status}</span>{product.moderationNote && <p className="mt-2 max-w-48 text-[9px] leading-4 text-rose-700"><MessageSquareWarning size={12} className="mr-1 inline" />{product.moderationNote}</p>}</td>
            <td className="px-4 py-4 text-[10px] text-slate-600">{product.status === 'Publié' ? 'Visible' : 'Non visible aux clients'}</td>
            <td className="px-4 py-4"><div className="flex gap-1"><button type="button" onClick={() => openEdit(product.id)} aria-label={`Modifier ${product.name}`} className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50"><Pencil size={13} /></button>{product.status === 'Publié' || product.status === 'Masqué' ? <button type="button" onClick={() => toggleVisibility(product.id, product.status === 'Publié' ? 'Masqué' : 'Publié')} aria-label={product.status === 'Publié' ? `Masquer ${product.name}` : `Publier ${product.name}`} className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50">{product.status === 'Publié' ? <EyeOff size={13} /> : <Eye size={13} />}</button> : null}<button type="button" onClick={() => remove(product.id, product.name)} aria-label={`Supprimer ${product.name}`} className="rounded-lg border border-rose-100 p-2 text-rose-600 hover:bg-rose-50"><Trash2 size={13} /></button></div></td>
          </tr>;
        })}
        {filtered.length === 0 && <tr><td colSpan={7} className="p-10 text-center text-xs text-slate-500">Aucun produit ne correspond à ces filtres.</td></tr>}
      </tbody></table></div>
      <div className="border-t border-slate-100 px-4 py-3 text-[9px] text-slate-500">{filtered.length} produit(s) · prix et stock visibles par la Logistique et le catalogue client.</div>
    </section>
  </>;
}
