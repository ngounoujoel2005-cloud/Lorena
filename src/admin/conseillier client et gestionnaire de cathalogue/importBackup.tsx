import { useState } from 'react';
import type { ChangeEvent, DragEvent } from 'react';
import { Archive, Check, CloudUpload, Download, FileSpreadsheet, FileText } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { readSheet } from 'read-excel-file/browser';
import { MetricCards, PageHeading } from '../shared/adminPages';
import { recordAdvisorActivity } from '../shared/advisorActivityStore';
import { updateMarketplaceDemo, useMarketplaceDemo, type MarketplaceDemoState, type SharedCategory, type SharedCourier, type SharedCustomer, type SharedDelivery, type SharedOrder, type SharedProduct, type SharedReceipt, type SharedCashEntry, type SharedCashDeposit, type SharedCartSnapshot } from '../shared/marketplaceDemoStore';

interface ImportPreviewRow {
  collection: string;
  reference: string;
  name: string;
  details: string;
  errors: string[];
}

interface LegacyProductRow {
  sku: string;
  name: string;
  price: number;
  stock: number;
  errors: string[];
}

interface BackupRecord {
  id: string;
  type: string;
  date: string;
  size: string;
}

interface BackupBundle {
  schemaVersion: number;
  generatedAt: string;
  data: MarketplaceDemoState;
}

const collectionKeys: (keyof MarketplaceDemoState)[] = [
  'customers',
  'products',
  'categories',
  'orders',
  'receipts',
  'deliveries',
  'couriers',
  'cashEntries',
  'cashDeposits',
  'carts',
];

