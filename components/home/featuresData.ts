import type { BotVariant } from "./Orb";

export type FeatureChapter = {
  id: string;
  index: number;
  variant: BotVariant;
  kicker: string;
  title: string;
  descriptionLead: string;
  descriptionBody: string;
  highlights: { title: string; description: string }[];
  screenSrc: string;
  screenAlt: string;
};

export const FEATURE_CHAPTERS: FeatureChapter[] = [
  {
    id: "s4-reception",
    index: 0,
    variant: "reception",
    kicker: "Réception",
    title: "Ne ratez plus un seul appel.",
    descriptionLead: "Réponse 24h/24 sur votre ligne pro.",
    descriptionBody:
      "Quand vous avez les mains prises, Akno décroche, note le besoin et l'adresse, puis vous envoie le résumé.",
    highlights: [
      {
        title: "Réponse 24h/24",
        description:
          "Décroche sur votre numéro pro quand vous êtes en intervention.",
      },
      {
        title: "Qualification complète",
        description: "Récupère le besoin, l'adresse, l'urgence et le contact.",
      },
      {
        title: "Résumé instantané",
        description: "Fiche claire après chaque appel, rappel en un geste.",
      },
    ],
    screenSrc: "/screens/phone-3d-reception.png?v=hd",
    screenAlt:
      "iPhone 3D présentant l'écran Réception de l'application Akno",
  },
  {
    id: "s4-agenda",
    index: 1,
    variant: "agenda",
    kicker: "Agenda",
    title: "Votre semaine, toujours à jour.",
    descriptionLead: "Rien ne passe à la trappe.",
    descriptionBody:
      "Vos rendez-vous s'ajoutent depuis les appels et restent liés à la fiche chantier et à l'adresse du client.",
    highlights: [
      {
        title: "Vue mois & journée",
        description:
          "Repères couleur par chantier et par type de rendez-vous.",
      },
      {
        title: "Ajout depuis les appels",
        description: "Les créneaux pris par la réceptionniste remontent seuls.",
      },
      {
        title: "Fiche chantier liée",
        description: "Chaque créneau ouvre directement l'adresse et le client.",
      },
    ],
    screenSrc: "/screens/phone-3d-agenda.png?v=hd",
    screenAlt: "iPhone 3D présentant l'écran Agenda de l'application Akno",
  },
  {
    id: "s4-chantier",
    index: 2,
    variant: "chantier",
    kicker: "Chantier",
    title: "Chaque chantier, prêt sur place.",
    descriptionLead: "Tout est déjà dans la poche.",
    descriptionBody:
      "Météo heure par heure sur le site, itinéraire, appel direct, SMS et photos d'avancement réunis au même endroit.",
    highlights: [
      {
        title: "Carte des chantiers",
        description: "Vue en cours, à venir et terminés autour de vous.",
      },
      {
        title: "Météo heure par heure",
        description:
          "Prévisions Apple Météo directement à l'adresse du site.",
      },
      {
        title: "Actions terrain en 1 geste",
        description: "Appeler, envoyer un SMS ou lancer l'itinéraire.",
      },
    ],
    screenSrc: "/screens/phone-3d-chantier.png?v=hd",
    screenAlt: "iPhone 3D présentant l'écran Chantier de l'application Akno",
  },
  {
    id: "s4-signature",
    index: 3,
    variant: "facturation",
    kicker: "Facturation",
    title: "Devis et factures sans paperasse.",
    descriptionLead: "Sur place ou à distance.",
    descriptionBody:
      "Le client valide son devis directement sur l'écran. La facture conforme part ensuite en un geste, avec relances automatiques.",
    highlights: [
      {
        title: "Signature au doigt",
        description:
          "Mention « Lu et approuvé » signée sur place ou à distance.",
      },
      {
        title: "PDF conforme BTP",
        description:
          "Décennale, pénalités, TVA réduite et médiation incluses.",
      },
      {
        title: "Relances automatiques",
        description: "Relances SMS et e-mail jusqu'au règlement.",
      },
    ],
    screenSrc: "/screens/phone-3d-facturation.png?v=hd",
    screenAlt:
      "iPhone 3D présentant l'écran Facturation de l'application Akno",
  },
];

export const STICKY_SCREEN_SRCS = FEATURE_CHAPTERS.map((c) => ({
  src: c.screenSrc,
  alt: c.screenAlt,
}));