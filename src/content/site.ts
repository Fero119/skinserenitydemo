/**
 * Single source of truth for Skin Serenity Aesthetics & Wellness.
 * Edit clinic facts, treatments, hours, VIP tiers, reviews, and page copy here
 * without touching React components.
 */

export type DayKey = 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat';

export interface DailyHours {
  open: string; // 24-hour "HH:MM"
  close: string; // 24-hour "HH:MM"
}

export type WeeklyHours = Record<DayKey, DailyHours | null>;

export interface OfficeHoursSummaryRow {
  days: string;
  hours: string;
}

export interface BusinessInfo {
  name: string;
  wordmark: string;
  address: string;
  shortAddress: string;
  neighborhood: string;
  mapsUrl: string;
  email: string;
  phones: {
    guestRelations: string;
    guestRelationsHref: string;
    aestheticOffice: string;
    aestheticOfficeHref: string;
    medicalOffice: string;
    medicalOfficeHref: string;
  };
  booking: {
    aestheticEnabled: boolean;
    aesthetic: {
      label: string;
      url: string;
      provider: string;
    };
    medical: {
      label: string;
      url: string;
      provider: string;
    };
  };
  timezone: string;
  hours: {
    aesthetic: WeeklyHours;
    medical: WeeklyHours;
  };
  hoursSummary: {
    aesthetic: OfficeHoursSummaryRow[];
    medical: OfficeHoursSummaryRow[];
  };
}

export interface ProviderInfo {
  name: string;
  title: string;
  credentials: string[];
  focus: string;
}

export type TreatmentCategoryName =
  | 'Injectables & Fillers'
  | 'Face & Body'
  | 'Health & Wellness';

export type TreatmentCategorySlug =
  | 'injectables-and-fillers'
  | 'face-and-body'
  | 'health-and-wellness';

export type TreatmentArea =
  | 'forehead'
  | 'eyes'
  | 'cheeks'
  | 'lips'
  | 'jaw'
  | 'skin'
  | 'body'
  | 'wellness';

export type TreatmentStatus = 'approved' | 'pending';

export interface TreatmentDetails {
  overview?: string;
  usedFor?: string;
  whoMayBeCandidate?: string;
  whatToExpect?: string;
  possibleSideEffects?: string;
  aftercare?: string;
  faqs?: FaqItem[];
  disclaimer?: string;
}

export interface TreatmentItem {
  name: string;
  slug: string;
  category: TreatmentCategoryName;
  categorySlug: TreatmentCategorySlug;
  summary: string;
  areas: TreatmentArea[];
  status: TreatmentStatus;
  details?: TreatmentDetails;
}

export interface MediaAsset {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
}

export interface TreatmentCategoryMeta {
  name: TreatmentCategoryName;
  slug: TreatmentCategorySlug;
  exampleNames: [string, string, string];
  image: MediaAsset;
  seoTitle: string;
  seoDescription: string;
}

export interface ExplorerArea {
  id: TreatmentArea;
  label: string;
  placement: 'face' | 'chip';
  /** Percentage coordinates (0–100) over the 300x360 face-and-shoulders SVG */
  hotspot?: {
    xPct: number;
    yPct: number;
  };
}

export type ConsultationInterest =
  | 'Injectables & Fillers'
  | 'Face & Body'
  | 'Health & Wellness'
  | 'VIP membership'
  | 'Not sure yet';

export type ConsultationTimePreference =
  | 'Weekday mornings'
  | 'Weekday afternoons'
  | 'Saturdays'
  | 'Any time';

export type ContactPreference = 'Call' | 'Text' | 'Email';

export interface VipTier {
  name: string;
  priceMonthly: string;
  monthlyPrice: number;
  savings: string;
  saveLabel: string;
  savingsRate: number;
  description: string;
  includes: string[];
}

export interface VipProgram {
  tiers: VipTier[];
  benefits: string[];
  terms: string[];
  termsStatus: string;
}

