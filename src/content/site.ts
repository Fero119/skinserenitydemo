/**
 * Single source of truth for Skin Serenity Aesthetics & Wellness (Bay Ridge, Brooklyn).
 * Components read clinic facts, hours, provider details, treatments, VIP tiers,
 * and copy strictly from this file.
 */

export const SITE_URL = 'https://skin-serenity-chi.vercel.app';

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
  shortName: string;
  address: string;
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
    medical: string;
    aesthetic: string | null;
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

export interface ImageAssetMeta {
  src: string;
  width: number;
  height: number;
  alt: string;
}

export interface TreatmentCategoryMeta {
  id: 'cat-injectables' | 'cat-face-body' | 'cat-wellness';
  name: TreatmentCategoryName;
  slug: TreatmentCategorySlug;
  image: ImageAssetMeta;
}

export interface ExplorerAreaMeta {
  id: TreatmentArea;
  label: string;
  onFaceSvg: boolean;
  x?: number;
  y?: number;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface HowItWorksStep {
  number: string;
  title: string;
  body: string;
}

export interface VipTier {
  id: string;
  name: string;
  monthlyPrice: number;
  savingsPercent: number;
  savingsLabel: string;
  tagline: string;
  includes: string[];
}

export interface VipProgramInfo {
  tiers: VipTier[];
  benefits: string[];
  terms: string[];
  termsStatus: string;
}

export interface ReviewItem {
  quote: string;
  name: string;
  source: string;
  url: string;
}

export const demoBanner = {
  storageKey: 'skin-serenity-demo-banner-dismissed',
  message:
    'Design concept by AutoBizXpert. Not the official Skin Serenity website.',
  dismissLabel: 'Dismiss',
} as const;

export const business: BusinessInfo = {
  name: 'Skin Serenity Aesthetics & Wellness',
  shortName: 'Skin Serenity',
  address: '9920 4th Avenue, Suite 206, Brooklyn, NY 11209',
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
    medical: 'https://www.zocdoc.com/doctor/anna-suponya-md-8842',
    aesthetic: null,
  },
  timezone: 'America/New_York',
  hours: {
    aesthetic: {
      sun: null,
      mon: { open: '09:00', close: '17:00' },
      tue: { open: '09:00', close: '17:00' },
      wed: { open: '09:00', close: '17:00' },
      thu: { open: '09:00', close: '17:00' },
      fri: { open: '09:00', close: '17:00' },
      sat: { open: '09:00', close: '15:00' },
    },
    medical: {
      sun: null,
      mon: { open: '11:00', close: '18:00' },
      tue: { open: '10:00', close: '15:00' },
      wed: { open: '11:00', close: '18:00' },
      thu: null,
      fri: { open: '10:00', close: '15:00' },
      sat: null,
    },
  },
  hoursSummary: {
    aesthetic: [
      { days: 'Mon to Fri', hours: '9:00 AM to 5:00 PM' },
      { days: 'Saturday', hours: '9:00 AM to 3:00 PM' },
      { days: 'Sunday', hours: 'Closed' },
    ],
    medical: [
      { days: 'Mon, Wed', hours: '11:00 AM to 6:00 PM' },
      { days: 'Tue, Fri', hours: '10:00 AM to 3:00 PM' },
      { days: 'Thu, Sat, Sun', hours: 'Closed' },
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

export const treatmentCategories: TreatmentCategoryMeta[] = [
  {
    id: 'cat-injectables',
    name: 'Injectables & Fillers',
    slug: 'injectables-and-fillers',
    image: {
      src: '/images/cat-injectables.webp',
      width: 1200,
      height: 800,
      alt: 'Sterile glass vials on a steel tray',
    },
  },
  {
    id: 'cat-face-body',
    name: 'Face & Body',
    slug: 'face-and-body',
    image: {
      src: '/images/cat-face-body.webp',
      width: 1200,
      height: 800,
      alt: 'A drop of serum falling from a dropper',
    },
  },
  {
    id: 'cat-wellness',
    name: 'Health & Wellness',
    slug: 'health-and-wellness',
    image: {
      src: '/images/cat-wellness.webp',
      width: 1200,
      height: 800,
      alt: 'A recliner chair and water glass in a calm lounge',
    },
  },
];

const NEUROMODULATOR_SUMMARY =
  'A prescription botulinum toxin injectable used to soften expression lines. Your provider will tell you if it suits you.';
const FILLER_SUMMARY =
  'A hyaluronic acid dermal filler used to restore volume and shape.';
const SCULPTRA_SUMMARY =
  'A poly-L-lactic acid injectable that works gradually over a series of sessions.';
const PENDING_REVIEW_SUMMARY =
  'Details are being reviewed by our provider. Ask about it at your consultation.';

export const treatments: TreatmentItem[] = [
  // Injectables & Fillers
  {
    name: 'BOTOX®',
    slug: 'botox',
    category: 'Injectables & Fillers',
    categorySlug: 'injectables-and-fillers',
    summary: NEUROMODULATOR_SUMMARY,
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
        '[Approved aftercare instructions from the clinic goes here (demo placeholder)]',
      disclaimer:
        'Results vary from person to person and are not guaranteed. This page is general information, not medical advice.',
    },
  },
  {
    name: 'Xeomin®',
    slug: 'xeomin',
    category: 'Injectables & Fillers',
    categorySlug: 'injectables-and-fillers',
    summary: NEUROMODULATOR_SUMMARY,
    areas: ['forehead'],
    status: 'pending',
  },
  {
    name: 'Jeuveau®',
    slug: 'jeuveau',
    category: 'Injectables & Fillers',
    categorySlug: 'injectables-and-fillers',
    summary: NEUROMODULATOR_SUMMARY,
    areas: ['forehead'],
    status: 'pending',
  },
  {
    name: 'DAXXIFY®',
    slug: 'daxxify',
    category: 'Injectables & Fillers',
    categorySlug: 'injectables-and-fillers',
    summary: NEUROMODULATOR_SUMMARY,
    areas: ['forehead'],
    status: 'pending',
  },
  {
    name: 'Dysport®',
    slug: 'dysport',
    category: 'Injectables & Fillers',
    categorySlug: 'injectables-and-fillers',
    summary: NEUROMODULATOR_SUMMARY,
    areas: ['forehead'],
    status: 'pending',
  },
  {
    name: 'Juvéderm®',
    slug: 'juvederm',
    category: 'Injectables & Fillers',
    categorySlug: 'injectables-and-fillers',
    summary: FILLER_SUMMARY,
    areas: ['cheeks', 'lips'],
    status: 'pending',
  },
  {
    name: 'Restylane®',
    slug: 'restylane',
    category: 'Injectables & Fillers',
    categorySlug: 'injectables-and-fillers',
    summary: FILLER_SUMMARY,
    areas: ['cheeks', 'lips'],
    status: 'pending',
  },
  {
    name: 'Revanesse®',
    slug: 'revanesse',
    category: 'Injectables & Fillers',
    categorySlug: 'injectables-and-fillers',
    summary: FILLER_SUMMARY,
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

export const vip: VipProgramInfo = {
  tiers: [
    {
      id: 'essential',
      name: 'Essential',
      monthlyPrice: 199,
      savingsPercent: 10,
      savingsLabel: '10% savings',
      tagline: 'For preventative care and maintaining results',
      includes: ['Monthly banked credit', 'VIP perks'],
    },
    {
      id: 'enhanced',
      name: 'Enhanced',
      monthlyPrice: 325,
      savingsPercent: 15,
      savingsLabel: '15% savings',
      tagline: 'For skin correction and ongoing rejuvenation',
      includes: ['Monthly banked credit', 'Enhanced VIP access'],
    },
    {
      id: 'signature',
      name: 'Signature',
      monthlyPrice: 449,
      savingsPercent: 20,
      savingsLabel: '20% savings',
      tagline: 'For full aesthetics and wellness transformation',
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

export const vipFaqs: FaqItem[] = [
  {
    question: 'How do I get started?',
    answer:
      "Book a free consultation and we'll help you choose the tier that fits your goals.",
  },
  {
    question: 'What can I use my credit for?',
    answer: 'Treatments, injectables, skincare and wellness services.',
  },
  {
    question: 'Do credits expire?',
    answer: 'No. Unused credits roll over.',
  },
  {
    question: 'How do I cancel?',
    answer: "You can cancel any time with 60 days' notice.",
  },
];

// Approved clinic reviews go here using the shape:
// { quote: string, name: string, source: string, url: string }
export const reviews: ReviewItem[] = [];

export const homeCopy = {
  hero: {
    locationLine: 'Bay Ridge, Brooklyn',
    heading: 'Aesthetics and wellness, planned by a physician.',
    subheadline:
      'Injectables, skin treatments and wellness care with Dr. Anna Suponya, MD. Every plan starts with a complimentary consultation.',
    trustLines: [
      'MD with 20+ years in internal medicine',
      '9920 4th Avenue, Suite 206',
    ] as readonly string[],
    image: {
      src: '/images/hero-room.webp',
      width: 1200,
      height: 1500,
      alt: 'Calm treatment room with a padded bed by the window',
      label: 'Illustrative image',
    },
  },
  explorer: {
    heading:
      "Not sure where to start? Start with the area you're thinking about.",
    body: 'Tap an area to see what we offer for it. Your provider decides what fits you.',
    ctaLabel: 'Browse all treatments',
  },
  categories: {
    heading: 'Three ways we care for you',
    ctaLabel: 'See treatments',
  },
  provider: {
    heading: 'Your care is planned by a physician',
    body: 'Dr. Anna Suponya founded Skin Serenity to bring medical training to aesthetic and wellness care. She holds an MD and a PhD in Immunology, trained in internal medicine at New York Methodist Hospital, and has practised internal medicine for more than 20 years.',
    portraitPlaceholder: 'Dr. Suponya portrait (demo placeholder)',
    linkLabel: 'Read her story',
  },
  howItWorks: {
    heading: 'How it works',
    steps: [
      {
        number: '1',
        title: 'Book a free consultation',
        body: 'Choose a time or call us. It costs nothing.',
      },
      {
        number: '2',
        title: 'Get your plan',
        body: "Your provider reviews your goals and tells you which options suit you, and which don't.",
      },
      {
        number: '3',
        title: 'Start treatment',
        body: "Book your first session when you're ready. No pressure to decide on the day.",
      },
    ] as HowItWorksStep[],
  },
  reviews: {
    heading: 'What clients say',
    emptyNote:
      'Client reviews will appear here once the clinic approves them. (Demo)',
    disclaimer: 'Individual experiences vary and results are not guaranteed.',
  },
  vip: {
    heading: 'Planning ongoing care? VIP members save 10 to 20%.',
    ctaLabel: 'Compare VIP plans',
  },
  faq: {
    heading: 'Questions',
    items: [
      {
        question: 'Is the consultation really free?',
        answer:
          "Yes. Your first consultation is complimentary. You'll leave with a plan and no obligation to book.",
      },
      {
        question: 'Who will I see?',
        answer:
          'Your plan is created under the direction of Dr. Anna Suponya, MD.',
      },
      {
        question: 'How do I know which treatment is right for me?',
        answer:
          "You don't need to know before you come in. Your provider assesses your goals and health and tells you what is suitable.",
      },
      {
        question: 'Do you have a medical practice too?',
        answer:
          'Yes. Dr. Suponya also runs an internal medicine practice. Medical appointments are booked through Zocdoc, and the hours are different from the aesthetic office.',
      },
      {
        question: 'Where are you?',
        answer: '9920 4th Avenue, Suite 206, Brooklyn, NY 11209, in Bay Ridge.',
      },
    ] as FaqItem[],
  },
  location: {
    heading: 'Our location',
    directionsLabel: 'Get directions',
  },
  finalCta: {
    heading: 'Talk it through with a doctor first.',
  },
} as const;

export const navigation = {
  skipToContentLabel: 'Skip to content',
  logoPlaceholderTitle: 'Clinic logo goes here (demo placeholder)',
  ctaLabel: 'Book a free consultation',
  mobileCallLabel: 'Call',
  mobileBookLabel: 'Book free consult',
  primary: [
    { label: 'Treatments', to: '/treatments' },
    { label: 'VIP Program', to: '/vip-program' },
    { label: 'About', to: '/about' },
    { label: 'Blog', to: '/blog' },
    { label: 'Contact', to: '/contact' },
  ],
  footerLinks: [
    { label: 'About', to: '/about' },
    { label: 'Treatments', to: '/treatments' },
    { label: 'VIP Program', to: '/vip-program' },
    { label: 'Blog', to: '/blog' },
    { label: 'Contact', to: '/contact' },
    { label: 'Privacy Policy', to: '/privacy-policy' },
    { label: 'Terms and Conditions', to: '/terms' },
    { label: 'Cancellation Policy', to: '/cancellation-policy' },
    { label: 'HIPAA Notice', to: '/hipaa' },
  ],
} as const;

export const footerCopy = {
  contactHeading: 'Contact',
  hoursHeading: 'Hours',
  linksHeading: 'Links',
  guestRelationsLabel: 'Guest Relations',
  aestheticOfficeLabel: 'Aesthetic Office',
  aestheticHoursLabel: 'Aesthetic Office',
  medicalHoursLabel: 'Medical Practice',
  disclaimer:
    'Individual results vary. Treatment eligibility is decided by a qualified provider at consultation.',
} as const;

export const explorerAreas: ExplorerAreaMeta[] = [
  { id: 'forehead', label: 'Forehead and brows', onFaceSvg: true, x: 68, y: 20 },
  { id: 'eyes', label: 'Eyes', onFaceSvg: true, x: 67, y: 31 },
  { id: 'cheeks', label: 'Cheeks', onFaceSvg: true, x: 59, y: 41 },
  { id: 'lips', label: 'Lips', onFaceSvg: true, x: 70, y: 47 },
  { id: 'jaw', label: 'Jaw and neck', onFaceSvg: true, x: 57, y: 57 },
  { id: 'skin', label: 'Skin quality', onFaceSvg: true, x: 53, y: 30 },
  { id: 'body', label: 'Body', onFaceSvg: false },
  { id: 'wellness', label: 'Whole-body wellness', onFaceSvg: false },
];

export const treatmentsCopy = {
  intro:
    'Injectables, skin treatments and wellness care at our Bay Ridge clinic. Every treatment starts with a consultation.',
  explorerDefault: 'Choose an area to see related treatments.',
  explorerNote:
    "This shows what we offer, not what's right for you. Your provider decides at your free consultation.",
  pendingBadge: 'Details coming soon',
  stickySubtext: 'Starts with a free consultation',
  relatedHeading: 'Related treatments',
} as const;

export const seo = {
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
      'A monthly membership that banks credit for your treatments and saves you 10 to 20% at Skin Serenity in Bay Ridge, Brooklyn.',
  },
  about: {
    title: 'About Skin Serenity | Med Spa in Bay Ridge, Brooklyn',
    description:
      'Meet Dr. Anna Suponya, MD, founder of Skin Serenity in Bay Ridge, Brooklyn. Physician-led aesthetic treatments and integrative wellness.',
  },
  blog: {
    title: 'Skin and Wellness Journal | Skin Serenity, Brooklyn',
    description:
      'Patient guides and skin and wellness articles from Skin Serenity Aesthetics & Wellness in Bay Ridge, Brooklyn.',
  },
  contact: {
    title: 'Contact | Skin Serenity, 9920 4th Ave, Brooklyn',
    description:
      'Call, email or visit Skin Serenity Aesthetics & Wellness at 9920 4th Avenue, Suite 206, Brooklyn, NY 11209.',
  },
  privacy: {
    title: 'Privacy Policy | Skin Serenity, Brooklyn',
    description:
      'Privacy Policy placeholder for Skin Serenity Aesthetics & Wellness in Bay Ridge, Brooklyn.',
  },
  terms: {
    title: 'Terms and Conditions | Skin Serenity, Brooklyn',
    description:
      'Terms and Conditions placeholder for Skin Serenity Aesthetics & Wellness in Bay Ridge, Brooklyn.',
  },
  cancellation: {
    title: 'Cancellation Policy | Skin Serenity, Brooklyn',
    description:
      'Cancellation Policy placeholder for Skin Serenity Aesthetics & Wellness in Bay Ridge, Brooklyn.',
  },
  hipaa: {
    title: 'HIPAA Notice | Skin Serenity, Brooklyn',
    description:
      'HIPAA Notice placeholder for Skin Serenity Aesthetics & Wellness in Bay Ridge, Brooklyn.',
  },
  notFound: {
    title: 'Page Not Found | Skin Serenity, Brooklyn',
    description:
      'We could not find that page at Skin Serenity Aesthetics & Wellness in Bay Ridge, Brooklyn.',
  },
} as const;

export function getCategoryBySlug(
  slug: string | undefined
): TreatmentCategoryMeta | undefined {
  if (!slug) return undefined;
  return treatmentCategories.find((c) => c.slug === slug);
}

export function getTreatmentsByCategory(
  categorySlug: TreatmentCategorySlug
): TreatmentItem[] {
  return treatments.filter((t) => t.categorySlug === categorySlug);
}

export function getTreatmentBySlugs(
  categorySlug: string | undefined,
  treatmentSlug: string | undefined
): TreatmentItem | undefined {
  if (!categorySlug || !treatmentSlug) return undefined;
  return treatments.find(
    (t) => t.categorySlug === categorySlug && t.slug === treatmentSlug
  );
}
