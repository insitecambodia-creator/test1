// Content of the shared thank-you page (src/components/ThankYou.astro), per
// form origin. The origin is the ?form= value set by public/js/thank-you.js.
import type { Lang } from '../i18n/ui';

export interface ThankYouVariant {
  /** Shown under "Thank you, <name>!" */
  lead: string;
  /** "What happens next", as [title, text] */
  steps: [string, string][];
  /** Things worth having at hand for the broker's call */
  ready?: string[];
  /** Related page: [question, link text, address] */
  next: [string, string, string];
  /** The link opens the health questionnaire with the contact details filled in */
  prefillQuestionnaire?: boolean;
}

const questionnaire = '/health-insurance-cambodia/long-term-insurance-cambodia-for-expats/form/';
const instantQuote = '/instant-health-insurance-quote-cambodia/';

const enCompare: [string, string][] = [
  ['We review your request', 'A local broker reads what you sent and checks what you need.'],
  ['We contact you', 'Within 24 hours, by phone, message or email.'],
  ['You compare and choose', 'We compare 15+ insurers and explain the options. You decide, with no commitment.'],
];
const enHealthNext: [string, string, string] = ['Is your own health covered in Cambodia?', 'Get an instant health quote', instantQuote];

const en: Record<string, ThankYouVariant> = {
  general: {
    lead: 'We have your request. A broker will contact you within 24 hours.',
    steps: enCompare,
    next: enHealthNext,
  },
  vehicle: {
    lead: 'We have your vehicle insurance request. A broker will contact you within 24 hours.',
    steps: enCompare,
    ready: ['The vehicle registration card', 'A few recent photos of the vehicle', 'Your current policy, if you have one'],
    next: enHealthNext,
  },
  fleet: {
    lead: 'We have your fleet insurance request. A broker will contact you within 24 hours.',
    steps: enCompare,
    ready: ['A list of your vehicles, with brand, model, year and value', 'What the vehicles are used for', 'Your current policy and its renewal date, if you have one'],
    next: ['Do you also cover your team?', 'See employee health plans', '/health-insurance-cambodia/employee-staff-insurance/'],
  },
  property: {
    lead: 'We have your property insurance request. A broker will contact you within 24 hours.',
    steps: enCompare,
    ready: ['The address and type of property', 'An estimate of the building and contents values', 'A few photos of the property', 'Your current policy, if you have one'],
    next: ['Do guests or customers visit the property?', 'See public liability insurance', '/public-liability-in-cambodia/'],
  },
  construction: {
    lead: 'We have your Construction All Risks request. A broker will contact you within 24 hours.',
    steps: enCompare,
    ready: ['The construction contract or quotation', 'The project schedule', 'Site plans or drawings', 'Any insurance requirements from the project owner or lender'],
    next: ['Do you also cover your team?', 'See employee health plans', '/health-insurance-cambodia/employee-staff-insurance/'],
  },
  marine: {
    lead: 'We have your marine cargo request. A broker will contact you within 24 hours.',
    steps: enCompare,
    ready: ['The commercial invoice and packing list', 'The route and planned shipping date', 'The sales terms (Incoterms), if you know them'],
    next: ['Do you store goods in Cambodia?', 'See business property insurance', '/general-insurance-in-cambodia/business-property-insurance-in-cambodia/'],
  },
  liability: {
    lead: 'We have your public liability request. A broker will contact you within 24 hours.',
    steps: enCompare,
    ready: ['A short description of your activity', 'The address of your premises', 'Any cover amount required by a contract or landlord'],
    next: ['Are your premises covered too?', 'See business property insurance', '/general-insurance-in-cambodia/business-property-insurance-in-cambodia/'],
  },
  professional: {
    lead: 'We have your professional indemnity request. A broker will contact you within 24 hours.',
    steps: enCompare,
    ready: ['A short description of your services', 'Your approximate annual turnover', 'Any cover amount required by a client contract'],
    next: ['Do you also cover your team?', 'See employee health plans', '/health-insurance-cambodia/employee-staff-insurance/'],
  },
  travel: {
    lead: 'We have your travel insurance request. A broker will contact you within 24 hours.',
    steps: enCompare,
    ready: ['Your travel dates', 'The countries you will visit', 'The age of each traveller'],
    next: ['Staying in Cambodia long term?', 'Get an instant health quote', instantQuote],
  },
  health: {
    lead: 'We have your answers. A broker will review them and come back to you within 24 hours with tailored options.',
    steps: [
      ['We study your answers', 'A broker looks at who needs cover, where, and at which level.'],
      ['We compare the plans', 'We compare 15+ insurers to find the plans that fit.'],
      ['You receive your options', 'We explain the differences and answer your questions, with no commitment.'],
    ],
    ready: ['A passport copy for each person to insure', 'Your current health policy, if you have one', 'Your questions about hospitals and benefits'],
    next: ['Do you drive in Cambodia?', 'See vehicle insurance', '/vehicle-insurance-in-cambodia/'],
  },
  'instant-health': {
    lead: 'We have your request. Check your email: your estimate will arrive within minutes.',
    steps: [
      ['Open your estimate', 'It compares international plans from APRIL, ACS and LUMA. If you do not see it, check your spam folder.'],
      ['Ask your questions', 'Reply to the email, call us or write to us on Telegram.'],
      ['Get your exact price', 'A broker confirms the final price with you, with no commitment.'],
    ],
    next: ['Want to cover your partner or children too?', 'Get a tailored family quote', questionnaire],
    prefillQuestionnaire: true,
  },
  // Instant quote, but the age is outside the automatic estimate (18 to 64).
  'instant-health-review': {
    lead: 'We have your request. At this age, plans are priced individually, so a broker will prepare your quote with you.',
    steps: enCompare,
    next: ['Want to tell us more now?', 'Answer a few questions about your needs', questionnaire],
    prefillQuestionnaire: true,
  },
  claim: {
    lead: 'We have your message. Our team will contact you to handle your claim. If it is an emergency, please call us now.',
    steps: [
      ['We contact you', 'A broker goes through what happened and tells you which documents are needed.'],
      ['We handle the file', 'We send your claim to the insurer and follow it up for you.'],
      ['We follow up to the end', 'We stay in contact with the insurer until your refund.'],
    ],
    ready: ['Your policy number or insurance card', 'Invoices, receipts and medical or police reports', 'Photos of any damage'],
    next: ['Want to know how claims work?', 'Read about our claim process', '/how-to-fill-an-insurance-claim-in-cambodia/'],
  },
};

