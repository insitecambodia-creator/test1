// Content of the shared thank-you page (src/components/ThankYou.astro), per
// form origin. The origin is the ?form= value set by public/js/thank-you.js.
import type { Lang } from '../i18n/ui';

export interface ThankYouVariant {
  /** Shown under "Thank you, <name>!" */
  lead: string;
  /** "What happens next", as [title, text] */
  steps: [string, string][];
}

const enCompare: [string, string][] = [
  ['We review your request', 'A local broker reads what you sent and checks what you need.'],
  ['We contact you', 'Within 24 hours, by phone, message or email.'],
  ['You compare and choose', 'We compare 15+ insurers and explain the options. You decide, with no commitment.'],
];

const en: Record<string, ThankYouVariant> = {
  general: {
    lead: 'We have your request.',
    steps: enCompare,
  },
  vehicle: {
    lead: 'We have your vehicle insurance request.',
    steps: enCompare,
  },
  fleet: {
    lead: 'We have your fleet insurance request.',
    steps: enCompare,
  },
  property: {
    lead: 'We have your property insurance request.',
    steps: enCompare,
  },
  construction: {
    lead: 'We have your Construction All Risks request.',
    steps: enCompare,
  },
  marine: {
    lead: 'We have your marine cargo request.',
    steps: enCompare,
  },
  liability: {
    lead: 'We have your public liability request.',
    steps: enCompare,
  },
  professional: {
    lead: 'We have your professional indemnity request.',
    steps: enCompare,
  },
  travel: {
    lead: 'We have your travel insurance request.',
    steps: enCompare,
  },
  health: {
    lead: 'We have your answers.',
    steps: [
      ['We study your answers', 'A broker looks at who needs cover, where, and at which level.'],
      ['We compare the plans', 'We compare 15+ insurers to find the plans that fit.'],
      ['You receive your options', 'Within 24 hours. We explain the differences, with no commitment.'],
    ],
  },
  'instant-health': {
    lead: 'We have your request. Check your email: your estimate will arrive within minutes.',
    steps: [
      ['Open your estimate', 'It compares international plans from APRIL, ACS and LUMA. If you do not see it, check your spam folder.'],
      ['Ask your questions', 'Reply to the email, call us or write to us on Telegram.'],
      ['Get your exact price', 'A broker confirms the final price with you, with no commitment.'],
    ],
  },
  // Instant quote, but the age is outside the automatic estimate (18 to 64).
  'instant-health-review': {
    lead: 'We have your request. At this age, plans are priced individually, so a broker will prepare your quote with you.',
    steps: enCompare,
  },
  claim: {
    lead: 'We have your message. Our team will contact you to handle your claim. If it is an emergency, call us now on +855\u00a023\u00a0998\u00a0018.',
    steps: [
      ['We contact you', 'A broker goes through what happened and tells you which documents are needed.'],
      ['We handle the file', 'We send your claim to the insurer and follow it up for you.'],
      ['We follow up to the end', 'We stay in contact with the insurer until your refund.'],
    ],
  },
};

const frCompare: [string, string][] = [
  ['Nous étudions votre demande', 'Un courtier local lit votre message et vérifie vos besoins.'],
  ['Nous vous contactons', 'Sous 24 heures, par téléphone, message ou e-mail.'],
  ['Vous comparez et choisissez', 'Nous comparons plus de 15 assureurs et vous expliquons les options. Vous décidez, sans engagement.'],
];

const fr: Record<string, ThankYouVariant> = {
  general: {
    lead: 'Votre demande est bien reçue.',
    steps: frCompare,
  },
  vehicle: {
    lead: 'Votre demande d’assurance véhicule est bien reçue.',
    steps: frCompare,
  },
  fleet: {
    lead: 'Votre demande d’assurance flotte est bien reçue.',
    steps: frCompare,
  },
  property: {
    lead: 'Votre demande d’assurance habitation ou locaux est bien reçue.',
    steps: frCompare,
  },
  construction: {
    lead: 'Votre demande d’assurance Tous Risques Chantier est bien reçue.',
    steps: frCompare,
  },
  marine: {
    lead: 'Votre demande d’assurance cargo est bien reçue.',
    steps: frCompare,
  },
  liability: {
    lead: 'Votre demande de responsabilité civile est bien reçue.',
    steps: frCompare,
  },
  professional: {
    lead: 'Votre demande de responsabilité professionnelle est bien reçue.',
    steps: frCompare,
  },
  travel: {
    lead: 'Votre demande d’assurance voyage est bien reçue.',
    steps: frCompare,
  },
  health: {
    lead: 'Vos réponses sont bien reçues.',
    steps: [
      ['Nous étudions vos réponses', 'Un courtier regarde qui couvrir, où et à quel niveau.'],
      ['Nous comparons les formules', 'Nous comparons plus de 15 assureurs pour trouver les formules adaptées.'],
      ['Vous recevez vos options', 'Sous 24 heures. Nous vous expliquons les différences, sans engagement.'],
    ],
  },
  'instant-health': {
    lead: 'Votre demande est bien reçue. Surveillez votre boîte e-mail : votre estimation arrive dans quelques minutes.',
    steps: [
      ['Ouvrez votre estimation', 'Elle compare des formules internationales APRIL, ACS et LUMA. Si vous ne la voyez pas, vérifiez vos courriers indésirables.'],
      ['Posez vos questions', 'Répondez à l’e-mail, appelez-nous ou écrivez-nous sur Telegram.'],
      ['Obtenez votre prix exact', 'Un courtier confirme le prix final avec vous, sans engagement.'],
    ],
  },
  'instant-health-review': {
    lead: 'Votre demande est bien reçue. À cet âge, les tarifs sont établis au cas par cas : un courtier préparera votre devis avec vous.',
    steps: frCompare,
  },
  claim: {
    lead: 'Votre message est bien reçu. Notre équipe vous contactera pour traiter votre sinistre. En cas d’urgence, appelez-nous maintenant au +855\u00a023\u00a0998\u00a0018.',
    steps: [
      ['Nous vous contactons', 'Un courtier fait le point avec vous et vous indique les documents nécessaires.'],
      ['Nous traitons le dossier', 'Nous transmettons votre demande à l’assureur et la suivons pour vous.'],
      ['Nous suivons jusqu’au bout', 'Nous restons en contact avec l’assureur jusqu’à votre remboursement.'],
    ],
  },
};

export const thankYouVariants: Record<Lang, Record<string, ThankYouVariant>> = { en, fr };
