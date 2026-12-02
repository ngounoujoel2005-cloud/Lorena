import { useState } from 'react';
import { CampaignCreatePage, CampaignsPage } from '../conseillier client et gestionnaire de cathalogue/campaigns';
import { CatalogueModerationPage } from '../conseillier client et gestionnaire de cathalogue/catalogueModeration';
import { CatalogAdsPage } from '../comptable et administration/catalogAds';
import { VendorModerationPage } from '../responsable logistique et gestionnaire de stock/vendorModeration';

const tabClass = (active: boolean) => `min-h-10 rounded-xl px-4 text-xs font-extrabold ${active ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-600'}`;

export function AdminCatalogWorkspace() {
  const [activeTab, setActiveTab] = useState('Catalogue global & publicité');
  const tabs = [
    { label: 'Catalogue global & publicité', content: <CatalogAdsPage /> },
    { label: 'Catalogue conseiller', content: <CatalogueModerationPage /> },
    { label: 'Validation vendeurs', content: <VendorModerationPage /> },
  ];

  return <>
    <div role="tablist" aria-label="Outils du catalogue" className="mb-4 flex flex-wrap gap-2">
      {tabs.map((tab) => <button key={tab.label} type="button" role="tab" aria-selected={activeTab === tab.label} onClick={() => setActiveTab(tab.label)} className={tabClass(activeTab === tab.label)}>{tab.label}</button>)}
    </div>
    {tabs.map((tab) => <div key={tab.label} role="tabpanel" hidden={activeTab !== tab.label}>{tab.content}</div>)}
  </>;
}

export function AdminMarketingWorkspace() {
  const [activeTab, setActiveTab] = useState('Promotions & bons');
  const tabs = [
    { label: 'Promotions & bons', content: <CampaignsPage /> },
    { label: 'Campagne publicitaire', content: <CampaignCreatePage /> },
  ];

  return <>
    <div role="tablist" aria-label="Outils marketing" className="mb-4 flex flex-wrap gap-2">
      {tabs.map((tab) => <button key={tab.label} type="button" role="tab" aria-selected={activeTab === tab.label} onClick={() => setActiveTab(tab.label)} className={tabClass(activeTab === tab.label)}>{tab.label}</button>)}
    </div>
    {tabs.map((tab) => <div key={tab.label} role="tabpanel" hidden={activeTab !== tab.label}>{tab.content}</div>)}
  </>;
}
