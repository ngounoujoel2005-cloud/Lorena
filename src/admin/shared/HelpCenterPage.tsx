import { useMemo, useState } from 'react';
import { ArrowUpRight, BookOpen, CircleHelp, Search, ShieldCheck, Store } from 'lucide-react';
import type { AdminRole, WorkspaceNavItem } from './adminTypes';
import { ROLE_LABELS } from './adminTypes';

interface HelpCenterPageProps {
  role: AdminRole;
  navigation: WorkspaceNavItem[];
  onNavigate: (pageId: string) => void;
}

interface PageGuide {
  purpose: string;
  workflow: string;
  actions: string[];
}

const roleGuides: Record<AdminRole, { summary: string; scope: string; steps: string[] }> = {
  admin: {
    summary: 'Pilotez les accès, les boutiques, le catalogue, les commandes, les paiements et les contrôles de la plateforme.',
    scope: 'L’administration dispose d’une vue globale. Toute modification sensible doit être vérifiée et documentée.',
    steps: ['Choisissez un pôle dans la barre latérale.', 'Ouvrez un module et filtrez la liste avant d’agir.', 'Confirmez les changements; les opérations sensibles sont inscrites dans le journal de démonstration.'],
  },
  accountant: {
    summary: 'Contrôlez les transactions, les écarts, les clôtures et les reversements depuis les modules financiers.',
    scope: 'Cet espace est orienté consultation et contrôle financier; les droits réels devront être appliqués côté serveur.',
    steps: ['Commencez par la vue générale et les alertes.', 'Rapprochez les opérations par canal et examinez les anomalies.', 'Vérifiez les montants de clôture avant toute approbation.'],
  },
  advisor: {
    summary: 'Gérez les commandes assistées, les demandes clients, les reçus, les livraisons, le catalogue et les campagnes.',
    scope: 'Utilisez les informations client uniquement pour traiter sa demande et sa commande.',
    steps: ['Recherchez le client ou la commande.', 'Complétez les informations manquantes avant validation.', 'Suivez le reçu, la livraison et les échanges depuis leurs modules respectifs.'],
  },
  logistics: {
    summary: 'Orchestrez les livreurs, les expéditions, le stock, la modération vendeur et les contrôles qualité.',
    scope: 'Les décisions vendeur et les changements de stock doivent rester traçables; communiquez toujours le motif d’un refus ou d’une suspension.',
    steps: ['Consultez les alertes de stock et de livraison.', 'Sélectionnez une commande, un vendeur ou un produit précis.', 'Enregistrez l’état constaté, la décision et son motif.'],
  },
  courier: {
    summary: 'Consultez vos missions, mettez à jour les statuts de livraison et suivez les encaissements qui vous sont confiés.',
    scope: 'Un livreur ne doit traiter que les missions qui lui sont assignées et les encaissements correspondants.',
    steps: ['Vérifiez les missions assignées et leur adresse.', 'Mettez à jour le statut après l’action réelle.', 'Déclarez tout échec avec son motif et rapprochez la caisse.'],
  },
  seller: {
    summary: 'Gérez les produits, le stock, les sous-commandes, les expéditions, les retours et les reversements de votre boutique.',
    scope: 'Chaque compte vendeur est rattaché à sa propre boutique; ses listes et son stockage local sont séparés des autres vendeurs.',
    steps: ['Vérifiez que le nom de votre boutique correspond à votre compte.', 'Soumettez les produits à modération et traitez les commandes de votre boutique.', 'Acceptez le contrat en vigueur et consultez les notifications de statut.'],
  },
};

const roleScreenshots: Record<AdminRole, string> = {
  admin: '/assets/help-center/admin.png',
  accountant: '/assets/help-center/accountant.png',
  advisor: '/assets/help-center/advisor.png',
  logistics: '/assets/help-center/logistics.png',
  courier: '/assets/help-center/courier.png',
  seller: '/assets/help-center/seller.png',
};

