import { useMemo, useState } from 'react';
import { ImagePlus, MessageCircle, Paperclip, Plus, Search, Send, Trash2, Video, X } from 'lucide-react';
import { MetricCards, PageHeading } from '../shared/adminPages';
import { recordAdvisorActivity } from '../shared/advisorActivityStore';

type MessageMedia = { name: string; mimeType: string; dataUrl: string };
interface ChatMessage {
  id: string;
  author: string;
  body: string;
  sentAt: string;
  sender: 'Client' | 'Conseiller';
  media?: MessageMedia;
}
interface Conversation {
  id: string;
  customer: string;
  phone: string;
  orderId: string;
  priority: 'Basse' | 'Moyenne' | 'Haute' | 'Urgente';
  status: 'Nouveau' | 'En cours' | 'En attente client' | 'Résolu';
  unread: number;
  messages: ChatMessage[];
}

const STORAGE_KEY = 'lorena-advisor-chat-conversations-v1';
const QUICK_REPLIES_KEY = 'lorena-advisor-chat-quick-replies-v1';
const quickReplyDefaults = [
  'Bonjour, nous vérifions votre demande et revenons vers vous rapidement.',
  'Merci pour votre message. Pouvez-vous nous transmettre la référence de la commande ?',
  'Votre dossier a été transmis à notre équipe logistique pour vérification.',
  'Nous confirmons la bonne réception de votre justificatif.',
];
const mockPhoto = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><rect width="100%" height="100%" fill="#e2e8f0"/><rect x="160" y="65" width="320" height="250" rx="18" fill="#fff"/><path d="M190 265l70-80 55 55 45-45 90 90H190z" fill="#94a3b8"/><circle cx="390" cy="135" r="22" fill="#f4be38"/><text x="320" y="365" text-anchor="middle" font-family="Arial" font-size="20" fill="#475569">Photo client - exemple</text></svg>')}`;
const initialConversations: Conversation[] = [
  { id: 'SAV-118', customer: 'Paul M.', phone: '+237 6 79 21 54 08', orderId: 'LM-2402', priority: 'Urgente', status: 'En cours', unread: 2, messages: [
    { id: 'm-118-1', author: 'Paul M.', body: 'Le téléviseur est arrivé avec un écran fissuré.', sentAt: '10:14', sender: 'Client' },
    { id: 'm-118-2', author: 'Paul M.', body: 'Voici la photo du colis et de l’écran.', sentAt: '10:15', sender: 'Client', media: { name: 'photo_ecran_client.svg', mimeType: 'image/svg+xml', dataUrl: mockPhoto } },
    { id: 'm-118-3', author: 'Samuel M.', body: 'Nous avons demandé les photos du colis et du produit.', sentAt: '10:32', sender: 'Conseiller' },
  ] },
  { id: 'SUP-204', customer: 'Aline T.', phone: '+237 6 55 31 27 80', orderId: 'LM-2409', priority: 'Haute', status: 'Nouveau', unread: 1, messages: [
    { id: 'm-204-1', author: 'Aline T.', body: 'Pouvez-vous me confirmer la livraison à Bafoussam ?', sentAt: '11:06', sender: 'Client' },
  ] },
  { id: 'PAY-073', customer: 'Jean F.', phone: '+237 6 71 24 18 03', orderId: 'LM-2391', priority: 'Moyenne', status: 'En attente client', unread: 0, messages: [
    { id: 'm-073-1', author: 'Jean F.', body: 'Le débit apparaît sur mon téléphone.', sentAt: 'Hier · 16:11', sender: 'Client' },
    { id: 'm-073-2', author: 'Nadine E.', body: 'Merci de transmettre la référence de transaction.', sentAt: 'Hier · 16:24', sender: 'Conseiller' },
  ] },
  { id: 'SUP-202', customer: 'Ruth N.', phone: '+237 6 90 02 34 71', orderId: '—', priority: 'Basse', status: 'Résolu', unread: 0, messages: [
    { id: 'm-202-1', author: 'Samuel M.', body: 'Disponibilité confirmée par e-mail.', sentAt: 'Hier · 14:02', sender: 'Conseiller' },
  ] },
];

function readConversations(): Conversation[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return initialConversations;
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed as Conversation[] : initialConversations;
  } catch {
    return initialConversations;
  }
}

