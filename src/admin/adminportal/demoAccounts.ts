import type { AdminRole } from '../shared/adminTypes';

export interface DemoAccount {
  email: string;
  password: string;
  name: string;
  role: AdminRole;
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  { email: 'admin@lorena.cm', password: 'LorenaAdmin2026!', name: 'Administrateur Lorena', role: 'admin' },
  { email: 'comptable@lorena.cm', password: 'LorenaCompta2026!', name: 'Responsable comptable', role: 'accountant' },
  { email: 'conseiller@lorena.cm', password: 'LorenaConseil2026!', name: 'Conseiller catalogue', role: 'advisor' },
  { email: 'logistique@lorena.cm', password: 'LorenaStock2026!', name: 'Responsable logistique', role: 'logistics' },
  { email: 'livreur@lorena.cm', password: 'LorenaLivreur2026!', name: 'Livreur Lorena', role: 'courier' },
  { email: 'vendeur@lorena.cm', password: 'LorenaVendeur2026!', name: 'Vendeur partenaire', role: 'seller' },
];

export const ADMIN_SESSION_KEY = 'lorena_admin_demo_session_v1';
