import type { AdminRole } from '../shared/adminTypes';

export interface DemoAccount {
  id: string;
  email: string;
  password: string;
  name: string;
  role: AdminRole;
  phone: string;
  address: string;
  storeName?: string;
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  { id: 'admin-primary', email: 'admin@lorena.cm', password: 'LorenaAdmin2026!', name: 'Administrateur Lorena', role: 'admin', phone: '+237 6 70 00 00 01', address: 'Douala, Cameroun' },
  { id: 'accountant-primary', email: 'comptable@lorena.cm', password: 'LorenaCompta2026!', name: 'Responsable comptable', role: 'accountant', phone: '+237 6 70 00 00 02', address: 'Douala, Cameroun' },
  { id: 'advisor-primary', email: 'conseiller@lorena.cm', password: 'LorenaConseil2026!', name: 'Conseiller catalogue', role: 'advisor', phone: '+237 6 70 00 00 03', address: 'Douala, Cameroun' },
  { id: 'logistics-primary', email: 'logistique@lorena.cm', password: 'LorenaStock2026!', name: 'Responsable logistique', role: 'logistics', phone: '+237 6 70 00 00 04', address: 'Douala, Cameroun' },
  { id: 'courier-primary', email: 'livreur@lorena.cm', password: 'LorenaLivreur2026!', name: 'Livreur Lorena', role: 'courier', phone: '+237 6 70 00 00 05', address: 'Douala, Cameroun' },
  { id: 'seller-douala-tech', email: 'vendeur@lorena.cm', password: 'LorenaVendeur2026!', name: 'Nadine Essomba', role: 'seller', phone: '+237 6 90 12 34 56', address: 'Akwa, Douala', storeName: 'Douala Tech' },
  { id: 'seller-mobile-center', email: 'mobilecenter@lorena.cm', password: 'LorenaMobile2026!', name: 'Chantal Moukouri', role: 'seller', phone: '+237 6 90 44 12 08', address: 'Akwa, Douala', storeName: 'Mobile Center' },
  { id: 'seller-maison-confort', email: 'maisonconfort@lorena.cm', password: 'LorenaMaison2026!', name: 'Jean-Paul Fokou', role: 'seller', phone: '+237 6 77 30 18 03', address: 'Bonamoussadi, Douala', storeName: 'Maison & Confort' },
  { id: 'seller-energie-plus', email: 'energieplus@lorena.cm', password: 'LorenaEnergie2026!', name: 'Estelle Nguemo', role: 'seller', phone: '+237 6 99 42 17 30', address: 'Mvan, Yaoundé', storeName: 'Énergie Plus' },
];

export const ADMIN_SESSION_KEY = 'lorena_admin_demo_session_v1';
const DEMO_ACCOUNT_PROFILES_KEY = 'lorena_admin_demo_profiles_v1';

export function getDemoAccounts(): DemoAccount[] {
  try {
    const saved = localStorage.getItem(DEMO_ACCOUNT_PROFILES_KEY);
    if (!saved) return DEMO_ACCOUNTS;
    const profiles = JSON.parse(saved) as Partial<Record<string, Partial<DemoAccount>>>;
    return DEMO_ACCOUNTS.map((account) => {
      const legacyProfile = DEMO_ACCOUNTS.filter((item) => item.role === account.role).length === 1
        ? profiles[account.role]
        : undefined;
      const profile = profiles[account.id] ?? legacyProfile;
      return profile ? { ...account, ...profile, id: account.id, role: account.role, storeName: account.storeName } : account;
    });
  } catch {
    return DEMO_ACCOUNTS;
  }
}

export function saveDemoAccountProfile(
  accountId: string,
  profile: Pick<DemoAccount, 'name' | 'email' | 'phone' | 'address'>,
  currentPassword: string,
  newPassword: string,
): { ok: boolean; message?: string } {
  const accounts = getDemoAccounts();
  const account = accounts.find((item) => item.id === accountId);
  if (!account) return { ok: false, message: 'Compte de démonstration introuvable.' };
  if (!profile.name.trim() || !profile.email.trim()) {
    return { ok: false, message: 'Le nom et l’adresse e-mail sont obligatoires.' };
  }
  if (accounts.some((item) => item.id !== accountId && item.email.toLowerCase() === profile.email.trim().toLowerCase())) {
    return { ok: false, message: 'Cette adresse e-mail est déjà utilisée par un autre compte de démonstration.' };
  }
  if (newPassword && account.password !== currentPassword) {
    return { ok: false, message: 'Le mot de passe actuel est incorrect.' };
  }
  if (newPassword && newPassword.length < 8) {
    return { ok: false, message: 'Le nouveau mot de passe doit contenir au moins 8 caractères.' };
  }

  const updatedAccounts = accounts.map((item) => item.id === accountId
    ? { ...item, ...profile, password: newPassword || item.password }
    : item);
  try {
    localStorage.setItem(DEMO_ACCOUNT_PROFILES_KEY, JSON.stringify(
      Object.fromEntries(updatedAccounts.map((item) => [item.id, item])),
    ));
    return { ok: true };
  } catch {
    return { ok: false, message: 'Impossible d’enregistrer le profil dans ce navigateur.' };
  }
}
