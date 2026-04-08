# VisaPath — Design Specification

**Date:** 2026-04-09
**Author:** Itamar Rotem + Claude
**Status:** Approved for implementation
**Source PRD:** VisaPath_PRD.docx v1.0

## Overview

VisaPath is an AI-powered platform that guides travelers and immigrants through every step of the visa application process. It replaces expensive immigration lawyers, unreliable local agents, and confusing government websites with an intelligent, step-by-step navigator adapted to the user's nationality, visa type, and personal situation.

**Business model:** Freemium SaaS. Free users get visa type identification and a partial overview. Paid users ($29–99 per guide) unlock the full checklist, form assistant, cost breakdown, timeline, and application tracker.

**Primary growth channel:** Organic search. Programmatic SEO pages target millions of visa-related queries.

## Decisions Made

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Scope | Full product (not throwaway MVP) | Building the real product to launch. US B1/B2 + top 20 nationalities first, architecture supports scaling to 5,000+ corridors. |
| Data management | Hybrid: structured DB + RAG | Structured data for precise requirements/checklists. RAG (pgvector) for AI Q&A where free-text retrieval adds value. |
| Project structure | Single Next.js app | One repo, one deployable. Route groups separate public/auth/dashboard/admin. Simpler for solo development. |
| Admin auth | Role-based in same auth system | Users table has a `role` column (user/admin). One auth system, no separate admin mechanism. |
| Build order | Content & SEO first | SEO pages take months to rank — earlier is better. Build data model → SEO pages → interactive features → payments. |
| "Coming Soon" features | Mock interview, document AI validation, red flag detector, B2B dashboard | Human-heavy AI features classified as Coming Soon. Visible in UI but gated. |
| Data authoring | Seed scripts + admin dashboard | AI-assisted scripts generate initial corridor data. Admin dashboard for ongoing CRUD and verification. |

## 1. Architecture & Project Structure

### Tech Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Frontend | Next.js 14+ (App Router), TypeScript | SSR/ISR for SEO, App Router for route groups |
| Styling | Tailwind CSS + Shadcn/UI | Rapid development, accessible, consistent |
| Backend | Next.js API Routes + tRPC | Type-safe end-to-end, serverless-friendly |
| ORM | Drizzle ORM | Type-safe queries, works naturally with tRPC |
| Database | PostgreSQL (Supabase) | Complex relational data, row-level security |
| Vector Search | Supabase pgvector | RAG pipeline for AI Q&A |
| AI Engine | Claude API (Anthropic) | Reasoning quality for form explanations and guidance |
| File Storage | Supabase Storage | Document uploads for personal tracking |
| Auth | Supabase Auth | Email, Google, social login |
| Payments | Stripe | One-time purchases via Checkout Sessions |
| Email | Resend | Transactional emails, deadline reminders |
| Hosting | Vercel + Supabase | Edge rendering, global CDN |
| CMS | Admin dashboard (custom) | Visa data management via admin UI; MDX files for static blog/guide content |
| SEO/Content | MDX + Next.js static generation | SEO landing pages for every corridor |
| Analytics | PostHog | Funnel analytics, feature flags, session replay |
| Monitoring | Sentry | Error tracking and performance |

### Directory Structure

```
visapath/
├── src/
│   ├── app/
│   │   ├── (public)/             # Public pages (landing, SEO, corridor pages)
│   │   ├── (auth)/               # Auth pages (login, signup, reset)
│   │   ├── (dashboard)/          # Authenticated user pages
│   │   ├── (admin)/              # Admin dashboard
│   │   ├── api/                  # API routes (tRPC mount, Stripe webhook)
│   │   ├── layout.tsx
│   │   └── page.tsx              # Home with corridor selector
│   ├── server/
│   │   ├── routers/              # tRPC routers
│   │   ├── db/
│   │   │   ├── schema.ts         # Drizzle ORM schema
│   │   │   └── migrations/
│   │   ├── services/             # Business logic
│   │   └── trpc.ts               # tRPC init + context
│   ├── components/
│   │   ├── ui/                   # Shadcn primitives
│   │   ├── corridor-selector.tsx
│   │   ├── document-checklist.tsx
│   │   ├── form-field-card.tsx
│   │   ├── processing-timeline.tsx
│   │   ├── cost-breakdown.tsx
│   │   ├── paywall-gate.tsx
│   │   └── ...
│   ├── lib/
│   │   ├── supabase/             # Supabase client (server + browser)
│   │   ├── ai/                   # Claude API + RAG pipeline
│   │   ├── stripe/               # Stripe helpers
│   │   └── utils.ts
│   ├── content/                  # MDX for SEO pages
│   │   └── corridors/
│   └── types/                    # Shared TypeScript types
├── scripts/
│   └── seed/                     # AI-assisted data seeding
├── supabase/                     # Supabase config + migrations
├── public/                       # Static assets, country flags
├── .env.local
├── next.config.ts
├── tailwind.config.ts
├── drizzle.config.ts
└── package.json
```

