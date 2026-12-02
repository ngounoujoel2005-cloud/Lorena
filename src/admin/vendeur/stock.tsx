import { useState } from 'react';
import { Boxes, CircleAlert } from 'lucide-react';
import { MetricCards, PageHeading } from '../shared/adminPages';
import { updateMarketplaceDemo, useMarketplaceDemo } from '../shared/marketplaceDemoStore';
import { useSellerPortal } from './sellerPortalStore';

export function SellerStockPage() {
  const { products } = useMarketplaceDemo();
  const { store } = useSellerPortal();
  const [notice, setNotice] = useState('');
  const ownProducts = products.filter((product) => product.seller === store.name);
  const lowStock = ownProducts.filter((product) => product.stock <= 5).length;
  const updateStock = (productId: string, value: number) => {
    if (!Number.isInteger(value) || value < 0) return;
    updateMarketplaceDemo((current) => ({ ...current, products: current.products.map((product) => product.id === productId ? { ...product, stock: value } : product) }));
    setNotice('Quantité mise à jour dans l’inventaire partagé.');
  };

  return <>
    <PageHeading title="Stock de ma boutique" subtitle={`Les niveaux de stock de ${store.name} sont visibles par la Logistique et le catalogue client.`} />
    <MetricCards items={[
      { label: 'Références suivies', value: String(ownProducts.length), note: 'Catalogue vendeur' },
      { label: 'Stock faible / critique', value: String(lowStock), note: 'Seuil de démonstration : 5 unités', tone: 'text-amber-700' },
      { label: 'Ruptures', value: String(ownProducts.filter((product) => product.stock === 0).length), note: 'Disponibilité synchronisée', tone: 'text-rose-700' },
    ]} />
    {notice && <p role="status" className="mb-4 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">{notice}</p>}
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="border-b border-slate-100 p-4"><h3 className="text-sm font-extrabold">Inventaire vendeur</h3></div><div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-xs"><thead className="bg-slate-50 text-[9px] uppercase text-slate-500"><tr><th className="px-4 py-3">Produit / SKU</th><th className="px-4 py-3">Publication</th><th className="px-4 py-3">Stock disponible</th><th className="px-4 py-3">État</th></tr></thead><tbody className="divide-y divide-slate-100">{ownProducts.map((product) => <tr key={product.id}><td className="px-4 py-4"><p className="font-bold">{product.name}</p><p className="mt-1 font-mono text-[9px] text-slate-500">{product.sku}</p></td><td className="px-4 py-4 text-[10px]">{product.status}</td><td className="px-4 py-4"><label className="flex items-center gap-2"><span className="sr-only">Stock {product.name}</span><input type="number" min="0" value={product.stock} onChange={(event) => updateStock(product.id, Number(event.target.value))} className="w-24 rounded-lg border border-slate-200 px-3 py-2 text-xs" /><span className="text-[9px] text-slate-500">unités</span></label></td><td className="px-4 py-4">{product.stock === 0 ? <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-[9px] font-bold text-rose-700"><CircleAlert size={11} />Épuisé</span> : product.stock <= 5 ? <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[9px] font-bold text-amber-800"><CircleAlert size={11} />Stock faible</span> : <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[9px] font-bold text-emerald-800"><Boxes size={11} />En stock</span>}</td></tr>)}</tbody></table>{ownProducts.length === 0 && <p className="p-10 text-center text-xs text-slate-500">Aucune référence associée à cette boutique.</p>}</div></section>
  </>;
}