const pageGuides: Record<string, PageGuide> = {
  'admin-home': { purpose: 'Vue exécutive du GMV, des ventes, des paiements, des vendeurs et des tendances.', workflow: 'Choisissez une période, comparez les indicateurs et ouvrez le module concerné depuis les raccourcis.', actions: ['Sélecteur de période : ajuste les données affichées.', 'Cartes et graphiques : repèrent les écarts et les évolutions.'] },
  'accountant-home': { purpose: 'Synthèse financière et alertes de rapprochement.', workflow: 'Examinez les écarts puis ouvrez le rapprochement ou la clôture correspondante.', actions: ['Raccourcis : ouvrent les écritures à vérifier.', 'Filtres de période : limitent la synthèse.'] },
  finance: { purpose: 'Grand livre des paiements avec canal, payeur, commande, vendeur et statut de rapprochement.', workflow: 'Filtrez les transactions, ouvrez leur détail puis rapprochez ou signalez une anomalie.', actions: ['Marquer comme rapproché : confirme la vérification.', 'Signaler une anomalie : consignez un écart et son explication.'] },
  'store-approvals': { purpose: 'File d’inspection des demandes de boutique, des pièces et du contrat vendeur.', workflow: 'Sélectionnez un dossier, vérifiez l’identité et les justificatifs, puis rendez une décision motivée.', actions: ['Valider & activer : disponible si les conditions requises sont satisfaites.', 'Demander un complément / Rejeter : fournissez un motif détaillé.'] },
  'catalog-ads': { purpose: 'Gestion des produits globaux, campagnes promotionnelles et emplacements publicitaires.', workflow: 'Choisissez le type de contenu, définissez la cible et la période, puis vérifiez son statut.', actions: ['Créer : ouvre le formulaire de campagne ou d’annonce.', 'Modifier / Dépublier : met à jour la visibilité et la diffusion.'] },
  payments: { purpose: 'Suivi des paiements, remboursements et opérations à contrôler.', workflow: 'Recherchez la référence, examinez les justificatifs et vérifiez le statut avant validation.', actions: ['Valider : confirme l’opération sélectionnée.', 'Rembourser / Annuler : vérifiez le montant et indiquez un motif.'] },
  settlements: { purpose: 'Clôture périodique des canaux de paiement et contrôle des reversements vendeurs.', workflow: 'Comparez le théorique au réel, renseignez l’observation puis validez la période.', actions: ['Enregistrer le comptage : conserve le montant constaté.', 'Approuver les reversements : confirme les montants nets après contrôle.'] },
  orders: { purpose: 'Vue administrative des commandes et de leurs étapes de traitement.', workflow: 'Filtrez par référence ou statut, ouvrez la commande et appliquez uniquement une transition autorisée.', actions: ['Changer le statut : suit le cycle de commande.', 'Notes / documents : ajoutent une trace ou ouvrent le bon associé.'] },
  'accountant-orders': { purpose: 'Consultation des commandes associées aux écritures financières.', workflow: 'Recherchez une commande puis rapprochez ses montants avec les transactions liées.', actions: ['Filtres : isolent une période ou un statut.', 'Détail : permet de vérifier références et totaux.'] },
  team: { purpose: 'Gestion des comptes, rôles et statuts des utilisateurs internes et partenaires.', workflow: 'Recherchez un compte, vérifiez son rôle puis modifiez uniquement les autorisations nécessaires.', actions: ['Créer / Modifier : renseigne l’identité et le rôle.', 'Activer / Suspendre : change l’accès au compte.', 'Le compte de la session active ne peut pas être supprimé ou rétrogradé.'] },
  permissions: { purpose: 'Matrice des autorisations disponibles par module et par rôle.', workflow: 'Comparez les droits et n’accordez que les accès indispensables à la mission.', actions: ['Sélecteur de rôle : affiche les permissions concernées.', 'Enregistrer : conserve la matrice de démonstration.'] },
  audit: { purpose: 'Journal chronologique des actions sensibles, sessions et événements de traçabilité.', workflow: 'Filtrez par acteur, action ou période; ouvrez les détails pour comparer l’état avant/après.', actions: ['Filtres : réduisent le journal.', 'Détail : expose l’acteur, l’heure, la cible et le résultat.'] },
  'accountant-audit': { purpose: 'Consultation en lecture du journal utile aux contrôles financiers.', workflow: 'Filtrez les événements reliés aux paiements, remboursements et clôtures.', actions: ['Filtres : isolent les événements pertinents.', 'Exporter : conserve l’extrait pour le contrôle.'] },
  security: { purpose: 'Suivi des alertes de sécurité, incidents et contrôles d’accès.', workflow: 'Examinez la gravité, documentez le traitement et escaladez les incidents non résolus.', actions: ['Marquer comme traité : clôture l’alerte après vérification.', 'Ajouter une note : conserve le contexte de résolution.'] },
  settings: { purpose: 'Configuration générale des paramètres et règles communes de la plateforme.', workflow: 'Vérifiez l’impact du paramètre, modifiez sa valeur puis enregistrez.', actions: ['Enregistrer : applique les valeurs de démonstration.', 'Réinitialiser : rétablit les valeurs initiales de la section.'] },
  'admin-content': { purpose: 'Gestion des contenus, bannières, FAQ, pages éditoriales et mentions légales.', workflow: 'Créez ou sélectionnez un contenu, vérifiez son aperçu, puis publiez-le ou planifiez sa diffusion.', actions: ['Créer / Modifier : ouvre l’éditeur.', 'Publier / Dépublier : change la visibilité publique.'] },
  'admin-reports': { purpose: 'Rapports commerciaux et exports comptables ou analytiques.', workflow: 'Sélectionnez une période et un rapport, vérifiez les filtres puis lancez l’export.', actions: ['Générer : calcule le rapport de démonstration.', 'Exporter : télécharge le format proposé.'] },
  'advisor-home': { purpose: 'Suivi de l’activité conseiller, des reçus, commandes assistées et demandes urgentes.', workflow: 'Traitez les éléments prioritaires puis poursuivez chaque dossier dans son module dédié.', actions: ['Raccourcis : ouvrent les files du service.', 'Activité récente : montre les opérations de cette session conseiller.'] },
  'assisted-orders': { purpose: 'Recherche de clients et produits, constitution d’un panier assisté et suivi des factures créées.', workflow: 'Sélectionnez ou créez le client, ajoutez des produits, vérifiez le panier, choisissez le paiement et validez.', actions: ['Nouveau client : ouvre la fiche client.', 'Ajouter au panier : ajoute le produit choisi.', 'Valider : génère la facture et le reçu de la commande.'] },
  support: { purpose: 'Échanges directs avec les clients et suivi des conversations du service après-vente.', workflow: 'Ouvrez la conversation, répondez au client et utilisez une réponse rapide si elle convient.', actions: ['Envoyer : transmet le message.', 'Réponse rapide : insère un texte préenregistré.', 'Joindre : ajoute un média pris en charge.'] },
  receipts: { purpose: 'Vérification des reçus client et de la preuve de paiement associée à la commande.', workflow: 'Sélectionnez un reçu, comparez le montant et la référence, examinez la preuve puis décidez.', actions: ['Approuver : confirme le paiement vérifié.', 'Rejeter : indiquez pourquoi la preuve ne correspond pas.'] },
  'advisor-deliveries': { purpose: 'Suivi des bons de livraison et des changements d’état des colis.', workflow: 'Ouvrez le bon, assignez un livreur disponible et contrôlez les étapes jusqu’à la livraison.', actions: ['Assigner : notifie le livreur choisi.', 'Mettre à jour : consigne le statut et le motif en cas d’incident.'] },
  catalogue: { purpose: 'Catalogue produits global et file de modération des fiches.', workflow: 'Recherchez un produit, examinez les photos et caractéristiques, puis publiez ou demandez une correction.', actions: ['Créer / Modifier : ouvre l’éditeur de fiche.', 'Approuver : publie la fiche conforme.', 'Rejeter / Masquer : bloque sa visibilité avec un motif.'] },
  campaigns: { purpose: 'Liste des promotions et bons actifs, planifiés ou terminés.', workflow: 'Vérifiez les produits ciblés, les dates et les conditions avant d’activer une campagne.', actions: ['Créer une promotion : ouvre le formulaire.', 'Produit cible : sélectionne un ou plusieurs articles.', 'Aperçu : vérifie la présentation avant validation.'] },
  'campaign-create': { purpose: 'Création ou édition d’une campagne promotionnelle.', workflow: 'Définissez le titre, la remise, les produits ciblés et les dates; contrôlez l’aperçu puis enregistrez.', actions: ['Choisir les produits : ouvre le sélecteur de catalogue.', 'Enregistrer : ajoute la campagne à la liste.'] },
  'reviews-returns': { purpose: 'Modération des avis et suivi des retours clients.', workflow: 'Vérifiez l’avis ou le retour et choisissez une décision cohérente avec les règles.', actions: ['Approuver : rend l’avis visible.', 'Masquer : le retire de l’affichage public.', 'Rejeter : supprime l’avis de la file de démonstration.'] },
  'data-tools': { purpose: 'Sauvegarde et import des données client, produits, catégories, factures et bons.', workflow: 'Choisissez les données à inclure, sélectionnez un format pris en charge, puis vérifiez le fichier avant import.', actions: ['Exporter : génère une archive selon le format proposé.', 'Importer : charge un fichier compatible après confirmation.'] },
  'logistics-home': { purpose: 'Vue des opérations, du stock critique, des colis et des tâches de modération.', workflow: 'Traitez les alertes puis ouvrez le module opérationnel adapté.', actions: ['Cartes d’alerte : ouvrent la file liée.', 'Recherche globale : retrouve commandes, colis, produits ou livreurs.'] },
  couriers: { purpose: 'Gestion des profils livreurs, de leur disponibilité et de leur activité.', workflow: 'Sélectionnez un livreur et vérifiez sa disponibilité avant assignation.', actions: ['Ajouter : crée un profil de démonstration.', 'Modifier : met à jour les coordonnées ou le statut.'] },
  dispatch: { purpose: 'Assignation des commandes et livraisons aux livreurs disponibles.', workflow: 'Filtrez les commandes prêtes, sélectionnez un livreur disponible puis confirmez l’affectation.', actions: ['Assigner : affecte le colis et notifie le livreur.', 'Réassigner : change l’affectation avec un motif si nécessaire.'] },
  'delivery-zones': { purpose: 'Configuration des zones, tarifs et délais de livraison.', workflow: 'Choisissez une zone ou une catégorie, modifiez les règles puis enregistrez.', actions: ['Ajouter : crée une zone ou catégorie.', 'Modifier / Supprimer : met à jour l’élément sélectionné.'] },
  shipments: { purpose: 'Préparation, regroupement et suivi des expéditions.', workflow: 'Vérifiez le contenu du colis, les sous-commandes et le bon avant de changer son étape.', actions: ['Préparer : confirme le colis prêt.', 'Consolider : regroupe les colis d’une commande.', 'Signaler : consigne un incident.'] },
  'vendor-moderation': { purpose: 'Inspection et modération des produits soumis par les vendeurs.', workflow: 'Sélectionnez le vendeur et la fiche, vérifiez les images et attributs puis rendez une décision.', actions: ['Approuver : autorise la publication.', 'Demander une modification / Rejeter : indiquez le motif au vendeur.'] },
  inventory: { purpose: 'Catalogue global, produits et niveaux de stock.', workflow: 'Recherchez par nom, SKU ou vendeur, puis inspectez la fiche avant de modifier le stock.', actions: ['Ajouter / Modifier : ouvre la fiche produit.', 'Ajuster le stock : enregistre une entrée ou sortie.', 'Masquer : retire un produit de la vente.'] },
  movements: { purpose: 'Historique des réceptions, sorties et ajustements d’inventaire.', workflow: 'Filtrez le journal, vérifiez la quantité et le motif puis ouvrez le produit concerné.', actions: ['Enregistrer un mouvement : saisit le type, la quantité et la raison.', 'Détail : affiche les mouvements d’une référence.'] },
  'partner-sellers': { purpose: 'Dossiers des vendeurs, état de leurs boutiques et décisions d’accès.', workflow: 'Ouvrez un vendeur pour inspecter les informations, puis activez, suspendez ou rejetez avec justification.', actions: ['Valider / Rejeter : traite le dossier.', 'Suspendre / Réactiver : contrôle l’accès vendeur.', 'Supprimer : retire le dossier et ses produits de démonstration.'] },
  'returns-logistics': { purpose: 'Contrôles qualité, preuves photo, décisions de réception et retours.', workflow: 'Créez une inspection, choisissez vendeur et produit, documentez l’état et l’authenticité puis enregistrez le verdict.', actions: ['Créer un contrôle : ouvre le formulaire d’inspection.', 'Ajouter une preuve : joint une ou plusieurs photos.', 'Valider : enregistre le rapport et informe le vendeur concerné.'] },
  'courier-home': { purpose: 'Liste de vos missions de livraison et statut de disponibilité.', workflow: 'Ouvrez une mission assignée et mettez à jour son état à chaque étape réelle.', actions: ['Disponible / En pause : indique votre disponibilité.', 'Prêt / En livraison / Livré : enregistre l’étape effectuée.'] },
  cash: { purpose: 'Suivi des paiements en espèces collectés et remis.', workflow: 'Vérifiez chaque référence et saisissez le montant réellement remis.', actions: ['Confirmer la remise : rapproche l’encaissement.', 'Signaler un écart : consigne le montant et l’explication.'] },
  'courier-history': { purpose: 'Historique des livraisons et opérations de caisse du livreur.', workflow: 'Filtrez les missions passées et consultez leurs statuts ou motifs d’échec.', actions: ['Filtres : réduisent la liste.', 'Détail : affiche les heures et les événements de la mission.'] },
  'seller-home': { purpose: 'Indicateurs de vente, commandes, produits et alertes propres à votre boutique.', workflow: 'Traitez d’abord les notifications puis utilisez les raccourcis vers vos modules.', actions: ['Cartes : affichent l’activité de votre boutique uniquement.', 'Notifications : ouvrent l’élément à traiter.'] },
  'seller-products': { purpose: 'Catalogue des produits associés à votre boutique.', workflow: 'Créez une fiche ou ouvrez un produit existant; les nouveautés attendent la modération avant publication.', actions: ['Créer une fiche : ouvre le formulaire.', 'Modifier : corrige les données du produit.', 'Soumettre : transmet la fiche à la modération.'] },
  'seller-create': { purpose: 'Création d’une fiche produit vendeur.', workflow: 'Renseignez le titre, la catégorie, les caractéristiques, le prix, le stock et les images puis soumettez.', actions: ['Ajouter une image : joint le visuel du produit.', 'Enregistrer / Soumettre : conserve la fiche et l’envoie à validation.'] },
  'seller-orders': { purpose: 'Sous-commandes et produits vendus par votre boutique.', workflow: 'Vérifiez les lignes et les délais, préparez le colis et mettez à jour les étapes autorisées.', actions: ['Confirmer : accepte la sous-commande.', 'Préparer / Expédier : avance son traitement.', 'Signaler : documente rupture ou incident.'] },
  'seller-stock': { purpose: 'Suivi des quantités disponibles dans votre boutique.', workflow: 'Recherchez le produit, vérifiez le stock actuel et enregistrez chaque correction.', actions: ['Ajuster : saisit la quantité et la raison.', 'Alerte stock : indique un seuil à surveiller.'] },
  'seller-store': { purpose: 'Profil public, coordonnées, horaires et politiques de votre boutique.', workflow: 'Modifiez les informations, vérifiez l’aperçu puis enregistrez.', actions: ['Enregistrer la boutique : sauvegarde les changements.', 'Mode vacances : suspend temporairement les ventes.', 'Demander la fermeture : transmet une demande motivée.'] },
  'seller-application': { purpose: 'Contrat vendeur en vigueur et historique des versions acceptées.', workflow: 'Lisez la version active, cochez l’acceptation et confirmez pour rétablir les fonctions contractuelles.', actions: ['Accepter le contrat : enregistre la version et la date.', 'Historique : consulte les versions précédentes.'] },
  'seller-shipments': { purpose: 'Création d’expéditions et suivi des retours ou litiges de réception.', workflow: 'Sélectionnez les articles concernés, renseignez la date de dépôt et suivez le bon de réception.', actions: ['Créer une expédition : enregistre les articles déposés.', 'Répondre au retour : accepte ou conteste en donnant une explication.', 'Joindre une preuve : documente le dossier.'] },
  'seller-marketplace': { purpose: 'Conditions communes de vente et aperçu des paniers contenant vos produits.', workflow: 'Consultez les règles applicables et préparez les lignes qui vous concernent.', actions: ['Paniers : ne montrent que les articles de votre boutique.', 'Voir la commande : ouvre les détails autorisés de votre sous-commande.'] },
  'seller-statements': { purpose: 'Relevés de ventes, commissions, retours déduits et reversements de votre boutique.', workflow: 'Choisissez une période, vérifiez le net dû puis comparez-le au paiement reçu.', actions: ['Ouvrir le relevé : détaille les lignes.', 'Signaler un écart : transmet une contestation documentée.'] },
  'seller-disputes': { purpose: 'Historique des litiges, refus de produits, suspensions et demandes de fermeture.', workflow: 'Ouvrez un dossier, relisez le motif et transmettez une réponse ou une pièce justificative.', actions: ['Répondre : ajoute votre commentaire.', 'Demander une révision : soumet le dossier à l’administration.'] },
};

