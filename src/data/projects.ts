import { ProjectItem } from '@/types/site';

export const PROJECTS: ProjectItem[] = [
  {
    id: 'edf-les-surprises',
    slug: 'edf-les-surprises',
    title: 'EDF',
    subtitle: 'Les Surprises',
    category: 'Commercial',
    featuredOnHome: true,
    homeOrder: 1,
    client: 'EDF',
    agency: 'BETC',
    director: 'Realite — Jason Causse, Alba Sole',
    dop: 'Edouard Le Grelle',
    producer: 'Nicolas Avram',
    servicesProvided: [
      'Casting',
      'Budgeting',
      'Costume Design',
      'Equipment Rental',
      'Location Scouting',
      'Production Design',
      'Production Service',
      'Video & Sound Recording',
    ],
    about:
      'Some surprises are better left unsaid. Others probably should have been mentioned earlier. "Les Surprises" is the latest chapter of EDF\'s campaign, serviced in Bulgaria.',
    vimeoId: '1229513957',
    localVideoMp4: '/videos/edf-les-surprises.mp4',
    localVideoWebm: '/videos/edf-les-surprises.webm',
    posterUrl: '/posters/edf-les-surprises.webp',
    crewList: [
      { role: 'CLIENT', value: 'EDF' },
      { role: 'AGENCY', value: 'BETC' },
      { role: 'PRODUCTION COMPANY', value: 'Big Productions' },
      { role: 'DIRECTORS', value: 'Realite — Jason Causse, Alba Sole' },
      { role: 'DOP', value: 'Edouard Le Grelle' },
      { role: 'EXECUTIVE PRODUCER', value: 'Pierre Rambaldi' },
      { role: 'PRODUCER', value: 'Nicolas Avram' },
      { role: 'SERVICE PRODUCTION COMPANY', value: 'Solent / handplayed' },
      { role: 'SERVICE EXECUTIVE PRODUCER', value: 'Virginia Venkova, Angel Ivanov' },
      { role: 'SERVICE PRODUCER', value: 'Nikol Dragneva' },
      { role: 'UPM', value: 'Rosen Ignatov' },
    ],
    fullCastExtra: [
      { role: 'PRODUCTION COORDINATOR', value: 'handplayed Production Team' },
      { role: 'LOCATION MANAGER', value: 'Sofia & Regional Crew' },
      { role: '1ST AD', value: 'International Floor Unit' },
      { role: '1ST AC', value: 'Camera Department Bulgaria' },
      { role: 'GAFFER', value: 'Lighting Unit Sofia' },
      { role: 'PRODUCTION DESIGNER', value: 'Art & Construction Department' },
      { role: 'SFX SUPERVISOR', value: 'On-Set Practical Effects' },
    ],
    relatedSlugs: ['calgon-new-promise', 'vanish-pit-stop'],
  },
  {
    id: 'finish-and-bosch',
    slug: 'finish-and-bosch',
    title: 'Finish Like a Bosch',
    category: 'Commercial',
    featuredOnHome: true,
    homeOrder: 2,
    client: 'Reckitt / Bosch',
    agency: 'Havas',
    director: 'handplayed Roster',
    dop: 'Nicola Atanasov',
    producer: 'Angel Ivanov',
    servicesProvided: [
      'Creative Direction',
      'Casting',
      'Production Design',
      'Equipment Rental',
      'Production Service',
      'Editing & Color Correction',
    ],
    about:
      'High-precision domestic choreography inside a custom-built studio kitchen combining tabletop macro cinematography with deadpan comedy performance.',
    vimeoId: '1102215837',
    localVideoMp4: '/videos/finish-and-bosch.mp4',
    localVideoWebm: '/videos/finish-and-bosch.webm',
    posterUrl: '/posters/finish-and-bosch.webp',
    crewList: [
      { role: 'CLIENT', value: 'Finish / Bosch' },
      { role: 'DIRECTOR', value: 'handplayed Roster' },
      { role: 'DOP', value: 'Nicola Atanasov' },
      { role: 'EXECUTIVE PRODUCER', value: 'Virginia Venkova, Angel Ivanov' },
      { role: 'PRODUCTION DESIGN', value: 'Studio Kitchen Unit Sofia' },
      { role: 'POST-PRODUCTION', value: 'handplayed In-House Post' },
    ],
    fullCastExtra: [
      { role: 'FOOD & PROP STYLIST', value: 'Tabletop Specialist Unit' },
      { role: 'GAFFER', value: 'Studio Lighting Crew' },
      { role: 'MOTION CONTROL', value: 'Bolt Junior+ Rig' },
    ],
    relatedSlugs: ['calgon-new-promise', 'edf-les-surprises'],
  },
  {
    id: 'calgon-new-promise',
    slug: 'calgon-new-promise',
    title: 'Calgon',
    subtitle: 'New Promise',
    category: 'Commercial',
    featuredOnHome: true,
    homeOrder: 3,
    client: 'Calgon',
    agency: 'BETC Paris',
    director: 'International Guest Director',
    dop: 'Nicola Atanasov',
    producer: 'Virginia Venkova',
    servicesProvided: [
      'Casting',
      'Budgeting',
      'Location Scouting',
      'Production Design',
      'Production Service',
      'Sound Edit & Design',
    ],
    about:
      'Framed through warm analog tungsten tones and retro 4:3 television aesthetics, "New Promise" celebrates everyday longevity across generations.',
    vimeoId: '1234381643',
    localVideoMp4: '/videos/calgon-new-promise.mp4',
    localVideoWebm: '/videos/calgon-new-promise.webm',
    posterUrl: '/posters/calgon-new-promise.webp',
    crewList: [
      { role: 'CLIENT', value: 'Calgon' },
      { role: 'AGENCY', value: 'BETC Paris' },
      { role: 'SERVICE COMPANY', value: 'handplayed.' },
      { role: 'EXECUTIVE PRODUCER', value: 'Virginia Venkova, Angel Ivanov' },
      { role: 'PRODUCER', value: 'Krasimira Krasteva' },
    ],
    fullCastExtra: [
      { role: 'COLOR GRADING', value: 'In-house DI Suite' },
      { role: 'VINTAGE LENS PACKAGE', value: 'Cooke Panchro Set' },
    ],
    relatedSlugs: ['edf-les-surprises', 'vanish-pit-stop'],
  },
  {
    id: 'pufies-soft-cuddles',
    slug: 'pufies-soft-cuddles',
    title: 'Pufies',
    subtitle: 'Soft Cuddles',
    category: 'Commercial',
    featuredOnHome: true,
    homeOrder: 4,
    client: 'Pufies Supreme',
    agency: 'Noble Graphics',
    director: 'Filip Stoev',
    dop: 'Nicola Atanasov',
    producer: 'Leda Dragieva',
    servicesProvided: [
      'Creative Direction',
      'Casting',
      'Production Design',
      'Directing',
      'Editing & Color Correction',
      'Sound Edit & Design',
    ],
    about:
      'An intimate soft-focus study of tactile comfort, natural window light, and genuine unscripted moments between parent and child.',
    vimeoId: '1157546464',
    localVideoMp4: '/videos/pufies-soft-cuddles.mp4',
    localVideoWebm: '/videos/pufies-soft-cuddles.webm',
    posterUrl: '/posters/pufies-soft-cuddles.webp',
    crewList: [
      { role: 'CLIENT', value: 'Pufies Supreme' },
      { role: 'DIRECTOR', value: 'Filip Stoev' },
      { role: 'DOP', value: 'Nicola Atanasov' },
      { role: 'PRODUCER', value: 'Leda Dragieva' },
      { role: 'EXECUTIVE PRODUCER', value: 'Virginia Venkova' },
    ],
    fullCastExtra: [
      { role: 'ART DIRECTOR', value: 'Alis Sandalova' },
      { role: 'CHAPERONE & CASTING', value: 'Sofia Child Casting' },
    ],
    relatedSlugs: ['durex', 'edf-les-surprises'],
  },
  {
    id: 'vanish-pit-stop',
    slug: 'vanish-pit-stop',
    title: 'Vanish',
    subtitle: 'Pit Stop',
    category: 'Commercial',
    featuredOnHome: true,
    homeOrder: 5,
    client: 'Vanish',
    agency: 'Havas London',
    director: 'Viktor Ivanov',
    dop: 'Nicola Atanasov',
    producer: 'Angel Ivanov',
    servicesProvided: [
      'Production Design',
      'Costume Design',
      'Casting',
      'Equipment Rental',
      'Production Service',
      'Visual Effects',
    ],
    about:
      'High-octane magenta laundromat pit-crew comedy staged inside a full-scale custom pit lane built for rapid whip-pan camera choreography.',
    vimeoId: '1176528446',
    localVideoMp4: '/videos/vanish-pit-stop.mp4',
    localVideoWebm: '/videos/vanish-pit-stop.webm',
    posterUrl: '/posters/vanish-pit-stop.webp',
    crewList: [
      { role: 'CLIENT', value: 'Vanish / Reckitt' },
      { role: 'DIRECTOR', value: 'Viktor Ivanov' },
      { role: 'DOP', value: 'Nicola Atanasov' },
      { role: 'EXECUTIVE PRODUCER', value: 'Angel Ivanov' },
      { role: 'COSTUME DESIGN', value: 'Pit Crew Custom Suits' },
    ],
    fullCastExtra: [
      { role: 'VFX & CLEANUP', value: 'Alex Mitov' },
      { role: 'STUNT COORDINATOR', value: 'Action Unit Bulgaria' },
    ],
    relatedSlugs: ['calgon-new-promise', 'edf-les-surprises'],
  },
  {
    id: 'durex',
    slug: 'durex',
    title: 'Durex',
    category: 'Commercial',
    featuredOnHome: true,
    homeOrder: 6,
    client: 'Durex Naturals',
    agency: 'Global Creative Agency',
    director: 'Filip Stoev',
    dop: 'Nicola Atanasov',
    producer: 'Nikol Dragneva',
    servicesProvided: [
      'Location Scouting',
      'Casting',
      'Production Design',
      'Production Service',
      'Directing',
    ],
    about:
      'Warm sunlit architectural interiors paired with candid conversational timing for Durex Naturals TVC.',
    vimeoId: '1110878598',
    localVideoMp4: '/videos/durex.mp4',
    localVideoWebm: '/videos/durex.webm',
    posterUrl: '/posters/durex.webp',
    crewList: [
      { role: 'CLIENT', value: 'Durex' },
      { role: 'DIRECTOR', value: 'Filip Stoev' },
      { role: 'PRODUCER', value: 'Nikol Dragneva' },
      { role: 'EXECUTIVE PRODUCER', value: 'Virginia Venkova, Angel Ivanov' },
    ],
    fullCastExtra: [
      { role: 'ART DEPARTMENT', value: 'Sofia Set Dressing Team' },
    ],
    relatedSlugs: ['pufies-soft-cuddles', 'finish-and-bosch'],
  },
  {
    id: 'dont-let-me-die',
    slug: 'dont-let-me-die',
    title: "Don't let me die",
    subtitle: 'Feature, Official Trailer',
    category: 'Film',
    featuredOnHome: false,
    client: 'Locarno 78 Official Selection',
    director: 'Dimitris Georgiev',
    dop: 'Nicola Atanasov',
    producer: 'Angel Ivanov',
    servicesProvided: [
      'Creative Direction',
      'Production',
      'Post-production',
      'Sound Edit & Design',
    ],
    about:
      'Selected for Concorso Cineasti del Presente at the 78th Locarno Film Festival, exploring generational memory against stark Sofia brutalist facades.',
    vimeoId: '1110878598',
    localVideoMp4: '/videos/dont-let-me-die.mp4',
    localVideoWebm: '/videos/dont-let-me-die.webm',
    posterUrl: '/posters/dont-let-me-die.webp',
    crewList: [
      { role: 'FESTIVAL', value: '78th Locarno Film Festival' },
      { role: 'PRODUCTION', value: 'handplayed.' },
      { role: 'PRODUCER', value: 'Angel Ivanov, Virginia Venkova' },
    ],
    fullCastExtra: [
      { role: 'SOUND MIX', value: '5.1 Theatrical Mix' },
    ],
    relatedSlugs: ['edf-les-surprises', 'paypal-uk'],
  },
  {
    id: 'paypal-uk',
    slug: 'paypal-uk',
    title: 'PayPal UK',
    subtitle: 'Summer Moments',
    category: 'Commercial',
    featuredOnHome: false,
    client: 'PayPal UK',
    director: 'handplayed Collective',
    producer: 'Virginia Venkova',
    servicesProvided: ['Location Scouting', 'Production Service', 'Casting'],
    about: 'Multi-location summer campaign serviced along the Black Sea coast and Sofia urban landmarks.',
    vimeoId: '1229513957',
    localVideoMp4: '/videos/edf-les-surprises.mp4',
    localVideoWebm: '/videos/edf-les-surprises.webm',
    posterUrl: '/posters/edf-les-surprises.webp',
    crewList: [{ role: 'CLIENT', value: 'PayPal UK' }, { role: 'SERVICE', value: 'handplayed.' }],
    fullCastExtra: [{ role: 'UNIT', value: 'Coastal Service Unit' }],
    relatedSlugs: ['vanish-pit-stop', 'calgon-new-promise'],
  },
  {
    id: 'by-sense-of-touch-social-campaign',
    slug: 'by-sense-of-touch-social-campaign',
    title: 'By Sense of Touch',
    subtitle: 'Social Campaign',
    category: 'Social',
    featuredOnHome: false,
    client: 'Fine Acts',
    director: 'handplayed Collective',
    producer: 'Leda Dragieva',
    servicesProvided: ['Copywriting', 'Creative Direction', 'Social Video Production', 'Motion Graphics'],
    about: 'Tactile social-first micro-films designed for accessible mobile storytelling and civic awareness.',
    vimeoId: '1157546464',
    localVideoMp4: '/videos/pufies-soft-cuddles.mp4',
    localVideoWebm: '/videos/pufies-soft-cuddles.webm',
    posterUrl: '/posters/pufies-soft-cuddles.webp',
    crewList: [{ role: 'CLIENT', value: 'Fine Acts' }, { role: 'MOTION', value: 'Alex Mitov' }],
    fullCastExtra: [],
    relatedSlugs: ['ali-freedom-official-video', 'pufies-soft-cuddles'],
  },
  {
    id: 'ali-freedom-official-video',
    slug: 'ali-freedom-official-video',
    title: 'Ali — Freedom',
    subtitle: 'Official Music Video',
    category: 'Music',
    featuredOnHome: false,
    client: 'ALI / Independent',
    director: 'Viktor Ivanov',
    dop: 'Nicola Atanasov',
    producer: 'Angel Ivanov',
    servicesProvided: ['Directing', 'Cinematography', 'Editing & Color Correction'],
    about: 'Raw nocturnal rock performance captured on anamorphic lenses with choreographed tungsten practical lighting.',
    vimeoId: '1234381643',
    localVideoMp4: '/videos/showreel-2022.mp4',
    localVideoWebm: '/videos/showreel-2022.webm',
    posterUrl: '/posters/showreel-2022.webp',
    crewList: [{ role: 'ARTIST', value: 'ALI' }, { role: 'DIRECTOR', value: 'Viktor Ivanov' }],
    fullCastExtra: [],
    relatedSlugs: ['dont-let-me-die', 'edf-les-surprises'],
  },
];