### Route Groups

- `(public)` — landing page, corridor SEO pages, form guide pages, blog, FAQ. No auth required. Server-rendered/ISR.
- `(auth)` — login, signup, password reset. Redirect to dashboard if already authenticated.
- `(dashboard)` — user's applications, checklist tracker, profile settings. Requires authentication.
- `(admin)` — admin dashboard. Requires authentication + `role === 'admin'`.

## 2. Data Model

### Core Visa Data

**countries**
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| code | text | ISO 3166-1 alpha-2 (e.g., "US", "IN") |
| name | text | Full country name |
| flag_emoji | text | Flag emoji character |
| region | text | Geographic region |

Seeded once with 250+ countries.

**visa_corridors**
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| origin_country_id | uuid | FK → countries |
| destination_country_id | uuid | FK → countries |
| purpose | enum | tourism, business, study, work, family_visit, transit, medical, conference |
| visa_type_name | text | e.g., "B1/B2", "Standard Visitor", "Schengen Short-Stay C" |
| processing_time_min_days | integer | Minimum processing days |
| processing_time_max_days | integer | Maximum processing days |
| fee_amount | decimal | Application fee |
| fee_currency | text | ISO 4217 (e.g., "USD") |
| interview_required | boolean | |
| is_visa_free | boolean | True if no visa needed for this corridor |
| price_tier | enum | standard ($29), complex ($49) |
| last_verified_at | timestamp | When data was last verified |
| source_url | text | Official source for requirements |
| is_published | boolean | Controls visibility on public site |
| created_at | timestamp | |
| updated_at | timestamp | |

**corridor_requirements**
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| corridor_id | uuid | FK → visa_corridors |
| requirement_type | enum | document, form, step |
| title | text | e.g., "Valid Passport" |
| description | text | What the document is |
| where_to_obtain | text | How/where to get it |
| format_notes | text | Acceptable formats, sizes |
| validity_period | text | e.g., "Must be valid 6 months beyond travel" |
| translation_required | boolean | |
| priority | enum | required, strongly_recommended, optional |
| sort_order | integer | Display order |
| nationality_specific_notes | jsonb | Keyed by country code: `{ "IN": "...", "BR": "..." }` |
| estimated_time_to_obtain | text | e.g., "1-2 weeks" |
| created_at | timestamp | |
| updated_at | timestamp | |

**form_guides**
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| form_name | text | e.g., "DS-160", "Schengen Application" |
| form_display_name | text | Human-readable name |
| corridor_id | uuid | FK → visa_corridors (nullable — some forms shared across corridors) |
| description | text | Overview of the form |
| section_count | integer | Number of sections |
| created_at | timestamp | |
| updated_at | timestamp | |

**form_fields**
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| form_guide_id | uuid | FK → form_guides |
| section_name | text | e.g., "Personal Information", "Employment" |
| field_label | text | Official field label from the form |
| plain_explanation | text | Plain-language explanation |
| example_answer | text | Example appropriate answer |
| common_mistakes | text | Frequent errors for this field |
| nationality_notes | jsonb | Country-specific tips: `{ "IN": "...", "NG": "..." }` |
| sort_order | integer | Display order within section |
| created_at | timestamp | |
| updated_at | timestamp | |

**interview_questions**
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| visa_type | text | e.g., "B1/B2" |
| question | text | The interview question |
| guidance | text | Model answer / guidance |
| category | text | e.g., "Purpose of Travel", "Financial", "Ties to Home" |
| difficulty | enum | easy, medium, hard |
| created_at | timestamp | |
| updated_at | timestamp | |

**processing_time_reports**
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| corridor_id | uuid | FK → visa_corridors |
| embassy_location | text | City/country of embassy |
| reported_days | integer | Reported processing days |
| source | enum | official, user_reported |
| date_reported | date | When this data point was collected |
| created_at | timestamp | |

