export type AdminRole =
  | 'admin'
  | 'accountant'
  | 'advisor'
  | 'logistics'
  | 'courier'
  | 'seller';

export interface AdminSession {
  accountId?: string;
  email: string;
  name: string;
  role: AdminRole;
  signedInAt: string;
  phone?: string;
  address?: string;
  storeName?: string;
}

export interface WorkRow {
  id: string;
  title: string;
  reference: string;
  status: string;
  amount?: number;
  note?: string;
}

export interface WorkspaceNavItem {
  id: string;
  label: string;
  group: string;
  icon: string;
}

export const ROLE_LABELS: Record<AdminRole, string> = {
  admin: 'Administrateur',
  accountant: 'Comptable',
  advisor: 'Conseiller client & catalogue',
  logistics: 'Responsable logistique & stock',
  courier: 'Livreur',
  seller: 'Vendeur partenaire',
};