export const TNX_HOME_PROJECTS: ProjectItem[] = [
  {
    id: 'beardo-new-promise',
    slug: 'beardo-new-promise',
    title: 'Beardo',
    subtitle: 'New Promise',
    category: 'Commercial',
    paginationLabel: 'Commercial.',
    mediaKind: 'both',
    presets: ['tnxproduction'],
    inWorkCatalog: true,
    featuredOnTnxHome: true,
    tnxHomeOrder: 1,
    client: 'Beardo',
    agency: 'TNX Studio',
    director: 'Tanmoy',
    dop: 'Tanmoy',
    producer: 'Prem',
    servicesProvided: [
      'Creative Direction',
      'Directing',
      'Video & Sound Recording',
      'Editing & Color Correction',
    ],
    about:
      'Flagship commercial narrative uniting tactile warm-tungsten cinematography and intimate performance for Beardo — New Promise.',
    vimeoId: '1234381643',
    localVideoMp4: '/videos/calgon-new-promise.mp4',
    localVideoWebm: '/videos/calgon-new-promise.webm',
    posterUrl: '/posters/calgon-new-promise.webp',
    crewList: [
      { role: 'CLIENT', value: 'Beardo' },
      { role: 'PRODUCTION HOUSE', value: 'tnxproduction.' },
      { role: 'DIRECTOR & DP', value: 'Tanmoy' },
      { role: 'PRODUCER', value: 'Prem' },
      { role: 'EXECUTIVE PRODUCER', value: 'Bhakti' },
      { role: 'POST-PRODUCTION', value: 'Mohit' },
    ],
    fullCastExtra: [
      { role: 'CREATIVE DIRECTOR', value: 'Rachel' },
      { role: 'MOTION & VFX', value: 'Nehal' },
    ],
    relatedSlugs: ['edf-les-surprises', 'vanish-pit-stop'],
  },
  {
    id: 'monsoon-echoes',
    slug: 'monsoon-echoes',
    title: 'Monsoon Echoes',
    subtitle: 'Mumbai Dockyards',
    category: 'Documentary',
    paginationLabel: 'Documentary',
    mediaKind: 'both',
    presets: ['tnxproduction'],
    inWorkCatalog: true,
    featuredOnTnxHome: true,
    tnxHomeOrder: 2,
    client: 'Independent Feature Doc',
    director: 'Tanmoy',
    dop: 'Tanmoy',
    producer: 'Bhakti',
    servicesProvided: ['Directing', 'Location Scouting', 'Video & Sound Recording', 'Sound Edit & Design'],
    about:
      'Observational documentary portrait capturing pre-dawn craftspeople along the Arabian Sea ahead of the monsoon season.',
    vimeoId: '1110878598',
    localVideoMp4: '/videos/dont-let-me-die.mp4',
    localVideoWebm: '/videos/dont-let-me-die.webm',
    posterUrl: '/posters/dont-let-me-die.webp',
    crewList: [
      { role: 'PRODUCTION', value: 'tnxproduction.' },
      { role: 'DIRECTOR & DP', value: 'Tanmoy' },
      { role: 'EXECUTIVE PRODUCER', value: 'Bhakti' },
    ],
    fullCastExtra: [{ role: 'SOUND DESIGN', value: 'Mohit' }],
    relatedSlugs: ['beardo-new-promise', 'monolith-house'],
  },
  {
    id: 'tnx-music-nocturne',
    slug: 'midnight-frequency',
    title: 'Midnight Frequency',
    subtitle: 'Official Music Video',
    category: 'Music',
    paginationLabel: 'Music video',
    mediaKind: 'video',
    presets: ['tnxproduction'],
    inWorkCatalog: true,
    featuredOnTnxHome: true,
    tnxHomeOrder: 3,
    client: 'Independent Music',
    director: 'Rachel',
    dop: 'Tanmoy',
    producer: 'Prem',
    servicesProvided: ['Creative Direction', 'Directing', 'Motion Graphics', 'Editing & Color Correction'],
    about:
      'Kinetic performance film driven by anamorphic tungsten practicals, live choreography, and rhythm-cut editorial.',
    vimeoId: '1234381643',
    localVideoMp4: '/videos/showreel-2022.mp4',
    localVideoWebm: '/videos/showreel-2022.webm',
    posterUrl: '/posters/showreel-2022.webp',
    crewList: [
      { role: 'PRODUCTION', value: 'tnxproduction.' },
      { role: 'DIRECTOR', value: 'Rachel' },
      { role: 'DP', value: 'Tanmoy' },
      { role: 'MOTION', value: 'Nehal' },
    ],
    fullCastExtra: [],
    relatedSlugs: ['beardo-new-promise', 'vanish-pit-stop'],
  },
  {
    id: 'monolith-house',
    slug: 'monolith-house',
    title: 'Monolith Courtyard',
    subtitle: 'Spatial Film',
    category: 'Architectural',
    paginationLabel: 'Architectural',
    mediaKind: 'both',
    presets: ['tnxproduction'],
    inWorkCatalog: true,
    featuredOnTnxHome: true,
    tnxHomeOrder: 4,
    client: 'Studio Vastu & Concrete',
    director: 'Tanmoy',
    dop: 'Tanmoy',
    producer: 'Prem',
    servicesProvided: ['Location Scouting', 'Photography', 'Directing', 'Editing & Color Correction'],
    about:
      'Measured architectural study following natural daylight across raw board-formed concrete and courtyard water features.',
    vimeoId: '1229513957',
    localVideoMp4: '/videos/edf-les-surprises.mp4',
    localVideoWebm: '/videos/edf-les-surprises.webm',
    posterUrl: '/posters/edf-les-surprises.webp',
    crewList: [
      { role: 'PRODUCTION', value: 'tnxproduction.' },
      { role: 'DIRECTOR & DP', value: 'Tanmoy' },
      { role: 'POST-PRODUCTION', value: 'Mohit' },
    ],
    fullCastExtra: [],
    relatedSlugs: ['beardo-new-promise', 'durex'],
  },
  {
    id: 'pulse-cardiac-story',
    slug: 'pulse-cardiac-story',
    title: 'Precision Care',
    subtitle: 'Surgical Profiles',
    category: 'Doctor',
    paginationLabel: 'Doctor',
    mediaKind: 'both',
    presets: ['tnxproduction'],
    inWorkCatalog: true,
    featuredOnTnxHome: true,
    tnxHomeOrder: 5,
    client: 'Apex Healthcare Mumbai',
    director: 'Rachel',
    dop: 'Tanmoy',
    producer: 'Bhakti',
    servicesProvided: ['Storyboarding', 'Directing', 'Video & Sound Recording', 'Visual Effects'],
    about:
      'Human-first medical film series profiling specialists and patient recovery milestones with calm documentary authenticity.',
    vimeoId: '1157546464',
    localVideoMp4: '/videos/pufies-soft-cuddles.mp4',
    localVideoWebm: '/videos/pufies-soft-cuddles.webm',
    posterUrl: '/posters/pufies-soft-cuddles.webp',
    crewList: [
      { role: 'CLIENT', value: 'Apex Healthcare' },
      { role: 'EXECUTIVE PRODUCER', value: 'Bhakti' },
      { role: 'DIRECTOR', value: 'Rachel' },
    ],
    fullCastExtra: [],
    relatedSlugs: ['monsoon-echoes', 'beardo-new-promise'],
  },
  {
    id: 'mumbai-photography-series',
    slug: 'mumbai-photography-series',
    title: 'Still Frames',
    subtitle: 'Editorial Photography',
    category: 'Photography',
    paginationLabel: 'Photography',
    mediaKind: 'photo',
    presets: ['tnxproduction'],
    inWorkCatalog: true,
    featuredOnTnxHome: true,
    tnxHomeOrder: 6,
    client: 'TNX Still Archive',
    director: 'Tanmoy',
    dop: 'Tanmoy',
    producer: 'Puja',
    servicesProvided: ['Photography', 'Production Design', 'Editing & Color Correction'],
    about:
      'Curated medium-format photography series spanning talent portraits, spatial architecture, and editorial campaign stills.',
    vimeoId: '1102215837',
    localVideoMp4: '/videos/finish-and-bosch.mp4',
    localVideoWebm: '/videos/finish-and-bosch.webm',
    posterUrl: '/posters/finish-and-bosch.webp',
    crewList: [
      { role: 'PRODUCTION', value: 'tnxproduction.' },
      { role: 'PHOTOGRAPHER', value: 'Tanmoy' },
      { role: 'SOCIAL & CURATION', value: 'Puja' },
    ],
    fullCastExtra: [],
    relatedSlugs: ['monolith-house', 'beardo-new-promise'],
  },
];

