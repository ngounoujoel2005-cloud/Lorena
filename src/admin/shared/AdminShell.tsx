import { useEffect, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import {
  Activity,
  ArrowLeft,
  Banknote,
  Bell,
  Boxes,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  Database,
  FileClock,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Megaphone,
  MessageCircle,
  PackageCheck,
  PackagePlus,
  Search,
  Settings2,
  ShieldCheck,
  ShoppingBag,
  Store,
  Tags,
  UserRound,
  Truck,
  Users,
  Phone,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import type { AdminRole, AdminSession, WorkspaceNavItem } from './adminTypes';
import { ROLE_LABELS } from './adminTypes';
import { updateMarketplaceDemo, useMarketplaceDemo } from './marketplaceDemoStore';
import { useSellerPortal } from '../vendeur/sellerPortalStore';
import { useAdminDemo } from '../comptable et administration/adminDemoStore';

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
  approvals: Store,
  marketing: Megaphone,
  tags: Tags,
  shipments: PackagePlus,
  courier: Truck,
  seller: Store,
  products: BriefcaseBusiness,
  statements: ClipboardList,
  backup: Database,
};

const advisorSearchEntries = [
  { title: 'Commande LM-2408 · Aïcha M.', detail: 'Commande assistée · CMD-A-030', pageId: 'assisted-orders' },
  { title: 'Client Aïcha M. · +237 6 77 12 34 56', detail: 'Historique client', pageId: 'assisted-orders' },
  { title: 'Ticket SAV-118 · Paul M.', detail: 'Produit endommagé · urgent', pageId: 'support' },
  { title: 'Reçu REC-207 · virement', detail: 'Validation de paiement', pageId: 'receipts' },
  { title: 'Colis COL-2408 · LM-2408', detail: 'Livraison en cours · Douala', pageId: 'advisor-deliveries' },
  { title: 'SKU INF-N40-256 · Infinix Note 40', detail: 'Catalogue produits', pageId: 'catalogue' },
  { title: 'SKU TWS-PRO-BK · Écouteurs TWS Pro', detail: 'Catalogue produits', pageId: 'catalogue' },
];

const advisorNotifications = [
  { title: '2 reçus attendent une validation', time: 'À l’instant', pageId: 'receipts' },
  { title: 'Ticket urgent SAV-118 à traiter', time: 'Il y a 5 min', pageId: 'support' },
  { title: 'Livraison COL-2405 reportée', time: 'Il y a 18 min', pageId: 'advisor-deliveries' },
];

interface AdminShellProps {
  role: AdminRole;
  name: string;
  email: string;
  phone: string;
  address: string;
  navigation: WorkspaceNavItem[];
  activePage: string;
  onNavigate: (pageId: string) => void;
  onLogout: () => void;
  onProfileSave: (
    profile: Pick<AdminSession, 'name' | 'email' | 'phone' | 'address'>,
    currentPassword: string,
    newPassword: string,
  ) => { ok: boolean; message?: string };
  children: ReactNode;
}

interface ProfileDialogProps {
  name: string;
  email: string;
  phone: string;
  address: string;
  onClose: () => void;
  onSave: AdminShellProps['onProfileSave'];
}

function ProfileDialog({ name, email, phone, address, onClose, onSave }: ProfileDialogProps) {
  const [profile, setProfile] = useState({ name, email, phone, address });
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (newPassword && newPassword !== confirmPassword) {
      setError('La confirmation du nouveau mot de passe ne correspond pas.');
      return;
    }
    const result = onSave(profile, currentPassword, newPassword);
    if (result.ok) {
      onClose();
      return;
    }
    setError(result.message ?? 'Impossible d’enregistrer les modifications.');
  };

  const inputClass = 'mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-indigo-400';

  return <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }} className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/55 p-3 sm:p-5">
    <section role="dialog" aria-modal="true" aria-labelledby="admin-profile-title" className="max-h-[94vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7">
      <div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600">Compte de démonstration</p><h2 id="admin-profile-title" className="mt-1 text-xl font-black">Gérer mon profil</h2><p className="mt-1 text-[10px] text-slate-500">Modifications conservées localement dans ce navigateur.</p></div><button type="button" onClick={onClose} aria-label="Fermer" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={18} /></button></div>
      <form onSubmit={submit} className="mt-5 space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-[10px] font-bold text-slate-600 sm:col-span-2"><UserRound size={13} className="mr-1 inline" />Nom complet<input required value={profile.name} onChange={(event) => setProfile((current) => ({ ...current, name: event.target.value }))} className={inputClass} /></label>
          <label className="text-[10px] font-bold text-slate-600"><Mail size={13} className="mr-1 inline" />Adresse e-mail<input required type="email" autoComplete="email" value={profile.email} onChange={(event) => setProfile((current) => ({ ...current, email: event.target.value }))} className={inputClass} /></label>
          <label className="text-[10px] font-bold text-slate-600"><Phone size={13} className="mr-1 inline" />Téléphone<input type="tel" value={profile.phone} onChange={(event) => setProfile((current) => ({ ...current, phone: event.target.value }))} className={inputClass} /></label>
          <label className="text-[10px] font-bold text-slate-600 sm:col-span-2"><MapPin size={13} className="mr-1 inline" />Adresse<input value={profile.address} onChange={(event) => setProfile((current) => ({ ...current, address: event.target.value }))} className={inputClass} /></label>
        </div>
        <div className="rounded-xl border border-slate-200 p-4">
          <h3 className="text-xs font-extrabold"><LockKeyhole size={14} className="mr-1.5 inline text-indigo-600" />Modifier le mot de passe</h3>
          <p className="mt-1 text-[9px] text-slate-500">Laissez ces champs vides pour conserver le mot de passe actuel.</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="text-[10px] font-bold text-slate-600 sm:col-span-2">Mot de passe actuel<input type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required={Boolean(newPassword)} className={inputClass} /></label>
            <label className="text-[10px] font-bold text-slate-600">Nouveau mot de passe<input type="password" autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} minLength={8} className={inputClass} /></label>
            <label className="text-[10px] font-bold text-slate-600">Confirmer le nouveau mot de passe<input type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required={Boolean(newPassword)} minLength={8} className={inputClass} /></label>
          </div>
        </div>
        {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-[10px] font-semibold text-rose-700">{error}</p>}
        <div className="flex justify-end gap-2"><button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold">Annuler</button><button type="submit" className="rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white">Enregistrer les modifications</button></div>
      </form>
    </section>
  </div>;
}

