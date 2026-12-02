import type { AdminRole } from '../shared/adminTypes';

export interface DemoAccount {
  email: string;
  password: string;
  name: string;
  role: AdminRole;
  phone: string;
  address: string;
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  { email: 'admin@lorena.cm', password: 'LorenaAdmin2026!', name: 'Administrateur Lorena', role: 'admin', phone: '+237 6 70 00 00 01', address: 'Douala, Cameroun' },
  { email: 'comptable@lorena.cm', password: 'LorenaCompta2026!', name: 'Responsable comptable', role: 'accountant', phone: '+237 6 70 00 00 02', address: 'Douala, Cameroun' },
  { email: 'conseiller@lorena.cm', password: 'LorenaConseil2026!', name: 'Conseiller catalogue', role: 'advisor', phone: '+237 6 70 00 00 03', address: 'Douala, Cameroun' },
  { email: 'logistique@lorena.cm', password: 'LorenaStock2026!', name: 'Responsable logistique', role: 'logistics', phone: '+237 6 70 00 00 04', address: 'Douala, Cameroun' },
  { email: 'livreur@lorena.cm', password: 'LorenaLivreur2026!', name: 'Livreur Lorena', role: 'courier', phone: '+237 6 70 00 00 05', address: 'Douala, Cameroun' },
  { email: 'vendeur@lorena.cm', password: 'LorenaVendeur2026!', name: 'Vendeur partenaire', role: 'seller', phone: '+237 6 70 00 00 06', address: 'Douala, Cameroun' },
];

export const ADMIN_SESSION_KEY = 'lorena_admin_demo_session_v1';
const DEMO_ACCOUNT_PROFILES_KEY = 'lorena_admin_demo_profiles_v1';

export function getDemoAccounts(): DemoAccount[] {
  try {
    const saved = localStorage.getItem(DEMO_ACCOUNT_PROFILES_KEY);
    if (!saved) return DEMO_ACCOUNTS;
    const profiles = JSON.parse(saved) as Partial<Record<AdminRole, Partial<DemoAccount>>>;
    return DEMO_ACCOUNTS.map((account) => {
      const profile = profiles[account.role];
      return profile ? { ...account, ...profile, role: account.role } : account;
    });
  } catch {
    return DEMO_ACCOUNTS;
  }
}

export function saveDemoAccountProfile(
  role: AdminRole,
  profile: Pick<DemoAccount, 'name' | 'email' | 'phone' | 'address'>,
  currentPassword: string,
  newPassword: string,
): { ok: boolean; message?: string } {
  const accounts = getDemoAccounts();
  const account = accounts.find((item) => item.role === role);
  if (!account) return { ok: false, message: 'Compte de démonstration introuvable.' };
  if (!profile.name.trim() || !profile.email.trim()) {
    return { ok: false, message: 'Le nom et l’adresse e-mail sont obligatoires.' };
  }
  if (accounts.some((item) => item.role !== role && item.email.toLowerCase() === profile.email.trim().toLowerCase())) {
    return { ok: false, message: 'Cette adresse e-mail est déjà utilisée par un autre compte de démonstration.' };
  }
  if (newPassword && account.password !== currentPassword) {
    return { ok: false, message: 'Le mot de passe actuel est incorrect.' };
  }
  if (newPassword && newPassword.length < 8) {
    return { ok: false, message: 'Le nouveau mot de passe doit contenir au moins 8 caractères.' };
  }

  const updatedAccounts = accounts.map((item) => item.role === role
    ? { ...item, ...profile, password: newPassword || item.password }
    : item);
  try {
    localStorage.setItem(DEMO_ACCOUNT_PROFILES_KEY, JSON.stringify(
      Object.fromEntries(updatedAccounts.map((item) => [item.role, item])),
    ));
    return { ok: true };
  } catch {
    return { ok: false, message: 'Impossible d’enregistrer le profil dans ce navigateur.' };
  }
}