**seo_pages**
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| corridor_id | uuid | FK → visa_corridors (nullable for non-corridor pages) |
| slug | text | URL slug, unique |
| page_type | enum | corridor, form_guide, faq, blog, processing_times |
| title | text | Page title / H1 |
| meta_description | text | SEO meta description |
| content_mdx | text | MDX content body |
| schema_markup | jsonb | Structured data (FAQPage, HowTo, etc.) |
| is_published | boolean | |
| created_at | timestamp | |
| updated_at | timestamp | |

### User Data

**users** (extends Supabase auth.users)
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK, matches auth.users.id |
| email | text | |
| nationalities | text[] | Array of ISO country codes |
| profile_data | jsonb | Employment status, travel history, marital status, etc. |
| role | enum | user, admin |
| subscription_tier | enum | free, single_guide, premium_bundle, multi_visa_pass |
| stripe_customer_id | text | Nullable |
| created_at | timestamp | |
| updated_at | timestamp | |

**user_applications**
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| user_id | uuid | FK → users |
| corridor_id | uuid | FK → visa_corridors |
| status | enum | preparing, submitted, under_review, approved, rejected |
| submitted_date | date | Nullable |
| travel_date | date | Planned travel date |
| checklist_progress | integer | Percentage 0-100 |
| created_at | timestamp | |
| updated_at | timestamp | |

**document_items**
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| application_id | uuid | FK → user_applications |
| requirement_id | uuid | FK → corridor_requirements |
| status | enum | not_started, in_progress, ready, uploaded |
| notes | text | User's personal notes |
| file_url | text | Supabase Storage URL (nullable) |
| created_at | timestamp | |
| updated_at | timestamp | |

**purchases**
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| user_id | uuid | FK → users |
| corridor_id | uuid | FK → visa_corridors (nullable for bundles) |
| stripe_payment_intent_id | text | |
| stripe_checkout_session_id | text | |
| product_type | enum | single_guide, premium_bundle, interview_pack, multi_visa_pass |
| amount_cents | integer | Amount in cents |
| currency | text | ISO 4217 |
| purchased_at | timestamp | |

### AI / RAG

**knowledge_chunks**
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| corridor_id | uuid | FK → visa_corridors (nullable for general knowledge) |
| content | text | The text chunk |
| embedding | vector(1024) | pgvector embedding (Voyage AI or OpenAI text-embedding-3-small; dimension configurable) |
| source_url | text | Official source |
| chunk_type | enum | requirement, tip, faq, embassy_info, general |
| last_verified_at | timestamp | |
| created_at | timestamp | |

**mock_interviews** (Coming Soon)
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| user_id | uuid | FK → users |
| corridor_id | uuid | FK → visa_corridors |
| transcript | jsonb | Array of { role, content, timestamp } |
| ai_feedback | jsonb | Structured feedback: scores, red flags, suggestions |
| overall_score | integer | 0-100 |
| created_at | timestamp | |

### Enums

```
purpose: tourism, business, study, work, family_visit, transit, medical, conference
application_status: preparing, submitted, under_review, approved, rejected
document_status: not_started, in_progress, ready, uploaded
user_role: user, admin
subscription_tier: free, single_guide, premium_bundle, multi_visa_pass
product_type: single_guide, premium_bundle, interview_pack, multi_visa_pass
requirement_type: document, form, step
priority: required, strongly_recommended, optional
price_tier: standard, complex
page_type: corridor, form_guide, faq, blog, processing_times
chunk_type: requirement, tip, faq, embassy_info, general
difficulty: easy, medium, hard
processing_time_source: official, user_reported
```

## 3. SEO & Content Architecture

### URL Structure

| Page Type | URL Pattern | Example | Generation |
|-----------|------------|---------|------------|
| Corridor landing | `/visa/[origin]-to-[dest]-[purpose]` | `/visa/india-to-usa-tourism` | ISR from corridor data + MDX |
| Form guide hub | `/forms/[form-name]` | `/forms/ds-160` | Static |
| Form section | `/forms/[form-name]/[section]` | `/forms/ds-160/employment` | ISR from form_fields |
| Processing times | `/processing-times/[dest]` | `/processing-times/usa` | ISR from processing_time_reports |
| FAQ pages | `/faq/[slug]` | `/faq/bank-statement-us-visa-nigeria` | ISR from long-tail keywords |
| Blog/guides | `/blog/[slug]` | `/blog/common-visa-rejection-reasons` | MDX |

### SEO Infrastructure

