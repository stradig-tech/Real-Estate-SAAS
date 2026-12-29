export type UserRole =
  | "BUYER_RENTER"
  | "AGENT"
  | "AGENCY_OWNER"
  | "MODERATOR"
  | "SUPER_ADMIN";

export type OrganizationType = "SOLO_AGENT" | "AGENCY";
export type SubscriptionStatus = "TRIALING" | "ACTIVE" | "PAST_DUE" | "CANCELED" | "UNPAID";
export type BillingInterval = "MONTHLY" | "YEARLY";

export type PropertyPurpose = "FOR_SALE" | "FOR_RENT";
export type PropertyStatus =
  | "DRAFT"
  | "PENDING_REVIEW"
  | "PUBLISHED"
  | "UNDER_OFFER"
  | "SOLD"
  | "RENTED"
  | "EXPIRED"
  | "REJECTED"
  | "ARCHIVED";

export type GalleryVariant = "V1_MOSAIC" | "V2_CAROUSEL" | "V3_MASONRY" | "V4_STAGE_THUMBS";

export type HomeVariant = "HOME_01" | "HOME_02" | "HOME_03" | "HOME_04" | "HOME_05" | "HOME_06";

export type SectionType =
  | "hero_v1"
  | "hero_v2"
  | "hero_v3"
  | "hero_map"
  | "hero_v5"
  | "categories_strip"
  | "categories_carousel"
  | "featured_properties"
  | "locations_carousel"
  | "locations_grid"
  | "services"
  | "benefits"
  | "top_properties"
  | "testimonials"
  | "agents"
  | "partners"
  | "latest_blog"
  | "cta_banner"
  | "split_explorer";

export type InquiryStatus =
  | "NEW"
  | "CONTACTED"
  | "QUALIFIED"
  | "TOUR_SCHEDULED"
  | "CLOSED_WON"
  | "CLOSED_LOST";

export type TourType = "IN_PERSON" | "VIDEO";
export type TourStatus = "REQUESTED" | "CONFIRMED" | "RESCHEDULED" | "COMPLETED" | "CANCELED";

export interface User {
  id: string;
  email: string;
  name: string;
  slug: string;
  passwordHash: string;
  role: UserRole;
  avatarUrl: string;
  phone: string;
  title: string;
  bio: string;
  licenseNumber?: string;
  isVerified: boolean;
  organizationId?: string;
  memberRole?: "OWNER" | "MANAGER" | "AGENT";
  socialLinks?: {
    facebook?: string;
    linkedin?: string;
    twitter?: string;
    instagram?: string;
  };
  createdAt: string;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  type: OrganizationType;
  logoUrl: string;
  description: string;
  phone: string;
  email: string;
  website?: string;
  address: string;
  isVerified: boolean;
  autoApprove: boolean;
  featuredCredits: number;
  planId: string;
  subscriptionStatus: SubscriptionStatus;
  billingInterval: BillingInterval;
  currentPeriodEnd: string;
  createdAt: string;
}

export interface SubscriptionPlan {
  id: string;
  code: string;
  name: string;
  description: string;
  priceMonthlyCents: number;
  priceYearlyCents: number;
  currency: string;
  maxActiveListings: number;
  maxFeaturedListings: number;
  maxTeamSeats: number;
  analyticsEnabled: boolean;
  isPopular: boolean;
  isActive: boolean;
  sortOrder: number;
  featuresList: string[];
}

export interface PropertyTypeItem {
  id: string;
  name: string;
  slug: string;
  icon: string;
  sortOrder: number;
}

export interface AmenityItem {
  id: string;
  name: string;
  slug: string;
  category: string;
}

export interface CityLocation {
  id: string;
  name: string;
  state: string;
  country: string;
  slug: string;
  imageUrl: string;
  latitude: number;
  longitude: number;
  isFeatured: boolean;
}

export interface PropertyFloorPlan {
  id: string;
  title: string;
  bedrooms: number;
  bathrooms: number;
  areaSqft: number;
  priceLabel: string;
  description: string;
  imageUrl: string;
}