function readQuickReplies(): string[] {
  try {
    const saved = localStorage.getItem(QUICK_REPLIES_KEY);
    if (!saved) return quickReplyDefaults;
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : quickReplyDefaults;
  } catch {
    return quickReplyDefaults;
  }
}

function saveConversations(value: Conversation[]) {
  const serialized = JSON.stringify(value);
  if (serialized.length > 4_000_000) return false;
  try {
    localStorage.setItem(STORAGE_KEY, serialized);
    return true;
  } catch {
    return false;
  }
}

function readMedia(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Impossible de prévisualiser ce média.'));
    reader.onerror = () => reject(new Error(`Impossible de lire ${file.name}.`));
    reader.readAsDataURL(file);
  });
}

export function SupportPage() {
  const [conversations, setConversations] = useState(readConversations);
  const [quickReplies, setQuickReplies] = useState(readQuickReplies);
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState('SAV-118');
  const [message, setMessage] = useState('');
  const [media, setMedia] = useState<MessageMedia | null>(null);
  const [quickReplyDraft, setQuickReplyDraft] = useState('');
  const [manageReplies, setManageReplies] = useState(false);
  const [notice, setNotice] = useState('');
  const visibleConversations = useMemo(() => conversations.filter((conversation) => `${conversation.id} ${conversation.customer} ${conversation.phone} ${conversation.orderId}`.toLocaleLowerCase('fr').includes(query.trim().toLocaleLowerCase('fr'))), [conversations, query]);
  const selected = conversations.find((conversation) => conversation.id === selectedId);

  const updateConversation = (id: string, change: Partial<Conversation>) => {
    const next = conversations.map((conversation) => conversation.id === id ? { ...conversation, ...change } : conversation);
    if (!saveConversations(next)) {
      setNotice('Le navigateur ne peut pas conserver davantage de médias. Retirez une pièce jointe ou réduisez sa taille.');
      return;
    }
    setConversations(next);
  };

  const sendMessage = () => {
    if (!selected || (!message.trim() && !media)) return;
    const sentAt = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' }).format(new Date());
    const nextMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      author: 'Conseiller Démo',
      body: message.trim(),
      sentAt,
      sender: 'Conseiller',
      ...(media ? { media } : {}),
    };
    const next = conversations.map((conversation) => conversation.id === selected.id
      ? { ...conversation, status: 'En attente client' as const, messages: [...conversation.messages, nextMessage] }
      : conversation);
    if (!saveConversations(next)) {
      setNotice('Envoi non enregistré : stockage local plein. Retirez une pièce jointe ou réduisez sa taille.');
      return;
    }
    setConversations(next);
    setMessage('');
    setMedia(null);
    setNotice('Message ajouté au fil local. La synchronisation WhatsApp réelle nécessite une API.');
    recordAdvisorActivity('Message client préparé', `${selected.id} · ${selected.customer}${nextMessage.media ? ` · ${nextMessage.media.name}` : ''}`);
  };

  const addMedia = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
      setNotice('Seules les images et les vidéos peuvent être jointes à la conversation.');
      return;
    }
    if (file.size > 2_000_000) {
      setNotice('En mode démo local, chaque média doit faire moins de 2 Mo.');
      return;
    }
    try {
      setMedia({ name: file.name, mimeType: file.type, dataUrl: await readMedia(file) });
      setNotice('');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Erreur lors du chargement du média.');
    }
  };

  const addQuickReply = () => {
    const value = quickReplyDraft.trim();
    if (!value) return;
    const next = [value, ...quickReplies];
    try {
      localStorage.setItem(QUICK_REPLIES_KEY, JSON.stringify(next));
      setQuickReplies(next);
      setQuickReplyDraft('');
      setNotice('Réponse rapide enregistrée.');
      recordAdvisorActivity('Réponse rapide créée', value);
    } catch {
      setNotice('La réponse rapide n’a pas pu être enregistrée dans ce navigateur.');
    }
  };

  const removeQuickReply = (value: string) => {
    const next = quickReplies.filter((item) => item !== value);
    try {
      localStorage.setItem(QUICK_REPLIES_KEY, JSON.stringify(next));
      setQuickReplies(next);
      recordAdvisorActivity('Réponse rapide supprimée', value);
    } catch {
      setNotice('La réponse rapide n’a pas pu être supprimée.');
    }
  };

  return <>
    <PageHeading title="Messages & chat" subtitle="Conversations client avec historique horodaté, réponses rapides personnalisables et pièces jointes image/vidéo. Les messages et médias sont simulés localement, sans envoi WhatsApp réel." action={<button type="button" onClick={() => setManageReplies((current) => !current)} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold">{manageReplies ? 'Fermer les réponses rapides' : 'Gérer les réponses rapides'}</button>} />
    <MetricCards items={[
      { label: 'Conversations ouvertes', value: String(conversations.filter((item) => item.status !== 'Résolu').length), note: 'Tous canaux de démonstration', tone: 'text-indigo-700' },
      { label: 'Messages non lus', value: String(conversations.reduce((sum, item) => sum + item.unread, 0)), note: 'À traiter', tone: 'text-amber-700' },
      { label: 'Priorité urgente / haute', value: String(conversations.filter((item) => ['Urgente', 'Haute'].includes(item.priority) && item.status !== 'Résolu').length), note: 'Réponse prioritaire', tone: 'text-rose-700' },
    ]} />
    {notice && <p role="status" className="mb-4 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-xs font-semibold text-indigo-800">{notice}</p>}
    {manageReplies && <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><h3 className="text-sm font-extrabold">Réponses rapides préprogrammées</h3><div className="mt-3 flex gap-2"><input value={quickReplyDraft} onChange={(event) => setQuickReplyDraft(event.target.value)} placeholder="Écrire un nouveau modèle..." className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2.5 text-xs" /><button type="button" onClick={addQuickReply} disabled={!quickReplyDraft.trim()} className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-40"><Plus size={14} />Ajouter</button></div><div className="mt-3 grid gap-2 md:grid-cols-2">{quickReplies.map((reply) => <div key={reply} className="flex items-start gap-2 rounded-xl bg-slate-50 p-3"><p className="min-w-0 flex-1 text-[10px] leading-5">{reply}</p><button type="button" onClick={() => removeQuickReply(reply)} aria-label="Supprimer cette réponse rapide" className="rounded p-1 text-rose-600 hover:bg-rose-50"><Trash2 size={14} /></button></div>)}</div></section>}
    <section className="grid min-h-[620px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:grid-cols-[minmax(280px,.75fr)_minmax(0,1.25fr)]">
      <aside className="border-b border-slate-200 lg:border-b-0 lg:border-r"><div className="border-b border-slate-100 p-4"><h3 className="text-sm font-extrabold">Conversations</h3><label className="relative mt-3 block"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><span className="sr-only">Rechercher une conversation</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nom, téléphone, commande..." className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs" /></label></div><div className="max-h-[560px] divide-y divide-slate-100 overflow-y-auto">{visibleConversations.map((conversation) => {
        const latest = conversation.messages[conversation.messages.length - 1];
        return <button key={conversation.id} type="button" onClick={() => { setSelectedId(conversation.id); setNotice(''); if (conversation.unread) updateConversation(conversation.id, { unread: 0 }); }} className={`w-full p-4 text-left hover:bg-emerald-50/50 ${selectedId === conversation.id ? 'bg-emerald-50' : ''}`}><div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-emerald-100 text-sm font-black text-emerald-800">{conversation.customer.split(/\s+/).map((part) => part[0]).slice(0, 2).join('')}</span><span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-2"><span className="truncate text-xs font-extrabold">{conversation.customer}</span><span className="text-[9px] text-slate-400">{latest?.sentAt}</span></span><span className="mt-1 block truncate text-[10px] text-slate-500">{latest?.media ? '📎 Média · ' : ''}{latest?.body || latest?.media?.name}</span><span className="mt-2 flex flex-wrap items-center gap-1.5"><span className="rounded-full bg-slate-100 px-2 py-0.5 text-[8px] font-bold">{conversation.orderId}</span><span className={`rounded-full px-2 py-0.5 text-[8px] font-bold ${conversation.priority === 'Urgente' ? 'bg-rose-100 text-rose-800' : conversation.priority === 'Haute' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'}`}>{conversation.priority}</span>{conversation.unread > 0 && <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-emerald-600 px-1 text-[8px] font-black text-white">{conversation.unread}</span>}</span></span></div></button>;
      })}{visibleConversations.length === 0 && <p className="p-8 text-center text-xs text-slate-500">Aucune conversation correspondante.</p>}</div></aside>
      {selected ? <div className="flex min-h-[620px] flex-col bg-[#f0f2ed]">
        <header className="flex flex-wrap items-center gap-3 border-b border-slate-200 bg-white p-4"><span className="grid h-10 w-10 place-items-center rounded-full bg-emerald-100 text-sm font-black text-emerald-800">{selected.customer.split(/\s+/).map((part) => part[0]).slice(0, 2).join('')}</span><div className="min-w-0 flex-1"><h3 className="text-xs font-extrabold">{selected.customer}</h3><p className="mt-1 text-[10px] text-slate-500">{selected.phone} · commande {selected.orderId}</p></div><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[9px] font-bold text-emerald-800"><MessageCircle size={11} className="mr-1 inline" />WhatsApp · démo</span><select aria-label="Statut de la conversation" value={selected.status} onChange={(event) => updateConversation(selected.id, { status: event.target.value as Conversation['status'] })} className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-[9px]"><option>Nouveau</option><option>En cours</option><option>En attente client</option><option>Résolu</option></select></header>
        <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-6">{selected.messages.map((item) => <div key={item.id} className={`flex ${item.sender === 'Conseiller' ? 'justify-end' : 'justify-start'}`}><article className={`max-w-[88%] rounded-2xl p-3 shadow-sm ${item.sender === 'Conseiller' ? 'rounded-tr-sm bg-[#d9fdd3]' : 'rounded-tl-sm bg-white'}`}><p className="mb-1 text-[9px] font-extrabold text-slate-500">{item.author}</p>{item.body && <p className="whitespace-pre-wrap text-xs leading-5 text-slate-800">{item.body}</p>}{item.media && <div className="mt-2">{item.media.mimeType.startsWith('image/') ? <img src={item.media.dataUrl} alt={item.media.name} className="max-h-64 max-w-full rounded-lg object-contain" /> : item.media.mimeType.startsWith('video/') ? <video src={item.media.dataUrl} controls className="max-h-64 max-w-full rounded-lg" /> : <p className="rounded-lg bg-white/70 p-3 text-[10px]">{item.media.name}</p>}<p className="mt-1 flex items-center gap-1 text-[9px] text-slate-500">{item.media.mimeType.startsWith('video/') ? <Video size={11} /> : <ImagePlus size={11} />}{item.media.name}</p></div>}<p className="mt-2 text-right text-[8px] text-slate-500">{item.sentAt}</p></article></div>)}</div>
        <div className="border-t border-slate-200 bg-white p-3 sm:p-4"><div className="mb-2 flex gap-2 overflow-x-auto pb-1">{quickReplies.map((reply) => <button key={reply} type="button" onClick={() => setMessage(reply)} className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-2 text-[9px] font-bold text-emerald-900">{reply.length > 40 ? `${reply.slice(0, 40)}…` : reply}</button>)}</div>{media && <div className="mb-2 flex items-center gap-2 rounded-lg bg-slate-50 p-2 text-[10px]"><Paperclip size={13} /><span className="min-w-0 flex-1 truncate">{media.name}</span><button type="button" onClick={() => setMedia(null)} aria-label="Retirer le média" className="rounded p-1 text-rose-600"><X size={13} /></button></div>}<div className="flex items-end gap-2"><label className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200" title="Joindre image ou vidéo"><Paperclip size={17} /><input type="file" accept="image/*,video/*" className="sr-only" onChange={(event) => { void addMedia(event.target.files?.[0]); event.target.value = ''; }} /></label><textarea rows={2} value={message} onChange={(event) => setMessage(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendMessage(); } }} placeholder="Écrire un message..." className="min-h-11 min-w-0 flex-1 resize-none rounded-xl border border-slate-200 px-3 py-2.5 text-xs outline-none focus:border-emerald-400" /><button type="button" onClick={sendMessage} disabled={!message.trim() && !media} aria-label="Envoyer le message" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-700 text-white disabled:opacity-40"><Send size={17} /></button></div><p className="mt-2 text-[9px] text-slate-400">Image et vidéo enregistrées dans le fil de cette démo. Le même média ne sera pas transmis à WhatsApp sans intégration API.</p></div>
      </div> : <div className="grid place-items-center text-xs text-slate-500">Sélectionnez une conversation.</div>}
    </section>
  </>;
}