- **`generateStaticParams`** pre-renders top corridors at build time; ISR for the rest
- **Revalidation:** 24 hours for corridor pages, 1 hour for processing times
- **Schema markup:** `FAQPage`, `HowTo`, `BreadcrumbList` on every page type
- **Internal linking:** Each corridor page links to related corridors (same origin → different destinations, same destination → different origins), form guides, and processing time pages
- **Dynamic `sitemap.xml`** generated from all corridor slugs, form pages, and FAQ slugs
- **Per-page meta tags:** `title`, `description`, `og:image` (auto-generated OG images with corridor info)
- **"Last verified" badges** on all requirement data for trust and freshness signals

### Launch Content Plan

| Content Type | Count | Details |
|-------------|-------|---------|
| Corridor landing pages | 20 | US B1/B2 x top 20 nationalities |
| DS-160 form section pages | 10 | One per form section |
| Blog posts | 5 | Tier 2 informational keywords |
| FAQ pages | 20 | Long-tail queries |
| Processing times hub | 1 | US visa by embassy location |
| **Total indexed pages** | **56** | Scales programmatically as corridors added |

## 4. Core User Journey

### Five-Step Flow

**Step 1: SELECT** (Free)
- **Page:** Homepage hero (`/`)
- **Component:** CorridorSelector — 3 dropdowns (nationality, destination, purpose) with flag icons + search
- **Output:** Instant visa type identification → redirect to corridor landing page
- If visa-free corridor → "No visa required" with entry requirements checklist

**Step 2: UNDERSTAND** (Free, partial)
- **Page:** Visa Guide Overview (`/visa/india-to-usa-tourism`)
- **Layout:** Long-scroll with sticky sidebar TOC (desktop), collapsible sections (mobile)
- **Free content:** Visa type name, at-a-glance summary (processing time, fee, interview Y/N), step-by-step process overview, first 3 checklist items
- **Paywall after first 3 items:** Full checklist, form guide, cost breakdown, timeline, common mistakes
- This is the primary conversion point — user sees personalized complexity and realizes they need help

**Step 3: PREPARE** (Paid)
- **Pages:** Interactive checklist (`/dashboard/applications/[id]`) + Form assistant (`/forms/ds-160`)
- **Checklist:** DocumentChecklist component — tickable items with status, priority, detailed instructions
- **Form Assistant:** Split-panel — left shows official field label, right shows AI explanation + example + warnings
- **Cost Calculator:** CostBreakdown component — itemized fees in USD + local currency
- **Personalization questions** (employment, travel history, etc.) asked here to tailor requirements after purchase

**Step 4: APPLY** (Paid)
- **Page:** Submission guide within application tracker
- **Content:** Step-by-step submission walkthrough, appointment booking guidance, payment instructions
- **Component:** ProcessingTimeline — visual timeline from start date → milestones → expected decision

**Step 5: TRACK** (Paid)
- **Page:** Application Tracker Dashboard (`/dashboard`)
- **Layout:** Card-based — each application shows visa type, status badge, next action, progress %, deadline countdown
- **Post-submission:** Expected timeline, status check links, what-to-do-if guidance (approved/rejected)
- **Email reminders** via Resend for upcoming deadlines

### Coming Soon Features

These are visible in the UI but gated with a "Coming Soon" state:

- **AI Mock Interview** — chat-based consular officer simulation with scoring and feedback
- **Document AI Validation** — upload documents, AI checks for common issues
- **Red Flag Detector** — AI analyzes profile for potential consular concerns
- **B2B Employer Dashboard** — multi-user application management for HR teams
- **Multi-language support** — Spanish, Portuguese, Hindi, Mandarin

## 5. Payments & Monetization

### Products

| Product | Price | Unlocks | Stripe Model |
|---------|-------|---------|-------------|
| Single Visa Guide | $29 (standard) / $49 (complex) | Full checklist, form assistant, cost breakdown, timeline, common mistakes for one corridor | One-time payment |
| Premium Bundle | $79–99 | Single guide + priority AI support + document review (when available) | One-time payment |
| Interview Prep Pack | $19–29 | Coming Soon | One-time add-on |
| Multi-Visa Pass | $149/year | Unlimited corridor guides | Subscription (later) |

### Implementation

