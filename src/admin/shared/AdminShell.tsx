import { useState } from 'react';
import type { ReactNode } from 'react';
import {
  Activity,
  ArrowLeft,
  Banknote,
  Boxes,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  ChevronRight,
  ClipboardList,
  FileClock,
  LayoutDashboard,
  LogOut,
  Menu,
  Megaphone,
  MessageCircle,
  PackageCheck,
  PackagePlus,
  Settings2,
  ShieldCheck,
  ShoppingBag,
  Store,
  Truck,
  Users,
  X,
} from 'lucide-react';
import type { AdminRole, WorkspaceNavItem } from './adminTypes';
import { ROLE_LABELS } from './adminTypes';

const icons = {
  dashboard: LayoutDashboard,
  finance: ChartNoAxesCombined,
  payments: Banknote,
  orders: ShoppingBag,
  people: Users,
  audit: FileClock,
  security: ShieldCheck,
  settings: Settings2,
  support: MessageCircle,
  catalogue: PackageCheck,
  campaigns: Megaphone,
  inventory: Boxes,
  movements: Activity,
  shipments: PackagePlus,
  courier: Truck,
  seller: Store,
  products: BriefcaseBusiness,
  statements: ClipboardList,
};

interface AdminShellProps {
  role: AdminRole;
  name: string;
  email: string;
  navigation: WorkspaceNavItem[];
  activePage: string;
  onNavigate: (pageId: string) => void;
  onLogout: () => void;
  children: ReactNode;
}

export function AdminShell({ role, name, email, navigation, activePage, onNavigate, onLogout, children }: AdminShellProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const groups = [...new Set(navigation.map((item) => item.group))];
  const selectedPage = navigation.find((item) => item.id === activePage) ?? navigation[0];

  const selectPage = (pageId: string) => {
    onNavigate(pageId);
    setMobileNavOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#f4f6fb] text-slate-900 lg:flex">
      {mobileNavOpen && <button type="button" aria-label="Fermer le menu" onClick={() => setMobileNavOpen(false)} className="fixed inset-0 z-40 bg-slate-950/45 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[282px] flex-col border-r border-slate-200 bg-white transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${mobileNavOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-[76px] items-center justify-between border-b border-slate-100 px-5">
          <a href="/admin" className="flex items-center gap-3" aria-label="Portail de connexion Lorena">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#f4be38] text-lg font-black text-slate-950">L</span>
            <span><strong className="block text-sm font-extrabold tracking-tight">LORENA</strong><small className="text-[10px] font-bold uppercase tracking-[.17em] text-slate-400">Espace équipe</small></span>
          </a>
          <button type="button" onClick={() => setMobileNavOpen(false)} aria-label="Fermer le menu" className="rounded-lg p-2 text-slate-500 lg:hidden"><X size={18} /></button>
        </div>

        <div className="border-b border-slate-100 px-5 py-4">
          <p className="text-[10px] font-extrabold uppercase tracking-[.15em] text-slate-400">Espace connecté</p>
          <p className="mt-1 truncate text-sm font-extrabold">{ROLE_LABELS[role]}</p>
          {role === 'admin' && <span className="mt-2 inline-flex rounded-full bg-indigo-50 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wide text-indigo-700">Accès à tous les modules</span>}
        </div>

        <nav aria-label="Navigation du tableau de bord" className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
          {groups.map((group) => (
            <div key={group} className="mb-5">
              <p className="px-3 pb-2 text-[10px] font-extrabold uppercase tracking-[.15em] text-slate-400">{group}</p>
              <div className="space-y-1">
                {navigation.filter((item) => item.group === group).map((item) => {
                  const Icon = icons[item.icon as keyof typeof icons] ?? ClipboardList;
                  const active = item.id === activePage;
                  return (
                    <button key={item.id} type="button" onClick={() => selectPage(item.id)} aria-current={active ? 'page' : undefined} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-bold transition ${active ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-indigo-50 hover:text-indigo-700'}`}>
                      <Icon size={16} className={active ? 'text-[#f4be38]' : 'text-slate-400'} />
                      <span className="min-w-0 flex-1 truncate">{item.label}</span>
                      {active && <ChevronRight size={14} />}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-slate-100 p-4">
          <div className="mb-3 flex min-w-0 items-center gap-3 rounded-xl bg-slate-50 p-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-indigo-100 text-xs font-extrabold text-indigo-800">{name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</span>
            <span className="min-w-0 flex-1"><span className="block truncate text-[11px] font-extrabold">{name}</span><span className="block truncate text-[10px] text-slate-500">{email}</span></span>
          </div>
          <button type="button" onClick={onLogout} className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-bold text-slate-500 transition hover:bg-rose-50 hover:text-rose-700"><span className="inline-flex items-center gap-2"><LogOut size={15} /> Déconnexion</span><ArrowLeft size={14} /></button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl sm:px-7 lg:px-10">
          <div className="flex min-w-0 items-center gap-3">
            <button type="button" onClick={() => setMobileNavOpen(true)} aria-label="Ouvrir la navigation" className="rounded-xl border border-slate-200 p-2 text-slate-600 lg:hidden"><Menu size={18} /></button>
            <div className="min-w-0"><p className="truncate text-[10px] font-bold uppercase tracking-[.15em] text-slate-400">Lorena Market / {selectedPage?.group}</p><h1 className="truncate text-base font-extrabold sm:text-lg">{selectedPage?.label}</h1></div>
          </div>
          <div className="ml-3 flex shrink-0 items-center gap-2 sm:gap-4"><span className="hidden items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[10px] font-extrabold text-amber-800 sm:inline-flex"><span className="h-1.5 w-1.5 rounded-full bg-amber-500" />Prototype local</span><a href="/" className="hidden text-[11px] font-bold text-slate-500 hover:text-indigo-700 md:inline-flex">Voir la boutique</a><button type="button" onClick={() => setMobileNavOpen((open) => !open)} className="grid h-9 w-9 place-items-center rounded-full bg-slate-900 text-xs font-extrabold text-white" aria-label="Ouvrir ou fermer le menu">{name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</button></div>
        </header>
        <main className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
          <div role="note" className="mb-6 flex gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/80 p-4 text-xs leading-5 text-indigo-950"><ShieldCheck size={17} className="mt-0.5 shrink-0 text-indigo-600" /><p><strong>Mode démonstration.</strong> Les changements réalisés ici restent dans ce navigateur. Aucun compte, paiement, stock ou commande n’est envoyé au serveur.</p></div>
          {children}
          <footer className="mt-10 border-t border-slate-200 pt-5 text-center text-[10px] font-medium text-slate-400">Lorena Market · espace de travail en préparation</footer>
        </main>
      </div>
    </div>
  );
}
