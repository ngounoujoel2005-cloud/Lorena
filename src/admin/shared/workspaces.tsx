import type { ReactNode } from 'react';
import type { AdminRole, AdminSession, WorkspaceNavItem } from './adminTypes';
import { AnalyticsDashboard } from '../comptable et administration/analyticsDashboard';
import { CatalogAdsPage } from '../comptable et administration/catalogAds';
import { AccountantDashboard } from '../comptable et administration/accountantDashboard';
import { PaymentReconciliationPage } from '../comptable et administration/paymentReconciliation';
import { StoreApprovalsPage } from '../comptable et administration/storeApprovals';
import { WeeklySettlementPage } from '../comptable et administration/weeklySettlement';
import { UsersRbacPage } from '../comptable et administration/usersRbac';
import { AccountantOrdersPage, AdministrationOrdersPage } from '../comptable et administration/orders';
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
import { CouriersPage } from '../responsable logistique et gestionnaire de stock/couriers';
import { DispatchPage } from '../responsable logistique et gestionnaire de stock/dispatch';
import { DeliveryZonesPage } from '../responsable logistique et gestionnaire de stock/deliveryZones';
import { InventoryPage } from '../responsable logistique et gestionnaire de stock/inventory';
import { StockMovementsPage } from '../responsable logistique et gestionnaire de stock/stockMovements';
import { ShipmentsPage } from '../responsable logistique et gestionnaire de stock/shipments';
import { ReturnsAndSellersPage } from '../responsable logistique et gestionnaire de stock/returnsAndSellers';
import { VendorModerationPage } from '../responsable logistique et gestionnaire de stock/vendorModeration';
import { PartnerVendorsPage } from '../responsable logistique et gestionnaire de stock/vendors';
import { CourierDashboard } from '../livreur/dashboard';
import { CashCollectionPage } from '../livreur/cashCollection';
import { CourierHistoryPage } from '../livreur/history';
import { SellerDashboard } from '../vendeur/dashboard';
import { SellerProductsPage } from '../vendeur/products';
import { SellerProductFormPage } from '../vendeur/productForm';
import { SellerOrdersPage } from '../vendeur/orders';
import { SellerStockPage } from '../vendeur/stock';
import { SellerStatementsPage } from '../vendeur/statements';
import { SellerDisputesPage, SellerMarketplaceTermsPage } from '../vendeur/marketplace';
import { SellerStoreProfilePage } from '../vendeur/storeProfile';
import { SellerContractPage } from '../vendeur/vendorContract';
import { SellerShipmentsReturnsPage } from '../vendeur/shipmentsReturns';
import { ContentManagementPage } from '../comptable et administration/content';
import { ReportsPage } from '../comptable et administration/reports';
import { ReceiptsPage } from '../conseillier client et gestionnaire de cathalogue/receipts';
import { DeliveriesPage } from '../conseillier client et gestionnaire de cathalogue/deliveries';
import { ImportBackupPage } from '../conseillier client et gestionnaire de cathalogue/importBackup';

export interface WorkspacePage extends WorkspaceNavItem {
  render: (onNavigate: (pageId: string) => void, session?: AdminSession) => ReactNode;
}

const dashboard = (id: string, label: string, group: string, render: (onNavigate: (pageId: string) => void, session?: AdminSession) => ReactNode): WorkspacePage => ({ id, label, group, icon: 'dashboard', render });
const page = (id: string, label: string, group: string, icon: string, render: (session?: AdminSession) => ReactNode): WorkspacePage => ({ id, label, group, icon, render: (_onNavigate, session) => render(session) });