- **Stripe Checkout Sessions** for one-time purchases
- **Flow:** User clicks "Unlock Full Guide" → Stripe Checkout → webhook confirms → purchase recorded → content unlocked
- **`purchases` table** records what the user has bought
- **PaywallGate component** wraps paid sections: shows teaser + blurred preview + CTA for unpurchased users
- **Webhook handler** at `/api/webhooks/stripe` listens for `checkout.session.completed`
- **Price stored per corridor** in `visa_corridors.price_tier` (standard/complex)
- **Launch with one-time purchases only.** Multi-Visa Pass subscription added later.

## 6. AI Architecture

### 6a. Form Assistant AI (Pre-generated, No Runtime Calls)

- At seed time: AI generates explanations for all ~50 DS-160 fields
- Stored in `form_fields` table: `plain_explanation`, `example_answer`, `common_mistakes`, `nationality_notes`
- At runtime: static content served from database — fast, no API costs
- Admin edits through admin dashboard
- Nationality-specific tips as JSONB: `{ "IN": "Indian passport numbers start with...", "BR": "Brazilian CPF..." }`

### 6b. RAG System (Dynamic, Query-time)

- **Corpus:** Curated chunks of visa guidance per corridor in `knowledge_chunks`
- **Embedding:** Chunks embedded via embeddings API, stored with pgvector
- **Query flow:** User question → embed → pgvector similarity search (top 5) → Claude generates answer with retrieved context
- **Used by:** Corridor Q&A feature (behind paywall)
- **Guardrails:** System prompt restricts answers to retrieved context, surfaces uncertainty, links to official sources. "This is guidance, not legal advice" disclaimer on all AI outputs.

### Runtime API Call Map

| Feature | Calls Claude API? | Notes |
|---------|-------------------|-------|
| Form field explanations | No | Pre-generated in DB |
| Corridor requirements | No | Structured data |
| Cost calculator | No | Deterministic calculation |
| Processing times | No | Data from DB |
| Corridor Q&A | Yes | RAG pipeline, streaming, paywalled |
| Mock interview | Yes | Coming Soon |
| Red flag detector | Yes | Coming Soon |

## 7. Admin Dashboard

Lives at `/admin` — same app, role-gated via middleware.

### Pages

| Route | Purpose | Key Actions |
|-------|---------|-------------|
| `/admin` | Overview dashboard | Stats: corridors, users, purchases, pages indexed |
| `/admin/corridors` | Corridor management | List, search, filter, CRUD |
| `/admin/corridors/[id]` | Edit corridor | Edit requirements, fees, processing times, "last verified" date |
| `/admin/corridors/[id]/requirements` | Manage checklist items | Add, edit, reorder requirements |
| `/admin/forms` | Form guide management | List all form guides |
| `/admin/forms/[id]/fields` | Edit form fields | Edit explanations, examples, nationality notes |
| `/admin/interview-questions` | Question bank | CRUD interview questions |
| `/admin/seo-pages` | SEO pages | Edit MDX, meta descriptions, schema markup, preview |
| `/admin/processing-times` | Processing time data | View, edit by embassy location |
| `/admin/users` | User management | View users, purchases, assign admin role |
| `/admin/knowledge` | RAG corpus | View, edit, re-embed knowledge chunks |
| `/admin/seed` | Seeding tools | Trigger seed scripts for new nationalities |

### Key Features

- **Data tables with inline editing** — Shadcn DataTable for all list views
- **"Last Verified" workflow** — every corridor/requirement has `last_verified_at`. Dashboard highlights stale data: amber (>30 days), red (>90 days)
- **Bulk operations** — select multiple corridors to update fees, mark as verified, regenerate SEO pages
- **Preview mode** — preview corridor pages and form guides as end users see them

## 8. Component Library

| Component | Used On | Behavior |
|-----------|---------|----------|
| CorridorSelector | Homepage hero | 3 dropdowns (nationality, destination, purpose) with flag icons, search-as-you-type, instant visa type resolution |
| DocumentChecklist | Application detail | Receives requirements + document items. Tickable with status icons, expand/collapse, progress bar |
| FormFieldCard | Form assistant | Split-panel: official label (left), explanation + example + warnings (right). Notes textarea. Prev/Next nav |
| ProcessingTimeline | Application detail, corridor page | Horizontal timeline: start date → milestones → expected decision |
| CostBreakdown | Corridor page (paid) | Itemized table with dual currency (USD + local) |
| StatusBadge | Application tracker | Color-coded pill: Preparing (blue), Submitted (amber), Under Review (purple), Approved (green), Rejected (red) |
| PaywallGate | Corridor page sections | Shows children if purchased; otherwise teaser + blur + CTA |
| CountryFlag | Corridor selector, corridor pages | Inline flag from ISO code, 250+ countries |
| InterviewChat | Coming Soon placeholder | Chat interface with "Coming Soon" state |

