import { ServicePhase } from '@/types/site';

export const SERVICE_PHASES: ServicePhase[] = [
  {
    id: 'creative',
    title: 'Creative',
    items: [
      'Copywriting',
      'Creative Direction',
      'Content & Brand Strategy',
      'Storyboarding',
      'Animatics',
    ],
    imageUrl: '/images/services/creative.webp',
    description: 'Concept origination, treatments, visual research, and narrative architecture.',
  },
  {
    id: 'pre-production',
    title: 'Pre-production',
    items: [
      'Budgeting',
      'Casting',
      'Location Scouting',
      'Production Design',
      'Costume Design',
    ],
    imageUrl: '/images/services/pre-production.webp',
    description: 'Transparent scheduling, casting sessions, location permits, and technical recce.',
  },
  {
    id: 'production',
    title: 'Production',
    items: [
      'Directing',
      'Video & Sound Recording',
      'Photography',
      'Equipment Rental',
      'Production Service',
    ],
    tnxItems: [
      'Directing',
      'Video & Sound Recording',
      'Photography',
      'Production Service',
    ],
    imageUrl: '/images/services/production.webp',
    tnxImageUrl: '/images/services/tnx-production.png',
    description: 'Full crew mobilization across Mumbai & international locations with camera packages and studio stages.',
  },
  {
    id: 'post-production',
    title: 'Post-production',
    items: [
      'Editing & Color Correction',
      'Motion Graphics',
      'Visual Effects',
      '2D & 3D Animation',
      'Sound Edit & Design',
    ],
    imageUrl: '/images/services/post-production.webp',
    tnxImageUrl: '/images/services/tnx-post-production.png',
    description: 'Offline/online editorial, DI color pipeline, sound mix, and multi-aspect mastering.',
  },
];

export const DEFAULT_SERVICE_IMAGE = '/images/services/default.webp';