export const TNX_EXTRA_WORK_PROJECTS: ProjectItem[] = [
  {
    id: 'saffron-and-ember',
    slug: 'saffron-and-ember',
    title: 'Saffron & Ember',
    subtitle: 'Tabletop Culinary Study',
    category: 'F&B',
    mediaKind: 'both',
    client: 'Bombay Canteen Collective',
    director: 'Rachel',
    dop: 'Tanmoy',
    producer: 'Prem',
    servicesProvided: ['Production Design', 'Photography', '2D & 3D Animation', 'Editing & Color Correction'],
    about:
      'High-speed macro cinematography and overhead gastronomy stills capturing steam, spice bloom, and tactile ceramic craft.',
    vimeoId: '1176528446',
    localVideoMp4: '/videos/vanish-pit-stop.mp4',
    localVideoWebm: '/videos/vanish-pit-stop.webm',
    posterUrl: '/posters/vanish-pit-stop.webp',
    crewList: [
      { role: 'CLIENT', value: 'Bombay Canteen Collective' },
      { role: 'DIRECTOR', value: 'Rachel' },
      { role: 'DP', value: 'Tanmoy' },
      { role: 'PRODUCER', value: 'Prem' },
    ],
    fullCastExtra: [],
    relatedSlugs: ['beardo-new-promise', 'monolith-house'],
  },
  {
    id: 'photo-architectural-light',
    slug: 'photo-architectural-light',
    title: 'Concrete & Daylight',
    subtitle: 'Architectural Stills',
    category: 'Architectural',
    mediaKind: 'photo',
    client: 'Studio Vastu',
    director: 'Tanmoy',
    dop: 'Tanmoy',
    producer: 'Prem',
    servicesProvided: ['Photography', 'Location Scouting', 'Editing & Color Correction'],
    about:
      'Large-format daylight studies of modern Indian residences and minimalist studio pavilions.',
    vimeoId: '1229513957',
    localVideoMp4: '/videos/edf-les-surprises.mp4',
    localVideoWebm: '/videos/edf-les-surprises.webm',
    posterUrl: '/posters/edf-les-surprises.webp',
    crewList: [{ role: 'PHOTOGRAPHER', value: 'Tanmoy' }, { role: 'PRODUCER', value: 'Prem' }],
    fullCastExtra: [],
    relatedSlugs: ['monolith-house', 'mumbai-photography-series'],
  },
  {
    id: 'photo-doctor-portraits',
    slug: 'photo-doctor-portraits',
    title: 'Faces of Medicine',
    subtitle: 'Clinician Portrait Series',
    category: 'Doctor',
    mediaKind: 'photo',
    client: 'Apex Healthcare Mumbai',
    director: 'Rachel',
    dop: 'Tanmoy',
    producer: 'Bhakti',
    servicesProvided: ['Photography', 'Creative Direction', 'Casting'],
    about:
      'Dignified monochrome and warm environmental portraits of surgeons, pediatricians, and hospital teams.',
    vimeoId: '1157546464',
    localVideoMp4: '/videos/pufies-soft-cuddles.mp4',
    localVideoWebm: '/videos/pufies-soft-cuddles.webm',
    posterUrl: '/posters/pufies-soft-cuddles.webp',
    crewList: [{ role: 'CREATIVE DIRECTOR', value: 'Rachel' }, { role: 'EXECUTIVE PRODUCER', value: 'Bhakti' }],
    fullCastExtra: [],
    relatedSlugs: ['pulse-cardiac-story', 'mumbai-photography-series'],
  },
  {
    id: 'photo-doc-streets',
    slug: 'photo-doc-streets',
    title: 'Dadar Dawn',
    subtitle: 'Documentary Stills',
    category: 'Documentary',
    mediaKind: 'photo',
    client: 'TNX Documentary Archive',
    director: 'Tanmoy',
    dop: 'Tanmoy',
    producer: 'Prem',
    servicesProvided: ['Photography', 'Location Scouting'],
    about:
      'Unscripted dawn frames across Mumbai flower markets, railway platforms, and coastal artisans.',
    vimeoId: '1110878598',
    localVideoMp4: '/videos/dont-let-me-die.mp4',
    localVideoWebm: '/videos/dont-let-me-die.webm',
    posterUrl: '/posters/dont-let-me-die.webp',
    crewList: [{ role: 'PHOTOGRAPHER', value: 'Tanmoy' }],
    fullCastExtra: [],
    relatedSlugs: ['monsoon-echoes', 'mumbai-photography-series'],
  },
  {
    id: 'photo-sound-stage',
    slug: 'photo-sound-stage',
    title: 'Rehearsal Room',
    subtitle: 'Music Stills',
    category: 'Music',
    mediaKind: 'photo',
    client: 'Independent Labels',
    director: 'Rachel',
    dop: 'Tanmoy',
    producer: 'Puja',
    servicesProvided: ['Photography', 'Creative Direction'],
    about:
      'Intimate behind-the-scenes 35mm contact frames captured during late-night recording and soundcheck sessions.',
    vimeoId: '1234381643',
    localVideoMp4: '/videos/showreel-2022.mp4',
    localVideoWebm: '/videos/showreel-2022.webm',
    posterUrl: '/posters/showreel-2022.webp',
    crewList: [{ role: 'CREATIVE DIRECTOR', value: 'Rachel' }],
    fullCastExtra: [],
    relatedSlugs: ['ali-freedom-official-video', 'mumbai-photography-series'],
  },
];

