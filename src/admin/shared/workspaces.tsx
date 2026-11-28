import type { ReactNode } from 'react';
import type { AdminRole, WorkspaceNavItem } from './adminTypes';
import { AdministrationDashboard } from '../comptable et administration/dashboard';
import { AccountantDashboard } from '../comptable et administration/accountantDashboard';
import { FinancePage } from '../comptable et administration/finance';
import { AccountantOrdersPage, AdministrationOrdersPage } from '../comptable et administration/orders';
import { SettlementsPage } from '../comptable et administration/settlements';
import { TeamAccessPage } from '../comptable et administration/teamAccess';
import { PermissionsPage } from '../comptable et administration/permissions';
import { AccountantAuditPage, AuditPage } from '../comptable et administration/audit';
import { SecurityPage } from '../comptable et administration/security';
import { SettingsPage } from '../comptable et administration/settings';
import { PaymentsPage } from '../comptable et administration/payments';
import { AdvisorDashboard } from '../conseillier client et gestionnaire de cathalogue/dashboard';
import { SupportPage } from '../conseillier client et gestionnaire de cathalogue/support';
import { AssistedOrdersPage } from '../conseillier client et gestionnaire de cathalogue/assistedOrders';
import { CatalogueModerationPage } from '../conseillier client et gestionnaire de cathalogue/catalogueModeration';
import { CampaignCreatePage, CampaignsPage } from '../conseillier client et gestionnaire de cathalogue/campaigns';
import { ReviewsReturnsPage } from '../conseillier client et gestionnaire de cathalogue/reviewsReturns';
import { LogisticsDashboard } from '../responsable logistique et gestionnaire de stock/dashboard';
import { InventoryPage } from '../responsable logistique et gestionnaire de stock/inventory';
import { StockMovementsPage } from '../responsable logistique et gestionnaire de stock/stockMovements';
import { ShipmentsPage } from '../responsable logistique et gestionnaire de stock/shipments';
import { ReturnsAndSellersPage } from '../responsable logistique et gestionnaire de stock/returnsAndSellers';
import { PartnerVendorsPage } from '../responsable logistique et gestionnaire de stock/vendors';
import { CourierDashboard } from '../livreur/dashboard';
import { CourierRoutePage } from '../livreur/route';
import { DeliveryProofPage } from '../livreur/deliveryProof';
import { CashCollectionPage } from '../livreur/cashCollection';
import { SellerDashboard } from '../vendeur/dashboard';
import { SellerProductsPage } from '../vendeur/products';
import { SellerProductFormPage } from '../vendeur/productForm';
import { SellerOrdersPage } from '../vendeur/orders';
import { SellerStockPage } from '../vendeur/stock';
import { SellerStatementsPage } from '../vendeur/statements';
import { SellerApplicationPage, SellerDisputesPage, SellerMarketplaceTermsPage, SellerStorePage } from '../vendeur/marketplace';
import { ContentManagementPage } from '../comptable et administration/content';
import { ReportsPage } from '../comptable et administration/reports';

export interface WorkspacePage extends WorkspaceNavItem {
  render: (onNavigate: (pageId: string) => void) => ReactNode;
}

const dashboard = (id: string, label: string, group: string, render: (onNavigate: (pageId: string) => void) => ReactNode): WorkspacePage => ({ id, label, group, icon: 'dashboard', render });
const page = (id: string, label: string, group: string, icon: string, render: () => ReactNode): WorkspacePage => ({ id, label, group, icon, render: () => render() });

