export interface BlogPostSection {
  heading?: string;
  paragraphs: string[];
}

export interface BlogPost {
  slug: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  excerpt: string;
  date: string;
  author: string;
  reviewer: string;
  sampleBanner?: string;
  relatedTreatmentSlugs: string[];
  body: BlogPostSection[];
}

export const posts: BlogPost[] = [
  {
    slug: 'what-happens-at-a-med-spa-consultation',
    title: 'What happens at a med spa consultation (sample article)',
    seoTitle: 'What Happens at a Med Spa Consultation | Skin Serenity',
    seoDescription:
      'A sample article walking through what to expect at a complimentary consultation at Skin Serenity in Bay Ridge, Brooklyn.',
    excerpt:
      'A step-by-step look at how a complimentary consultation works—from booking a time to receiving a personalized plan with no pressure to decide on the day.',
    date: 'Sample date (demo placeholder)',
    author: 'Skin Serenity team',
    reviewer: '[Medical reviewer name (demo placeholder)]',
    sampleBanner: 'Sample article for this demo.',
    relatedTreatmentSlugs: ['botox', 'juvederm', 'skin-infusion'],
    body: [
      {
        paragraphs: [
          'Every treatment plan at Skin Serenity Aesthetics & Wellness begins with a complimentary consultation under the direction of Dr. Anna Suponya, MD. You do not need to know which treatment you want before you visit.',
        ],
      },
      {
        heading: 'Book a free consultation',
        paragraphs: [
          'Choose a time or call us. It costs nothing. You can request a consultation online or speak with Guest Relations during aesthetic office hours to find a time that fits your schedule.',
        ],
      },
      {
        heading: 'Get your plan',
        paragraphs: [
          "Your provider reviews your goals and tells you which options suit you, and which don't. We evaluate your health and preferences before recommending any aesthetic or wellness service.",
        ],
      },
      {
        heading: 'Start treatment',
        paragraphs: [
          "Book your first session when you're ready. No pressure to decide on the day. You leave your consultation with a clear plan and time to think it over.",
        ],
      },
    ],
  },
];

export function getPostBySlug(slug: string | undefined): BlogPost | undefined {
  return posts.find((post) => post.slug === slug);
}