// Order first 6 TNX Work cards to match PDF pages 05–08 (Calgon, EDF, Vanish, Don't let me die, Pufies, Durex)
const TNX_PDF_ORDERED_BASE: ProjectItem[] = [
  PROJECTS.find((p) => p.slug === 'calgon-new-promise')!,
  PROJECTS.find((p) => p.slug === 'edf-les-surprises')!,
  PROJECTS.find((p) => p.slug === 'vanish-pit-stop')!,
  PROJECTS.find((p) => p.slug === 'dont-let-me-die')!,
  PROJECTS.find((p) => p.slug === 'pufies-soft-cuddles')!,
  PROJECTS.find((p) => p.slug === 'durex')!,
].map((p) => ({
  ...p,
  presets: ['handplayed', 'tnxproduction'],
  inWorkCatalog: true,
  mediaKind:
    p.slug === 'calgon-new-promise' || p.slug === 'edf-les-surprises' || p.slug === 'durex'
      ? ('both' as const)
      : ('video' as const),
}));

export function buildDefaultProjectsCatalog(): ProjectItem[] {
  const handplayedExtras = PROJECTS.filter(
    (p) => !TNX_PDF_ORDERED_BASE.some((b) => b.slug === p.slug)
  ).map((p) => ({
    ...p,
    presets: ['handplayed'] as ('handplayed' | 'tnxproduction')[],
    inWorkCatalog: true,
  }));

  const tnxExtras = TNX_EXTRA_WORK_PROJECTS.map((p) => ({
    ...p,
    presets: ['tnxproduction'] as ('handplayed' | 'tnxproduction')[],
    inWorkCatalog: true,
  }));

  return [...TNX_PDF_ORDERED_BASE, ...TNX_HOME_PROJECTS, ...tnxExtras, ...handplayedExtras];
}