const allPages: WorkspacePage[] = [
  dashboard('admin-home', 'Vue générale', 'Analytique & Audit', (onNavigate) => <AnalyticsDashboard onNavigate={onNavigate} />),
  dashboard('accountant-home', 'Vue générale', 'Finance & Comptabilité', (onNavigate) => <AccountantDashboard onNavigate={onNavigate} />),
  page('finance', 'Rapprochement des paiements', 'Finance & Comptabilité', 'finance', () => <PaymentReconciliationPage />),
  page('store-approvals', 'Validation des boutiques', 'Gouvernance & Catalogue', 'approvals', () => <StoreApprovalsPage />),
  page('catalog-ads', 'Catalogue, promotions & publicités', 'Gouvernance & Catalogue', 'marketing', () => <CatalogAdsPage />),
  page('payments', 'Paiements & remboursements', 'Finance & Comptabilité', 'payments', () => <PaymentsPage />),
  page('settlements', 'Clôture & reversements', 'Finance & Comptabilité', 'finance', () => <WeeklySettlementPage />),
  page('orders', 'Commandes', 'Gouvernance & Catalogue', 'orders', () => <AdministrationOrdersPage />),
  page('accountant-orders', 'Commandes · consultation', 'Finance & Comptabilité', 'orders', () => <AccountantOrdersPage />),
  page('team', 'Comptes & rôles', 'Gouvernance & Catalogue', 'people', (session) => <UsersRbacPage currentUserEmail={session?.email} />),
  page('permissions', 'Permissions par module', 'Gouvernance & Catalogue', 'security', () => <PermissionsPage />),
  page('audit', 'Audit, sessions & traçabilité', 'Analytique & Audit', 'audit', () => <AuditPage />),
  page('accountant-audit', 'Journal d’audit · lecture', 'Analytique & Audit', 'audit', () => <AccountantAuditPage />),
  page('security', 'Sécurité & incidents', 'Gouvernance & Catalogue', 'security', () => <SecurityPage />),
  page('settings', 'Paramètres généraux', 'Gouvernance & Catalogue', 'settings', () => <SettingsPage />),
  page('admin-content', 'Contenus & pages légales', 'Gouvernance & Catalogue', 'campaigns', () => <ContentManagementPage />),
  page('admin-reports', 'Rapports & exports', 'Analytique & Audit', 'finance', () => <ReportsPage />),

  dashboard('advisor-home', 'Vue générale', 'Pilotage', (onNavigate) => <AdvisorDashboard onNavigate={onNavigate} />),
  page('assisted-orders', 'Commandes assistées', 'Ventes', 'orders', () => <AssistedOrdersPage />),
  page('support', 'Messages & chat', 'Service client', 'support', () => <SupportPage />),
  page('receipts', 'Validation des reçus', 'Service client', 'payments', () => <ReceiptsPage />),
  page('advisor-deliveries', 'Livraisons & suivi', 'Logistique', 'shipments', () => <DeliveriesPage />),
  page('catalogue', 'Catalogue produits', 'Catalogue', 'catalogue', () => <CatalogueModerationPage />),
  page('campaigns', 'Promotions & bons', 'Marketing', 'campaigns', () => <CampaignsPage />),
  page('campaign-create', 'Créer une campagne', 'Catalogue', 'campaigns', () => <CampaignCreatePage />),
  page('reviews-returns', 'Modération des avis', 'Catalogue', 'catalogue', () => <ReviewsReturnsPage />),
  page('data-tools', 'Importation & sauvegarde', 'Outils', 'backup', () => <ImportBackupPage />),

  dashboard('logistics-home', 'Vue générale', 'Pilotage', (onNavigate) => <LogisticsDashboard onNavigate={onNavigate} />),
  page('couriers', 'Gestion des livreurs', 'Opérations & Livraison', 'courier', () => <CouriersPage />),
  page('dispatch', 'Assignation des commandes', 'Opérations & Livraison', 'shipments', () => <DispatchPage />),
  page('delivery-zones', 'Zones & tarifs', 'Opérations & Livraison', 'inventory', () => <DeliveryZonesPage />),
  page('shipments', 'Préparation & consolidation', 'Opérations & Livraison', 'shipments', () => <ShipmentsPage />),
  page('vendor-moderation', 'Validation produits vendeurs', 'Stock & Catalogue Marketplace', 'catalogue', () => <VendorModerationPage />),
  page('inventory', 'Catalogue & inventaire global', 'Stock & Catalogue Marketplace', 'inventory', () => <InventoryPage />),
  page('movements', 'Réception & mouvements', 'Stock & Catalogue Marketplace', 'movements', () => <StockMovementsPage />),
  page('partner-sellers', 'Vendeurs partenaires', 'Stock & Catalogue Marketplace', 'seller', () => <PartnerVendorsPage />),
  page('returns-logistics', 'Contrôle qualité & retours', 'Contrôle Qualité', 'orders', () => <ReturnsAndSellersPage />),

  dashboard('courier-home', 'Mes missions', 'Tournée', () => <CourierDashboard />),
  page('cash', 'Caisse & encaissements', 'Tournée', 'payments', () => <CashCollectionPage />),
  page('courier-history', 'Historique', 'Tournée', 'orders', () => <CourierHistoryPage />),

  dashboard('seller-home', 'Vue générale', 'Pilotage', (onNavigate) => <SellerDashboard onNavigate={onNavigate} />),
  dashboard('seller-products', 'Mes produits', 'Ma boutique', (onNavigate) => <SellerProductsPage onNavigate={onNavigate} />),
  page('seller-create', 'Créer une fiche produit', 'Ma boutique', 'products', () => <SellerProductFormPage />),
  page('seller-orders', 'Mes sous-commandes', 'Ventes', 'orders', () => <SellerOrdersPage />),
  page('seller-stock', 'Mon stock', 'Ma boutique', 'inventory', () => <SellerStockPage />),
  page('seller-store', 'Ma boutique', 'Ma boutique', 'seller', () => <SellerStoreProfilePage />),
  page('seller-application', 'Contrat vendeur', 'Compte vendeur', 'audit', () => <SellerContractPage />),
  page('seller-shipments', 'Expéditions & retours', 'Ventes', 'shipments', () => <SellerShipmentsReturnsPage />),
  page('seller-marketplace', 'Conditions & panier', 'Ventes', 'orders', () => <SellerMarketplaceTermsPage />),
  page('seller-statements', 'Relevés & reversements', 'Finance vendeur', 'statements', () => <SellerStatementsPage />),
  page('seller-disputes', 'Litiges & statut', 'Compte vendeur', 'security', () => <SellerDisputesPage />),
];

const pageIdsByRole: Record<AdminRole, string[]> = {
  admin: allPages.map((item) => item.id),
  accountant: ['accountant-home', 'finance', 'payments', 'settlements', 'accountant-orders', 'accountant-audit'],
  advisor: ['advisor-home', 'assisted-orders', 'support', 'receipts', 'advisor-deliveries', 'catalogue', 'campaigns', 'reviews-returns', 'data-tools'],
  logistics: ['logistics-home', 'couriers', 'dispatch', 'delivery-zones', 'shipments', 'vendor-moderation', 'inventory', 'movements', 'partner-sellers', 'returns-logistics'],
  courier: ['courier-home', 'cash', 'courier-history'],
  seller: ['seller-home', 'seller-application', 'seller-store', 'seller-products', 'seller-create', 'seller-stock', 'seller-orders', 'seller-shipments', 'seller-marketplace', 'seller-statements', 'seller-disputes'],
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
