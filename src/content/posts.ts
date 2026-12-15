import { homeCopy, provider } from './site';

export interface BlogPostSection {
  heading: string;
  paragraphs: string[];
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  author: string;
  reviewer: string;
  body: BlogPostSection[];
  relatedTreatmentSlugs: Array<{
    categorySlug: string;
    slug: string;
    name: string;
  }>;
}

const [stepOne, stepTwo, stepThree] = homeCopy.howItWorks.steps;

export const posts: BlogPost[] = [
  {
    slug: 'what-happens-at-a-med-spa-consultation',
    title: 'What happens at a med spa consultation (sample article)',
    excerpt:
      'Every treatment plan at Skin Serenity starts with a complimentary consultation. Here is how the three-step process works.',
    date: 'Sample draft — date TBD (demo placeholder)',
    author: 'Skin Serenity team',
    reviewer: '[Medical reviewer name (demo placeholder)]',
    body: [
      {
        heading: 'Why every plan starts with a conversation',
        paragraphs: [
          `At Skin Serenity in Bay Ridge, Brooklyn, your care is planned under the direction of ${provider.name}. You do not need to know which treatment is right for you before you come in.`,
          'Your first consultation is complimentary, and you leave with a clear plan and no obligation to book.',
        ],
      },
      {
        heading: `1. ${stepOne.title}`,
        paragraphs: [
          stepOne.body,
          'You can request an aesthetic consultation online or call Guest Relations during aesthetic office hours to find a time that suits you.',
        ],
      },
      {
        heading: `2. ${stepTwo.title}`,
        paragraphs: [
          stepTwo.body,
          'Your provider assesses your goals and medical history together, explains which options fit, and is direct when a treatment is not right for you.',
        ],
      },
      {
        heading: `3. ${stepThree.title}`,
        paragraphs: [
          stepThree.body,
          'Whether you are considering injectables, skin treatments, wellness care, or a VIP membership, you decide the pace.',
        ],
      },
    ],
    relatedTreatmentSlugs: [
      {
        categorySlug: 'injectables-and-fillers',
        slug: 'botox',
        name: 'BOTOX®',
      },
      {
        categorySlug: 'face-and-body',
        slug: 'microneedling',
        name: 'Microneedling',
      },
      {
        categorySlug: 'health-and-wellness',
        slug: 'iv-therapy',
        name: 'IV Therapy',
      },
    ],
  },
];

export function getPostBySlug(slug: string | undefined): BlogPost | undefined {
  if (!slug) return undefined;
  return posts.find((post) => post.slug === slug);
}
