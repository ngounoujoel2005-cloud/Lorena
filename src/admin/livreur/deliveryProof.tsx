import { useState } from 'react';
import { AlertTriangle, Check } from 'lucide-react';
import { updateMarketplaceDemo, type SharedDelivery, type SharedOrder } from '../shared/marketplaceDemoStore';

type MissionOutcome = 'Livré' | 'Échec';
const failureReasons = ['Client injoignable', 'Client absent à l’adresse', 'Adresse introuvable / incomplète', 'Refus du colis par le client', 'Montant espèces non disponible', 'Report demandé par le client'];
const money = (amount: number) => `${new Intl.NumberFormat('fr-FR').format(amount)} FCFA`;
const isCod = (payment: string) => payment.toLocaleLowerCase('fr').includes('livraison');

function readPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Impossible de lire la photo.'));
    reader.onerror = () => reject(new Error('Impossible de lire la photo.'));
    reader.readAsDataURL(file);
  });
}

export function DeliveryProofForm({ mission, order, onComplete }: { mission: SharedDelivery; order: SharedOrder; onComplete: (message: string) => void }) {
  const [outcome, setOutcome] = useState<MissionOutcome>('Livré');
  const [otp, setOtp] = useState('');
  const [cashReceived, setCashReceived] = useState('');
  const [failureReason, setFailureReason] = useState(failureReasons[0]);
  const [comment, setComment] = useState('');
  const [retryDate, setRetryDate] = useState('');
  const [proofPhoto, setProofPhoto] = useState<{ name: string; data: string } | null>(null);
  const [error, setError] = useState('');
  const cod = isCod(order.payment);
  const receivedAmount = Number(cashReceived) || 0;
  const change = cod ? Math.max(0, receivedAmount - order.amount) : 0;
  const selectProofPhoto = async (file?: File) => {
    if (!file) return;
    if (file.size > 1024 * 1024) {
      setError('La photo justificative doit faire moins de 1 Mo.');
      return;
    }
    try {
      setProofPhoto({ name: file.name, data: await readPhoto(file) });
      setError('');
    } catch (photoError) {
      setError(photoError instanceof Error ? photoError.message : 'Impossible de charger la photo.');
    }
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (outcome === 'Livré') {
      if (!/^\d{4,6}$/.test(otp)) {
        setError('Saisissez le code OTP client de 4 à 6 chiffres pour confirmer la remise.');
        return;
      }
      if (cod && receivedAmount < order.amount) {
        setError(`Encaissez au moins le montant exact de ${money(order.amount)} avant de confirmer.`);
        return;
      }
      const timestamp = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date());
      const gps = '4.0511, 9.7679 · GPS simulé';
      updateMarketplaceDemo((current) => ({
        ...current,
        deliveries: current.deliveries.map((delivery) => delivery.id === mission.id
          ? { ...delivery, status: 'Livrée', eta: `Livrée · ${timestamp}`, proofName: proofPhoto?.name, proofData: proofPhoto?.data, timeline: [...delivery.timeline, `${timestamp} · Remise confirmée avec OTP · ${gps}${proofPhoto ? ` · Photo : ${proofPhoto.name}` : ''}`] }
          : delivery),
        orders: current.orders.map((item) => item.id === order.id ? { ...item, status: 'Livrée' } : item),
        cashEntries: cod ? [
          { id: `COD-${order.id}-${Date.now()}`, orderId: order.id, customer: mission.customer, amount: order.amount, receivedAt: timestamp, status: 'En main' },
          ...current.cashEntries,
        ] : current.cashEntries,
        couriers: current.couriers.map((courier) => courier.name === mission.courier && !current.deliveries.some((delivery) => delivery.courier === courier.name && delivery.id !== mission.id && !['Livrée', 'Échec / reportée'].includes(delivery.status))
          ? { ...courier, status: 'Disponible' }
          : courier),
      }));
      onComplete(`Remise confirmée · ${mission.id}${cod ? ` · ${money(order.amount)} ajoutés à votre caisse` : ''}.`);
      return;
    }

    const details = `${failureReason}${comment.trim() ? ` · ${comment.trim()}` : ''}${retryDate ? ` · Repassage proposé : ${retryDate}` : ''}${proofPhoto ? ` · Photo : ${proofPhoto}` : ''}`;
    const timestamp = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date());
    updateMarketplaceDemo((current) => ({
      ...current,
      deliveries: current.deliveries.map((delivery) => delivery.id === mission.id
        ? { ...delivery, status: 'Échec / reportée', incident: details, eta: retryDate ? `Repassage proposé · ${retryDate}` : 'Nouvelle tentative à planifier', proofName: proofPhoto?.name, proofData: proofPhoto?.data, timeline: [...delivery.timeline, `${timestamp} · Incident signalé : ${details}`] }
        : delivery),
      orders: current.orders.map((item) => item.id === order.id ? { ...item, status: 'À assigner' } : item),
      couriers: current.couriers.map((courier) => courier.name === mission.courier && !current.deliveries.some((delivery) => delivery.id !== mission.id && delivery.courier === courier.name && !['Livrée', 'Échec / reportée'].includes(delivery.status))
        ? { ...courier, status: 'Disponible' }
        : courier),
    }));
    onComplete(`Échec de livraison signalé pour ${mission.id}; suivi partagé avec la Logistique et le Conseiller.`);
  };

  return <form onSubmit={submit} className="mt-4 space-y-3">
    <div className="grid grid-cols-2 gap-2"><button type="button" onClick={() => { setOutcome('Livré'); setError(''); }} className={`min-h-12 rounded-xl text-xs font-extrabold ${outcome === 'Livré' ? 'bg-emerald-700 text-white' : 'border-2 border-slate-200'}`}><Check size={15} className="mr-1 inline" />Confirmer la remise</button><button type="button" onClick={() => { setOutcome('Échec'); setError(''); }} className={`min-h-12 rounded-xl text-xs font-extrabold ${outcome === 'Échec' ? 'bg-rose-700 text-white' : 'border-2 border-slate-200'}`}><AlertTriangle size={15} className="mr-1 inline" />Signaler un échec</button></div>
    {outcome === 'Livré' ? <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3"><label className="block text-xs font-extrabold">Code OTP / PIN client<input inputMode="numeric" autoComplete="one-time-code" value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="Code communiqué par le client" className="mt-2 min-h-12 w-full rounded-lg border border-emerald-200 bg-white px-3 text-base tracking-[.25em] outline-none focus:border-emerald-600" /><span className="mt-1 block text-[9px] font-medium text-slate-500">Code de démonstration : 492816 · localisation GPS capturée au moment de la remise.</span></label>{cod && <div className="rounded-lg bg-white p-3"><p className="text-[10px] font-extrabold text-amber-900">À percevoir : {money(order.amount)}</p><label className="mt-2 block text-[10px] font-bold">Montant reçu en espèces<input inputMode="numeric" type="number" min={order.amount} value={cashReceived} onChange={(event) => setCashReceived(event.target.value)} placeholder={`${order.amount}`} className="mt-1.5 min-h-12 w-full rounded-lg border border-slate-200 px-3 text-base font-bold" /></label><p className="mt-2 text-xs font-extrabold text-emerald-800">Monnaie à rendre : {money(change)}</p></div>}<label className="block text-[10px] font-bold">Preuve photo (facultative)<input type="file" accept="image/*" capture="environment" onChange={(event) => { void selectProofPhoto(event.target.files?.[0]); event.target.value = ''; }} className="mt-1.5 min-h-12 w-full rounded-lg border border-emerald-200 bg-white p-2 text-[10px]" /></label>{proofPhoto && <img src={proofPhoto.data} alt={`Photo justificative ${proofPhoto.name}`} className="max-h-40 rounded-lg object-cover" />}</div> : <div className="space-y-3 rounded-xl border border-rose-200 bg-rose-50 p-3"><label className="block text-xs font-extrabold">Motif de l’échec<select value={failureReason} onChange={(event) => setFailureReason(event.target.value)} className="mt-2 min-h-12 w-full rounded-lg border border-rose-200 bg-white px-3 text-xs">{failureReasons.map((reason) => <option key={reason}>{reason}</option>)}</select></label><div className="grid grid-cols-2 gap-2"><label className="text-[10px] font-bold">Proposer une date<input type="date" value={retryDate} onChange={(event) => setRetryDate(event.target.value)} className="mt-1.5 min-h-12 w-full rounded-lg border border-rose-200 bg-white px-2 text-[10px]" /></label><label className="text-[10px] font-bold">Photo justificative<input type="file" accept="image/*" capture="environment" onChange={(event) => { void selectProofPhoto(event.target.files?.[0]); event.target.value = ''; }} className="mt-1.5 min-h-12 w-full rounded-lg border border-rose-200 bg-white p-2 text-[9px]" /></label></div>{proofPhoto && <img src={proofPhoto.data} alt={`Photo justificative ${proofPhoto.name}`} className="max-h-40 rounded-lg object-cover" />}<label className="block text-[10px] font-bold">Commentaire (facultatif)<textarea rows={2} value={comment} onChange={(event) => setComment(event.target.value)} className="mt-1.5 w-full rounded-lg border border-rose-200 bg-white p-3 text-xs" placeholder="Détail utile pour le prochain passage" /></label></div>}
    {error && <p role="alert" className="rounded-lg bg-rose-100 px-3 py-2 text-[10px] font-bold leading-4 text-rose-900">{error}</p>}
    <button type="submit" className={`min-h-14 w-full rounded-xl text-sm font-black text-white ${outcome === 'Livré' ? 'bg-emerald-700' : 'bg-rose-700'}`}>{outcome === 'Livré' ? cod ? 'Confirmer remise & encaissement' : 'Valider la remise' : 'Enregistrer l’échec'}</button>
  </form>;
}
