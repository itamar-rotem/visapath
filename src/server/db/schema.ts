import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  date,
  decimal,
  jsonb,
  pgEnum,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ============================================================
// ENUMS
// ============================================================

export const purposeEnum = pgEnum("purpose", [
  "tourism",
  "business",
  "study",
  "work",
  "family_visit",
  "transit",
  "medical",
  "conference",
]);

export const applicationStatusEnum = pgEnum("application_status", [
  "preparing",
  "submitted",
  "under_review",
  "approved",
  "rejected",
]);

export const documentStatusEnum = pgEnum("document_status", [
  "not_started",
  "in_progress",
  "ready",
  "uploaded",
]);

export const userRoleEnum = pgEnum("user_role", ["user", "admin"]);

export const subscriptionTierEnum = pgEnum("subscription_tier", [
  "free",
  "single_guide",
  "premium_bundle",
  "multi_visa_pass",
]);

export const productTypeEnum = pgEnum("product_type", [
  "single_guide",
  "premium_bundle",
  "interview_pack",
  "multi_visa_pass",
]);

export const requirementTypeEnum = pgEnum("requirement_type", [
  "document",
  "form",
  "step",
]);

export const priorityEnum = pgEnum("priority", [
  "required",
  "strongly_recommended",
  "optional",
]);

export const priceTierEnum = pgEnum("price_tier", ["standard", "complex"]);

export const pageTypeEnum = pgEnum("page_type", [
  "corridor",
  "form_guide",
  "faq",
  "blog",
  "processing_times",
]);

export const chunkTypeEnum = pgEnum("chunk_type", [
  "requirement",
  "tip",
  "faq",
  "embassy_info",
  "general",
]);

export const difficultyEnum = pgEnum("difficulty", [
  "easy",
  "medium",
  "hard",
]);

export const processingTimeSourceEnum = pgEnum("processing_time_source", [
  "official",
  "user_reported",
]);

// ============================================================
// CORE VISA DATA
// ============================================================

export const countries = pgTable(
  "countries",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    code: text("code").notNull(),
    name: text("name").notNull(),
    flagEmoji: text("flag_emoji").notNull().default(""),
    region: text("region").notNull().default(""),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [uniqueIndex("countries_code_idx").on(table.code)]
);