export function AdminShell({ role, name, email, phone, address, navigation, activePage, onNavigate, onLogout, onProfileSave, children }: AdminShellProps) {
  const { deliveries, orders, products, couriers, cashEntries } = useMarketplaceDemo();
  const adminDemo = useAdminDemo();
  const sellerPortal = useSellerPortal();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<string[]>(() => {
    const activeGroup = navigation.find((item) => item.id === activePage)?.group;
    return activeGroup ? [activeGroup] : [];
  });
  const [globalSearch, setGlobalSearch] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(typeof navigator === 'undefined' || navigator.onLine);
  useEffect(() => {
    const updateNetwork = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', updateNetwork);
    window.addEventListener('offline', updateNetwork);
    return () => {
      window.removeEventListener('online', updateNetwork);
      window.removeEventListener('offline', updateNetwork);
    };
  }, []);
  const advisorSearchResults = role === 'advisor' && globalSearch.trim()
    ? advisorSearchEntries.filter((entry) => `${entry.title} ${entry.detail}`.toLocaleLowerCase('fr').includes(globalSearch.trim().toLocaleLowerCase('fr'))).slice(0, 5)
    : [];
  const logisticsSearchEntries = [
    ...orders.map((order) => ({ title: `Commande ${order.id} · ${order.customer}`, detail: `${order.zone} · ${order.status} · ${order.courier}`, pageId: 'dispatch' })),
    ...deliveries.map((delivery) => ({ title: `Colis ${delivery.id} · ${delivery.orderId}`, detail: `${delivery.customer} · ${delivery.zone} · ${delivery.courier}`, pageId: 'shipments' })),
    ...products.map((product) => ({ title: `SKU ${product.sku} · ${product.name}`, detail: `${product.seller} · stock ${product.stock} · ${product.status}`, pageId: 'inventory' })),
    ...[...new Set(deliveries.map((delivery) => delivery.courier).filter((courier) => courier !== 'Non assigné'))].map((courier) => ({ title: `Livreur ${courier}`, detail: 'Profil et tournées de livraison', pageId: 'couriers' })),
  ];
  const logisticsSearchResults = role === 'logistics' && globalSearch.trim()
    ? logisticsSearchEntries.filter((entry) => `${entry.title} ${entry.detail}`.toLocaleLowerCase('fr').includes(globalSearch.trim().toLocaleLowerCase('fr'))).slice(0, 6)
    : [];
  const sellerSearchEntries = [
    ...orders.filter((order) => order.lines.some((line) => line.seller === sellerPortal.store.name)).map((order) => ({ title: `Sous-commande ${order.id} · ${order.customer}`, detail: `${order.zone} · ${order.lines.filter((line) => line.seller === sellerPortal.store.name).length} ligne(s) vendeur`, pageId: 'seller-orders' })),
    ...products.filter((product) => product.seller === sellerPortal.store.name).map((product) => ({ title: `SKU ${product.sku} · ${product.name}`, detail: `${product.status} · stock ${product.stock}`, pageId: 'seller-products' })),
  ];
  const sellerSearchResults = role === 'seller' && globalSearch.trim()
    ? sellerSearchEntries.filter((entry) => `${entry.title} ${entry.detail}`.toLocaleLowerCase('fr').includes(globalSearch.trim().toLocaleLowerCase('fr'))).slice(0, 6)
    : [];
  const adminSearchEntries = [
    ...adminDemo.users.map((user) => ({ title: `${user.name} · ${user.email}`, detail: `${user.id} · ${user.role} · ${user.status}`, pageId: 'team' })),
    ...adminDemo.storeApplications.map((application) => ({ title: `Boutique ${application.storeName} · ${application.id}`, detail: `${application.owner} · ${application.status}`, pageId: 'store-approvals' })),
    ...adminDemo.transactions.map((transaction) => ({ title: `Transaction ${transaction.id} · ${transaction.orderId}`, detail: `${transaction.payer} · ${transaction.seller} · ${transaction.channel}`, pageId: 'finance' })),
    ...orders.map((order) => ({ title: `Commande ${order.id} · ${order.customer}`, detail: `${order.zone} · ${order.status} · ${order.payment}`, pageId: 'orders' })),
    ...products.map((product) => ({ title: `Produit ${product.sku} · ${product.name}`, detail: `${product.seller} · ${product.status}`, pageId: 'catalog-ads' })),
  ];
  const adminSearchResults = (role === 'admin' || role === 'accountant') && globalSearch.trim()
    ? adminSearchEntries.filter((entry) => navigation.some((item) => item.id === entry.pageId) && `${entry.title} ${entry.detail}`.toLocaleLowerCase('fr').includes(globalSearch.trim().toLocaleLowerCase('fr'))).slice(0, 6)
    : [];
  const searchResults = role === 'logistics' ? logisticsSearchResults : role === 'seller' ? sellerSearchResults : role === 'admin' || role === 'accountant' ? adminSearchResults : advisorSearchResults;
  const logisticsNotifications = [
    { title: `${products.filter((product) => product.stock <= 5).length} produit(s) en stock critique ou en rupture`, time: 'Stock partagé', pageId: 'inventory' },
    { title: `${orders.filter((order) => order.multiVendor && order.status !== 'Expédiée' && order.status !== 'Livrée').length} colis multi-vendeurs à consolider`, time: 'Préparation', pageId: 'shipments' },
    { title: `${products.filter((product) => product.status === 'En attente').length} produit(s) en attente de validation`, time: 'Modération catalogue', pageId: 'vendor-moderation' },
  ];
  const sellerProducts = products.filter((product) => product.seller === sellerPortal.store.name);
  const sellerOrders = orders.filter((order) => order.lines.some((line) => line.seller === sellerPortal.store.name));
  const sellerNotifications = [
    ...(!sellerPortal.contractAccepted ? [{ title: `Le contrat ${sellerPortal.currentContractVersion} doit être lu et accepté`, time: 'Contrat vendeur', pageId: 'seller-application' }] : []),
    ...(sellerPortal.store.status === 'Suspendue' ? [{ title: `Boutique suspendue · ${sellerPortal.store.statusReason || 'motif à consulter'}`, time: 'Statut vendeur', pageId: 'seller-disputes' }] : []),
    { title: `${sellerOrders.filter((order) => !['Livrée', 'Expédiée'].includes(sellerPortal.subOrderStatuses[order.id] ?? order.status)).length} sous-commande(s) à traiter`, time: 'Commandes vendeur', pageId: 'seller-orders' },
    { title: `${sellerProducts.filter((product) => product.status === 'En attente').length} produit(s) en attente · ${sellerProducts.filter((product) => product.status === 'Modifications demandées').length} correction(s)`, time: 'Modération catalogue', pageId: 'seller-products' },
    { title: `${sellerProducts.filter((product) => product.status === 'Publié').length} produit(s) approuvé(s) et visibles`, time: 'Catalogue vendeur', pageId: 'seller-products' },
    { title: `${sellerProducts.filter((product) => product.status === 'Rejeté').length} rejet(s) de modération`, time: 'Catalogue vendeur', pageId: 'seller-products' },
    { title: `${sellerPortal.returns.filter((item) => item.status === 'Réponse attendue').length} retour(s) nécessitent une réponse`, time: 'Retours & litiges', pageId: 'seller-shipments' },
    { title: 'Reversement REV-041 effectué · 187 500 FCFA', time: 'Finance vendeur', pageId: 'seller-statements' },
  ];
  const adminNotifications = [
    { title: `${adminDemo.storeApplications.filter((item) => item.status === 'En attente de vérification').length} dossier(s) boutique à vérifier`, time: 'Validation vendeurs', pageId: 'store-approvals' },
    { title: `${adminDemo.transactions.filter((item) => item.status === 'Écart détecté').length} écart(s) de paiement détecté(s)`, time: 'Rapprochement', pageId: 'finance' },
    { title: `${adminDemo.payouts.filter((item) => item.status === 'À valider').length} reversement(s) vendeur à approuver`, time: 'Clôture hebdomadaire', pageId: 'settlements' },
  ];
  const accountantNotifications = [
    { title: `${adminDemo.transactions.filter((item) => item.status === 'En attente').length} transaction(s) en attente`, time: 'Rapprochement', pageId: 'finance' },
    { title: `${adminDemo.transactions.filter((item) => item.status === 'Écart détecté').length} anomalie(s) COD à vérifier`, time: 'Caisse livreurs', pageId: 'finance' },
    { title: `${adminDemo.payouts.filter((item) => item.status === 'À valider').length} reversement(s) à contrôler`, time: 'Clôture hebdomadaire', pageId: 'settlements' },
  ];
  const activeNotifications = role === 'admin' ? adminNotifications : role === 'accountant' ? accountantNotifications : role === 'logistics' ? logisticsNotifications : role === 'seller' ? sellerNotifications : advisorNotifications;
  const sellerActionCount = sellerOrders.filter((order) => !['Expédiée', 'Livrée'].includes(order.status)).length + sellerProducts.filter((product) => ['En attente', 'Modifications demandées'].includes(product.status)).length + Number(!sellerPortal.contractAccepted);
  const activeCourier = couriers.find((courier) => courier.id === 'LIV-014') ?? couriers[0];
  const courierOpenDeliveries = deliveries.filter((delivery) => delivery.courier === activeCourier?.name && !['Livrée', 'Échec / reportée'].includes(delivery.status)).length;
  const courierCashOnHand = cashEntries.filter((entry) => entry.status === 'En main').reduce((total, entry) => total + entry.amount, 0);
  const financeAdminPages = new Set(['accountant-home', 'finance', 'payments', 'settlements', 'accountant-orders']);
  const analyticsAdminPages = new Set(['admin-home', 'audit', 'accountant-audit', 'admin-reports']);
  const adminGroups: Record<string, string> = {
    'admin-home': 'Tableau de bord',
    team: 'Gouvernance & boutiques',
    'store-approvals': 'Gouvernance & boutiques',
    'partner-sellers': 'Gouvernance & boutiques',
    'catalog-ads': 'Catalogue & marketing',
    campaigns: 'Catalogue & marketing',
    inventory: 'Catalogue & marketing',
    movements: 'Catalogue & marketing',
    'returns-logistics': 'Catalogue & marketing',
    'reviews-returns': 'Catalogue & marketing',
    'admin-content': 'Catalogue & marketing',
    'data-tools': 'Catalogue & marketing',
    security: 'Gouvernance & boutiques',
    settings: 'Gouvernance & boutiques',
    orders: 'Ventes & service client',
    'assisted-orders': 'Ventes & service client',
    support: 'Ventes & service client',
    receipts: 'Ventes & service client',
    'advisor-deliveries': 'Logistique & livreurs',
    dispatch: 'Logistique & livreurs',
    shipments: 'Logistique & livreurs',
    couriers: 'Logistique & livreurs',
    'delivery-zones': 'Logistique & livreurs',
    cash: 'Logistique & livreurs',
    'courier-history': 'Logistique & livreurs',
    finance: 'Finance & comptabilité',
    payments: 'Finance & comptabilité',
    settlements: 'Finance & comptabilité',
    audit: 'Analytique & audit',
    'admin-reports': 'Analytique & audit',
    'help-center': 'Centre d’aide',
  };
  const sidebarNavigation = role === 'admin'
    ? navigation.map((item) => ({ ...item, group: adminGroups[item.id] ?? item.group }))
    : role === 'accountant'
      ? navigation.map((item) => ({ ...item, group: item.id === 'help-center' ? 'Centre d’aide' : analyticsAdminPages.has(item.id) ? 'Analytique & Audit' : financeAdminPages.has(item.id) ? 'Finance & Comptabilité' : 'Gouvernance & Catalogue' }))
      : navigation;
  const groups = [...new Set(sidebarNavigation.map((item) => item.group))];
  const currentNavigationGroup = sidebarNavigation.find((item) => item.id === activePage)?.group;
  const selectedPage = sidebarNavigation.find((item) => item.id === activePage) ?? sidebarNavigation[0];

  const selectPage = (pageId: string) => {
    const group = sidebarNavigation.find((item) => item.id === pageId)?.group;
    if (group) setExpandedGroups((current) => current.includes(group) ? current : [...current, group]);
    onNavigate(pageId);
    setMobileNavOpen(false);
  };

  useEffect(() => {
    if (currentNavigationGroup) setExpandedGroups((current) => current.includes(currentNavigationGroup) ? current : [...current, currentNavigationGroup]);
  }, [activePage, role, currentNavigationGroup]);

  if (role === 'courier') return <div className="min-h-screen bg-[#f2f5f9] text-slate-950">
    <header className="sticky top-0 z-30 border-b border-slate-300 bg-white shadow-sm">
      <div className="mx-auto max-w-5xl px-3 py-2.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5"><img src="/assets/aistudio/lorena-logo-noir-transparent.png" alt="Lorena Market" className="h-10 w-auto shrink-0 object-contain" /><div className="min-w-0"><p className="truncate text-[10px] font-black uppercase tracking-wider">Livraison Lorena</p><p className="truncate text-xs font-extrabold">{activeCourier?.name ?? name}</p></div></div>
          <div className="flex shrink-0 items-center gap-2"><button type="button" onClick={() => onNavigate('help-center')} aria-label="Ouvrir le centre d’aide" className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"><CircleHelp size={18} /></button><label><span className="sr-only">Statut de disponibilité</span><select aria-label="Statut de disponibilité" value={activeCourier?.status === 'En pause' ? 'En pause' : activeCourier?.status === 'En tournée' ? 'En tournée' : 'Disponible'} onChange={(event) => {
            if (!activeCourier) return;
            updateMarketplaceDemo((current) => ({ ...current, couriers: current.couriers.map((courier) => courier.id === activeCourier.id ? { ...courier, status: event.target.value as typeof courier.status } : courier) }));
          }} className={`min-h-11 rounded-xl border-2 px-2.5 text-[10px] font-black outline-none ${activeCourier?.status === 'En tournée' ? 'border-indigo-300 bg-indigo-50 text-indigo-900' : activeCourier?.status === 'En pause' ? 'border-amber-300 bg-amber-50 text-amber-950' : 'border-emerald-300 bg-emerald-50 text-emerald-950'}`}><option>Disponible</option><option>En tournée</option><option>En pause</option></select></label><div className="relative"><button type="button" onClick={() => setProfileOpen((open) => !open)} aria-label="Menu du profil livreur" aria-expanded={profileOpen} className="grid h-10 w-10 place-items-center rounded-full bg-slate-900 text-xs font-extrabold text-white">{name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</button>{profileOpen && <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-3 shadow-xl"><p className="truncate text-xs font-extrabold text-slate-900">{name}</p><p className="mt-1 truncate text-[10px] text-slate-500">{email}</p><button type="button" onClick={() => { setProfileOpen(false); setProfileDialogOpen(true); }} className="mt-3 w-full rounded-lg px-3 py-2 text-left text-[10px] font-bold text-indigo-700 hover:bg-indigo-50">Gérer mon profil</button><button type="button" onClick={onLogout} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-left text-[10px] font-bold text-slate-600 hover:bg-rose-50 hover:text-rose-700">Se déconnecter</button></div>}</div></div>
        </div>
        <div className="mt-2 flex items-center justify-between gap-1.5 text-[8px] font-bold sm:gap-2 sm:text-[9px]"><span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1.5 text-slate-700 sm:gap-1.5 sm:px-2.5"><PackageCheck size={12} />{courierOpenDeliveries} colis restants</span><span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-1.5 text-amber-950 sm:gap-1.5 sm:px-2.5"><Banknote size={12} />{new Intl.NumberFormat('fr-FR').format(courierCashOnHand)} FCFA en main</span><span aria-label={isOnline ? 'Synchronisé' : 'Hors connexion'} className={`inline-flex items-center gap-1 rounded-full px-2 py-1.5 ${isOnline ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-950'}`}>{isOnline ? <Wifi size={11} /> : <WifiOff size={11} />}{isOnline ? 'Sync' : 'Hors-ligne'}</span></div>
      </div>
    </header>
    {profileDialogOpen && <ProfileDialog name={name} email={email} phone={phone} address={address} onClose={() => setProfileDialogOpen(false)} onSave={onProfileSave} />}
    <div className="mx-auto min-h-[calc(100dvh-92px)] max-w-5xl lg:flex">
      <aside className="hidden w-52 shrink-0 border-r border-slate-200 bg-white p-3 lg:block"><p className="mb-2 px-3 pt-3 text-[9px] font-black uppercase tracking-widest text-slate-400">Ma tournée</p>{navigation.map((item) => { const Icon = icons[item.icon as keyof typeof icons] ?? ClipboardList; return <button key={item.id} type="button" onClick={() => onNavigate(item.id)} aria-current={activePage === item.id ? 'page' : undefined} className={`mb-1 flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-left text-xs font-extrabold ${activePage === item.id ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'}`}><Icon size={17} />{item.label}</button>; })}<div className="mt-6 border-t border-slate-100 pt-4"><p className="px-3 text-[10px] font-bold text-slate-500">{email}</p><button type="button" onClick={onLogout} className="mt-3 min-h-11 w-full rounded-xl border border-slate-200 text-xs font-bold text-slate-700">Déconnexion</button></div></aside>
      <main className="min-w-0 flex-1 px-3 pb-28 pt-4 sm:px-6 sm:pt-6 lg:px-8 lg:pb-10">{children}</main>
    </div>
    <nav aria-label="Navigation livreur" className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-300 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_rgba(15,23,42,.08)] backdrop-blur lg:hidden"><div className="mx-auto grid max-w-xl grid-cols-4 gap-1 px-2 pt-1.5">{navigation.map((item) => { const Icon = icons[item.icon as keyof typeof icons] ?? ClipboardList; const active = activePage === item.id; return <button key={item.id} type="button" onClick={() => onNavigate(item.id)} aria-current={active ? 'page' : undefined} className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[9px] font-black ${active ? 'text-indigo-900' : 'text-slate-500'}`}><Icon size={19} strokeWidth={active ? 2.8 : 2} /><span>{item.label}</span></button>; })}</div></nav>
  </div>;

  return (
    <div className="min-h-screen bg-[#f4f6fb] text-slate-900 lg:flex">
      {mobileNavOpen && <button type="button" aria-label="Fermer le menu" onClick={() => setMobileNavOpen(false)} className="fixed inset-0 z-40 bg-slate-950/45 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[282px] flex-col border-r border-slate-200 bg-white transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${mobileNavOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-[76px] items-center justify-between border-b border-slate-100 px-5">
          <a href="/admin" className="flex items-center gap-3" aria-label="Portail de connexion Lorena">
            <img src="/assets/aistudio/lorena-logo-noir-transparent.png" alt="Lorena Market" className="h-10 w-auto object-contain" />
            <span><strong className="block text-sm font-extrabold tracking-tight">Lorena Market</strong><small className="text-[10px] font-bold uppercase tracking-[.17em] text-slate-400">Espace équipe</small></span>
          </a>
          <button type="button" onClick={() => setMobileNavOpen(false)} aria-label="Fermer le menu" className="rounded-lg p-2 text-slate-500 lg:hidden"><X size={18} /></button>
        </div>

        <div className="border-b border-slate-100 px-5 py-4">
          <p className="text-[10px] font-extrabold uppercase tracking-[.15em] text-slate-400">Espace connecté</p>
          <p className="mt-1 truncate text-sm font-extrabold">{ROLE_LABELS[role]}</p>
          {role === 'admin' && <span className="mt-2 inline-flex rounded-full bg-indigo-50 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wide text-indigo-700">Accès à tous les modules</span>}
        </div>
        {role === 'seller' && <div className="border-b border-slate-100 px-4 py-4"><p className="block text-[9px] font-extrabold uppercase tracking-[.14em] text-slate-400">Boutique active</p><p className="mt-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-extrabold text-slate-800">{sellerPortal.store.name}</p><span className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[9px] font-extrabold ${sellerPortal.store.status === 'Active' ? 'bg-emerald-50 text-emerald-800' : sellerPortal.store.status === 'Suspendue' ? 'bg-rose-50 text-rose-800' : 'bg-amber-50 text-amber-800'}`}>{sellerPortal.store.status}</span></div>}

        <nav aria-label="Navigation du tableau de bord" className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
          {groups.map((group) => {
            const expanded = role !== 'admin' || expandedGroups.includes(group);
            return <div key={group} className="mb-2">
              <button type="button" disabled={role !== 'admin'} aria-expanded={expanded} onClick={() => setExpandedGroups((current) => current.includes(group) ? current.filter((item) => item !== group) : [...current, group])} className={`flex min-h-10 w-full items-center gap-2 rounded-xl px-3 text-left text-[10px] font-extrabold uppercase tracking-[.12em] ${expanded ? 'bg-slate-50 text-slate-500' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'} disabled:cursor-default`}>
                <span className="min-w-0 flex-1 truncate">{group}</span>
                {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </button>
              {expanded && <div className="mt-1 space-y-1">
                {sidebarNavigation.filter((item) => item.group === group).map((item) => {
                  const Icon = icons[item.icon as keyof typeof icons] ?? ClipboardList;
                  const active = item.id === activePage;
                  return (
                    <button key={item.id} type="button" onClick={() => selectPage(item.id)} aria-current={active ? 'page' : undefined} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-bold transition ${active ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-indigo-50 hover:text-indigo-700'}`}>
                      <Icon size={16} className={active ? 'text-[#f4be38]' : 'text-slate-400'} />
                      <span className="min-w-0 flex-1 truncate">{item.label}</span>
                      {role === 'seller' && item.id === 'seller-orders' && sellerActionCount > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-amber-100 px-1 text-[9px] font-black text-amber-800">{sellerActionCount}</span>}
                      {role === 'seller' && item.id === 'seller-shipments' && sellerPortal.returns.some((entry) => entry.status === 'Réponse attendue') && <span className="h-2 w-2 rounded-full bg-rose-500" />}
                      {active && <ChevronRight size={14} />}
                    </button>
                  );
                })}
              </div>}
            </div>;
          })}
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
        <header className="sticky top-0 z-30 flex min-h-[76px] flex-wrap items-center justify-between gap-y-2 border-b border-slate-200/80 bg-white/90 px-4 py-2 backdrop-blur-xl sm:h-[76px] sm:flex-nowrap sm:py-0 sm:px-7 lg:px-10">
          <div className="order-1 flex min-w-0 flex-1 items-center gap-3 sm:order-none sm:flex-none">
            <button type="button" onClick={() => setMobileNavOpen(true)} aria-label="Ouvrir la navigation" className="rounded-xl border border-slate-200 p-2 text-slate-600 lg:hidden"><Menu size={18} /></button>
            <div className="min-w-0"><p className="truncate text-[10px] font-bold uppercase tracking-[.15em] text-slate-400">Lorena Market / {selectedPage?.group}</p><h1 className="truncate text-base font-extrabold sm:text-lg">{selectedPage?.label}</h1></div>
          </div>
          {(role === 'admin' || role === 'accountant' || role === 'advisor' || role === 'logistics' || role === 'seller') && <div className="relative order-3 mx-0 w-full min-w-0 flex-none sm:order-none sm:mx-3 sm:w-auto sm:max-w-[420px] sm:flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={globalSearch} onChange={(event) => setGlobalSearch(event.target.value)} onKeyDown={(event) => { if (event.key === 'Escape') setGlobalSearch(''); }} placeholder={role === 'admin' || role === 'accountant' ? 'Utilisateur, boutique, transaction, commande, produit...' : role === 'logistics' ? 'Commande, colis, SKU, livreur, vendeur...' : role === 'seller' ? 'Sous-commande, produit, SKU...' : 'Commande, client, ticket, SKU...'} aria-label="Recherche globale" className="min-h-10 w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-8 pr-2 text-[9px] outline-none focus:border-indigo-400 sm:pl-9 sm:pr-3 sm:text-xs" />
            {globalSearch.trim() && <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">{searchResults.length ? searchResults.map((entry) => <button key={`${entry.pageId}-${entry.title}`} type="button" onClick={() => { onNavigate(entry.pageId); setGlobalSearch(''); }} className="block w-full border-b border-slate-100 px-4 py-3 text-left last:border-0 hover:bg-indigo-50"><span className="block truncate text-[10px] font-bold">{entry.title}</span><span className="mt-1 block truncate text-[9px] text-slate-500">{entry.detail}</span></button>) : <p className="p-4 text-[10px] text-slate-500">Aucun résultat dans les exemples de démonstration.</p>}</div>}
          </div>}
          <div className="order-2 ml-2 flex shrink-0 items-center gap-2 sm:order-none sm:gap-3">
            {(role === 'advisor' || role === 'logistics' || role === 'seller') && <label className="hidden lg:block"><span className="sr-only">Sélecteur de vue rapide</span><select aria-label="Vue rapide" value={activePage} onChange={(event) => onNavigate(event.target.value)} className="max-w-40 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[10px] font-bold text-slate-600">{navigation.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>}
            {(role === 'admin' || role === 'accountant' || role === 'advisor' || role === 'logistics' || role === 'seller') && <div className="relative"><button type="button" onClick={() => { setNotificationsOpen((open) => !open); setProfileOpen(false); }} aria-label={`Notifications : ${activeNotifications.length} éléments`} aria-expanded={notificationsOpen} className="relative rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"><Bell size={17} /><span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-rose-600 px-1 text-[8px] font-black text-white">{activeNotifications.length}</span></button>{notificationsOpen && <div className="fixed left-4 right-4 top-[calc(104px_+_env(safe-area-inset-top))] z-[70] max-h-[min(70dvh,calc(100dvh_-_120px_-_env(safe-area-inset-top)),28rem)] overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl sm:absolute sm:left-auto sm:right-0 sm:top-full sm:z-50 sm:mt-2 sm:max-h-[min(70vh,28rem)] sm:w-72"><div className="border-b border-slate-100 px-4 py-3"><p className="text-xs font-extrabold">Notifications</p><p className="mt-1 text-[9px] text-slate-400">Activité récente · démo</p></div>{activeNotifications.map((notification) => <button key={notification.title} type="button" onClick={() => { if (navigation.some((item) => item.id === notification.pageId)) onNavigate(notification.pageId); setNotificationsOpen(false); }} className="block w-full border-b border-slate-100 px-4 py-3 text-left last:border-0 hover:bg-slate-50"><span className="block text-[10px] font-bold">{notification.title}</span><span className="mt-1 block text-[9px] text-slate-400">{notification.time}</span></button>)}</div>}</div>}
            {role === 'admin' && <span className="hidden items-center rounded-full bg-indigo-50 px-2.5 py-1.5 text-[9px] font-extrabold text-indigo-700 sm:inline-flex">Administrateur connecté</span>}
            <span className="hidden items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[10px] font-extrabold text-amber-800 sm:inline-flex"><span className="h-1.5 w-1.5 rounded-full bg-amber-500" />Prototype local</span>
            <button type="button" onClick={() => onNavigate('help-center')} aria-label="Centre d’aide" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2 py-2 text-[10px] font-bold text-slate-600 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 sm:px-2.5"><CircleHelp size={15} /><span className="hidden sm:inline">Centre d’aide</span></button>
            <div className="relative"><button type="button" onClick={() => { setProfileOpen((open) => !open); setNotificationsOpen(false); }} aria-label="Menu du profil agent" aria-expanded={profileOpen} className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 p-1 pr-2 text-xs font-extrabold text-white"><span className="grid h-8 w-8 place-items-center rounded-full bg-indigo-600">{name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</span><ChevronDown size={13} className="hidden sm:block" /></button>{profileOpen && <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-3 shadow-xl"><p className="truncate text-xs font-extrabold text-slate-900">{name}</p><p className="mt-1 truncate text-[10px] text-slate-500">{email}</p><p className="mt-2 text-[9px] font-bold text-indigo-700">{ROLE_LABELS[role]}</p><button type="button" onClick={() => { setProfileOpen(false); setProfileDialogOpen(true); }} className="mt-3 w-full rounded-lg px-3 py-2 text-left text-[10px] font-bold text-indigo-700 hover:bg-indigo-50">Gérer mon profil</button><button type="button" onClick={onLogout} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-left text-[10px] font-bold text-slate-600 hover:bg-rose-50 hover:text-rose-700">Se déconnecter</button></div>}</div>
          </div>
        </header>
        <main className="mx-auto min-w-0 w-full max-w-[1600px] overflow-x-clip px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
          <div role="note" className="mb-6 flex gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/80 p-4 text-xs leading-5 text-indigo-950"><ShieldCheck size={17} className="mt-0.5 shrink-0 text-indigo-600" /><p><strong>Mode démonstration.</strong> {role === 'advisor' || role === 'logistics' || role === 'seller' ? 'Les données opérationnelles sont partagées entre les espaces concernés selon leur rôle; les boutiques vendeurs et les données privées client sont cloisonnées localement. Aucune donnée n’est envoyée à un serveur.' : 'Les changements réalisés ici restent dans ce navigateur. Aucun compte, paiement, stock ou commande n’est envoyé au serveur.'}</p></div>
          {children}
          <footer className="mt-10 border-t border-slate-200 pt-5 text-center">
            <p className="text-[10px] font-medium text-slate-400">Lorena Market · espace de travail en préparation</p>
            <p className="mt-2 text-[10px] font-medium text-slate-400">design by ngounou joel 682693232 / 658630460</p>
          </footer>
        </main>
      </div>
      {profileDialogOpen && <ProfileDialog name={name} email={email} phone={phone} address={address} onClose={() => setProfileDialogOpen(false)} onSave={onProfileSave} />}
    </div>
  );
}