function getBundle(state: MarketplaceDemoState): BackupBundle {
  return { schemaVersion: 1, generatedAt: new Date().toISOString(), data: state };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseBundle(value: unknown, current: MarketplaceDemoState): BackupBundle {
  if (!isRecord(value)) throw new Error('Le fichier doit contenir un objet de sauvegarde.');
  const rawData = isRecord(value.data) ? value.data : value;
  for (const key of ['customers', 'products', 'categories', 'orders', 'receipts', 'deliveries'] as const) {
    if (!Array.isArray(rawData[key])) throw new Error(`La sauvegarde complète est invalide : collection « ${key} » manquante.`);
  }
  const data: MarketplaceDemoState = {
    customers: (Array.isArray(rawData.customers) ? rawData.customers : current.customers) as SharedCustomer[],
    products: (Array.isArray(rawData.products) ? rawData.products : current.products) as SharedProduct[],
    categories: (Array.isArray(rawData.categories) ? rawData.categories : current.categories) as SharedCategory[],
    orders: (Array.isArray(rawData.orders) ? rawData.orders : current.orders) as SharedOrder[],
    receipts: (Array.isArray(rawData.receipts) ? rawData.receipts : current.receipts) as SharedReceipt[],
    deliveries: (Array.isArray(rawData.deliveries) ? rawData.deliveries : current.deliveries) as SharedDelivery[],
    couriers: (Array.isArray(rawData.couriers) ? rawData.couriers : current.couriers) as SharedCourier[],
    cashEntries: (Array.isArray(rawData.cashEntries) ? rawData.cashEntries : current.cashEntries) as SharedCashEntry[],
    cashDeposits: (Array.isArray(rawData.cashDeposits) ? rawData.cashDeposits : current.cashDeposits) as SharedCashDeposit[],
    carts: (Array.isArray(rawData.carts) ? rawData.carts : current.carts) as SharedCartSnapshot[],
  };
  const invalidProduct = data.products.some((product) => !isRecord(product) || typeof product.id !== 'string' || typeof product.sku !== 'string' || typeof product.name !== 'string' || typeof product.price !== 'number' || typeof product.stock !== 'number');
  if (invalidProduct) throw new Error('La collection produits contient une fiche invalide.');
  return {
    schemaVersion: typeof value.schemaVersion === 'number' ? value.schemaVersion : 1,
    generatedAt: typeof value.generatedAt === 'string' ? value.generatedAt : new Date().toISOString(),
    data,
  };
}

function parseCsv(text: string): Record<string, unknown>[] {
  const firstLine = text.split(/\r?\n/, 1)[0] ?? '';
  const delimiter = (firstLine.match(/;/g) ?? []).length > (firstLine.match(/,/g) ?? []).length ? ';' : ',';
  const rows: string[][] = [[]];
  let value = '';
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (character === '"') {
      if (quoted && text[index + 1] === '"') {
        value += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (character === delimiter && !quoted) {
      rows[rows.length - 1].push(value);
      value = '';
    } else if ((character === '\n' || character === '\r') && !quoted) {
      rows[rows.length - 1].push(value);
      value = '';
      if (character === '\r' && text[index + 1] === '\n') index += 1;
      rows.push([]);
    } else {
      value += character;
    }
  }
  if (value || rows[rows.length - 1].length > 0) rows[rows.length - 1].push(value);
  const headers = rows.shift()?.map((header, index) => (index === 0 ? header.replace(/^\uFEFF/, '') : header).trim()) ?? [];
  return rows.filter((row) => row.some((cell) => cell.trim())).map((row) => Object.fromEntries(headers.map((header, index) => [header, row[index] ?? ''])));
}

function rowsFromSheet(rows: unknown[][]): Record<string, unknown>[] {
  const headers = rows[0]?.map((cell) => String(cell ?? '').trim()) ?? [];
  return rows.slice(1).map((row) => Object.fromEntries(headers.map((header, index) => [header, row[index] ?? ''])));
}

function parseSpreadsheetXml(text: string): Record<string, unknown>[] {
  const document = new DOMParser().parseFromString(text, 'application/xml');
  if (document.getElementsByTagName('parsererror').length > 0) throw new Error('Le fichier Excel XML est invalide.');
  const rows = Array.from(document.getElementsByTagName('*')).filter((element) => element.localName === 'Row');
  const values = rows.map((row) => Array.from(row.children).filter((cell) => cell.localName === 'Cell').map((cell) => {
    const data = Array.from(cell.children).find((child) => child.localName === 'Data');
    return data?.textContent ?? '';
  }));
  return rowsFromSheet(values);
}

function bundleFromCollectionRows(rows: Record<string, unknown>[], current: MarketplaceDemoState): BackupBundle | null {
  if (!rows.length || !Object.keys(rows[0]).some((key) => key.toLocaleLowerCase('fr') === 'collection')) return null;
  const grouped: Record<string, unknown[]> = {};
  let metadata: Record<string, unknown> = {};
  for (const row of rows) {
    const collectionKey = Object.keys(row).find((key) => key.toLocaleLowerCase('fr') === 'collection');
    const recordKey = Object.keys(row).find((key) => key.toLocaleLowerCase('fr') === 'record');
    if (!collectionKey || !recordKey) throw new Error('Le CSV/Excel doit contenir les colonnes Collection et Record.');
    const collection = String(row[collectionKey] ?? '');
    let record: unknown;
    try {
      record = JSON.parse(String(row[recordKey] ?? ''));
    } catch {
      throw new Error(`Enregistrement JSON invalide dans la collection « ${collection} ».`);
    }
    if (collection === 'meta' && isRecord(record)) metadata = record;
    else if (collectionKeys.includes(collection as keyof MarketplaceDemoState)) {
      grouped[collection] ??= [];
      grouped[collection].push(record);
    }
  }
  for (const required of ['customers', 'products', 'categories', 'orders', 'receipts', 'deliveries']) {
    if (!grouped[required]) throw new Error(`La sauvegarde est incomplète : collection « ${required} » absente.`);
  }
  return parseBundle({
    schemaVersion: metadata.schemaVersion,
    generatedAt: metadata.generatedAt,
    data: Object.fromEntries(collectionKeys.map((key) => [key, grouped[key] ?? current[key]])),
  }, current);
}

function previewBundle(bundle: BackupBundle): ImportPreviewRow[] {
  return collectionKeys.flatMap((collection) => bundle.data[collection].map((record) => {
    const value = record as unknown as Record<string, unknown>;
    const name = String(value.name ?? value.customer ?? value.product ?? value.method ?? value.id ?? 'Enregistrement');
    const reference = String(value.id ?? value.sku ?? value.orderId ?? '—');
    return { collection, reference, name, details: Object.keys(value).slice(0, 5).join(' · '), errors: [] };
  }));
}

function validateLegacyProducts(rows: Record<string, unknown>[]): LegacyProductRow[] {
  const findField = (record: Record<string, unknown>, aliases: string[]) => {
    const key = Object.keys(record).find((candidate) => aliases.includes(candidate.trim().toLocaleLowerCase('fr')));
    return key ? record[key] : '';
  };
  return rows.map((record) => {
    const sku = String(findField(record, ['sku', 'référence', 'reference', 'code']) ?? '').trim();
    const name = String(findField(record, ['nom', 'name', 'titre', 'title', 'produit']) ?? '').trim();
    const price = Number(String(findField(record, ['prix', 'price', 'prix courant']) ?? '').replace(',', '.'));
    const stock = Number(String(findField(record, ['stock', 'quantité', 'quantite', 'quantity', 'qty']) ?? '').replace(',', '.'));
    const errors: string[] = [];
    if (!sku) errors.push('SKU manquant');
    if (!name) errors.push('Nom manquant');
    if (!Number.isFinite(price) || price <= 0) errors.push('Prix invalide');
    if (!Number.isInteger(stock) || stock < 0) errors.push('Stock invalide');
    return { sku, name, price, stock, errors };
  });
}

function downloadFile(filename: string, contents: BlobPart, type: string) {
  const url = URL.createObjectURL(new Blob([contents], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeXml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;');
}

function toSpreadsheetXml(bundle: BackupBundle) {
  const rows = [['Collection', 'Record'], ['meta', JSON.stringify({ schemaVersion: bundle.schemaVersion, generatedAt: bundle.generatedAt })]];
  for (const key of collectionKeys) {
    for (const record of bundle.data[key]) rows.push([key, JSON.stringify(record)]);
  }
  const rowXml = rows.map((row) => `<Row>${row.map((cell) => `<Cell><Data ss:Type="String">${escapeXml(cell)}</Data></Cell>`).join('')}</Row>`).join('');
  return `<?xml version="1.0"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="Lorena"><Table>${rowXml}</Table></Worksheet></Workbook>`;
}

function exportPdf(bundle: BackupBundle) {
  const pdf = new jsPDF();
  pdf.setFontSize(15);
  pdf.text('Lorena Market - sauvegarde plateforme', 14, 16);
  pdf.setFontSize(8);
  const sanitized = JSON.stringify(bundle, (key, value: unknown) => typeof value === 'string' && value.startsWith('data:') ? '[média joint - voir export JSON/Excel/CSV]' : value, 2);
  const lines = pdf.splitTextToSize(sanitized, 180) as string[];
  let y = 24;
  for (const line of lines) {
    if (y > 282) {
      pdf.addPage();
      y = 14;
    }
    pdf.text(line, 14, y);
    y += 4;
  }
  pdf.save(`lorena-sauvegarde-${new Date().toISOString().slice(0, 10)}.pdf`);
}

function makeCsv(bundle: BackupBundle) {
  const rows: string[][] = [['Collection', 'Record'], ['meta', JSON.stringify({ schemaVersion: bundle.schemaVersion, generatedAt: bundle.generatedAt })]];
  for (const key of collectionKeys) {
    for (const record of bundle.data[key]) rows.push([key, JSON.stringify(record)]);
  }
  return `\ufeff${rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(';')).join('\r\n')}`;
}

function toBackupRecord(type: string, sizeBytes: number): BackupRecord {
  return {
    id: `BKP-${new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14)}`,
    type,
    date: new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date()),
    size: `${Math.max(0.1, sizeBytes / 1024 / 1024).toFixed(1)} Mo`,
  };
}

export function ImportBackupPage() {
  const state = useMarketplaceDemo();
  const [fileName, setFileName] = useState('');
  const [previewRows, setPreviewRows] = useState<ImportPreviewRow[]>([]);
  const [legacyRows, setLegacyRows] = useState<LegacyProductRow[]>([]);
  const [candidate, setCandidate] = useState<BackupBundle | null>(null);
  const [notice, setNotice] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [backups, setBackups] = useState<BackupRecord[]>([]);

  const exportBundle = (format: 'JSON' | 'Excel' | 'CSV' | 'PDF') => {
    const bundle = getBundle(state);
    const json = JSON.stringify(bundle, null, 2);
    if (format === 'JSON') downloadFile('lorena-sauvegarde-plateforme.json', json, 'application/json;charset=utf-8');
    if (format === 'CSV') downloadFile('lorena-sauvegarde-plateforme.csv', makeCsv(bundle), 'text/csv;charset=utf-8');
    if (format === 'Excel') downloadFile('lorena-sauvegarde-plateforme.xls', toSpreadsheetXml(bundle), 'application/vnd.ms-excel;charset=utf-8');
    if (format === 'PDF') exportPdf(bundle);
    const size = format === 'PDF' ? json.length * 0.6 : format === 'Excel' ? toSpreadsheetXml(bundle).length : format === 'CSV' ? makeCsv(bundle).length : json.length;
    const record = toBackupRecord(format, size);
    setBackups((current) => [record, ...current]);
    setNotice(`Sauvegarde complète exportée en ${format}${format === 'Excel' ? ' (format Excel XML .xls)' : ''} : clients, commandes, reçus/paiements, bons de livraison, produits, catégories et opérations.`);
    recordAdvisorActivity('Sauvegarde plateforme exportée', format);
  };

  const handleRows = (rows: Record<string, unknown>[], name: string) => {
    const importedBundle = bundleFromCollectionRows(rows, state);
    if (importedBundle) {
      const entries = previewBundle(importedBundle);
      setCandidate(importedBundle);
      setPreviewRows(entries);
      setLegacyRows([]);
      setNotice(`${entries.length} enregistrement(s) répartis dans les collections plateforme. Vérifiez le contenu avant restauration.`);
      return;
    }
    const validated = validateLegacyProducts(rows);
    setCandidate(null);
    setLegacyRows(validated);
    setPreviewRows(validated.map((row) => ({ collection: 'products', reference: row.sku || '—', name: row.name || 'Sans nom', details: `Prix ${row.price} · stock ${row.stock}`, errors: row.errors })));
    setNotice(`${validated.length} produit(s) analysé(s) depuis ${name}.`);
  };

  const handleFile = async (file?: File) => {
    if (!file) return;
    const extension = file.name.split('.').pop()?.toLowerCase();
    if (!extension || !['csv', 'json', 'xlsx', 'xls'].includes(extension)) {
      setNotice('Format non pris en charge. Choisissez CSV, JSON, Excel XLSX ou Excel XML XLS.');
      return;
    }
    try {
      setFileName(file.name);
      setCandidate(null);
      setPreviewRows([]);
      setLegacyRows([]);
      if (extension === 'json') {
        const parsed: unknown = JSON.parse(await file.text());
        if (Array.isArray(parsed)) {
          handleRows(parsed.filter(isRecord), file.name);
          return;
        }
        const bundle = parseBundle(parsed, state);
        const entries = previewBundle(bundle);
        setCandidate(bundle);
        setPreviewRows(entries);
        setNotice(`${entries.length} enregistrement(s) de la sauvegarde complète prévisualisés.`);
      } else if (extension === 'csv') {
        handleRows(parseCsv(await file.text()), file.name);
      } else if (extension === 'xls') {
        handleRows(parseSpreadsheetXml(await file.text()), file.name);
      } else {
        handleRows(rowsFromSheet(await readSheet(file) as unknown[][]), file.name);
      }
    } catch (error) {
      setCandidate(null);
      setLegacyRows([]);
      setPreviewRows([]);
      setNotice(error instanceof Error ? error.message : 'Impossible de lire ce fichier.');
    }
  };

  const onFileInput = (event: ChangeEvent<HTMLInputElement>) => {
    void handleFile(event.target.files?.[0]);
    event.target.value = '';
  };
  const onDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);
    void handleFile(event.dataTransfer.files[0]);
  };

  const applyImport = () => {
    const validCount = legacyRows.filter((row) => row.errors.length === 0).length;
    if (candidate) {
      if (!window.confirm(`Restaurer ${fileName} ? Les collections locales seront remplacées par celles du fichier.`)) return;
      updateMarketplaceDemo(() => candidate.data);
      setNotice(`Sauvegarde complète ${fileName} restaurée dans le store local de démonstration.`);
      recordAdvisorActivity('Sauvegarde plateforme importée', fileName);
      return;
    }
    if (!validCount) {
      setNotice('Aucune ligne produit valide à importer.');
      return;
    }
    const validProducts: SharedProduct[] = legacyRows.filter((row) => row.errors.length === 0).map((row) => {
      const existing = state.products.find((product) => product.sku.toLocaleLowerCase('fr') === row.sku.toLocaleLowerCase('fr'));
      return existing
        ? { ...existing, name: row.name, price: row.price, stock: row.stock }
        : { id: `import-${row.sku}`, sku: row.sku, name: row.name, category: 'electronique', price: row.price, stock: row.stock, seller: 'Lorena Market', status: 'En attente' };
    });
    updateMarketplaceDemo((current) => ({
      ...current,
      products: [...validProducts.filter((product) => !current.products.some((existing) => existing.sku.toLocaleLowerCase('fr') === product.sku.toLocaleLowerCase('fr'))), ...current.products.map((product) => validProducts.find((imported) => imported.sku.toLocaleLowerCase('fr') === product.sku.toLocaleLowerCase('fr')) ?? product)],
    }));
    setNotice(`${validCount} produit(s) importé(s) dans le catalogue partagé; les autres collections n’ont pas été modifiées.`);
    recordAdvisorActivity('Produits importés', `${validCount} produit(s) depuis ${fileName}`);
  };

  const validCount = candidate ? previewRows.length : legacyRows.filter((row) => row.errors.length === 0).length;

  return <>
    <PageHeading title="Importation & sauvegarde" subtitle="Importez une sauvegarde plateforme complète ou un catalogue CSV, puis exportez les données clients, paiements/reçus, bons de livraison, produits, catégories et opérations en PDF, Excel, JSON ou CSV." />
    <MetricCards items={[
      { label: 'Formats d’export', value: 'PDF · Excel · JSON · CSV', note: 'Sauvegarde complète' },
      { label: 'Sauvegardes de cette session', value: String(backups.length), note: 'Historique local', tone: 'text-indigo-700' },
      { label: 'Enregistrements prévisualisés', value: String(previewRows.length), note: 'À vérifier avant import', tone: 'text-emerald-700' },
    ]} />
    {notice && <p role="status" className="mb-4 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-xs font-semibold text-indigo-800">{notice}</p>}
    <div className="grid gap-5 xl:grid-cols-2">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-700"><CloudUpload size={19} /></span><div><h3 className="text-sm font-extrabold">Importer / restaurer</h3><p className="mt-1 text-[10px] text-slate-500">Une sauvegarde complète restaure les données communes; un CSV classique peut importer un catalogue.</p></div></div>
        <label onDrop={onDrop} onDragOver={(event) => { event.preventDefault(); setIsDragging(true); }} onDragLeave={() => setIsDragging(false)} className={`mt-5 flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center transition ${isDragging ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 bg-slate-50 hover:border-indigo-300'}`}><CloudUpload size={27} className="text-indigo-600" /><span className="mt-3 text-xs font-bold">{fileName || 'Déposez un fichier ou cliquez pour parcourir'}</span><span className="mt-1 text-[10px] text-slate-400">JSON complet · CSV · Excel XLSX/XLS</span><input type="file" accept=".csv,.json,.xlsx,.xls" onChange={onFileInput} className="sr-only" /></label>
        {previewRows.length > 0 && <><div className="mt-4 flex items-center justify-between"><h4 className="text-xs font-extrabold">Prévisualisation · {previewRows.length} enregistrement(s)</h4><span className="text-[9px] text-slate-500">{validCount} valide(s) · {previewRows.length - validCount} erreur(s)</span></div><div className="mt-2 max-h-64 overflow-auto rounded-xl border border-slate-100"><table className="w-full min-w-[560px] text-left text-[10px]"><thead className="sticky top-0 bg-slate-50 text-slate-500"><tr><th className="p-2.5">Collection</th><th className="p-2.5">Référence</th><th className="p-2.5">Enregistrement</th><th className="p-2.5">Validation</th></tr></thead><tbody className="divide-y divide-slate-100">{previewRows.slice(0, 80).map((row, index) => <tr key={`${row.collection}-${row.reference}-${index}`}><td className="p-2.5">{row.collection}</td><td className="p-2.5 font-mono">{row.reference}</td><td className="p-2.5">{row.name}<span className="mt-1 block max-w-xs truncate text-[8px] text-slate-400">{row.details}</span></td><td className="p-2.5">{row.errors.length ? <span className="text-rose-700">{row.errors.join(', ')}</span> : <span className="text-emerald-700">OK</span>}</td></tr>)}</tbody></table></div><button type="button" onClick={applyImport} disabled={!validCount} className="mt-3 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white disabled:opacity-40">{candidate ? 'Restaurer la sauvegarde complète' : 'Importer les produits valides'}</button></>}
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><Archive size={19} /></span><div><h3 className="text-sm font-extrabold">Sauvegarder toutes les données</h3><p className="mt-1 text-[10px] text-slate-500">Toutes les collections du store partagé, pas seulement le catalogue.</p></div></div>
        <div className="mt-5 grid grid-cols-2 gap-2"><button type="button" onClick={() => exportBundle('PDF')} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-bold text-white"><FileText size={15} />Exporter PDF</button><button type="button" onClick={() => exportBundle('Excel')} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-3 py-2.5 text-xs font-bold text-white"><FileSpreadsheet size={15} />Exporter Excel</button><button type="button" onClick={() => exportBundle('JSON')} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-bold"><Download size={15} />Exporter JSON</button><button type="button" onClick={() => exportBundle('CSV')} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-bold"><Download size={15} />Exporter CSV</button></div>
        <div className="mt-5 rounded-xl bg-slate-50 p-4"><h4 className="text-xs font-extrabold">Collections incluses</h4><p className="mt-2 text-[10px] leading-5 text-slate-600">Clients · commandes · reçus et paiements · bons de livraison · produits et images · catégories · livreurs · caisse et dépôts.</p><p className="mt-2 text-[9px] text-slate-500">L’export PDF est un rapport lisible. Les médias encodés sont conservés dans les exports JSON, Excel et CSV. Le fichier Excel est au format XML compatible Excel (.xls).</p></div>
        <div className="mt-6"><h4 className="text-xs font-extrabold">Exports créés dans cette session</h4><div className="mt-3 space-y-2">{backups.map((backup) => <article key={backup.id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3"><div className="min-w-0 flex-1"><p className="truncate font-mono text-[9px] font-bold text-indigo-700">{backup.id}</p><p className="mt-1 text-[10px] font-semibold">{backup.type} · {backup.size}</p><p className="mt-1 text-[9px] text-slate-400">{backup.date}</p></div><Check size={14} className="text-emerald-600" /></article>)}{backups.length === 0 && <p className="text-[10px] text-slate-400">Aucun export effectué pendant cette session.</p>}</div></div>
      </section>
    </div>
  </>;
}
