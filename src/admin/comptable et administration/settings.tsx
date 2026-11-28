import { FormEvent, useEffect, useState } from 'react';
import { Check, Save, Settings2 } from 'lucide-react';
import { PageHeading } from '../shared/adminPages';

const SETTINGS_KEY = 'lorena-demo-admin-settings';
interface DemoSettings {
  storeName: string;
  supportPhone: string;
  defaultCurrency: string;
  lowStockThreshold: number;
  maintenanceMode: boolean;
  serviceZones: string;
  standardDeliveryFee: number;
  expressDeliveryFee: number;
  reservationHours: number;
  returnWindowDays: number;
  orangeMoney: boolean;
  mtnMomo: boolean;
  cashOnDelivery: boolean;
  bankCard: boolean;
}

const initial: DemoSettings = {
  storeName: 'Lorena Market',
  supportPhone: '+237 693 71 25 25',
  defaultCurrency: 'XAF',
  lowStockThreshold: 5,
  maintenanceMode: false,
  serviceZones: 'Douala, Yaoundé, Bafoussam, Garoua',
  standardDeliveryFee: 1500,
  expressDeliveryFee: 3000,
  reservationHours: 24,
  returnWindowDays: 7,
  orangeMoney: true,
  mtnMomo: true,
  cashOnDelivery: true,
  bankCard: false,
};

const inputClass = 'mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-normal outline-none focus:border-indigo-400';

export function SettingsPage() {
  const [settings, setSettings] = useState<DemoSettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      return saved ? { ...initial, ...JSON.parse(saved) } : initial;
    } catch {
      return initial;
    }
  });
  const [savedMessage, setSavedMessage] = useState('');
  useEffect(() => {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch { /* local demo only */ }
  }, [settings]);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSavedMessage('Paramètres enregistrés dans ce navigateur uniquement.');
    window.setTimeout(() => setSavedMessage(''), 2500);
  };
  const update = <K extends keyof DemoSettings>(key: K, value: DemoSettings[K]) => setSettings((current) => ({ ...current, [key]: value }));

  return <>
    <PageHeading title="Paramètres généraux" subtitle="Configurez les zones desservies, tarifs, délais de réservation, retours et moyens de paiement de démonstration." />
    <form onSubmit={submit} className="max-w-5xl space-y-5">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <h3 className="text-sm font-extrabold">Identité et contact</h3>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-bold text-slate-700">Nom de la boutique<input value={settings.storeName} onChange={(event) => update('storeName', event.target.value)} className={inputClass} /></label>
          <label className="text-xs font-bold text-slate-700">Téléphone du support<input value={settings.supportPhone} onChange={(event) => update('supportPhone', event.target.value)} className={inputClass} /></label>
          <label className="text-xs font-bold text-slate-700">Devise<select value={settings.defaultCurrency} onChange={(event) => update('defaultCurrency', event.target.value)} className={inputClass}><option value="XAF">FCFA (XAF)</option><option value="EUR">Euro (EUR)</option></select></label>
          <label className="text-xs font-bold text-slate-700">Seuil d’alerte stock<input type="number" min="0" value={settings.lowStockThreshold} onChange={(event) => update('lowStockThreshold', Number(event.target.value))} className={inputClass} /></label>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex items-center gap-2"><Settings2 size={17} className="text-indigo-600" /><h3 className="text-sm font-extrabold">Zones, livraison & réservation</h3></div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-bold text-slate-700 sm:col-span-2">Zones desservies<input value={settings.serviceZones} onChange={(event) => update('serviceZones', event.target.value)} className={inputClass} /><span className="mt-1 block text-[10px] font-normal text-slate-400">Séparez les villes par des virgules.</span></label>
          <label className="text-xs font-bold text-slate-700">Tarif livraison standard (FCFA)<input type="number" min="0" value={settings.standardDeliveryFee} onChange={(event) => update('standardDeliveryFee', Number(event.target.value))} className={inputClass} /></label>
          <label className="text-xs font-bold text-slate-700">Tarif livraison express (FCFA)<input type="number" min="0" value={settings.expressDeliveryFee} onChange={(event) => update('expressDeliveryFee', Number(event.target.value))} className={inputClass} /></label>
          <label className="text-xs font-bold text-slate-700">Durée de réservation du panier (heures)<input type="number" min="1" value={settings.reservationHours} onChange={(event) => update('reservationHours', Number(event.target.value))} className={inputClass} /></label>
          <label className="text-xs font-bold text-slate-700">Délai de retour autorisé (jours)<input type="number" min="0" value={settings.returnWindowDays} onChange={(event) => update('returnWindowDays', Number(event.target.value))} className={inputClass} /></label>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <h3 className="text-sm font-extrabold">Moyens de paiement actifs</h3>
        <p className="mt-1 text-xs text-slate-500">Les options cochées apparaissent dans cette maquette de paiement.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {([
            ['orangeMoney', 'Orange Money'],
            ['mtnMomo', 'MTN MoMo'],
            ['cashOnDelivery', 'Paiement à la livraison'],
            ['bankCard', 'Carte bancaire'],
          ] as const).map(([key, label]) => <label key={key} className="flex items-center justify-between rounded-xl border border-slate-100 p-4 text-xs font-bold"><span>{label}</span><input type="checkbox" checked={settings[key]} onChange={(event) => update(key, event.target.checked)} aria-label={`${label} activé`} className="h-4 w-4 accent-indigo-600" /></label>)}
        </div>
      </section>

      <section className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div><h3 className="text-sm font-extrabold">Mode maintenance</h3><p className="mt-1 text-xs text-slate-500">Interrupteur de maquette, sans effet sur la boutique.</p></div>
        <input type="checkbox" checked={settings.maintenanceMode} onChange={(event) => update('maintenanceMode', event.target.checked)} aria-label="Activer le mode maintenance de démonstration" className="h-5 w-5 accent-indigo-600" />
      </section>
      <div className="flex flex-wrap items-center gap-3"><button className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-xs font-extrabold text-white hover:bg-indigo-700"><Save size={15} /> Enregistrer les réglages</button>{savedMessage && <span role="status" className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700"><Check size={15} />{savedMessage}</span>}</div>
    </form>
  </>;
}