export const visaCorridors = pgTable("visa_corridors", {
  id: uuid("id").defaultRandom().primaryKey(),
  originCountryId: uuid("origin_country_id")
    .notNull()
    .references(() => countries.id),
  destinationCountryId: uuid("destination_country_id")
    .notNull()
    .references(() => countries.id),
  purpose: purposeEnum("purpose").notNull(),
  visaTypeName: text("visa_type_name").notNull(),
  processingTimeMinDays: integer("processing_time_min_days"),
  processingTimeMaxDays: integer("processing_time_max_days"),
  feeAmount: decimal("fee_amount", { precision: 10, scale: 2 }),
  feeCurrency: text("fee_currency").notNull().default("USD"),
  interviewRequired: boolean("interview_required").notNull().default(false),
  isVisaFree: boolean("is_visa_free").notNull().default(false),
  priceTier: priceTierEnum("price_tier").notNull().default("standard"),
  lastVerifiedAt: timestamp("last_verified_at"),
  sourceUrl: text("source_url"),
  isPublished: boolean("is_published").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const corridorRequirements = pgTable("corridor_requirements", {
  id: uuid("id").defaultRandom().primaryKey(),
  corridorId: uuid("corridor_id")
    .notNull()
    .references(() => visaCorridors.id, { onDelete: "cascade" }),
  requirementType: requirementTypeEnum("requirement_type").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  whereToObtain: text("where_to_obtain"),
  formatNotes: text("format_notes"),
  validityPeriod: text("validity_period"),
  translationRequired: boolean("translation_required")
    .notNull()
    .default(false),
  priority: priorityEnum("priority").notNull().default("required"),
  sortOrder: integer("sort_order").notNull().default(0),
  nationalitySpecificNotes: jsonb("nationality_specific_notes").$type<
    Record<string, string>
  >(),
  estimatedTimeToObtain: text("estimated_time_to_obtain"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const formGuides = pgTable("form_guides", {
  id: uuid("id").defaultRandom().primaryKey(),
  formName: text("form_name").notNull(),
  formDisplayName: text("form_display_name").notNull(),
  corridorId: uuid("corridor_id").references(() => visaCorridors.id),
  description: text("description").notNull().default(""),
  sectionCount: integer("section_count").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const formFields = pgTable("form_fields", {
  id: uuid("id").defaultRandom().primaryKey(),
  formGuideId: uuid("form_guide_id")
    .notNull()
    .references(() => formGuides.id, { onDelete: "cascade" }),
  sectionName: text("section_name").notNull(),
  fieldLabel: text("field_label").notNull(),
  plainExplanation: text("plain_explanation").notNull().default(""),
  exampleAnswer: text("example_answer"),
  commonMistakes: text("common_mistakes"),
  nationalityNotes: jsonb("nationality_notes").$type<
    Record<string, string>
  >(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const interviewQuestions = pgTable("interview_questions", {
  id: uuid("id").defaultRandom().primaryKey(),
  visaType: text("visa_type").notNull(),
  question: text("question").notNull(),
  guidance: text("guidance").notNull().default(""),
  category: text("category").notNull(),
  difficulty: difficultyEnum("difficulty").notNull().default("medium"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const processingTimeReports = pgTable("processing_time_reports", {
  id: uuid("id").defaultRandom().primaryKey(),
  corridorId: uuid("corridor_id")
    .notNull()
    .references(() => visaCorridors.id, { onDelete: "cascade" }),
  embassyLocation: text("embassy_location").notNull(),
  reportedDays: integer("reported_days").notNull(),
  source: processingTimeSourceEnum("source").notNull(),
  dateReported: date("date_reported").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const seoPages = pgTable(
  "seo_pages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    corridorId: uuid("corridor_id").references(() => visaCorridors.id),
    slug: text("slug").notNull(),
    pageType: pageTypeEnum("page_type").notNull(),
    title: text("title").notNull(),
    metaDescription: text("meta_description").notNull().default(""),
    contentMdx: text("content_mdx").notNull().default(""),
    schemaMarkup: jsonb("schema_markup").$type<Record<string, unknown>>(),
    isPublished: boolean("is_published").notNull().default(false),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [uniqueIndex("seo_pages_slug_idx").on(table.slug)]
);

// ============================================================
// USER DATA
// ============================================================

export const users = pgTable("users", {
  id: uuid("id").primaryKey(), // matches Supabase auth.users.id
  email: text("email").notNull(),
  nationalities: text("nationalities").array(),
  profileData: jsonb("profile_data").$type<Record<string, unknown>>(),
  role: userRoleEnum("role").notNull().default("user"),
  subscriptionTier: subscriptionTierEnum("subscription_tier")
    .notNull()
    .default("free"),
  stripeCustomerId: text("stripe_customer_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const userApplications = pgTable("user_applications", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  corridorId: uuid("corridor_id")
    .notNull()
    .references(() => visaCorridors.id),
  status: applicationStatusEnum("status").notNull().default("preparing"),
  submittedDate: date("submitted_date"),
  travelDate: date("travel_date"),
  checklistProgress: integer("checklist_progress").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const documentItems = pgTable("document_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  applicationId: uuid("application_id")
    .notNull()
    .references(() => userApplications.id, { onDelete: "cascade" }),
  requirementId: uuid("requirement_id")
    .notNull()
    .references(() => corridorRequirements.id),
  status: documentStatusEnum("status").notNull().default("not_started"),
  notes: text("notes"),
  fileUrl: text("file_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const purchases = pgTable("purchases", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  corridorId: uuid("corridor_id").references(() => visaCorridors.id),
  stripePaymentIntentId: text("stripe_payment_intent_id"),
  stripeCheckoutSessionId: text("stripe_checkout_session_id"),
  productType: productTypeEnum("product_type").notNull(),
  amountCents: integer("amount_cents").notNull(),
  currency: text("currency").notNull().default("USD"),
  purchasedAt: timestamp("purchased_at").defaultNow().notNull(),
});

// ============================================================
// AI / RAG
// ============================================================

export const knowledgeChunks = pgTable("knowledge_chunks", {
  id: uuid("id").defaultRandom().primaryKey(),
  corridorId: uuid("corridor_id").references(() => visaCorridors.id),
  content: text("content").notNull(),
  // embedding column added via raw SQL: vector(1024)
  sourceUrl: text("source_url"),
  chunkType: chunkTypeEnum("chunk_type").notNull(),
  lastVerifiedAt: timestamp("last_verified_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ============================================================
// RELATIONS
// ============================================================

export const countriesRelations = relations(countries, ({ many }) => ({
  originCorridors: many(visaCorridors, { relationName: "originCountry" }),
  destinationCorridors: many(visaCorridors, {
    relationName: "destinationCountry",
  }),
}));

export const visaCorridorsRelations = relations(
  visaCorridors,
  ({ one, many }) => ({
    originCountry: one(countries, {
      fields: [visaCorridors.originCountryId],
      references: [countries.id],
      relationName: "originCountry",
    }),
    destinationCountry: one(countries, {
      fields: [visaCorridors.destinationCountryId],
      references: [countries.id],
      relationName: "destinationCountry",
    }),
    requirements: many(corridorRequirements),
    processingTimeReports: many(processingTimeReports),
    seoPages: many(seoPages),
    formGuides: many(formGuides),
  })
);

export const corridorRequirementsRelations = relations(
  corridorRequirements,
  ({ one }) => ({
    corridor: one(visaCorridors, {
      fields: [corridorRequirements.corridorId],
      references: [visaCorridors.id],
    }),
  })
);

export const formGuidesRelations = relations(formGuides, ({ one, many }) => ({
  corridor: one(visaCorridors, {
    fields: [formGuides.corridorId],
    references: [visaCorridors.id],
  }),
  fields: many(formFields),
}));

export const formFieldsRelations = relations(formFields, ({ one }) => ({
  formGuide: one(formGuides, {
    fields: [formFields.formGuideId],
    references: [formGuides.id],
  }),
}));

export const processingTimeReportsRelations = relations(
  processingTimeReports,
  ({ one }) => ({
    corridor: one(visaCorridors, {
      fields: [processingTimeReports.corridorId],
      references: [visaCorridors.id],
    }),
  })
);

export const seoPagesRelations = relations(seoPages, ({ one }) => ({
  corridor: one(visaCorridors, {
    fields: [seoPages.corridorId],
    references: [visaCorridors.id],
  }),
}));

export const usersRelations = relations(users, ({ many }) => ({
  applications: many(userApplications),
  purchases: many(purchases),
}));

export const userApplicationsRelations = relations(
  userApplications,
  ({ one, many }) => ({
    user: one(users, {
      fields: [userApplications.userId],
      references: [users.id],
    }),
    corridor: one(visaCorridors, {
      fields: [userApplications.corridorId],
      references: [visaCorridors.id],
    }),
    documentItems: many(documentItems),
  })
);

export const documentItemsRelations = relations(documentItems, ({ one }) => ({
  application: one(userApplications, {
    fields: [documentItems.applicationId],
    references: [userApplications.id],
  }),
  requirement: one(corridorRequirements, {
    fields: [documentItems.requirementId],
    references: [corridorRequirements.id],
  }),
}));

export const purchasesRelations = relations(purchases, ({ one }) => ({
  user: one(users, {
    fields: [purchases.userId],
    references: [users.id],
  }),
  corridor: one(visaCorridors, {
    fields: [purchases.corridorId],
    references: [visaCorridors.id],
  }),
}));

export const knowledgeChunksRelations = relations(
  knowledgeChunks,
  ({ one }) => ({
    corridor: one(visaCorridors, {
      fields: [knowledgeChunks.corridorId],
      references: [visaCorridors.id],
    }),
  })
);
