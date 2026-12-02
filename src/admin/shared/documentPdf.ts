import { jsPDF } from 'jspdf';

export interface LorenaDocumentLine {
  name: string;
  sku: string;
  variant?: string;
  seller?: string;
  quantity: number;
  unitPrice: number;
}

export interface LorenaDocumentOptions {
  documentType: 'Reçu de commande' | 'Facture' | 'Bon de commande' | 'Bon de livraison';
  reference: string;
  orderId: string;
  createdAt: string;
  customer: string;
  phone?: string;
  address?: string;
  method?: string;
  paymentReference?: string;
  status?: string;
  lines: LorenaDocumentLine[];
  subtotal: number;
  discount?: number;
  shipping?: number;
  total: number;
  deliveryRequested?: boolean;
  courier?: string;
}

const LETTERHEAD_BG_PATH = '/assets/aistudio/entete_lorena_bg.png';
const money = (value: number) => `${new Intl.NumberFormat('fr-FR').format(value)} FCFA`;

function loadLetterhead(): Promise<string | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const context = canvas.getContext('2d');
        if (!context) return resolve(null);
        context.drawImage(image, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        resolve(null);
      }
    };
    image.onerror = () => resolve(null);
    image.src = LETTERHEAD_BG_PATH;
  });
}

function text(value: string) {
  return value.replace(/\u202f|\u00a0/g, ' ').replace(/[^\x09\x0A\x0D\x20-\xFF]/g, '');
}

export async function createLorenaDocument(options: LorenaDocumentOptions): Promise<jsPDF> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const letterhead = await loadLetterhead();
  if (letterhead) doc.addImage(letterhead, 'PNG', 0, 0, 210, 297, undefined, 'FAST');
  else {
    doc.setFillColor(244, 190, 56);
    doc.rect(0, 0, 210, 6, 'F');
  }

  const left = 16;
  const right = 194;
  let y = 38;
  doc.setFillColor(90, 90, 161);
  doc.roundedRect(left, y, 46, 7, 1.5, 1.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text(text(options.documentType).toUpperCase(), left + 23, y + 4.8, { align: 'center' });

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(18);
  doc.text(text(options.reference), left, y + 17);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(75, 85, 99);
  doc.text(`Commande ${options.orderId} · ${text(options.createdAt)}`, left, y + 23);

  y += 31;
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.5);
  doc.line(left, y, right, y);
  y += 8;

  const boxWidth = (178 - 6) / 2;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(229, 231, 235);
  doc.roundedRect(left, y, boxWidth, 34, 2, 2, 'FD');
  doc.roundedRect(left + boxWidth + 6, y, boxWidth, 34, 2, 2, 'FD');

  doc.setTextColor(90, 90, 161);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('CLIENT', left + 4, y + 6);
  doc.text('PAIEMENT', left + boxWidth + 10, y + 6);

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(10);
  doc.text(text(options.customer), left + 4, y + 13);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  if (options.phone) doc.text(text(options.phone), left + 4, y + 19);
  if (options.address) doc.text(doc.splitTextToSize(text(options.address), boxWidth - 8).slice(0, 2), left + 4, y + 25);

  doc.setFont('helvetica', 'bold');
  doc.text(text(options.method ?? 'À confirmer'), left + boxWidth + 10, y + 13);
  doc.setFont('helvetica', 'normal');
  doc.text(`Référence : ${text(options.paymentReference ?? '—')}`, left + boxWidth + 10, y + 20);
  doc.text(`Statut : ${text(options.status ?? 'En attente')}`, left + boxWidth + 10, y + 27);

  y += 42;
  doc.setFillColor(0, 0, 0);
  doc.rect(left, y, 178, 9, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('ARTICLE', left + 3, y + 6);
  doc.text('QTÉ', left + 122, y + 6);
  doc.text('P.U.', left + 142, y + 6);
  doc.text('MONTANT', right - 3, y + 6, { align: 'right' });
  y += 12;

  doc.setTextColor(0, 0, 0);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  for (const line of options.lines) {
    if (y > 232) {
      doc.addPage();
      if (letterhead) doc.addImage(letterhead, 'PNG', 0, 0, 210, 297, undefined, 'FAST');
      y = 38;
    }
    const label = `${text(line.name)}${line.variant ? ` · ${text(line.variant)}` : ''}`;
    doc.text(doc.splitTextToSize(label, 102).slice(0, 2), left + 3, y);
    doc.text(String(line.quantity), left + 122, y);
    doc.text(money(line.unitPrice), left + 142, y);
    doc.text(money(line.unitPrice * line.quantity), right - 3, y, { align: 'right' });
    y += 12;
  }

  y = Math.max(y + 3, 218);
  doc.setDrawColor(229, 231, 235);
  doc.line(left, y, right, y);
  y += 7;
  const totals = [
    ['Sous-total', options.subtotal],
    ['Remise', -(options.discount ?? 0)],
    ['Livraison', options.shipping ?? 0],
  ];
  doc.setFontSize(9);
  for (const [label, value] of totals) {
    doc.setTextColor(75, 85, 99);
    doc.text(label as string, right - 64, y);
    doc.setTextColor(0, 0, 0);
    doc.text(money(Number(value)), right - 3, y, { align: 'right' });
    y += 7;
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('TOTAL', right - 64, y + 5);
  doc.text(money(options.total), right - 3, y + 5, { align: 'right' });

  if (options.deliveryRequested) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(75, 85, 99);
    doc.text(`Livraison demandée${options.courier ? ` · Livreur : ${text(options.courier)}` : ''}`, left, y + 5);
  }

  return doc;
}

export async function downloadLorenaDocument(options: LorenaDocumentOptions) {
  const doc = await createLorenaDocument(options);
  const slug = options.reference.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  doc.save(`${slug}.pdf`);
}

export async function openLorenaDocument(options: LorenaDocumentOptions) {
  const doc = await createLorenaDocument(options);
  const url = doc.output('bloburl');
  window.open(url, '_blank', 'noopener,noreferrer');
}
