import { ArticleItem } from '@/types/site';

export const ARTICLES: ArticleItem[] = [
  {
    slug: 'heartbreak-into-art-behind-our-award-winning-campaign-for-payhawk',
    title: 'Heartbreak Into Art: Behind Our Award-Winning Campaign for Payhawk',
    category: 'Case studies',
    date: 'October 9, 2026',
    readTime: '4 min read',
    imageUrl: '/images/blog/payhawk-court.webp',
    excerpt:
      'Turning an unforgettable sporting moment at Wimbledon into a real-time cultural tribute campaign for Payhawk.',
    paragraphs: [
      'Some campaigns begin with a brief. Real-time campaigns begin with a moment. For "The Court of Resilience", that moment happened on one of the world\'s biggest sports stages, Wimbledon.',
      'Within 48 hours of the match, our creative and production units assembled an outdoor tennis court mural installation, multi-camera drone choreography, and rapid DI grading to publish while public sentiment was at its peak.',
      'The project went on to win recognition at IAB Mixx Awards 2026 in Digital PR, proving how tightly integrated production teams can move at newsroom speed without sacrificing cinema craft.',
    ],
  },
  {
    slug: 'production-service-in-bulgaria',
    title: 'Production Service in Sofia / Bulgaria',
    category: 'Blog',
    date: 'August 5, 2026',
    readTime: '3 min read',
    imageUrl: '/images/blog/sofia-production.webp',
    excerpt:
      'Why international directors and agencies choose Sofia for soundstages, diverse European architecture, and experienced crews.',
    paragraphs: [
      'Sofia combines four-season architectural variety with modern soundstages, Arri/Cooke rental fleets, and competitive studio economics less than three hours by air from major Western European hubs.',
      'From full airport apron access on EDF "Les Surprises" to bespoke residential stage builds for Finish Like a Bosch and Vanish Pit Stop, handplayed manages end-to-end casting, customs carnets, and on-set execution.',
    ],
  },
  {
    slug: 'handplayed-joins-supercluster',
    title: 'handplayed joins Supercluster',
    category: 'Blog',
    date: 'May 14, 2026',
    readTime: '2 min read',
    imageUrl: '/images/blog/supercluster.webp',
    excerpt:
      'Partnering across independent global production houses to scale borderless commercial craft.',
    paragraphs: [
      'Joining the Supercluster alliance connects our Sofia and Amsterdam producers with fellow independent boutiques across Europe, North America, and Asia.',
      'Shared location scouting intelligence and crew standards ensure seamless multi-country campaigns under a unified creative point of contact.',
    ],
  },
  {
    slug: 'once-upon-an-interactive-music-video-album',
    title: 'Once Upon an Interactive Music Video Album',
    category: 'Case studies',
    date: 'December 22, 2024',
    readTime: '5 min read',
    imageUrl: '/images/blog/pink-sedan.webp',
    excerpt:
      'Building six seamless branching film episodes shortlisted at The One Show and Communicator Awards.',
    paragraphs: [
      'Interactive cinema demands frame-accurate continuity across narrative branches. Every transition point was choreographed in-camera so viewer choices never break musical tempo.',
    ],
  },
  {
    slug: 'pale-blue-dot-passion-project-turned-into-a-star-e',
    title: 'Pale Blue Dot - Passion Project Turned Into a Star',
    category: 'Blog',
    date: 'January 9, 2023',
    readTime: '3 min read',
    imageUrl: '/images/blog/blue-dot.webp',
    excerpt: 'How a self-initiated short documentary grew into an international festival selection.',
    paragraphs: [
      'Created outside client calendars with a lean two-person camera unit, Pale Blue Dot reflects our ongoing commitment to author-driven documentary storytelling.',
    ],
  },
  {
    slug: 'the-manifest-ranks-handplayed-among-top-reviewed-video-production-companies-globally',
    title: 'The Manifest Ranks handplayed Among Top Reviewed Video Production Companies Globally',
    category: 'Blog',
    date: 'December 12, 2022',
    readTime: '2 min read',
    imageUrl: '/images/blog/manifest.webp',
    excerpt: 'Client reviews recognize consistent on-set calm, budget discipline, and visual craft.',
    paragraphs: [
      'Verified partner interviews highlight transparent pre-production communication and rapid post-production turnarounds across TVC and digital campaigns.',
    ],
  },
  {
    slug: 'fine-acts-speak-louder-than-words-6',
    title: 'Fine Acts Speak Louder Than Words',
    category: 'Case studies',
    date: 'November 9, 2022',
    readTime: '4 min read',
    imageUrl: '/images/blog/fine-acts.webp',
    excerpt: 'Collaborating with global artists on social-impact motion and civic storytelling.',
    paragraphs: [
      'Combining tactile practical textures with punchy editorial rhythm to amplify human rights initiatives across social channels.',
    ],
  },
  {
    slug: 'gdpr-compliance',
    title: 'GDPR Compliance & Privacy Notice',
    category: 'Case studies',
    date: 'March 27, 2024',
    readTime: '2 min read',
    imageUrl: '/images/blog/gdpr-legal.webp',
    excerpt: 'Transparent data protection standards for client inquiries and production casting records.',
    paragraphs: [
      'We respect strict European data minimization and consent principles. Essential preferences such as theme selection and cookie dismissal are stored strictly client-side with zero cross-site tracking in this studio build.',
    ],
  },
];

export function getArticleBySlug(slug: string): ArticleItem | undefined {
  return ARTICLES.find((a) => a.slug === slug);
}
