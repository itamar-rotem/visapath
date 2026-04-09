import type { InferSelectModel, InferInsertModel } from "drizzle-orm";
import type {
  countries,
  visaCorridors,
  corridorRequirements,
  formGuides,
  formFields,
  interviewQuestions,
  processingTimeReports,
  seoPages,
  users,
  userApplications,
  documentItems,
  purchases,
  knowledgeChunks,
} from "@/server/db/schema";

// Select types (what you get from the DB)
export type Country = InferSelectModel<typeof countries>;
export type VisaCorridor = InferSelectModel<typeof visaCorridors>;
export type CorridorRequirement = InferSelectModel<typeof corridorRequirements>;
export type FormGuide = InferSelectModel<typeof formGuides>;
export type FormField = InferSelectModel<typeof formFields>;
export type InterviewQuestion = InferSelectModel<typeof interviewQuestions>;
export type ProcessingTimeReport = InferSelectModel<typeof processingTimeReports>;
export type SeoPage = InferSelectModel<typeof seoPages>;
export type User = InferSelectModel<typeof users>;
export type UserApplication = InferSelectModel<typeof userApplications>;
export type DocumentItem = InferSelectModel<typeof documentItems>;
export type Purchase = InferSelectModel<typeof purchases>;
export type KnowledgeChunk = InferSelectModel<typeof knowledgeChunks>;

// Insert types (what you pass to create)
export type NewCountry = InferInsertModel<typeof countries>;
export type NewVisaCorridor = InferInsertModel<typeof visaCorridors>;
export type NewCorridorRequirement = InferInsertModel<typeof corridorRequirements>;
export type NewFormGuide = InferInsertModel<typeof formGuides>;
export type NewFormField = InferInsertModel<typeof formFields>;
export type NewInterviewQuestion = InferInsertModel<typeof interviewQuestions>;
export type NewProcessingTimeReport = InferInsertModel<typeof processingTimeReports>;
export type NewSeoPage = InferInsertModel<typeof seoPages>;
export type NewUser = InferInsertModel<typeof users>;
export type NewUserApplication = InferInsertModel<typeof userApplications>;
export type NewDocumentItem = InferInsertModel<typeof documentItems>;
export type NewPurchase = InferInsertModel<typeof purchases>;

// Enum value types
export type Purpose = (typeof visaCorridors.$inferSelect)["purpose"];
export type ApplicationStatus = (typeof userApplications.$inferSelect)["status"];
export type DocumentStatus = (typeof documentItems.$inferSelect)["status"];
export type UserRole = (typeof users.$inferSelect)["role"];
export type SubscriptionTier = (typeof users.$inferSelect)["subscriptionTier"];
export type ProductType = (typeof purchases.$inferSelect)["productType"];
export type RequirementType = (typeof corridorRequirements.$inferSelect)["requirementType"];
export type Priority = (typeof corridorRequirements.$inferSelect)["priority"];
export type PriceTier = (typeof visaCorridors.$inferSelect)["priceTier"];
export type PageType = (typeof seoPages.$inferSelect)["pageType"];
export type Difficulty = (typeof interviewQuestions.$inferSelect)["difficulty"];
