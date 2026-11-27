import { FormEvent, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { ArrowDownToLine, ArrowRight, Check, Plus, Search, Trash2 } from 'lucide-react';
import type { WorkRow } from './adminTypes';

export interface OperationPageConfig {
  title: string;
  subtitle: string;
  storageKey: string;
  addLabel?: string;
  statuses?: string[];
  rows: WorkRow[];
  metricLabel?: string;
  descriptionLabel?: string;
  readOnly?: boolean;
}

function useSavedRows(storageKey: string, initialRows: WorkRow[]) {
  const [rows, setRows] = useState<WorkRow[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed as WorkRow[];
      }
    } catch {
      // Use the example rows when storage is unavailable.
    }
    return initialRows;
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(rows));
    } catch {
      // The current view remains usable when browser storage is unavailable.
    }
  }, [rows, storageKey]);

  return [rows, setRows] as const;
}

export function PageHeading({ eyebrow = 'Espace Lorena', title, subtitle, action }: { eyebrow?: string; title: string; subtitle: string; action?: ReactNode }) {
  return <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-indigo-600">{eyebrow}</p><h2 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">{title}</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">{subtitle}</p></div>{action}</div>;
}

export function MetricCards({ items }: { items: { label: string; value: string; note?: string; tone?: string }[] }) {
  return <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">{items.map((item) => <article key={item.label} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"><p className="text-xs font-semibold text-slate-500">{item.label}</p><p className={`mt-2 text-3xl font-black tracking-tight ${item.tone ?? 'text-slate-900'}`}>{item.value}</p>{item.note && <p className="mt-2 text-[10px] text-slate-400">{item.note}</p>}</article>)}</div>;
}

export function OperationListPage({ config }: { config: OperationPageConfig }) {
  const statuses = config.statuses ?? ['À traiter', 'En cours', 'Terminé'];
  const [rows, setRows] = useSavedRows(config.storageKey, config.rows);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('Tous les statuts');
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [notice, setNotice] = useState('');

  const filteredRows = useMemo(() => rows.filter((row) => {
    const matchesText = `${row.title} ${row.reference} ${row.status} ${row.note ?? ''}`.toLocaleLowerCase('fr').includes(query.trim().toLocaleLowerCase('fr'));
    return matchesText && (statusFilter === 'Tous les statuts' || row.status === statusFilter);
  }), [query, rows, statusFilter]);

  const addRow = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanTitle = newTitle.trim();
    if (!cleanTitle) return;
    const newRow: WorkRow = { id: `${Date.now()}`, title: cleanTitle, reference: `DEMO-${String(rows.length + 1).padStart(3, '0')}`, status: statuses[0], note: 'Ajout local de démonstration' };
    setRows((current) => [newRow, ...current]);
    setNewTitle('');
    setIsAdding(false);
    setNotice('Élément ajouté dans ce navigateur.');
  };

  const advanceRow = (row: WorkRow) => {
    const currentIndex = Math.max(statuses.indexOf(row.status), -1);
    const nextStatus = statuses[(currentIndex + 1) % statuses.length];
    setRows((current) => current.map((item) => item.id === row.id ? { ...item, status: nextStatus } : item));
  };

  const removeRow = (rowId: string) => setRows((current) => current.filter((row) => row.id !== rowId));

  const exportRows = () => {
    const header = ['RÃ©fÃ©rence', 'Nom', 'Statut', 'Montant', 'Note'];
    const lines = rows.map((row) => [row.reference, row.title, row.status, row.amount ?? '', row.note ?? '']);
    const csv = [header, ...lines].map((line) => line.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(';')).join('\n');
    const url = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${config.storageKey.replaceAll(/[^a-z0-9-]/gi, '-')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <PageHeading title={config.title} subtitle={config.subtitle} action={<div className="flex flex-wrap gap-2"><button type="button" onClick={exportRows} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"><ArrowDownToLine size={15} /> Exporter CSV</button>{!config.readOnly && <button type="button" onClick={() => { setIsAdding((open) => !open); setNotice(''); }} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-3.5 py-2.5 text-xs font-extrabold text-white hover:bg-indigo-700"><Plus size={15} /> {config.addLabel ?? 'Ajouter'}</button>}</div>} />
      <MetricCards items={[{ label: config.metricLabel ?? 'Éléments affichés', value: String(rows.length), note: 'Données locales de démonstration' }, { label: 'À traiter', value: String(rows.filter((row) => statuses.includes(row.status) && row.status === statuses[0]).length), note: 'Mise à jour dans le navigateur', tone: 'text-amber-700' }, { label: 'Résultats filtrés', value: String(filteredRows.length), note: 'Selon votre recherche', tone: 'text-indigo-700' }]} />
      {notice && <p role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">{notice}</p>}
      {!config.readOnly && isAdding && <form onSubmit={addRow} className="mb-4 flex flex-col gap-3 rounded-2xl border border-indigo-100 bg-white p-4 sm:flex-row"><label className="sr-only" htmlFor={`${config.storageKey}-new`}>Nom du nouvel élément</label><input id={`${config.storageKey}-new`} autoFocus value={newTitle} onChange={(event) => setNewTitle(event.target.value)} placeholder="Nom ou description du nouvel élément" className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100" /><button className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white"><Check size={14} /> Enregistrer localement</button></form>}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div><h3 className="text-sm font-extrabold">{config.descriptionLabel ?? 'Liste de travail'}</h3><p className="mt-1 text-[10px] text-slate-400">Les changements restent enregistrés sur cet appareil.</p></div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="relative"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><span className="sr-only">Rechercher</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher..." className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs outline-none focus:border-indigo-400 sm:w-48" /></label>
            <label><span className="sr-only">Filtrer par statut</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-indigo-400 sm:w-44"><option>Tous les statuts</option>{[...new Set(rows.map((row) => row.status))].map((status) => <option key={status}>{status}</option>)}</select></label>
          </div>
        </div>
        {filteredRows.length === 0 ? <div className="px-5 py-14 text-center text-sm text-slate-500">Aucun élément à afficher.</div> : (
          <div className="overflow-x-auto"><table className="w-full min-w-[650px] border-collapse text-left"><thead><tr className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-400"><th className="px-5 py-3 font-extrabold">Élément</th><th className="px-5 py-3 font-extrabold">Référence</th><th className="px-5 py-3 font-extrabold">Statut</th><th className="px-5 py-3 font-extrabold">Détail</th>{!config.readOnly && <th className="px-5 py-3 text-right font-extrabold">Actions</th>}</tr></thead><tbody className="divide-y divide-slate-100">{filteredRows.map((row) => <tr key={row.id} className="text-xs hover:bg-slate-50/70"><td className="px-5 py-4 font-bold text-slate-800">{row.title}{row.amount !== undefined && <span className="mt-1 block text-[10px] font-semibold text-slate-500">{new Intl.NumberFormat('fr-FR').format(row.amount)} FCFA</span>}</td><td className="px-5 py-4 font-mono text-[10px] text-slate-500">{row.reference}</td><td className="px-5 py-4"><span className="inline-flex rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-bold text-indigo-700">{row.status}</span></td><td className="max-w-[260px] truncate px-5 py-4 text-[10px] text-slate-500">{row.note ?? '—'}</td>{!config.readOnly && <td className="px-5 py-4"><div className="flex justify-end gap-2"><button type="button" onClick={() => advanceRow(row)} title="Faire avancer le statut" className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[10px] font-bold text-slate-600 hover:border-indigo-200 hover:text-indigo-700">Statut <ArrowRight size={12} /></button><button type="button" onClick={() => removeRow(row.id)} aria-label={`Supprimer ${row.title}`} className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:border-rose-200 hover:text-rose-600"><Trash2 size={13} /></button></div></td>}</tr>)}</tbody></table></div>
        )}
      </section>
    </>
  );
}

