export type BrandPresetKey = 'handplayed' | 'tnxproduction';

export type ProjectCategory =
  | 'Commercial'
  | 'Film'
  | 'Social'
  | 'Music'
  | 'Documentary'
  | 'Architectural'
  | 'Doctor'
  | 'F&B'
  | 'Photography';

export type CursorMode = 'default' | 'play' | 'explore' | 'drag';

export interface CreditRow {
  role: string;
  value: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  category: ProjectCategory;
  paginationLabel?: string;
  mediaKind?: 'video' | 'photo' | 'both';
  presets?: BrandPresetKey[];
  inWorkCatalog?: boolean;
  featuredOnHome?: boolean;
  homeOrder?: number;
  featuredOnTnxHome?: boolean;
  tnxHomeOrder?: number;
  client: string;
  agency?: string;
  director: string;
  dop?: string;
  producer?: string;
  servicesProvided: string[];
  about: string;
  vimeoId: string;
  localVideoMp4: string;
  localVideoWebm: string;
  posterUrl: string;
  crewList: CreditRow[];
  fullCastExtra: CreditRow[];
  relatedSlugs: string[];
}

export interface ServicePhase {
  id: string;
  title: string;
  items: string[];
  tnxItems?: string[];
  imageUrl: string;
  tnxImageUrl?: string;
  description?: string;
}

export interface CrewMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  email?: string;
  portraitUrl: string;
}

export interface TestimonialItem {
  id: string;
  author: string;
  quote: string;
}

export interface AwardItem {
  id: string;
  title: string;
  description: string;
  year: string;
  badgeText: string;
  logoShape: 'effie' | 'iab' | 'whitesquare' | 'oneshow' | 'communicator' | 'cannes' | 'fara';
}

export interface ArticleItem {
  slug: string;
  title: string;
  category: 'Case studies' | 'Blog';
  date: string;
  readTime: string;
  imageUrl: string;
  excerpt: string;
  paragraphs: string[];
}

export interface PartnerItem {
  name: string;
  logoUrl?: string;
  shape?: 'square' | 'circle';
}

export interface SiteConfig {
  presetKey: BrandPresetKey;
  brandWordmark: string;
  siteTitle: string;
  siteDescription: string;
  preloaderHeadline: string;
  preloaderStyle: 'statement' | 'wordmark';
  menuLayout: 'editorial-split' | 'horizontal-triptych';
  workHeading: string;
  workHeaderDial: boolean;
  workMediaToggle: boolean;
  workFilterPosition: 'bottom' | 'top';
  servicesHeading: string;
  servicesDescription: string;
  aboutHeroHeading: string;
  aboutCrewHeading: string;
  aboutShortStatement: string[];
  blogHeading: string;
  offerHeadingDesktop: string;
  offerHeadingMobile: string;
  footerHeadline: string;
  footerCopyright: string;
  footerCreditLabel: string;
  footerCreditUrl: string;
  footerShowBlog: boolean;
  footerShowCopyright: boolean;
  phone: string;
  email: string;
  addresses: string[];
  socials: { label: string; href: string }[];
  menuSocials?: { label: string; href: string }[];
  workCategories: string[];
  servicesTabMode: 'list-slider' | 'folder-tabs';
  useCustomTnxIcons: boolean;
  showreelVimeoId: string;
  showreelVideoMp4: string;
  showreelVideoWebm: string;
  showreelPoster: string;
  featuredProjectSlug: string;
  selectedClients: string[];
  partners: PartnerItem[];
}

export type MediaFolderKey =
  | 'reels'
  | 'videos'
  | 'photos'
  | 'posters'
  | 'crew'
  | 'services'
  | 'partners'
  | 'blog';

export interface CmsMediaItem {
  id: string;
  fileName: string;
  originalName: string;
  folder: MediaFolderKey;
  kind: 'video' | 'image';
  mimeType: string;
  sizeBytes: number;
  url: string;
  uploadedAt: string;
  source: 'uploaded' | 'builtin';
}

export interface InquirySubmission {
  id: string;
  createdAt: string;
  fullName: string;
  company?: string;
  email: string;
  phone: string;
  selectedTypes: string[];
  deliverableScope: string;
  location: string;
  budget: string;
  timeline: string;
  notes?: string;
  status: 'new' | 'reviewed' | 'archived';
}

export interface CmsPublicData {
  version: number;
  updatedAt: string;
  sitePresets: Record<BrandPresetKey, SiteConfig>;
  projects: ProjectItem[];
  servicePhases: ServicePhase[];
  crewMembers: Record<BrandPresetKey, CrewMember[]>;
  testimonials: Record<BrandPresetKey, TestimonialItem[]>;
  awards: AwardItem[];
  articles: ArticleItem[];
}

export interface CmsDatabase extends CmsPublicData {
  inquiries: InquirySubmission[];
}
