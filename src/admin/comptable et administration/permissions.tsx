import { useEffect, useState } from 'react';
import { Check, ShieldCheck } from 'lucide-react';
import { PageHeading } from '../shared/adminPages';
import { ROLE_LABELS, type AdminRole } from '../shared/adminTypes';

const PERMISSIONS_KEY = 'lorena-demo-admin-permissions';
const modules = ['Catalogue', 'Stocks', 'Commandes', 'Paiements', 'Livraisons', 'Retours & SAV', 'Promotions', 'Utilisateurs', 'Reversements', 'Support', 'Contenus & FAQ', 'Paramètres', 'Rapports', 'Audit'];
type Access = { read: boolean; write: boolean; validate: boolean };
type Matrix = Record<AdminRole, Record<string, Access>>;

const makeDefaultMatrix = (): Matrix => {
  const result = {} as Matrix;
  (Object.keys(ROLE_LABELS) as AdminRole[]).forEach((role) => {
    result[role] = {};
    modules.forEach((module) => {
      result[role][module] = role === 'admin'
        ? { read: true, write: true, validate: true }
        : { read: false, write: false, validate: false };
    });
  });
  const grant = (role: AdminRole, module: string, access: Access) => { result[role][module] = access; };
  grant('accountant', 'Commandes', { read: true, write: false, validate: false });
  grant('accountant', 'Paiements', { read: true, write: true, validate: true });
  grant('accountant', 'Reversements', { read: true, write: true, validate: true });
  grant('accountant', 'Audit', { read: true, write: false, validate: false });
  grant('advisor', 'Catalogue', { read: true, write: true, validate: true });
  grant('advisor', 'Commandes', { read: true, write: true, validate: false });
  grant('advisor', 'Retours & SAV', { read: true, write: true, validate: true });
  grant('advisor', 'Promotions', { read: true, write: true, validate: true });
  grant('logistics', 'Catalogue', { read: true, write: false, validate: false });
  grant('logistics', 'Stocks', { read: true, write: true, validate: true });
  grant('logistics', 'Commandes', { read: true, write: false, validate: false });
  grant('logistics', 'Livraisons', { read: true, write: true, validate: true });
  grant('logistics', 'Retours & SAV', { read: true, write: true, validate: false });
  grant('courier', 'Commandes', { read: true, write: false, validate: false });
  grant('courier', 'Livraisons', { read: true, write: true, validate: false });
  grant('seller', 'Catalogue', { read: true, write: true, validate: false });
  grant('seller', 'Stocks', { read: true, write: true, validate: false });
  grant('seller', 'Commandes', { read: true, write: false, validate: false });
  grant('seller', 'Paiements', { read: true, write: false, validate: false });
  grant('seller', 'Livraisons', { read: true, write: false, validate: false });
  grant('seller', 'Retours & SAV', { read: true, write: true, validate: false });
  grant('seller', 'Reversements', { read: true, write: false, validate: false });
  return result;
};

const defaultMatrix = makeDefaultMatrix();

export function PermissionsPage() {
  const [matrix, setMatrix] = useState<Matrix>(() => {
    try {
      const saved = localStorage.getItem(PERMISSIONS_KEY);
      if (!saved) return defaultMatrix;
      return { ...defaultMatrix, ...JSON.parse(saved) } as Matrix;
    } catch { return defaultMatrix; }
  });
  const [saved, setSaved] = useState(false);
  useEffect(() => { try { localStorage.setItem(PERMISSIONS_KEY, JSON.stringify(matrix)); } catch { /* local demonstration only */ } }, [matrix]);

  const toggle = (role: AdminRole, module: string, permission: keyof Access) => {
    if (role === 'admin') return;
    setMatrix((current) => ({ ...current, [role]: { ...current[role], [module]: { ...current[role][module], [permission]: !current[role][module][permission] } } }));
    setSaved(false);
  };

  return <><PageHeading title="Rôles & matrice des permissions" subtitle="Consultez et ajustez la matrice d’accès de démonstration par métier et par module." action={<button type="button" onClick={() => setSaved(true)} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-indigo-700"><Check size={15} /> Enregistrer la matrice</button>} /><div className="mb-5 flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-950"><ShieldCheck size={17} className="mt-0.5 shrink-0 text-amber-700" /><p>Cette matrice sert de maquette et est enregistrée localement. Les droits réellement appliqués aux comptes nécessiteront un service d’authentification.</p></div><section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="border-b border-slate-100 p-4"><h3 className="text-sm font-extrabold">Permissions par rôle métier</h3><p className="mt-1 text-[10px] text-slate-500">L = lecture · É = écriture · V = validation. L’administrateur possède toutes les permissions.</p></div><div className="overflow-x-auto"><table className="w-full min-w-[980px] border-collapse text-left"><thead><tr className="bg-slate-50 text-[10px] font-extrabold uppercase tracking-wider text-slate-400"><th className="sticky left-0 z-10 bg-slate-50 px-4 py-3">Rôle</th><th className="px-3 py-3">Module</th><th className="px-3 py-3 text-center">L · Lecture</th><th className="px-3 py-3 text-center">É · Écriture</th><th className="px-3 py-3 text-center">V · Validation</th></tr></thead><tbody className="divide-y divide-slate-100">{(Object.keys(ROLE_LABELS) as AdminRole[]).flatMap((role) => modules.map((module, index) => { const access = matrix[role][module]; return <tr key={`${role}-${module}`} className="text-xs hover:bg-slate-50/70">{index === 0 && <th rowSpan={modules.length} className="sticky left-0 bg-white px-4 py-3 align-top text-left font-extrabold text-slate-800">{ROLE_LABELS[role]}{role === 'admin' && <span className="mt-1 block text-[9px] font-bold text-indigo-600">Accès complet</span>}</th>}<td className="px-3 py-2.5 font-semibold text-slate-600">{module}</td>{(['read', 'write', 'validate'] as const).map((permission) => <td key={permission} className="px-3 py-2.5 text-center"><input type="checkbox" checked={access[permission]} disabled={role === 'admin'} onChange={() => toggle(role, module, permission)} aria-label={`${ROLE_LABELS[role]} · ${module} · ${permission}`} className="h-4 w-4 accent-indigo-600 disabled:opacity-80" /></td>)}</tr>; }))}</tbody></table></div></section>{saved && <p role="status" className="mt-4 text-xs font-bold text-emerald-700">Matrice enregistrée dans ce navigateur.</p>}</>;
}