const frCompare: [string, string][] = [
  ['Nous étudions votre demande', 'Un courtier local lit votre message et vérifie vos besoins.'],
  ['Nous vous contactons', 'Sous 24 heures, par téléphone, message ou e-mail.'],
  ['Vous comparez et choisissez', 'Nous comparons plus de 15 assureurs et vous expliquons les options. Vous décidez, sans engagement.'],
];
const frHealthNext: [string, string, string] = ['Votre santé est-elle couverte au Cambodge ?', 'Obtenir un devis santé immédiat', '/fr' + instantQuote];

const fr: Record<string, ThankYouVariant> = {
  general: {
    lead: 'Votre demande est bien reçue. Un courtier vous contactera sous 24 heures.',
    steps: frCompare,
    next: frHealthNext,
  },
  vehicle: {
    lead: 'Votre demande d’assurance véhicule est bien reçue. Un courtier vous contactera sous 24 heures.',
    steps: frCompare,
    ready: ['La carte grise du véhicule', 'Quelques photos récentes du véhicule', 'Votre contrat actuel, si vous en avez un'],
    next: frHealthNext,
  },
  fleet: {
    lead: 'Votre demande d’assurance flotte est bien reçue. Un courtier vous contactera sous 24 heures.',
    steps: frCompare,
    ready: ['La liste de vos véhicules, avec marque, modèle, année et valeur', 'L’usage des véhicules', 'Votre contrat actuel et sa date de renouvellement, si vous en avez un'],
    next: ['Vos équipes sont-elles couvertes ?', 'Voir l’assurance santé collective', '/fr/health-insurance-cambodia/employee-staff-insurance/'],
  },
  property: {
    lead: 'Votre demande d’assurance habitation ou locaux est bien reçue. Un courtier vous contactera sous 24 heures.',
    steps: frCompare,
    ready: ['L’adresse et le type de bien', 'Une estimation de la valeur du bâtiment et de son contenu', 'Quelques photos du bien', 'Votre contrat actuel, si vous en avez un'],
    next: ['Recevez-vous des clients ou des visiteurs ?', 'Voir la responsabilité civile', '/fr/public-liability-in-cambodia/'],
  },
  construction: {
    lead: 'Votre demande d’assurance Tous Risques Chantier est bien reçue. Un courtier vous contactera sous 24 heures.',
    steps: frCompare,
    ready: ['Le contrat de construction ou le devis', 'Le planning du projet', 'Les plans du chantier', 'Les exigences d’assurance du maître d’ouvrage ou de la banque'],
    next: ['Vos équipes sont-elles couvertes ?', 'Voir l’assurance santé collective', '/fr/health-insurance-cambodia/employee-staff-insurance/'],
  },
  marine: {
    lead: 'Votre demande d’assurance cargo est bien reçue. Un courtier vous contactera sous 24 heures.',
    steps: frCompare,
    ready: ['La facture commerciale et la liste de colisage', 'Le trajet et la date d’expédition prévue', 'Les conditions de vente (Incoterms), si vous les connaissez'],
    next: ['Stockez-vous des marchandises au Cambodge ?', 'Voir l’assurance des locaux professionnels', '/fr/general-insurance-in-cambodia/business-property-insurance-in-cambodia/'],
  },
  liability: {
    lead: 'Votre demande de responsabilité civile est bien reçue. Un courtier vous contactera sous 24 heures.',
    steps: frCompare,
    ready: ['Une courte description de votre activité', 'L’adresse de vos locaux', 'Le montant de garantie exigé par un contrat ou un bailleur'],
    next: ['Vos locaux sont-ils couverts aussi ?', 'Voir l’assurance des locaux professionnels', '/fr/general-insurance-in-cambodia/business-property-insurance-in-cambodia/'],
  },
  professional: {
    lead: 'Votre demande de responsabilité professionnelle est bien reçue. Un courtier vous contactera sous 24 heures.',
    steps: frCompare,
    ready: ['Une courte description de vos services', 'Votre chiffre d’affaires annuel approximatif', 'Le montant de garantie exigé par un contrat client'],
    next: ['Vos équipes sont-elles couvertes ?', 'Voir l’assurance santé collective', '/fr/health-insurance-cambodia/employee-staff-insurance/'],
  },
  travel: {
    lead: 'Votre demande d’assurance voyage est bien reçue. Un courtier vous contactera sous 24 heures.',
    steps: frCompare,
    ready: ['Vos dates de voyage', 'Les pays visités', 'L’âge de chaque voyageur'],
    next: ['Vous restez longtemps au Cambodge ?', 'Obtenir un devis santé immédiat', '/fr' + instantQuote],
  },
  health: {
    lead: 'Vos réponses sont bien reçues. Un courtier les examinera et vous recontactera sous 24 heures avec des options sur mesure.',
    steps: [
      ['Nous étudions vos réponses', 'Un courtier regarde qui couvrir, où et à quel niveau.'],
      ['Nous comparons les formules', 'Nous comparons plus de 15 assureurs pour trouver les formules adaptées.'],
      ['Vous recevez vos options', 'Nous vous expliquons les différences et répondons à vos questions, sans engagement.'],
    ],
    ready: ['Une copie du passeport de chaque personne à assurer', 'Votre contrat santé actuel, si vous en avez un', 'Vos questions sur les hôpitaux et les garanties'],
    next: ['Vous conduisez au Cambodge ?', 'Voir l’assurance véhicule', '/fr/vehicle-insurance-in-cambodia/'],
  },
  'instant-health': {
    lead: 'Votre demande est bien reçue. Surveillez votre boîte e-mail : votre estimation arrive dans quelques minutes.',
    steps: [
      ['Ouvrez votre estimation', 'Elle compare des formules internationales APRIL, ACS et LUMA. Si vous ne la voyez pas, vérifiez vos courriers indésirables.'],
      ['Posez vos questions', 'Répondez à l’e-mail, appelez-nous ou écrivez-nous sur Telegram.'],
      ['Obtenez votre prix exact', 'Un courtier confirme le prix final avec vous, sans engagement.'],
    ],
    next: ['Vous souhaitez couvrir votre conjoint ou vos enfants ?', 'Demander un devis famille sur mesure', '/fr' + questionnaire],
    prefillQuestionnaire: true,
  },
  'instant-health-review': {
    lead: 'Votre demande est bien reçue. À cet âge, les tarifs sont établis au cas par cas : un courtier préparera votre devis avec vous.',
    steps: frCompare,
    next: ['Vous voulez nous en dire plus ?', 'Répondre à quelques questions sur vos besoins', '/fr' + questionnaire],
    prefillQuestionnaire: true,
  },
  claim: {
    lead: 'Votre message est bien reçu. Notre équipe vous contactera pour traiter votre sinistre. En cas d’urgence, appelez-nous maintenant.',
    steps: [
      ['Nous vous contactons', 'Un courtier fait le point avec vous et vous indique les documents nécessaires.'],
      ['Nous traitons le dossier', 'Nous transmettons votre demande à l’assureur et la suivons pour vous.'],
      ['Nous suivons jusqu’au bout', 'Nous restons en contact avec l’assureur jusqu’à votre remboursement.'],
    ],
    ready: ['Votre numéro de contrat ou carte d’assurance', 'Les factures, reçus et rapports médicaux ou de police', 'Des photos des dommages éventuels'],
    next: ['Comment se passe un sinistre ?', 'Lire notre processus de réclamation', '/fr/how-to-fill-an-insurance-claim-in-cambodia/'],
  },
};

export const thankYouVariants: Record<Lang, Record<string, ThankYouVariant>> = { en, fr };