export interface Property {
  id: string;
  organizationId: string;
  agentUserId: string;
  propertyTypeSlug: string;
  citySlug: string;
  title: string;
  slug: string;
  description: string;
  purpose: PropertyPurpose;
  status: PropertyStatus;
  rejectionReason?: string;
  price: number; // Dollars for clean UX & JSON storage
  currency: string;
  pricePeriod: "TOTAL" | "MONTH" | "YEAR";
  address: string;
  neighborhood?: string;
  zipCode: string;
  state: string;
  country: string;
  latitude: number;
  longitude: number;
  bedrooms: number;
  bathrooms: number;
  rooms: number;
  garages: number;
  areaSqft: number;
  lotSizeSqft?: number;
  yearBuilt: number;
  videoUrl?: string;
  virtualTourUrl?: string;
  galleryVariant: GalleryVariant;
  isFeatured: boolean;
  images: string[];
  attachments: { label: string; url: string; sizeLabel: string }[];
  floorPlans: PropertyFloorPlan[];
  amenities: string[]; // amenity slugs
  viewsCount: number;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SavedProperty {
  userId: string;
  propertyId: string;
  createdAt: string;
}

export interface SavedSearch {
  id: string;
  userId: string;
  name: string;
  filters: Record<string, string>;
  alertFrequency: "INSTANT" | "DAILY" | "WEEKLY" | "OFF";
  createdAt: string;
}

export interface Inquiry {
  id: string;
  propertyId: string;
  buyerUserId?: string;
  agentUserId: string;
  senderName: string;
  senderEmail: string;
  senderPhone?: string;
  message: string;
  status: InquiryStatus;
  internalNotes?: string;
  createdAt: string;
}

export interface ConversationMessage {
  id: string;
  senderUserId: string;
  senderName: string;
  senderAvatar: string;
  body: string;
  createdAt: string;
  isRead: boolean;
}

export interface Conversation {
  id: string;
  propertyId?: string;
  subject: string;
  buyerId: string;
  agentId: string;
  messages: ConversationMessage[];
  updatedAt: string;
}

export interface TourBooking {
  id: string;
  propertyId: string;
  buyerUserId?: string;
  agentUserId: string;
  visitorName: string;
  visitorEmail: string;
  visitorPhone?: string;
  tourType: TourType;
  scheduledFor: string;
  status: TourStatus;
  notes?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  propertyId: string;
  userId: string;
  authorName: string;
  authorAvatar: string;
  rating: number;
  title: string;
  comment: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  coverImage: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  isPublished: boolean;
  publishedAt: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  avatarUrl: string;
  rating: number;
  quote: string;
}

export interface MenuItem {
  id: string;
  label: string;
  href: string;
  children?: { id: string; label: string; href: string }[];
}

export interface ThemeTokens {
  primaryColor: string;
  primaryHoverColor: string;
  primarySoftColor: string;
  onSurfaceColor: string;
  surfaceColor: string;
  accentColor: string;
  headingFont: "Manrope" | "Poppins" | "Rubik" | "Inter";
  bodyFont: "Rubik" | "Manrope" | "Poppins" | "Inter";
  borderRadiusScale: "sharp" | "rounded" | "pill";
  brandName: string;
  logoLightUrl: string;
  logoDarkUrl: string;
  contactPhone: string;
  contactEmail: string;
  contactAddress: string;
  headerVariant: "standard" | "overlay" | "compact-search";
  showFooter: boolean;
  rtlEnabled: boolean;
}

export interface SeoDefaults {
  siteTitle: string;
  titleTemplate: string;
  metaDescription: string;
  ogImageUrl: string;
  keywords: string;
  robotsIndex: boolean;
  twitterHandle: string;
  analyticsId: string;
}

export interface SectionBlock {
  id: string;
  type: SectionType;
  label: string;
  enabled: boolean;
  subtitle?: string;
  title?: string;
  description?: string;
  rotatingWords?: string[];
  backgroundImage?: string;
  backgroundImages?: string[];
  secondaryImage?: string;
  ctaLabel?: string;
  ctaHref?: string;
  limit?: number;
  surface?: "white" | "soft" | "rounded-soft";
  items?: {
    id: string;
    title: string;
    description: string;
    icon?: string;
    stat?: string;
    imageUrl?: string;
    href?: string;
  }[];
}

export interface SiteRevision {
  id: string;
  versionNumber: number;
  label: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  activeHomeVariant: HomeVariant;
  themeTokens: ThemeTokens;
  menus: {
    header: MenuItem[];
    footerCol1Title: string;
    footerCol1: { label: string; href: string }[];
    footerCol2Title: string;
    footerCol2: { label: string; href: string }[];
  };
  seoDefaults: SeoDefaults;
  sectionsByHome: Record<HomeVariant, SectionBlock[]>;
  createdByName: string;
  publishedAt?: string;
  createdAt: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actorName: string;
  action: string;
  entityType: string;
  entityId?: string;
  summary: string;
  createdAt: string;
}

export interface DatabaseState {
  users: User[];
  organizations: Organization[];
  plans: SubscriptionPlan[];
  propertyTypes: PropertyTypeItem[];
  amenities: AmenityItem[];
  cities: CityLocation[];
  properties: Property[];
  savedProperties: SavedProperty[];
  savedSearches: SavedSearch[];
  inquiries: Inquiry[];
  conversations: Conversation[];
  tourBookings: TourBooking[];
  reviews: Review[];
  blogPosts: BlogPost[];
  testimonials: Testimonial[];
  contactSubmissions: ContactSubmission[];
  newsletterSubscribers: NewsletterSubscriber[];
  auditLogs: AuditLog[];
  siteConfig: {
    publishedRevisionId: string;
    draftRevisionId: string;
  };
  revisions: SiteRevision[];
}
