import type { BotVariant } from "./Orb";

export type FeatureDetailItem = {
  title: string;
  description: string;
};

export const FEATURE_DETAILS: Record<BotVariant, FeatureDetailItem[]> = {
  reception: [
    {
      title: "Réponse IA 24h/24",
      description:
        "Décroche sur votre numéro pro quand vous êtes en intervention ou hors horaires.",
    },
    {
      title: "Voix IA & profil métier",
      description:
        "Choix et aperçu de la voix, configurée selon votre corps de métier BTP.",
    },
    {
      title: "Horaires personnalisables",
      description:
        "Définissez vos plages d'ouverture et de prise en charge.",
    },
    {
      title: "Qualification complète",
      description:
        "Récupère automatiquement le besoin, l'adresse, l'urgence et les coordonnées.",
    },
    {
      title: "Fiche appel structurée",
      description:
        "Résumé clair, durée, statut de rappel (Rappelé / À rappeler) et édition rapide.",
    },
    {
      title: "Prise de rendez-vous auto",
      description:
        "Propose vos créneaux libres et bloque directement l'Agenda.",
    },
    {
      title: "Actions en un geste",
      description:
        "Rappeler, envoyer un SMS, lancer l'itinéraire (Plans, Google Maps, Waze) ou créer un devis.",
    },
    {
      title: "Tri Récents / À rappeler",
      description:
        "Suivi des rappels en attente avec pastille et historique complet par appelant.",
    },
    {
      title: "Répertoire Clients intégré",
      description:
        "Base clients alphabétique, recherche instantanée et fiches liées aux appels, chantiers et factures.",
    },
  ],
  agenda: [
    {
      title: "3 vues (Jour, Mois, Équipe)",
      description:
        "Basculez entre le détail horaire du jour, le calendrier mensuel et le planning équipe.",
    },
    {
      title: "Création rapide de RDV",
      description:
        "Molette horaire iOS, créneau intelligent par défaut et adresse auto-complétée.",
    },
    {
      title: "Fiche rendez-vous complète",
      description:
        "Coordonnées client, itinéraire GPS, appel/SMS direct et lien vers le devis ou chantier.",
    },
    {
      title: "Gestion d'équipe & salariés",
      description:
        "Ajoutez vos collaborateurs avec code couleur dédié et planning individuel.",
    },
    {
      title: "Notes & tâches terrain",
      description:
        "Ajoutez une note ou une tâche rapide directement depuis le menu + de l'agenda.",
    },
    {
      title: "Recherche instantanée",
      description:
        "Retrouvez n'importe quel rendez-vous ou client en une seconde.",
    },
    {
      title: "Synchro Réceptionniste IA",
      description:
        "Tous les rendez-vous pris au téléphone apparaissent automatiquement dans votre planning.",
    },
  ],
  chantier: [
    {
      title: "Carte Apple Plans interactive",
      description:
        "Tous vos chantiers géolocalisés sur carte satellite ou plan.",
    },
    {
      title: "Suivi par statut",
      description:
        "Classement clair En cours, À venir, Terminés et historique complet des chantiers.",
    },
    {
      title: "Avancement en pourcentage",
      description:
        "Suivez la progression de chaque chantier d'un coup d'œil.",
    },
    {
      title: "Météo chantier Apple Météo",
      description:
        "Température, ressenti, vent, alerte pluie en direct, prévisions heure par heure et sur plusieurs jours par adresse.",
    },
    {
      title: "Actions terrain en 1 clic",
      description:
        "Appeler le client, envoyer un SMS, ouvrir l'itinéraire GPS ou ajouter des photos.",
    },
    {
      title: "Création assistée",
      description:
        "Auto-complétion d'adresse, calendrier intégré et liaison automatique au client.",
    },
    {
      title: "Dossier connecté",
      description:
        "Accès direct aux devis, factures et rendez-vous liés au chantier.",
    },
  ],
  facturation: [
    {
      title: "Pilotage encaissements",
      description:
        "Montant exact à encaisser, devis en attente de signature et factures en retard (+X j).",
    },
    {
      title: "Devis & factures rapides",
      description:
        "Création fluide avec bibliothèque de prix/prestations et suggestions métier.",
    },
    {
      title: "PDF pro à votre image",
      description:
        "Logo recadré, mentions légales, SIRET, TVA, IBAN/BIC et assurance décennale intégrée.",
    },
    {
      title: "Numérotation automatique",
      description:
        "Séries de numéros configurables et conformes pour vos devis et factures.",
    },
    {
      title: "Signature électronique",
      description:
        "Faites signer un devis sur place ou à distance, puis convertissez-le en facture en 1 clic.",
    },
    {
      title: "Envoi client direct",
      description:
        "Envoi par e-mail ou partage PDF instantané avec suivi d'état.",
    },
    {
      title: "Relances automatiques",
      description:
        "Relances programmées ou manuelles pour devis en attente et factures impayées.",
    },
    {
      title: "Historique & conformité",
      description:
        "Archive complète de tous vos documents, prêt pour la facturation électronique.",
    },
  ],
};