function DashboardPreview({ role }: Pick<HelpCenterPageProps, 'role'>) {
  return <figure className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 p-3 shadow-sm sm:p-4">
    <div className="max-h-[440px] overflow-auto rounded-xl bg-white">
      <img src={roleScreenshots[role]} alt={`Capture d’écran du tableau de bord ${ROLE_LABELS[role]}`} loading="lazy" className="h-auto w-full object-contain object-top" />
    </div>
    <figcaption className="px-1 pt-2 text-[10px] leading-5 text-slate-400">Capture de l’espace de démonstration. Les données visibles sont fictives.</figcaption>
  </figure>;
}

export function HelpCenterPage({ role, navigation, onNavigate }: HelpCenterPageProps) {
  const [query, setQuery] = useState('');
  const modules = useMemo(() => navigation.filter((item) => item.id !== 'help-center'), [navigation]);
  const normalizedQuery = query.trim().toLocaleLowerCase('fr');
  const visibleModules = modules.filter((item) =>
    `${item.label} ${item.group} ${pageGuides[item.id]?.purpose ?? ''}`.toLocaleLowerCase('fr').includes(normalizedQuery));
  const groups = [...new Set(visibleModules.map((item) => item.group))];
  const guide = roleGuides[role];

  return <div className="space-y-6">
    <section className="rounded-3xl bg-slate-950 p-5 text-white sm:p-8">
      <div className="flex items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-indigo-500/20 text-indigo-200"><CircleHelp size={22} /></span>
        <div><p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-indigo-300">Guide de navigation · {ROLE_LABELS[role]}</p><h1 className="mt-1 text-2xl font-black sm:text-3xl">Centre d’aide</h1><p className="mt-2 max-w-3xl text-xs leading-6 text-slate-300">{guide.summary}</p></div>
      </div>
      <div className="mt-5 grid gap-2 sm:grid-cols-3">{guide.steps.map((step, index) => <div key={step} className="rounded-xl border border-white/10 bg-white/[.05] p-3"><span className="text-[9px] font-extrabold text-indigo-300">ÉTAPE {index + 1}</span><p className="mt-1 text-[10px] leading-5 text-slate-200">{step}</p></div>)}</div>
    </section>

    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(280px,.65fr)]">
      <section className="space-y-5">
        <DashboardPreview role={role} />
        <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-4">
          <div className="flex items-start gap-2.5"><ShieldCheck size={17} className="mt-0.5 shrink-0 text-indigo-700" /><div><h2 className="text-xs font-extrabold text-indigo-950">Périmètre des données</h2><p className="mt-1 text-[10px] leading-5 text-indigo-900">{guide.scope}</p><p className="mt-1 text-[10px] leading-5 text-indigo-900">Ce projet fonctionne encore avec des données de démonstration dans le navigateur. Le cloisonnement de l’interface ne remplace pas l’authentification ni les contrôles d’autorisation côté serveur avant une mise en production.</p></div></div>
        </div>
      </section>

      <aside className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2"><BookOpen size={16} className="text-indigo-600" /><h2 className="text-sm font-extrabold">Parcours conseillé</h2></div>
        <ol className="mt-4 space-y-3">{[
          'Repérez votre rôle et les modules autorisés dans la navigation.',
          'Utilisez la recherche globale pour retrouver une référence, un produit ou une personne.',
          'Vérifiez les données avant toute validation, suspension, suppression ou opération financière.',
          'Utilisez le menu de profil pour modifier vos coordonnées ou votre mot de passe de démonstration.',
        ].map((text, index) => <li key={text} className="flex gap-2.5 text-[10px] leading-5 text-slate-600"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-slate-100 text-[9px] font-extrabold text-slate-700">{index + 1}</span>{text}</li>)}</ol>
        <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50 p-3"><div className="flex items-center gap-2"><Store size={14} className="text-slate-500" /><p className="text-[10px] font-extrabold">Comptes et boutiques séparés</p></div><p className="mt-1 text-[9px] leading-5 text-slate-500">Les comptes vendeur de démonstration sont indépendants. Les données client privées (panier, commandes, favoris, historique et chat) sont enregistrées par identité dans ce navigateur.</p></div>
      </aside>
    </div>

    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-[9px] font-extrabold uppercase tracking-wider text-indigo-600">Documentation des modules</p><h2 className="mt-1 text-lg font-black">Onglets, parcours et actions</h2><p className="mt-1 text-[10px] text-slate-500">Les descriptions sont adaptées au rôle connecté et aux modules affichés dans sa navigation.</p></div>
        <label className="relative block w-full sm:max-w-xs"><span className="sr-only">Rechercher un module</span><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher un onglet..." className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-xs outline-none focus:border-indigo-400" /></label>
      </div>
      {groups.length ? groups.map((group) => <div key={group} className="mt-5"><h3 className="border-b border-slate-100 pb-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">{group}</h3><div className="mt-3 grid gap-3 lg:grid-cols-2">{visibleModules.filter((item) => item.group === group).map((item) => {
        const pageGuide = pageGuides[item.id] ?? { purpose: `Espace de travail « ${item.label} » pour le rôle ${ROLE_LABELS[role]}.`, workflow: 'Consultez la liste, sélectionnez un élément et suivez les instructions du formulaire avant d’enregistrer.', actions: ['Rechercher / Filtrer : repère les éléments concernés.', 'Enregistrer / Valider : confirme les changements affichés.'] };
        return <article key={item.id} className="rounded-xl border border-slate-200 p-4 transition hover:border-indigo-200 hover:shadow-sm">
          <div className="flex items-start justify-between gap-3"><div><p className="text-[9px] font-bold text-indigo-600">{group}</p><h4 className="mt-1 text-xs font-extrabold text-slate-900">{item.label}</h4></div><button type="button" onClick={() => onNavigate(item.id)} className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1.5 text-[9px] font-extrabold text-indigo-700 hover:bg-indigo-100">Ouvrir <ArrowUpRight size={12} /></button></div>
          <p className="mt-2 text-[10px] leading-5 text-slate-600">{pageGuide.purpose}</p><p className="mt-2 text-[10px] leading-5 text-slate-600"><strong>Parcours :</strong> {pageGuide.workflow}</p>
          <ul className="mt-2 space-y-1">{pageGuide.actions.map((action) => <li key={action} className="text-[9px] leading-4 text-slate-500">• {action}</li>)}</ul>
        </article>;
      })}</div></div>) : <p className="mt-5 rounded-xl bg-slate-50 p-5 text-center text-xs text-slate-500">Aucun module ne correspond à cette recherche.</p>}
    </section>
  </div>;
}