export interface Review {
  quote: string;
  name: string;
  source: string;
  url: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface NavItem {
  label: string;
  to: string;
}

export type VagaroPageKey =
  | 'book'
  | 'services'
  | 'packages'
  | 'members'
  | 'gifts'
  | 'products'
  | 'deals'
  | 'classes';

export interface VagaroPageConfig {
  key: VagaroPageKey;
  label: string;
  path: string;
  blurb: string;
  enabled: boolean;
}

export interface VagaroLink extends VagaroPageConfig {
  url: string;
}

export interface VagaroConfig {
  enabled: boolean;
  baseUrl: string;
  pages: VagaroPageConfig[];
}

export const vagaro: VagaroConfig = {
  // Turn on ONLY after the Brooklyn clinic confirms this Vagaro account is theirs.
  // The account currently shows a different business in O'Fallon, Illinois.
  enabled: false,
  baseUrl: 'https://mysite.vagaro.com/skinserenity',
  pages: [
    {
      key: 'book',
      label: 'Book online',
      path: '/book-now',
      blurb: 'Choose a service and time.',
      enabled: true,
    },
    {
      key: 'services',
      label: 'Services and prices',
      path: '/services',
      blurb: 'See the full online service menu.',
      enabled: true,
    },
    {
      key: 'packages',
      label: 'Packages',
      path: '/packages',
      blurb: 'Bundles of treatments.',
      enabled: false,
    },
    {
      key: 'members',
      label: 'Memberships',
      path: '/memberships',
      blurb: 'Buy or manage a membership online.',
      enabled: false,
    },
    {
      key: 'gifts',
      label: 'Gift certificates',
      path: '/gift-certificates',
      blurb: 'Send a gift certificate.',
      enabled: true,
    },
    {
      key: 'products',
      label: 'Shop products',
      path: '/products',
      blurb: 'Skincare products.',
      enabled: true,
    },
    {
      key: 'deals',
      label: 'Current offers',
      path: '/daily-deals',
      blurb: 'Limited-time offers.',
      enabled: false,
    },
    {
      key: 'classes',
      label: 'Classes',
      path: '/classes',
      blurb: 'Upcoming classes and events.',
      enabled: false,
    },
  ],
};

export function getVagaroLinks(): VagaroLink[] {
  if (!vagaro.enabled) {
    return [];
  }
  return vagaro.pages
    .filter((page) => page.enabled)
    .map((page) => ({
      ...page,
      url: `${vagaro.baseUrl}${page.path}`,
    }));
}

export const vagaroCopy = {
  srNewTabSuffix: '(opens Vagaro in a new tab)',
  footerHeading: 'Book and shop online',
  homeHeading: 'Book, gift and shop online',
  homeSubheading: 'These open our online booking page.',
  treatmentsPrefix: 'Prefer to book yourself? ',
  treatmentsLinkLabel: 'See our online service menu.',
  vipManageLabel: 'Manage membership online',
};

export const business: BusinessInfo = {
  name: 'Skin Serenity Aesthetics & Wellness',
  wordmark: 'Skin Serenity',
  address: '9920 4th Avenue, Suite 206, Brooklyn, NY 11209',
  shortAddress: '9920 4th Avenue, Suite 206',
  neighborhood: 'Bay Ridge, Brooklyn',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=9920+4th+Avenue+Suite+206+Brooklyn+NY+11209',
  email: 'info@skinserenityandwellness.com',
  phones: {
    guestRelations: '(929) 200-3065',
    guestRelationsHref: 'tel:+19292003065',
    aestheticOffice: '(718) 238-8373',
    aestheticOfficeHref: 'tel:+17182388373',
    medicalOffice: '(718) 238-8373',
    medicalOfficeHref: 'tel:+17182388373',
  },
  booking: {
    // Controlled by vagaro.enabled so there is a single switch.
    get aestheticEnabled() {
      return vagaro.enabled;
    },
    aesthetic: {
      label: 'Book online',
      url: `${vagaro.baseUrl}/book-now`,
      provider: 'Vagaro',
    },
    medical: {
      label: 'Book on Zocdoc',
      url: 'https://www.zocdoc.com/doctor/anna-suponya-md-8842',
      provider: 'Zocdoc',
    },
  },
  timezone: 'America/New_York',
  hours: {
    aesthetic: {
      mon: { open: '09:00', close: '17:00' },
      tue: { open: '09:00', close: '17:00' },
      wed: { open: '09:00', close: '17:00' },
      thu: { open: '09:00', close: '17:00' },
      fri: { open: '09:00', close: '17:00' },
      sat: { open: '09:00', close: '15:00' },
      sun: null,
    },
    medical: {
      mon: { open: '11:00', close: '18:00' },
      tue: { open: '10:00', close: '15:00' },
      wed: { open: '11:00', close: '18:00' },
      thu: null,
      fri: { open: '10:00', close: '15:00' },
      sat: null,
      sun: null,
    },
  },
  hoursSummary: {
    aesthetic: [
      { days: 'Mon–Fri', hours: '9:00 AM – 5:00 PM' },
      { days: 'Sat', hours: '9:00 AM – 3:00 PM' },
      { days: 'Sun', hours: 'Closed' },
    ],
    medical: [
      { days: 'Mon & Wed', hours: '11:00 AM – 6:00 PM' },
      { days: 'Tue & Fri', hours: '10:00 AM – 3:00 PM' },
      { days: 'Thu, Sat & Sun', hours: 'Closed' },
    ],
  },
};

export const provider: ProviderInfo = {
  name: 'Dr. Anna Suponya, MD',
  title: 'Founder',
  credentials: [
    'MD and PhD in Immunology, Pacific Medical University',
    'Internal Medicine residency, New York Methodist Hospital',
    'More than 20 years in internal medicine',
  ],
  focus: 'Internal medicine, functional and integrative medicine, aesthetic medicine',
};

const TOXIN_SUMMARY =
  'A prescription botulinum toxin injectable used to soften expression lines. Your provider will tell you if it suits you.';
const HA_FILLER_SUMMARY =
  'A hyaluronic acid dermal filler used to restore volume and shape.';
const SCULPTRA_SUMMARY =
  'A poly-L-lactic acid injectable that works gradually over a series of sessions.';
const PENDING_REVIEW_SUMMARY =
  'Details are being reviewed by our provider. Ask about it at your consultation.';

export const siteMedia: {
  heroRoom: MediaAsset;
  aboutReception: MediaAsset;
  vipCard: MediaAsset;
  textureSeaglass: MediaAsset;
  ctaWater: MediaAsset;
  blogConsultation: MediaAsset;
  ogShare: MediaAsset;
} = {
  heroRoom: {
    src: '/images/hero-room.webp',
    width: 1200,
    height: 1500,
    alt: 'Calm treatment room with a padded bed and a vase by the window',
  },
  aboutReception: {
    src: '/images/about-reception.webp',
    width: 1600,
    height: 900,
    alt: 'Reception area with an oak desk and green feature wall',
  },
  vipCard: {
    src: '/images/vip-card.webp',
    width: 1200,
    height: 900,
    alt: 'Membership card on linen',
  },
  textureSeaglass: {
    src: '/images/texture-seaglass.webp',
    width: 1600,
    height: 900,
    alt: '',
  },
  ctaWater: {
    src: '/images/cta-water.webp',
    width: 1920,
    height: 800,
    alt: '',
  },
  blogConsultation: {
    src: '/images/blog-consultation.webp',
    width: 1200,
    height: 800,
    alt: 'Notebook, pen and tea on a consultation desk',
  },
  ogShare: {
    src: '/images/og-share.webp',
    width: 1200,
    height: 630,
    alt: 'Calm treatment room with a padded bed and a vase by the window',
  },
};

export const treatmentCategories: TreatmentCategoryMeta[] = [
  {
    name: 'Injectables & Fillers',
    slug: 'injectables-and-fillers',
    exampleNames: ['BOTOX®', 'Juvéderm®', 'Sculptra®'],
    image: {
      src: '/images/cat-injectables.webp',
      width: 1200,
      height: 800,
      alt: 'Sterile glass vials on a steel tray',
    },
    seoTitle: 'Injectables & Fillers in Bay Ridge | Skin Serenity',
    seoDescription:
      'Injectables & Fillers at Skin Serenity in Bay Ridge, Brooklyn. Start with a complimentary consultation with our physician-led team.',
  },
  {
    name: 'Face & Body',
    slug: 'face-and-body',
    exampleNames: ['Skin Infusion', 'Microneedling', 'Eye Rejuvenation'],
    image: {
      src: '/images/cat-face-body.webp',
      width: 1200,
      height: 800,
      alt: 'A drop of serum falling from a dropper',
    },
    seoTitle: 'Face & Body in Bay Ridge, Brooklyn | Skin Serenity',
    seoDescription:
      'Face & Body treatments at Skin Serenity in Bay Ridge, Brooklyn. Start with a complimentary consultation with our physician-led team.',
  },
  {
    name: 'Health & Wellness',
    slug: 'health-and-wellness',
    exampleNames: ['Muscle Toning', 'IV Therapy', 'Snoring Reduction'],
    image: {
      src: '/images/cat-wellness.webp',
      width: 1200,
      height: 800,
      alt: 'A recliner chair and water glass in a calm lounge',
    },
    seoTitle: 'Health & Wellness in Bay Ridge, Brooklyn | Skin Serenity',
    seoDescription:
      'Health & Wellness care at Skin Serenity in Bay Ridge, Brooklyn. Start with a complimentary consultation with our physician-led team.',
  },
];

export const explorerAreas: ExplorerArea[] = [
  {
    id: 'forehead',
    label: 'Forehead and brows',
    placement: 'face',
    hotspot: { xPct: 56, yPct: 24 },
  },
  {
    id: 'eyes',
    label: 'Eyes',
    placement: 'face',
    hotspot: { xPct: 62, yPct: 37 },
  },
  {
    id: 'cheeks',
    label: 'Cheeks',
    placement: 'face',
    hotspot: { xPct: 42, yPct: 50 },
  },
  {
    id: 'lips',
    label: 'Lips',
    placement: 'face',
    hotspot: { xPct: 58, yPct: 55 },
  },
  {
    id: 'jaw',
    label: 'Jaw and neck',
    placement: 'face',
    hotspot: { xPct: 47, yPct: 68 },
  },
  {
    id: 'skin',
    label: 'Skin quality',
    placement: 'face',
    hotspot: { xPct: 37, yPct: 36 },
  },
  {
    id: 'body',
    label: 'Body',
    placement: 'chip',
  },
  {
    id: 'wellness',
    label: 'Whole-body wellness',
    placement: 'chip',
  },
];

export const treatments: TreatmentItem[] = [
  // Injectables & Fillers
  {
    name: 'BOTOX®',
    slug: 'botox',
    category: 'Injectables & Fillers',
    categorySlug: 'injectables-and-fillers',
    summary: TOXIN_SUMMARY,
    areas: ['forehead'],
    status: 'approved',
    details: {
      overview:
        'BOTOX® is a prescription injectable. It relaxes the muscles that cause some expression lines.',
      whoMayBeCandidate:
        'Your provider decides this after reviewing your goals and medical history at a consultation.',
      whatToExpect:
        'We start with an evaluation. If BOTOX® suits you, your provider explains the plan, the number of injection points and what the next few days look like before anything is done.',
      possibleSideEffects:
        '[Approved side-effect wording from the clinic goes here (demo placeholder)]',
      aftercare:
        '[Approved aftercare instructions from the clinic go here (demo placeholder)]',
      disclaimer:
        'Results vary from person to person and are not guaranteed. This page is general information, not medical advice.',
    },
  },
  {
    name: 'Xeomin®',
    slug: 'xeomin',
    category: 'Injectables & Fillers',
    categorySlug: 'injectables-and-fillers',
    summary: TOXIN_SUMMARY,
    areas: ['forehead'],
    status: 'pending',
  },
  {
    name: 'Jeuveau®',
    slug: 'jeuveau',
    category: 'Injectables & Fillers',
    categorySlug: 'injectables-and-fillers',
    summary: TOXIN_SUMMARY,
    areas: ['forehead'],
    status: 'pending',
  },
  {
    name: 'DAXXIFY®',
    slug: 'daxxify',
    category: 'Injectables & Fillers',
    categorySlug: 'injectables-and-fillers',
    summary: TOXIN_SUMMARY,
    areas: ['forehead'],
    status: 'pending',
  },
  {
    name: 'Dysport®',
    slug: 'dysport',
    category: 'Injectables & Fillers',
    categorySlug: 'injectables-and-fillers',
    summary: TOXIN_SUMMARY,
    areas: ['forehead'],
    status: 'pending',
  },
  {
    name: 'Juvéderm®',
    slug: 'juvederm',
    category: 'Injectables & Fillers',
    categorySlug: 'injectables-and-fillers',
    summary: HA_FILLER_SUMMARY,
    areas: ['cheeks', 'lips'],
    status: 'pending',
  },
  {
    name: 'Restylane®',
    slug: 'restylane',
    category: 'Injectables & Fillers',
    categorySlug: 'injectables-and-fillers',
    summary: HA_FILLER_SUMMARY,
    areas: ['cheeks', 'lips'],
    status: 'pending',
  },
  {
    name: 'Revanesse®',
    slug: 'revanesse',
    category: 'Injectables & Fillers',
    categorySlug: 'injectables-and-fillers',
    summary: HA_FILLER_SUMMARY,
    areas: ['cheeks', 'lips'],
    status: 'pending',
  },
  {
    name: 'Sculptra®',
    slug: 'sculptra',
    category: 'Injectables & Fillers',
    categorySlug: 'injectables-and-fillers',
    summary: SCULPTRA_SUMMARY,
    areas: ['cheeks'],
    status: 'pending',
  },

  // Face & Body
  {
    name: 'Skin Infusion',
    slug: 'skin-infusion',
    category: 'Face & Body',
    categorySlug: 'face-and-body',
    summary: PENDING_REVIEW_SUMMARY,
    areas: ['skin'],
    status: 'pending',
  },
  {
    name: 'Microneedling',
    slug: 'microneedling',
    category: 'Face & Body',
    categorySlug: 'face-and-body',
    summary: PENDING_REVIEW_SUMMARY,
    areas: ['skin'],
    status: 'pending',
  },
  {
    name: 'Skin Rejuvenation',
    slug: 'skin-rejuvenation',
    category: 'Face & Body',
    categorySlug: 'face-and-body',
    summary: PENDING_REVIEW_SUMMARY,
    areas: ['skin'],
    status: 'pending',
  },
  {
    name: 'Pelvic Floor Tightening',
    slug: 'pelvic-floor-tightening',
    category: 'Face & Body',
    categorySlug: 'face-and-body',
    summary: PENDING_REVIEW_SUMMARY,
    areas: ['body'],
    status: 'pending',
  },
  {
    name: 'Lip Rejuvenation',
    slug: 'lip-rejuvenation',
    category: 'Face & Body',
    categorySlug: 'face-and-body',
    summary: PENDING_REVIEW_SUMMARY,
    areas: ['lips'],
    status: 'pending',
  },
  {
    name: 'Face & Neck Rejuvenation',
    slug: 'face-and-neck-rejuvenation',
    category: 'Face & Body',
    categorySlug: 'face-and-body',
    summary: PENDING_REVIEW_SUMMARY,
    areas: ['jaw'],
    status: 'pending',
  },
  {
    name: 'Eye Rejuvenation',
    slug: 'eye-rejuvenation',
    category: 'Face & Body',
    categorySlug: 'face-and-body',
    summary: PENDING_REVIEW_SUMMARY,
    areas: ['eyes'],
    status: 'pending',
  },
  {
    name: 'Skin Smoothing',
    slug: 'skin-smoothing',
    category: 'Face & Body',
    categorySlug: 'face-and-body',
    summary: PENDING_REVIEW_SUMMARY,
    areas: ['skin'],
    status: 'pending',
  },
  {
    name: 'Skin Resurfacing',
    slug: 'skin-resurfacing',
    category: 'Face & Body',
    categorySlug: 'face-and-body',
    summary: PENDING_REVIEW_SUMMARY,
    areas: ['skin'],
    status: 'pending',
  },

  // Health & Wellness
  {
    name: 'Muscle Toning',
    slug: 'muscle-toning',
    category: 'Health & Wellness',
    categorySlug: 'health-and-wellness',
    summary: PENDING_REVIEW_SUMMARY,
    areas: ['body'],
    status: 'pending',
  },
  {
    name: 'IV Therapy',
    slug: 'iv-therapy',
    category: 'Health & Wellness',
    categorySlug: 'health-and-wellness',
    summary: PENDING_REVIEW_SUMMARY,
    areas: ['wellness'],
    status: 'pending',
  },
  {
    name: 'Snoring Reduction',
    slug: 'snoring-reduction',
    category: 'Health & Wellness',
    categorySlug: 'health-and-wellness',
    summary: PENDING_REVIEW_SUMMARY,
    areas: ['wellness'],
    status: 'pending',
  },
];

export const vip: VipProgram = {
  tiers: [
    {
      name: 'Essential',
      priceMonthly: '$199/month',
      monthlyPrice: 199,
      savings: '10% savings',
      saveLabel: 'Save 10%',
      savingsRate: 0.1,
      description: 'For preventative care and maintaining results',
      includes: ['Monthly banked credit', 'VIP perks'],
    },
    {
      name: 'Enhanced',
      priceMonthly: '$325/month',
      monthlyPrice: 325,
      savings: '15% savings',
      saveLabel: 'Save 15%',
      savingsRate: 0.15,
      description: 'For skin correction and ongoing rejuvenation',
      includes: ['Monthly banked credit', 'Enhanced VIP access'],
    },
    {
      name: 'Signature',
      priceMonthly: '$449/month',
      monthlyPrice: 449,
      savings: '20% savings',
      saveLabel: 'Save 20%',
      savingsRate: 0.2,
      description: 'For full aesthetics and wellness transformation',
      includes: ['Highest monthly credit', 'Premium VIP benefits'],
    },
  ],
  benefits: [
    'Complimentary consultation and personalized plan',
    'Monthly banked allowance for treatments and products',
    'Ongoing progress reviews',
    'Priority scheduling',
    'Exclusive events and birthday perks',
  ],
  terms: [
    "Credits don't expire and unused credits roll over.",
    "Cancel any time with 60 days' notice.",
    'Unused funds can be redeemed or moved to a gift card.',
  ],
  termsStatus:
    'Terms shown as published on the current site. To be confirmed by the clinic before launch.',
};

/**
 * Approved client reviews.
 * Shape: { quote: string; name: string; source: string; url: string }
 * When empty, the Reviews section displays the clearly labelled demo placeholder card.
 */
export const reviews: Review[] = [];

export const demoBanner = {
  message:
    'Design concept by AutoBizXpert. Not the official Skin Serenity website.',
  dismissLabel: 'Dismiss',
  storageKey: 'skin_serenity_demo_banner_dismissed',
};

export const navigation: {
  primary: NavItem[];
  footerMain: NavItem[];
  footerLegal: NavItem[];
  ctaLabel: string;
  mobileCallLabel: string;
  mobileBookLabel: string;
  skipToContentLabel: string;
} = {
  primary: [
    { label: 'Treatments', to: '/treatments' },
    { label: 'VIP Program', to: '/vip-program' },
    { label: 'About', to: '/about' },
    { label: 'Blog', to: '/blog' },
    { label: 'Contact', to: '/contact' },
  ],
  footerMain: [
    { label: 'About', to: '/about' },
    { label: 'Treatments', to: '/treatments' },
    { label: 'VIP Program', to: '/vip-program' },
    { label: 'Blog', to: '/blog' },
    { label: 'Contact', to: '/contact' },
  ],
  footerLegal: [
    { label: 'Privacy Policy', to: '/privacy-policy' },
    { label: 'Terms and Conditions', to: '/terms' },
    { label: 'Cancellation Policy', to: '/cancellation-policy' },
    { label: 'HIPAA Notice', to: '/hipaa' },
  ],
  ctaLabel: 'Book a free consultation',
  mobileCallLabel: 'Call',
  mobileBookLabel: 'Book free consult',
  skipToContentLabel: 'Skip to content',
};

export const homeCopy = {
  hero: {
    heading:
      'Physician-founded aesthetics and wellness in Bay Ridge, Brooklyn',
    subheading:
      'Injectables, skin treatments and wellness care, planned with Dr. Anna Suponya, MD. Every plan starts with a complimentary consultation.',
    primaryCta: 'Book a free consultation',
    secondaryPhoneLabel: `Call ${business.phones.guestRelations}`,
    trustLine: `MD with 20+ years in internal medicine · ${business.shortAddress}`,
    imagePlaceholder: 'Clinic or provider photo (demo placeholder)',
    officeStatusPrefix: 'Aesthetic office:',
  },
  explorerTeaser: {
    heading:
      "Not sure where to start? Start with the area you're thinking about.",
    subheading:
      'Tap an area to see what we offer for it. Your provider decides what fits you.',
    browseAllLabel: 'Browse all treatments',
  },
  categoriesSection: {
    heading: 'Explore care by category',
    linkPrefix: 'See ',
  },
  providerSection: {
    heading: 'Your care is planned by a physician',
    body: 'Dr. Anna Suponya founded Skin Serenity to bring medical training to aesthetic and wellness care. She holds an MD and a PhD in Immunology, trained in internal medicine at New York Methodist Hospital, and has practised internal medicine for more than 20 years.',
    imagePlaceholder: 'Dr. Suponya portrait (demo placeholder)',
    linkLabel: 'Read her story',
  },
  howItWorks: {
    heading: 'How it works',
    steps: [
      {
        number: 1,
        title: 'Book a free consultation',
        description: 'Choose a time or call us. It costs nothing.',
      },
      {
        number: 2,
        title: 'Get your plan',
        description:
          "Your provider reviews your goals and tells you which options suit you, and which don't.",
      },
      {
        number: 3,
        title: 'Start treatment',
        description:
          "Book your first session when you're ready. No pressure to decide on the day.",
      },
    ],
    ctaLabel: 'Book a free consultation',
  },
  reviewsSection: {
    heading: 'What clients say',
    emptyPlaceholder:
      'Real Google reviews go here once the clinic approves them (demo placeholder).',
    disclaimer: 'Individual experiences vary and results are not guaranteed.',
  },
  vipTeaser: {
    heading: 'Planning ongoing care? VIP members save 10–20%.',
    linkLabel: 'Compare VIP plans',
  },
  faqSection: {
    heading: 'Common questions',
    items: [
      {
        id: 'faq-free-consultation',
        question: 'Is the consultation really free?',
        answer:
          "Yes. Your first consultation is complimentary. You'll leave with a plan and no obligation to book.",
      },
      {
        id: 'faq-who-will-i-see',
        question: 'Who will I see?',
        answer:
          'Your plan is created under the direction of Dr. Anna Suponya, MD.',
      },
      {
        id: 'faq-right-treatment',
        question: 'How do I know which treatment is right for me?',
        answer:
          "You don't need to know before you come in. Your provider assesses your goals and health and tells you what is suitable.",
      },
      {
        id: 'faq-medical-practice',
        question: 'Do you have a medical practice too?',
        answer:
          'Yes. Dr. Suponya also runs an internal medicine practice. Medical appointments are booked through Zocdoc, and the hours are different from the aesthetic office.',
      },
      {
        id: 'faq-location',
        question: 'Where are you?',
        answer:
          '9920 4th Avenue, Suite 206, Brooklyn, NY 11209, in Bay Ridge.',
      },
    ] as FaqItem[],
  },
  finalCta: {
    heading: 'Talk it through with a doctor first.',
    primaryCta: 'Book a free consultation',
    secondaryPhoneLabel: `Call ${business.phones.guestRelations}`,
  },
};

export const bookingChooserCopy = {
  title: 'What would you like to book?',
  closeLabel: 'Close',
  backToOptionsLabel: 'Back to booking options',
  aesthetic: {
    heading: 'Aesthetic consultation',
    description:
      'Injectables, skin treatments, VIP membership or wellness services. Free.',
    primaryAction: 'Request a consultation',
    newTabNote: 'Opens our Vagaro booking page in a new tab',
    fallbackPrefix: 'Booking page not loading? Call ',
    phoneAction: `Call ${business.phones.guestRelations}`,
  },
  medical: {
    heading: 'Medical practice appointment',
    description:
      'Internal and functional medicine with Dr. Suponya. Booked through Zocdoc.',
    primaryAction: business.booking.medical.label,
    newTabNote: 'Opens Zocdoc in a new tab',
    fallbackPrefix: 'Booking page not loading? Call ',
    phoneAction: `Call ${business.phones.medicalOffice}`,
  },
};

export const consultationFormCopy = {
  title: 'Request a free consultation',
  interestLabel: 'What are you interested in?',
  interests: [
    'Injectables & Fillers',
    'Face & Body',
    'Health & Wellness',
    'VIP membership',
    'Not sure yet',
  ] as ConsultationInterest[],
  timingLabel: 'When suits you best?',
  timings: [
    'Weekday mornings',
    'Weekday afternoons',
    'Saturdays',
    'Any time',
  ] as ConsultationTimePreference[],
  continueLabel: 'Continue',
  backLabel: 'Back',
  firstNameLabel: 'First name',
  lastNameLabel: 'Last name',
  phoneLabel: 'Mobile phone',
  emailLabel: 'Email',
  contactMethodLabel: 'Best way to reach you',
  contactMethods: ['Call', 'Text', 'Email'] as ContactPreference[],
  privacyNote:
    "Please don't include medical details here. We'll discuss your health privately at your consultation.",
  consentLabel: 'Send me occasional offers and news by email.',
  submitLabel: 'Request my free consultation',
  submittingLabel: 'Sending request...',
  reassurance:
    "Takes 30 seconds. We'll contact you during office hours to confirm a time.",
  demoNote: '(Demo: nothing was sent.)',
};

export const contactCopy = {
  heading: 'Contact Skin Serenity',
  intro:
    'Call, email or visit us in Bay Ridge. Aesthetic and medical offices keep different hours.',
  quickActions: {
    callLabel: 'Call guest relations',
    emailLabel: 'Email',
    directionsLabel: 'Get directions',
  },
  hours: {
    aestheticHeading: 'Aesthetic office',
    medicalHeading: 'Medical practice',
  },
  map: {
    heading: 'Visit us in Bay Ridge',
    buttonLabel: 'Open in Google Maps',
  },
  form: {
    heading: 'Send a general inquiry',
    nameLabel: 'Name',
    emailLabel: 'Email',
    phoneLabel: 'Phone (optional)',
    topicLabel: 'Topic',
    topics: [
      'Aesthetic services',
      'Medical practice',
      'VIP membership',
      'Something else',
    ],
    messageLabel: 'Message',
    maxMessageLength: 500,
    privacyPrefix: "Please don't share medical details or symptoms here. Read our ",
    privacyLinkLabel: 'Privacy Policy',
    submitLabel: 'Send message',
    submittingLabel: 'Sending...',
    successHeading: 'Message received',
    successBody:
      'Thank you for reaching out. Our team will reply during office hours.',
    demoNote: '(Demo: nothing was sent.)',
  },
};

export const vipCopy = {
  heading: 'VIP Program',
  subheading:
    'A monthly membership that banks credit for your treatments and saves you 10–20%.',
  benefitsHeading: 'Included in every membership',
  tiersHeading: 'Membership tiers',
  askButtonPrefix: 'Ask about ',
  estimator: {
    heading: 'Estimate your savings',
    inputLabel: 'About how much do you spend on treatments a year?',
    min: 500,
    max: 15000,
    step: 100,
    defaultSpend: 3000,
    closestFitLabel: 'Closest fit to your spend',
    belowSmallestNote:
      'Your spend is below the smallest plan. Pay per treatment, or talk to us about it.',
    disclaimer:
      "Estimate only. Your actual savings depend on the treatments you choose and the clinic's current terms.",
  },
  termsHeading: 'Membership terms',
  faqHeading: 'Common questions',
  faqs: [
    {
      id: 'vip-faq-started',
      question: 'How do I get started?',
      answer:
        "Book a free consultation and we'll help you choose the tier that fits your goals.",
    },
    {
      id: 'vip-faq-credit',
      question: 'What can I use my credit for?',
      answer: 'Treatments, injectables, skincare and wellness services.',
    },
    {
      id: 'vip-faq-expire',
      question: 'Do credits expire?',
      answer: 'No. Unused credits roll over.',
    },
    {
      id: 'vip-faq-cancel',
      question: 'How do I cancel?',
      answer: "You can cancel any time with 60 days' notice.",
    },
  ] as FaqItem[],
  finalCtaHeading: 'Ready to see which VIP tier suits your goals?',
  finalCtaButton: 'Ask about VIP membership',
};

export const newsletterCopy = {
  heading: 'Seasonal skin tips and member events',
  firstNameLabel: 'First name',
  emailLabel: 'Email',
  consentLabel:
    'Yes, email me news and offers. I can unsubscribe at any time.',
  submitLabel: 'Subscribe',
  submittingLabel: 'Subscribing...',
  successMessage:
    "You're subscribed. Check your inbox to confirm. (Demo: nothing was sent.)",
};

export const footerCopy = {
  disclaimer:
    'Individual results vary. Treatment eligibility is decided by a qualified provider at consultation.',
  aestheticHoursLabel: 'Aesthetic office hours',
  medicalHoursLabel: 'Medical practice hours',
  guestRelationsLabel: 'Guest Relations',
  aestheticOfficeLabel: 'Aesthetic & Medical Office',
  navigationHeading: 'Explore',
  legalHeading: 'Policies',
};

export const treatmentsCopy = {
  explorer: {
    radiogroupLabel: 'Choose a treatment area',
    emptyState: 'Choose an area to see related treatments.',
    resultsHeadingPrefix: 'Treatments we offer for ',
    learnAboutPrefix: 'Learn about ',
    fixedNote:
      "This shows what we offer, not what's right for you. Your provider decides at your free consultation.",
    ctaLabel: 'Book a free consultation',
    illustrationLabel:
      'Line drawing of face and shoulders with selectable treatment areas',
  },
  directory: {
    heading: 'Treatments',
    intro:
      'Injectables, skin treatments and wellness care at our Bay Ridge clinic. Every treatment starts with a consultation.',
    searchLabel: 'Search treatments',
    searchPlaceholder: 'Search by treatment name',
    allFilterLabel: 'All',
    learnMoreLabel: 'Learn more',
    pendingTag: 'Details coming soon',
  },
  categoryPage: {
    backToAllLabel: 'Back to all treatments',
  },
  detailPage: {
    breadcrumbLabel: 'Breadcrumb',
    homeLabel: 'Home',
    treatmentsLabel: 'Treatments',
    sideCardSubtext: 'Starts with a free consultation',
    primaryCta: 'Book a free consultation',
    phoneLabel: `Call ${business.phones.guestRelations}`,
    relatedHeading: 'Related treatments',
    sectionHeadings: {
      overview: 'Overview',
      usedFor: "What it's used for",
      whoMayBeCandidate: 'Who may be a candidate',
      whatToExpect: 'What to expect at your consultation and appointment',
      possibleSideEffects: 'Possible side effects',
      aftercare: 'Aftercare',
      faqs: 'FAQs',
      disclaimer: 'Disclaimer',
    },
  },
};

export const officialSiteUrl = 'https://skinserenityandwellness.com';

export const aboutCopy = {
  heading: 'About Skin Serenity',
  intro:
    'Skin Serenity is a medical spa in Bay Ridge, Brooklyn that brings aesthetic treatments and integrative wellness care under one roof, with a physician at the centre of every plan.',
  providerPortraitPlaceholder: 'Dr. Suponya portrait (demo placeholder)',
  providerBio:
    'Dr. Suponya trained in internal medicine at New York Methodist Hospital and holds an MD and a PhD in Immunology. She has practised internal medicine for more than 20 years and brings that training to aesthetic and functional medicine.',
  credentialsLabel: 'Credentials',
  focusLabel: 'Areas of focus',
  approachHeading: 'Our approach',
  approachPoints: [
    {
      title: 'Evaluation first',
      description:
        'We assess your goals and health before recommending anything.',
    },
    {
      title: 'Honest recommendations',
      description: "If a treatment isn't right for you, we'll say so.",
    },
    {
      title: 'Aesthetics and wellness together',
      description: 'Care for how you look and how you feel, in one place.',
    },
  ],
  galleryHeading: 'Clinic interior photos (demo placeholder)',
  galleryPlaceholders: [
    'Clinic interior photo 1 (demo placeholder)',
    'Clinic interior photo 2 (demo placeholder)',
    'Clinic interior photo 3 (demo placeholder)',
  ],
};

export const blogCopy = {
  heading: 'Skin and wellness journal',
  readArticleLabel: 'Read article',
  backToJournalLabel: 'Back to journal',
  relatedTreatmentsHeading: 'Related treatments',
  ctaHeading: 'Have questions about your own plan?',
  ctaLabel: 'Book a free consultation',
};

export interface PolicyPageConfig {
  id: 'privacy' | 'terms' | 'cancellation' | 'hipaa';
  heading: string;
  policyName: string;
  externalUrl: string;
  externalLinkLabel: string;
  seoTitle: string;
  seoDescription: string;
}

export const policyPages: Record<PolicyPageConfig['id'], PolicyPageConfig> = {
  privacy: {
    id: 'privacy',
    heading: 'Privacy Policy',
    policyName: 'Privacy Policy',
    externalUrl: `${officialSiteUrl}/privacy-policy`,
    externalLinkLabel: 'View the current version on skinserenityandwellness.com',
    seoTitle: 'Privacy Policy | Skin Serenity, Brooklyn',
    seoDescription:
      'Privacy Policy for Skin Serenity Aesthetics & Wellness in Bay Ridge, Brooklyn.',
  },
  terms: {
    id: 'terms',
    heading: 'Terms and Conditions',
    policyName: 'Terms and Conditions',
    externalUrl: `${officialSiteUrl}/terms-and-conditions`,
    externalLinkLabel: 'View the current version on skinserenityandwellness.com',
    seoTitle: 'Terms and Conditions | Skin Serenity, Brooklyn',
    seoDescription:
      'Terms and Conditions for Skin Serenity Aesthetics & Wellness in Bay Ridge, Brooklyn.',
  },
  cancellation: {
    id: 'cancellation',
    heading: 'Cancellation Policy',
    policyName: 'Cancellation Policy',
    externalUrl: `${officialSiteUrl}/cancellation-policy`,
    externalLinkLabel: 'View the current version on skinserenityandwellness.com',
    seoTitle: 'Cancellation Policy | Skin Serenity, Brooklyn',
    seoDescription:
      'Appointment and membership cancellation policy for Skin Serenity Aesthetics & Wellness in Bay Ridge, Brooklyn.',
  },
  hipaa: {
    id: 'hipaa',
    heading: 'HIPAA Notice',
    policyName: 'HIPAA Notice',
    externalUrl: `${officialSiteUrl}/hipaa`,
    externalLinkLabel: 'View the current version on skinserenityandwellness.com',
    seoTitle: 'HIPAA Notice | Skin Serenity, Brooklyn',
    seoDescription:
      'Notice of Privacy Practices (HIPAA) for Skin Serenity Aesthetics & Wellness in Bay Ridge, Brooklyn.',
  },
};

export const notFoundCopy = {
  heading: "We couldn't find that page",
  body: 'It may have moved. Try one of these:',
  links: [
    { label: 'Treatments', to: '/treatments' },
    { label: 'VIP Program', to: '/vip-program' },
    { label: 'Contact', to: '/contact' },
  ],
  primaryCta: 'Book a free consultation',
};

export const seo = {
  canonicalBase: officialSiteUrl,
  // TODO: update deployed domain if hosted on a different production domain before launch
  ogImagePlaceholder: `${officialSiteUrl}/images/og-share.webp`,
  routes: {
    home: {
      title: 'Skin Serenity | Med Spa & Wellness in Bay Ridge, Brooklyn',
      description:
        'Physician-founded med spa in Bay Ridge, Brooklyn. Injectables, skin treatments and wellness care. Book a complimentary consultation.',
    },
    treatments: {
      title: 'Treatments | Skin Serenity, Bay Ridge Brooklyn',
      description:
        'Injectables, skin treatments and wellness care at our Bay Ridge clinic. Every treatment starts with a consultation.',
    },
    vip: {
      title: 'VIP Membership | Skin Serenity Med Spa, Brooklyn',
      description:
        'A monthly membership that banks credit for your treatments and saves you 10–20% at Skin Serenity in Bay Ridge, Brooklyn.',
    },
    about: {
      title: 'About Skin Serenity | Bay Ridge Med Spa, Brooklyn',
      description:
        'Learn about Skin Serenity Aesthetics & Wellness and founder Dr. Anna Suponya, MD in Bay Ridge, Brooklyn.',
    },
    blog: {
      title: 'Skin and Wellness Journal | Skin Serenity, Brooklyn',
      description:
        'Read consultation guides and wellness notes from the Skin Serenity team in Bay Ridge, Brooklyn.',
    },
    contact: {
      title: 'Contact | Skin Serenity, 9920 4th Ave, Brooklyn',
      description:
        'Call, email or visit Skin Serenity Aesthetics & Wellness at 9920 4th Avenue, Suite 206, Brooklyn, NY 11209.',
    },
    notFound: {
      title: 'Page Not Found | Skin Serenity, Brooklyn',
      description:
        "We couldn't find that page. Explore treatments, VIP membership, or contact Skin Serenity in Bay Ridge, Brooklyn.",
    },
  },
};

export function getTreatmentsByCategory(
  categorySlug: TreatmentCategorySlug
): TreatmentItem[] {
  return treatments.filter((item) => item.categorySlug === categorySlug);
}

export function getCategoryBySlug(
  slug: string | undefined
): TreatmentCategoryMeta | undefined {
  return treatmentCategories.find((cat) => cat.slug === slug);
}

export function getTreatmentBySlug(
  categorySlug: string | undefined,
  slug: string | undefined
): TreatmentItem | undefined {
  return treatments.find(
    (item) => item.categorySlug === categorySlug && item.slug === slug
  );
}

export function getTreatmentsByArea(area: TreatmentArea): TreatmentItem[] {
  return treatments.filter((item) => item.areas.includes(area));
}

export function getRelatedTreatments(
  treatment: TreatmentItem,
  limit = 3
): TreatmentItem[] {
  return treatments
    .filter(
      (item) =>
        item.categorySlug === treatment.categorySlug &&
        item.slug !== treatment.slug
    )
    .slice(0, limit);
}

export function getTreatmentSeoMeta(treatment: TreatmentItem): {
  title: string;
  description: string;
} {
  return {
    title: `${treatment.name} in Bay Ridge, Brooklyn | Skin Serenity`,
    description: `${treatment.name} at Skin Serenity in Bay Ridge, Brooklyn. Start with a complimentary consultation with our physician-led team.`,
  };
}