export function DashboardHome({ title, subtitle, metrics, quickLinks, rows, onNavigate }: { title: string; subtitle: string; metrics: { label: string; value: string; note?: string; tone?: string }[]; quickLinks: { label: string; pageId: string; description: string }[]; rows: WorkRow[]; onNavigate: (pageId: string) => void }) {
  return <><PageHeading eyebrow="Vue d’ensemble" title={title} subtitle={subtitle} /><MetricCards items={metrics} /><section className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,.8fr)]"><div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-4 flex items-center justify-between"><div><h3 className="text-sm font-extrabold">Activité récente</h3><p className="mt-1 text-[10px] text-slate-400">Éléments exemples pour la maquette</p></div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-500">{rows.length} lignes</span></div><div className="divide-y divide-slate-100">{rows.slice(0, 5).map((row) => <div key={row.id} className="flex items-center gap-3 py-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-indigo-50 text-xs font-black text-indigo-700">{row.title.slice(0, 1)}</span><span className="min-w-0 flex-1"><span className="block truncate text-xs font-bold">{row.title}</span><span className="mt-1 block truncate text-[10px] text-slate-400">{row.reference} · {row.note ?? row.status}</span></span><span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-bold text-slate-600">{row.status}</span></div>)}</div></div><div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h3 className="text-sm font-extrabold">Raccourcis</h3><p className="mt-1 text-[10px] text-slate-400">Accédez directement aux tâches fréquentes.</p><div className="mt-4 space-y-2">{quickLinks.map((link) => <button type="button" key={link.pageId} onClick={() => onNavigate(link.pageId)} className="flex w-full items-center gap-3 rounded-xl border border-slate-100 p-3 text-left transition hover:border-indigo-200 hover:bg-indigo-50"><span className="min-w-0 flex-1"><span className="block text-xs font-extrabold">{link.label}</span><span className="mt-1 block text-[10px] leading-4 text-slate-500">{link.description}</span></span><ArrowRight size={15} className="shrink-0 text-indigo-600" /></button>)}</div></div></section></>;
}