### Design Tokens

| Token | Value | Usage |
|-------|-------|-------|
| Primary | #6B21A8 (Deep Purple) | Headers, primary CTAs, active nav |
| Primary Light | #F3E8FF | Backgrounds, card surfaces, hovers |
| Secondary | #0D9488 (Teal) | Secondary actions, links, success states |
| Accent | #F59E0B (Amber) | Warnings, deadlines, attention elements |
| Success | #16A34A | Completed steps, approved status |
| Danger | #DC2626 | Rejections, overdue items |
| Neutral 900 | #111827 | Primary text |
| Neutral 500 | #6B7280 | Secondary text, labels |
| Neutral 100 | #F9FAFB | Page backgrounds |
| Surface | #FFFFFF | Cards, modals, forms |

### Typography

- **Font:** Inter (variable weight) via `next/font`
- **H1:** 28px / 700 weight
- **H2:** 22px / 600 weight
- **H3:** 18px / 600 weight
- **Body:** 16px / 400 weight / line-height 1.6
- **Body Small:** 14px / 400 weight
- **Caption:** 12px / 500 weight
- **Form Label:** 14px / 600 weight

### Responsive

- Mobile-first design, tested at 375px viewport
- Corridor selector: horizontal (desktop), stacked (mobile)
- Visa guide: sticky sidebar TOC (desktop), collapsible sections (mobile)
- Form assistant: split-panel (desktop), stacked with expandable cards (mobile)

## 9. API Routes (tRPC)

| Router | Key Procedures |
|--------|---------------|
| `corridors` | `lookup` (origin + dest + purpose → visa type), `getById`, `getRequirements`, `search` |
| `profile` | `get`, `update`, `updateNationalities` |
| `applications` | `create`, `getById`, `list`, `updateStatus`, `updateChecklist` |
| `forms` | `getGuide`, `getFields`, `getFieldsBySection` |
| `documents` | `updateStatus`, `addNote`, `uploadFile` |
| `processingTimes` | `getByCorridorAndLocation`, `listLocations` |
| `costs` | `calculate` (corridor + extras → itemized breakdown with currency conversion) |
| `ai` | `askQuestion` (RAG Q&A, streaming) |
| `payments` | `createCheckoutSession`, `getPurchases`, `verifyAccess` |
| `admin` | `corridors.crud`, `formFields.crud`, `seoPages.crud`, `users.list`, `seed.trigger` |

## 10. Build Order

Content & SEO first strategy:

| Phase | Focus | Deliverables |
|-------|-------|-------------|
| 1 | Foundation | Project setup, DB schema + migrations, auth, tRPC skeleton, Tailwind + Shadcn setup, basic layout shell |
| 2 | Data & SEO | Country seed data, US B1/B2 corridor data for 20 nationalities, SEO page generation, sitemap, meta tags, schema markup |
| 3 | Corridor Selector | CorridorSelector component, corridor lookup API, homepage with hero |
| 4 | Requirements Engine | Personalization questions, corridor requirements display, DocumentChecklist component |
| 5 | Form Assistant | DS-160 form guide, FormFieldCard component, section navigation |
| 6 | Application Tracker | User dashboard, application cards, StatusBadge, ProcessingTimeline, CostBreakdown |
| 7 | Payments | Stripe integration, PaywallGate, checkout flow, webhook handler, purchase verification |
| 8 | Admin Dashboard | All admin CRUD pages, data tables, inline editing, "last verified" workflow |
| 9 | AI Features | RAG pipeline setup, knowledge corpus seeding, corridor Q&A |
| 10 | Polish & Launch | Email notifications (Resend), analytics (PostHog), monitoring (Sentry), performance optimization, OG images |

## 11. Environment Variables

```
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Stripe
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=

# Claude AI
ANTHROPIC_API_KEY=

# Resend
RESEND_API_KEY=

# PostHog
NEXT_PUBLIC_POSTHOG_KEY=
NEXT_PUBLIC_POSTHOG_HOST=

# Sentry
SENTRY_DSN=
SENTRY_AUTH_TOKEN=

# App
NEXT_PUBLIC_APP_URL=
```

All services plugged in via environment variables. App runs without optional services (PostHog, Sentry, Resend) — they're guarded with conditional checks.
