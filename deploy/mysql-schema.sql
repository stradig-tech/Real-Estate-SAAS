-- Homelengo Real Estate SaaS — MySQL 8+ / MariaDB 10.6+ Schema
-- Safe to import directly via phpMyAdmin (Zero SSH Required)

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE IF NOT EXISTS `User` (
  `id` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `slug` VARCHAR(191) NOT NULL,
  `passwordHash` VARCHAR(191) NULL,
  `role` ENUM('BUYER_RENTER','AGENT','AGENCY_OWNER','MODERATOR','SUPER_ADMIN') NOT NULL DEFAULT 'BUYER_RENTER',
  `avatarUrl` VARCHAR(512) NULL,
  `phone` VARCHAR(64) NULL,
  `title` VARCHAR(191) NULL,
  `bio` TEXT NULL,
  `licenseNumber` VARCHAR(191) NULL,
  `isVerified` TINYINT(1) NOT NULL DEFAULT 0,
  `emailVerifiedAt` DATETIME(3) NULL,
  `socialLinks` JSON NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `User_email_key` (`email`),
  UNIQUE KEY `User_slug_key` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `Organization` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `slug` VARCHAR(191) NOT NULL,
  `type` ENUM('SOLO_AGENT','AGENCY') NOT NULL DEFAULT 'SOLO_AGENT',
  `logoUrl` VARCHAR(512) NULL,
  `description` TEXT NULL,
  `phone` VARCHAR(64) NULL,
  `email` VARCHAR(191) NULL,
  `website` VARCHAR(255) NULL,
  `address` VARCHAR(255) NULL,
  `isVerified` TINYINT(1) NOT NULL DEFAULT 0,
  `autoApprove` TINYINT(1) NOT NULL DEFAULT 0,
  `customDomain` VARCHAR(191) NULL,
  `stripeCustomerId` VARCHAR(191) NULL,
  `featuredCredits` INT NOT NULL DEFAULT 0,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `Organization_slug_key` (`slug`),
  UNIQUE KEY `Organization_customDomain_key` (`customDomain`),
  UNIQUE KEY `Organization_stripeCustomerId_key` (`stripeCustomerId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `OrganizationMember` (
  `id` VARCHAR(191) NOT NULL,
  `organizationId` VARCHAR(191) NOT NULL,
  `userId` VARCHAR(191) NOT NULL,
  `memberRole` ENUM('OWNER','MANAGER','AGENT') NOT NULL DEFAULT 'AGENT',
  `joinedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `OrgMember_org_user_key` (`organizationId`,`userId`),
  KEY `OrgMember_user_idx` (`userId`),
  CONSTRAINT `OrgMember_org_fk` FOREIGN KEY (`organizationId`) REFERENCES `Organization`(`id`) ON DELETE CASCADE,
  CONSTRAINT `OrgMember_user_fk` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `SubscriptionPlan` (
  `id` VARCHAR(191) NOT NULL,
  `code` VARCHAR(64) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT NOT NULL,
  `priceMonthlyCents` INT NOT NULL,
  `priceYearlyCents` INT NOT NULL,
  `currency` VARCHAR(12) NOT NULL DEFAULT 'USD',
  `maxActiveListings` INT NOT NULL,
  `maxFeaturedListings` INT NOT NULL,
  `maxTeamSeats` INT NOT NULL,
  `analyticsEnabled` TINYINT(1) NOT NULL DEFAULT 1,
  `isPopular` TINYINT(1) NOT NULL DEFAULT 0,
  `isActive` TINYINT(1) NOT NULL DEFAULT 1,
  `sortOrder` INT NOT NULL DEFAULT 0,
  `stripePriceMonthlyId` VARCHAR(191) NULL,
  `stripePriceYearlyId` VARCHAR(191) NULL,
  `featuresList` JSON NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `SubscriptionPlan_code_key` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `Subscription` (
  `id` VARCHAR(191) NOT NULL,
  `organizationId` VARCHAR(191) NOT NULL,
  `planId` VARCHAR(191) NOT NULL,
  `status` ENUM('TRIALING','ACTIVE','PAST_DUE','CANCELED','UNPAID') NOT NULL DEFAULT 'TRIALING',
  `interval` ENUM('MONTHLY','YEARLY') NOT NULL DEFAULT 'MONTHLY',
  `stripeSubscriptionId` VARCHAR(191) NULL,
  `currentPeriodStart` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `currentPeriodEnd` DATETIME(3) NOT NULL,
  `cancelAtPeriodEnd` TINYINT(1) NOT NULL DEFAULT 0,
  `gracePeriodEndsAt` DATETIME(3) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `Subscription_org_key` (`organizationId`),
  UNIQUE KEY `Subscription_stripe_key` (`stripeSubscriptionId`),
  CONSTRAINT `Sub_org_fk` FOREIGN KEY (`organizationId`) REFERENCES `Organization`(`id`) ON DELETE CASCADE,
  CONSTRAINT `Sub_plan_fk` FOREIGN KEY (`planId`) REFERENCES `SubscriptionPlan`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `PropertyType` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `slug` VARCHAR(191) NOT NULL,
  `icon` VARCHAR(191) NOT NULL DEFAULT 'icon-home',
  `sortOrder` INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `PropertyType_slug_key` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `Amenity` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `slug` VARCHAR(191) NOT NULL,
  `category` VARCHAR(100) NOT NULL DEFAULT 'General',
  PRIMARY KEY (`id`),
  UNIQUE KEY `Amenity_slug_key` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `LocationCity` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `state` VARCHAR(100) NOT NULL,
  `country` VARCHAR(100) NOT NULL DEFAULT 'United States',
  `slug` VARCHAR(191) NOT NULL,
  `imageUrl` VARCHAR(512) NOT NULL,
  `latitude` DOUBLE NOT NULL,
  `longitude` DOUBLE NOT NULL,
  `isFeatured` TINYINT(1) NOT NULL DEFAULT 0,
  `sortOrder` INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `LocationCity_slug_key` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `Property` (
  `id` VARCHAR(191) NOT NULL,
  `organizationId` VARCHAR(191) NOT NULL,
  `agentUserId` VARCHAR(191) NOT NULL,
  `propertyTypeId` VARCHAR(191) NULL,
  `cityId` VARCHAR(191) NULL,
  `title` VARCHAR(191) NOT NULL,
  `slug` VARCHAR(191) NOT NULL,
  `description` LONGTEXT NOT NULL,
  `purpose` ENUM('FOR_SALE','FOR_RENT') NOT NULL DEFAULT 'FOR_SALE',
  `status` ENUM('DRAFT','PENDING_REVIEW','PUBLISHED','UNDER_OFFER','SOLD','RENTED','EXPIRED','REJECTED','ARCHIVED') NOT NULL DEFAULT 'DRAFT',
  `rejectionReason` TEXT NULL,
  `priceCents` BIGINT NOT NULL,
  `currency` VARCHAR(12) NOT NULL DEFAULT 'USD',
  `pricePeriod` VARCHAR(16) NOT NULL DEFAULT 'TOTAL',
  `address` VARCHAR(255) NOT NULL,
  `neighborhood` VARCHAR(191) NULL,
  `zipCode` VARCHAR(32) NULL,
  `state` VARCHAR(100) NOT NULL,
  `country` VARCHAR(100) NOT NULL DEFAULT 'United States',
  `latitude` DOUBLE NOT NULL,
  `longitude` DOUBLE NOT NULL,
  `bedrooms` INT NOT NULL DEFAULT 1,
  `bathrooms` INT NOT NULL DEFAULT 1,
  `rooms` INT NOT NULL DEFAULT 2,
  `garages` INT NOT NULL DEFAULT 1,
  `areaSqft` DOUBLE NOT NULL,
  `lotSizeSqft` DOUBLE NULL,
  `yearBuilt` INT NULL,
  `videoUrl` VARCHAR(512) NULL,
  `virtualTourUrl` VARCHAR(512) NULL,
  `galleryVariant` ENUM('V1_MOSAIC','V2_CAROUSEL','V3_MASONRY','V4_STAGE_THUMBS') NOT NULL DEFAULT 'V1_MOSAIC',
  `isFeatured` TINYINT(1) NOT NULL DEFAULT 0,
  `featuredUntil` DATETIME(3) NULL,
  `viewsCount` INT NOT NULL DEFAULT 0,
  `publishedAt` DATETIME(3) NULL,
  `expiresAt` DATETIME(3) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `Property_slug_key` (`slug`),
  KEY `Property_status_purpose_price_idx` (`status`,`purpose`,`priceCents`),
  KEY `Property_org_status_idx` (`organizationId`,`status`),
  KEY `Property_city_status_idx` (`cityId`,`status`),
  KEY `Property_lat_lng_idx` (`latitude`,`longitude`),
  FULLTEXT KEY `Property_search_ft` (`title`,`address`,`description`),
  CONSTRAINT `Prop_org_fk` FOREIGN KEY (`organizationId`) REFERENCES `Organization`(`id`) ON DELETE CASCADE,
  CONSTRAINT `Prop_agent_fk` FOREIGN KEY (`agentUserId`) REFERENCES `User`(`id`),
  CONSTRAINT `Prop_type_fk` FOREIGN KEY (`propertyTypeId`) REFERENCES `PropertyType`(`id`),
  CONSTRAINT `Prop_city_fk` FOREIGN KEY (`cityId`) REFERENCES `LocationCity`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `SiteConfig` (
  `id` VARCHAR(64) NOT NULL DEFAULT 'default',
  `publishedRevisionId` VARCHAR(191) NULL,
  `draftRevisionId` VARCHAR(191) NULL,
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `SiteConfig_pub_key` (`publishedRevisionId`),
  UNIQUE KEY `SiteConfig_draft_key` (`draftRevisionId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `SiteRevision` (
  `id` VARCHAR(191) NOT NULL,
  `versionNumber` INT NOT NULL,
  `label` VARCHAR(255) NOT NULL,
  `status` ENUM('DRAFT','PUBLISHED','ARCHIVED') NOT NULL DEFAULT 'DRAFT',
  `activeHomeVariant` ENUM('HOME_01','HOME_02','HOME_03','HOME_04','HOME_05','HOME_06') NOT NULL DEFAULT 'HOME_01',
  `themeTokens` JSON NOT NULL,
  `menusJson` JSON NOT NULL,
  `seoDefaults` JSON NOT NULL,
  `sectionsJson` JSON NOT NULL,
  `createdByUserId` VARCHAR(191) NULL,
  `publishedAt` DATETIME(3) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `SiteRevision_version_key` (`versionNumber`),
  CONSTRAINT `SiteRev_user_fk` FOREIGN KEY (`createdByUserId`) REFERENCES `User`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `Inquiry` (
  `id` VARCHAR(191) NOT NULL,
  `propertyId` VARCHAR(191) NOT NULL,
  `buyerUserId` VARCHAR(191) NULL,
  `agentUserId` VARCHAR(191) NOT NULL,
  `senderName` VARCHAR(191) NOT NULL,
  `senderEmail` VARCHAR(191) NOT NULL,
  `senderPhone` VARCHAR(64) NULL,
  `message` TEXT NOT NULL,
  `status` ENUM('NEW','CONTACTED','QUALIFIED','TOUR_SCHEDULED','CLOSED_WON','CLOSED_LOST') NOT NULL DEFAULT 'NEW',
  `internalNotes` TEXT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `Inquiry_agent_status_idx` (`agentUserId`,`status`),
  CONSTRAINT `Inq_prop_fk` FOREIGN KEY (`propertyId`) REFERENCES `Property`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `TourBooking` (
  `id` VARCHAR(191) NOT NULL,
  `propertyId` VARCHAR(191) NOT NULL,
  `buyerUserId` VARCHAR(191) NULL,
  `agentUserId` VARCHAR(191) NOT NULL,
  `visitorName` VARCHAR(191) NOT NULL,
  `visitorEmail` VARCHAR(191) NOT NULL,
  `visitorPhone` VARCHAR(64) NULL,
  `tourType` ENUM('IN_PERSON','VIDEO') NOT NULL DEFAULT 'IN_PERSON',
  `scheduledFor` DATETIME(3) NOT NULL,
  `status` ENUM('REQUESTED','CONFIRMED','RESCHEDULED','COMPLETED','CANCELED') NOT NULL DEFAULT 'REQUESTED',
  `notes` TEXT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  CONSTRAINT `Booking_prop_fk` FOREIGN KEY (`propertyId`) REFERENCES `Property`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `SavedProperty` (
  `userId` VARCHAR(191) NOT NULL,
  `propertyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`userId`,`propertyId`),
  CONSTRAINT `Fav_user_fk` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE,
  CONSTRAINT `Fav_prop_fk` FOREIGN KEY (`propertyId`) REFERENCES `Property`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `SavedSearch` (
  `id` VARCHAR(191) NOT NULL,
  `userId` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `filtersJson` JSON NOT NULL,
  `alertFrequency` VARCHAR(32) NOT NULL DEFAULT 'DAILY',
  `lastNotifiedAt` DATETIME(3) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  CONSTRAINT `SavedSearch_user_fk` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `Review` (
  `id` VARCHAR(191) NOT NULL,
  `propertyId` VARCHAR(191) NOT NULL,
  `userId` VARCHAR(191) NOT NULL,
  `rating` INT NOT NULL,
  `title` VARCHAR(191) NULL,
  `comment` TEXT NOT NULL,
  `status` VARCHAR(32) NOT NULL DEFAULT 'APPROVED',
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  CONSTRAINT `Review_prop_fk` FOREIGN KEY (`propertyId`) REFERENCES `Property`(`id`) ON DELETE CASCADE,
  CONSTRAINT `Review_user_fk` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `BlogPost` (
  `id` VARCHAR(191) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(191) NOT NULL,
  `excerpt` TEXT NOT NULL,
  `content` LONGTEXT NOT NULL,
  `category` VARCHAR(100) NOT NULL,
  `tags` JSON NOT NULL,
  `coverImage` TEXT NOT NULL,
  `authorId` VARCHAR(191) NOT NULL,
  `isPublished` TINYINT(1) NOT NULL DEFAULT 1,
  `publishedAt` DATETIME(3) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `BlogPost_slug_key` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `NewsletterSubscriber` (
  `id` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `Newsletter_email_key` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `ContactSubmission` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `phone` VARCHAR(64) NULL,
  `subject` VARCHAR(255) NOT NULL,
  `message` TEXT NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `AuditLog` (
  `id` VARCHAR(191) NOT NULL,
  `actorId` VARCHAR(191) NULL,
  `action` VARCHAR(100) NOT NULL,
  `entityType` VARCHAR(100) NOT NULL,
  `entityId` VARCHAR(191) NULL,
  `metadata` JSON NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `OrganizationInvitation` (
  `id` VARCHAR(191) NOT NULL,
  `organizationId` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `memberRole` ENUM('OWNER','MANAGER','AGENT') NOT NULL DEFAULT 'AGENT',
  `token` VARCHAR(191) NOT NULL,
  `expiresAt` DATETIME(3) NOT NULL,
  `acceptedAt` DATETIME(3) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `OrgInvitation_token_key` (`token`),
  CONSTRAINT `OrgInvitation_org_fk` FOREIGN KEY (`organizationId`) REFERENCES `Organization`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `WebhookEvent` (
  `id` VARCHAR(191) NOT NULL,
  `provider` VARCHAR(64) NOT NULL DEFAULT 'stripe',
  `externalId` VARCHAR(191) NOT NULL,
  `eventType` VARCHAR(191) NOT NULL,
  `payload` JSON NOT NULL,
  `processedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `WebhookEvent_externalId_key` (`externalId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `PropertyMedia` (
  `id` VARCHAR(191) NOT NULL,
  `propertyId` VARCHAR(191) NOT NULL,
  `url` TEXT NOT NULL,
  `kind` VARCHAR(32) NOT NULL DEFAULT 'IMAGE',
  `caption` VARCHAR(255) NULL,
  `sortOrder` INT NOT NULL DEFAULT 0,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  CONSTRAINT `PropMedia_prop_fk` FOREIGN KEY (`propertyId`) REFERENCES `Property`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `PropertyFloorPlan` (
  `id` VARCHAR(191) NOT NULL,
  `propertyId` VARCHAR(191) NOT NULL,
  `title` VARCHAR(191) NOT NULL,
  `bedrooms` INT NULL,
  `bathrooms` INT NULL,
  `areaSqft` DOUBLE NULL,
  `priceLabel` VARCHAR(64) NULL,
  `description` TEXT NULL,
  `imageUrl` TEXT NULL,
  `sortOrder` INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  CONSTRAINT `PropFloorPlan_prop_fk` FOREIGN KEY (`propertyId`) REFERENCES `Property`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `PropertyAmenity` (
  `propertyId` VARCHAR(191) NOT NULL,
  `amenityId` VARCHAR(191) NOT NULL,
  PRIMARY KEY (`propertyId`,`amenityId`),
  CONSTRAINT `PropAmenity_prop_fk` FOREIGN KEY (`propertyId`) REFERENCES `Property`(`id`) ON DELETE CASCADE,
  CONSTRAINT `PropAmenity_amenity_fk` FOREIGN KEY (`amenityId`) REFERENCES `Amenity`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `Conversation` (
  `id` VARCHAR(191) NOT NULL,
  `propertyId` VARCHAR(191) NULL,
  `subject` VARCHAR(255) NOT NULL,
  `buyerId` VARCHAR(191) NOT NULL,
  `agentId` VARCHAR(191) NOT NULL,
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  CONSTRAINT `Conv_prop_fk` FOREIGN KEY (`propertyId`) REFERENCES `Property`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `Message` (
  `id` VARCHAR(191) NOT NULL,
  `conversationId` VARCHAR(191) NOT NULL,
  `senderUserId` VARCHAR(191) NOT NULL,
  `body` TEXT NOT NULL,
  `isRead` TINYINT(1) NOT NULL DEFAULT 0,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  CONSTRAINT `Msg_conv_fk` FOREIGN KEY (`conversationId`) REFERENCES `Conversation`(`id`) ON DELETE CASCADE,
  CONSTRAINT `Msg_sender_fk` FOREIGN KEY (`senderUserId`) REFERENCES `User`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
