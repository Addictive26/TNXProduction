import { AwardItem, CrewMember, TestimonialItem } from '@/types/site';

export const CREW_MEMBERS: CrewMember[] = [
  {
    id: 'angel',
    name: 'Angel Ivanov',
    role: 'Managing Partner',
    bio: 'Angel founded handplayed in the summer of 2015 and has since produced TV and internet commercials for major international brands, music videos, and awarded short films. He believes in the persuasive power of film and is willing to take bold creative risks.',
    email: 'angel@handplayed.co',
    portraitUrl: '/images/crew/angel.webp',
  },
  {
    id: 'virginia',
    name: 'Virginia Venkova',
    role: 'Executive Producer & Partner',
    bio: 'Virginia started her career at handplayed back in 2015 as an assistant producer and now executive produces international service and commercial shoots with calm precision and an endless curiosity for new challenges.',
    email: 'virginia@handplayed.co',
    portraitUrl: '/images/crew/virginia.webp',
  },
  {
    id: 'krasimira',
    name: 'Krasimira Krasteva',
    role: 'Producer',
    bio: 'Joining in 2017, Krasi brings versatile hands-on energy spanning coordinating, budgeting, and line producing across commercials and narrative sets.',
    email: 'krasi@handplayed.co',
    portraitUrl: '/images/crew/krasimira.webp',
  },
  {
    id: 'leda',
    name: 'Leda Dragieva',
    role: 'Producer',
    bio: 'Rooted in cinema and theatre, Leda bridges directorial craft and production logistics to shape culturally resonant films.',
    email: 'leda@handplayed.co',
    portraitUrl: '/images/crew/leda.webp',
  },
  {
    id: 'nicola',
    name: 'Nicola Atanasov',
    role: 'Director & DP',
    bio: 'Self-taught filmmaker and cinematographer focused on documentary storytelling, natural light grading, and tactile camera movement.',
    email: 'nicola@handplayed.co',
    portraitUrl: '/images/crew/nicola.webp',
  },
  {
    id: 'alex',
    name: 'Alex Mitov',
    role: 'Motion & Animation Lead',
    bio: 'Visual designer and motion artist crafting kinetic typography, brand systems, VFX compositing, and bespoke 2D/3D sequences.',
    email: 'alex@handplayed.co',
    portraitUrl: '/images/crew/alex.webp',
  },
  {
    id: 'nikol',
    name: 'Nikol Dragneva',
    role: 'Producer',
    bio: 'Combining large-scale festival operations with agile commercial production to deliver complex multi-unit campaigns.',
    email: 'nikol@handplayed.co',
    portraitUrl: '/images/crew/nikol.webp',
  },
  {
    id: 'alis',
    name: 'Alis Sandalova',
    role: 'Art Director',
    bio: 'Fuses real architectural spaces with playful art direction and imaginative set builds across commercial and interactive formats.',
    email: 'alis@handplayed.co',
    portraitUrl: '/images/crew/alis.webp',
  },
];

export const TNX_CREW_MEMBERS: CrewMember[] = [
  {
    ...CREW_MEMBERS[4],
    id: 'tanmoy',
    name: 'Tanmoy',
    role: 'Director & DP',
    email: 'tanmoy@tnxproduction.com',
    bio: 'Director and cinematographer leading TNX visual language across commercial films, documentaries, and architectural storytelling.',
  },
  {
    ...CREW_MEMBERS[0],
    id: 'prem',
    name: 'Prem',
    role: 'Producer',
    email: 'prem@tnxproduction.com',
    bio: 'Head of production overseeing budgeting, talent casting, multi-city shoot logistics, and client delivery across India.',
  },
  {
    ...CREW_MEMBERS[1],
    id: 'bhakti',
    name: 'Bhakti',
    role: 'Executive Producer',
    email: 'bhakti@tnxproduction.com',
    bio: 'Executive Producer guiding agency partnerships, international production services, and on-set creative execution.',
  },
  {
    ...CREW_MEMBERS[2],
    id: 'mohit',
    name: 'Mohit',
    role: 'Post-Production Lead',
    email: 'mohit@tnxproduction.com',
    bio: 'Leads offline/online editorial, DI color grading, sound finishing, and multi-format broadcast & digital mastering.',
  },
  {
    ...CREW_MEMBERS[5],
    id: 'nehal',
    name: 'Nehal',
    role: 'Motion & Animation Lead',
    email: 'nehal@tnxproduction.com',
    bio: 'Motion designer and 2D/3D animator crafting kinetic typography, VFX finishing, and bespoke visual systems.',
  },
  {
    ...CREW_MEMBERS[3],
    id: 'puja',
    name: 'Puja',
    role: 'Social media Manager',
    email: 'puja@tnxproduction.com',
    bio: 'Drives digital campaign rollouts, short-form adaptations, and audience strategy across brand channels.',
  },
  {
    ...CREW_MEMBERS[7],
    id: 'rachel',
    name: 'Rachel',
    role: 'Creative director',
    email: 'rachel@tnxproduction.com',
    bio: 'Shapes campaign concepts, director treatments, art direction, and tactile brand narratives from script to screen.',
  },
  {
    ...CREW_MEMBERS[6],
    id: 'you',
    name: 'You',
    role: 'Website developer',
    email: 'hello@tnxproduction.com',
    bio: 'Interactive web engineer translating TNX cinema, photography, and motion systems into fast responsive experiences.',
  },
];