export const ALL_KNOWN_PROJECTS: ProjectItem[] = buildDefaultProjectsCatalog();

export const HOME_PROJECTS = PROJECTS.filter((p) => p.featuredOnHome).sort(
  (a, b) => (a.homeOrder ?? 99) - (b.homeOrder ?? 99)
);

export function getHomeProjectsFromList(
  list: ProjectItem[],
  preset: 'handplayed' | 'tnxproduction'
): ProjectItem[] {
  const orderVal = (n?: number | null) => {
    const num = Number(n);
    return Number.isFinite(num) && num > 0 ? num : 99;
  };
  if (preset === 'tnxproduction') {
    const featured = list
      .filter((p) => p.featuredOnTnxHome)
      .sort((a, b) => orderVal(a.tnxHomeOrder) - orderVal(b.tnxHomeOrder));
    return featured.length > 0 ? featured : TNX_HOME_PROJECTS;
  }
  const featured = list
    .filter((p) => p.featuredOnHome)
    .sort((a, b) => orderVal(a.homeOrder) - orderVal(b.homeOrder));
  return featured.length > 0 ? featured : HOME_PROJECTS;
}

export function getWorkProjectsFromList(
  list: ProjectItem[],
  preset: 'handplayed' | 'tnxproduction',
  mediaMode: 'video' | 'photo' = 'video'
): ProjectItem[] {
  const inPreset = list.filter((p) => {
    if (p.inWorkCatalog === false) return false;
    if (!p.presets || p.presets.length === 0) return true;
    return p.presets.includes(preset);
  });
  if (preset !== 'tnxproduction') {
    return inPreset;
  }
  if (mediaMode === 'photo') {
    return inPreset.filter((p) => p.mediaKind === 'photo' || p.mediaKind === 'both');
  }
  return inPreset.filter((p) => p.mediaKind !== 'photo');
}

export function getHomeProjects(preset: 'handplayed' | 'tnxproduction'): ProjectItem[] {
  return getHomeProjectsFromList(ALL_KNOWN_PROJECTS, preset);
}

export function getWorkProjects(
  preset: 'handplayed' | 'tnxproduction',
  mediaMode: 'video' | 'photo' = 'video'
): ProjectItem[] {
  return getWorkProjectsFromList(ALL_KNOWN_PROJECTS, preset, mediaMode);
}

export function getProjectBySlug(slug: string, list: ProjectItem[] = ALL_KNOWN_PROJECTS): ProjectItem | undefined {
  return list.find((p) => p.slug === slug);
}