const allPages: WorkspacePage[] = [
  dashboard('admin-home', 'Vue générale', 'Pilotage', (onNavigate) => <AdministrationDashboard onNavigate={onNavigate} />),
  dashboard('accountant-home', 'Vue générale', 'Pilotage', (onNavigate) => <AccountantDashboard onNavigate={onNavigate} />),
  page('finance', 'Trésorerie & rapprochements', 'Comptabilité', 'finance', () => <FinancePage />),
  page('payments', 'Paiements & remboursements', 'Comptabilité', 'payments', () => <PaymentsPage />),
  page('settlements', 'Reversements vendeurs', 'Comptabilité', 'finance', () => <SettlementsPage />),
  page('orders', 'Commandes', 'Commandes', 'orders', () => <AdministrationOrdersPage />),
  page('accountant-orders', 'Commandes · consultation', 'Commandes', 'orders', () => <AccountantOrdersPage />),
  page('team', 'Collaborateurs & accès', 'Administration', 'people', () => <TeamAccessPage />),
  page('permissions', 'Rôles & permissions', 'Administration', 'security', () => <PermissionsPage />),
  page('audit', 'Journal d’audit', 'Administration', 'audit', () => <AuditPage />),
  page('accountant-audit', 'Journal d’audit · lecture', 'Administration', 'audit', () => <AccountantAuditPage />),
  page('security', 'Sécurité & incidents', 'Administration', 'security', () => <SecurityPage />),
  page('settings', 'Paramètres généraux', 'Administration', 'settings', () => <SettingsPage />),
  page('admin-content', 'Contenus de la boutique', 'Contenus', 'campaigns', () => <ContentManagementPage />),
  page('admin-reports', 'Rapports & exports', 'Pilotage', 'finance', () => <ReportsPage />),

  dashboard('advisor-home', 'Vue générale', 'Pilotage', (onNavigate) => <AdvisorDashboard onNavigate={onNavigate} />),
  page('support', 'Support client', 'Service client', 'support', () => <SupportPage />),
  page('assisted-orders', 'Commandes assistées', 'Service client', 'orders', () => <AssistedOrdersPage />),
  page('catalogue', 'Modération catalogue', 'Catalogue', 'catalogue', () => <CatalogueModerationPage />),
  page('campaigns', 'Campagnes & promotions', 'Catalogue', 'campaigns', () => <CampaignsPage />),
  page('campaign-create', 'Créer une campagne', 'Catalogue', 'campaigns', () => <CampaignCreatePage />),
  page('reviews-returns', 'Retours, garanties & avis', 'Service client', 'orders', () => <ReviewsReturnsPage />),

  dashboard('logistics-home', 'Vue générale', 'Pilotage', (onNavigate) => <LogisticsDashboard onNavigate={onNavigate} />),
  page('inventory', 'Inventaire & alertes', 'Stocks', 'inventory', () => <InventoryPage />),
  page('movements', 'Mouvements de stock', 'Stocks', 'movements', () => <StockMovementsPage />),
  page('shipments', 'Préparation & expéditions', 'Logistique', 'shipments', () => <ShipmentsPage />),
  page('returns-logistics', 'Retours logistiques', 'Logistique', 'orders', () => <ReturnsAndSellersPage />),
  page('partner-sellers', 'Vendeurs partenaires', 'Partenaires', 'seller', () => <PartnerVendorsPage />),

  dashboard('courier-home', 'Ma tournée du jour', 'Pilotage', (onNavigate) => <CourierDashboard onNavigate={onNavigate} />),
  page('route', 'Ma tournée', 'Livraisons', 'courier', () => <CourierRoutePage />),
  page('proof', 'Confirmer une remise', 'Livraisons', 'orders', () => <DeliveryProofPage />),
  page('cash', 'Encaissements & caisse', 'Caisse', 'payments', () => <CashCollectionPage />),

  dashboard('seller-home', 'Vue générale', 'Pilotage', (onNavigate) => <SellerDashboard onNavigate={onNavigate} />),
  page('seller-products', 'Mes produits', 'Ma boutique', 'products', () => <SellerProductsPage />),
  page('seller-create', 'Créer une fiche produit', 'Ma boutique', 'products', () => <SellerProductFormPage />),
  page('seller-orders', 'Mes sous-commandes', 'Ventes', 'orders', () => <SellerOrdersPage />),
  page('seller-stock', 'Mon stock', 'Ma boutique', 'inventory', () => <SellerStockPage />),
  page('seller-store', 'Boutique publique', 'Ma boutique', 'seller', () => <SellerStorePage />),
  page('seller-application', 'Adhésion & contrat', 'Compte vendeur', 'audit', () => <SellerApplicationPage />),
  page('seller-marketplace', 'Conditions & panier', 'Ventes', 'orders', () => <SellerMarketplaceTermsPage />),
  page('seller-statements', 'Relevés & reversements', 'Finance vendeur', 'statements', () => <SellerStatementsPage />),
  page('seller-disputes', 'Litiges & statut', 'Compte vendeur', 'security', () => <SellerDisputesPage />),
];

const pageIdsByRole: Record<AdminRole, string[]> = {
  admin: allPages.map((item) => item.id),
  accountant: ['accountant-home', 'finance', 'payments', 'settlements', 'accountant-orders', 'accountant-audit'],
  advisor: ['advisor-home', 'support', 'assisted-orders', 'catalogue', 'campaigns', 'campaign-create', 'reviews-returns'],
  logistics: ['logistics-home', 'inventory', 'movements', 'shipments', 'returns-logistics', 'partner-sellers'],
  courier: ['courier-home', 'route', 'proof', 'cash'],
  seller: ['seller-home', 'seller-application', 'seller-store', 'seller-products', 'seller-create', 'seller-stock', 'seller-orders', 'seller-marketplace', 'seller-statements', 'seller-disputes'],
};

export function getWorkspacePages(role: AdminRole): WorkspacePage[] {
  const allowed = new Set(pageIdsByRole[role]);
  return allPages.filter((item) => allowed.has(item.id));
}

export function getWorkspacePage(role: AdminRole, pageId: string): WorkspacePage | undefined {
  return getWorkspacePages(role).find((item) => item.id === pageId);
}

export function getWorkspaceHomeId(role: AdminRole): string {
  return pageIdsByRole[role][0];
}