export const TNX_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'tnx-t1',
    author: 'Campaign Director, Beardo',
    quote: 'TNX Production brought razor-sharp visual craft and calm on-set execution across our hero campaign.',
  },
  {
    id: 'tnx-t2',
    author: 'Executive Producer, Maximus Studios',
    quote: 'Their integrated Mumbai pipeline from pre-visualization to post-production kept every frame cohesive and on schedule.',
  },
  {
    id: 'tnx-t3',
    author: 'Partner, Hustler and Monk Productions',
    quote: 'Fast, collaborative, and deeply detail-obsessed across both motion films and editorial stills.',
  },
  {
    id: 'tnx-t4',
    author: 'Brand Lead, Commercial Division',
    quote: 'From architectural films to high-speed tabletop F&B shoots, TNX delivers cinema-grade finish under tight timelines.',
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't1',
    author: 'Alicja Lubenow, Marketing Manager, Benefit Systems',
    quote: 'Their professionalism, calmness during shooting day, and organized process are impressive.',
  },
  {
    id: 't2',
    author: 'Manager, TED Bed',
    quote: "The company's creative and dedicated culture made it easy to work with, and we rely on their professionalism 100%.",
  },
  {
    id: 't3',
    author: 'Ryan Huffman, Executive Producer, Huffman Creative',
    quote: 'They were able to take critiques and edits and turned them into deliverables and outcomes quickly and efficiently.',
  },
  {
    id: 't4',
    author: 'Alexander Vladimirov, Brand Manager, Payhawk',
    quote: 'Handplayed was highly agile and quick without sacrificing quality.',
  },
];

export const AWARDS: AwardItem[] = [
  {
    id: 'effie-2025',
    title: 'Effie Bulgaria 2025',
    description: 'Bronze in Real-time response for "Choose to vote"',
    year: '2025',
    badgeText: 'effie',
    logoShape: 'effie',
  },
  {
    id: 'iab-2026',
    title: 'IAB Mixx Award 2026',
    description: 'Bronze in Digital PR for The Court of Resilience for Payhawk',
    year: '2026',
    badgeText: 'iab.',
    logoShape: 'iab',
  },
  {
    id: 'white-square-2022',
    title: 'White Square 2022',
    description:
      'Our "Short Fries" campaign won a Bronze in Social Campaign, Silver in Real-Time Response and Gold in Breakthrough on Budget.',
    year: '2022',
    badgeText: 'white\nsquare',
    logoShape: 'whitesquare',
  },
  {
    id: 'one-show-2022',
    title: 'The One Show Shortlist 2022',
    description:
      'Our interactive experience for "hug or handshake" has been recognized by The One Club for Creativity and shortlisted in the Branded Entertainment / Music Video Category.',
    year: '2022',
    badgeText: 'the ONE',
    logoShape: 'oneshow',
  },
  {
    id: 'communicator-2022',
    title: 'The Communicator Awards 2022',
    description:
      'Best interactive video for our 6 branched music episodes for hug or handshake\'s debut album Once Upon a Pink Sedan.',
    year: '2022',
    badgeText: 'COMMUNICATOR',
    logoShape: 'communicator',
  },
  {
    id: 'cannes-lions-2014',
    title: 'Cannes Young Lions 2014',
    description:
      'Our Creative Partner Vlady Gerasimov received Gold at Cannes Young Lions International Film Competition.',
    year: '2014',
    badgeText: 'CANNES LIONS',
    logoShape: 'cannes',
  },
  {
    id: 'fara-2024',
    title: 'Fara 2024',
    description: 'Bronze in Real-time Marketing for "Short Fries".',
    year: '2024',
    badgeText: 'FARA',
    logoShape: 'fara',
  },
];
