import {
  pgTable,
  text,
  integer,
  doublePrecision,
  boolean,
  timestamp,
  jsonb,
  uniqueIndex,
  index
} from "drizzle-orm/pg-core";

export const users = pgTable(
  "users",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    emailVerified: boolean("email_verified").notNull().default(false),
    image: text("image"),
    role: text("role").notNull().default("user"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
  },
  (t) => [index("users_email_idx").on(t.email)]
);

export const sessions = pgTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    token: text("token").notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
  },
  (t) => [index("sessions_user_idx").on(t.userId)]
);

export const accounts = pgTable(
  "accounts",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    password: text("password"),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
  },
  (t) => [
    uniqueIndex("accounts_provider_account_uidx").on(t.providerId, t.accountId),
    index("accounts_user_idx").on(t.userId)
  ]
);

export const organizations = pgTable(
  "organizations",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    plan: text("plan").notNull().default("solo"),
    logoUrl: text("logo_url"),
    phone: text("phone"),
    address: text("address"),
    bkashNumber: text("bkash_number"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
  },
  (t) => [uniqueIndex("organizations_slug_uidx").on(t.slug)]
);

export const memberships = pgTable(
  "memberships",
  {
    id: text("id").primaryKey(),
    orgId: text("org_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: text("role", { enum: ["owner", "sales", "engineer", "viewer"] })
      .notNull()
      .default("sales"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
  },
  (t) => [
    uniqueIndex("memberships_org_user_uidx").on(t.orgId, t.userId),
    index("memberships_user_idx").on(t.userId)
  ]
);

export const tariffSchedules = pgTable(
  "tariff_schedules",
  {
    id: text("id").primaryKey(),
    version: text("version").notNull().unique(),
    category: text("category").notNull().default("LT-A"),
    effectiveFrom: timestamp("effective_from", { withTimezone: true }).notNull(),
    effectiveTo: timestamp("effective_to", { withTimezone: true }),
    slabs: jsonb("slabs").notNull(),
    demandChargeBdtKw: doublePrecision("demand_charge_bdt_kw").notNull(),
    prepaidRebatePct: doublePrecision("prepaid_rebate_pct").notNull(),
    lateSurchargePct: doublePrecision("late_surcharge_pct").notNull(),
    sourceUrl: text("source_url"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
  },
  (t) => [index("tariff_category_effective_idx").on(t.category, t.effectiveFrom)]
);

export const districts = pgTable("districts", {
  code: text("code").primaryKey(),
  nameEn: text("name_en").notNull(),
  nameBn: text("name_bn").notNull(),
  division: text("division").notNull(),
  utility: text("utility").notNull(),
  pshDry: doublePrecision("psh_dry").notNull(),
  pshMonsoon: doublePrecision("psh_monsoon").notNull(),
  pshWinter: doublePrecision("psh_winter").notNull(),
  avgPsh: doublePrecision("avg_psh").notNull(),
  lat: doublePrecision("lat").notNull(),
  lng: doublePrecision("lng").notNull()
});

export const equipmentCatalog = pgTable(
  "equipment_catalog",
  {
    id: text("id").primaryKey(),
    orgId: text("org_id").references(() => organizations.id, { onDelete: "cascade" }),
    sku: text("sku").notNull(),
    name: text("name").notNull(),
    category: text("category", {
      enum: ["panel", "inverter", "battery", "mounting", "service"]
    }).notNull(),
    watts: doublePrecision("watts"),
    chemistry: text("chemistry", { enum: ["lead_acid", "tubular_lead", "lifepo4"] }),
    dodPct: doublePrecision("dod_pct"),
    unitCostBdt: integer("unit_cost_bdt").notNull(),
    unitSellBdt: integer("unit_sell_bdt").notNull(),
    warrantyYears: integer("warranty_years").notNull().default(1),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
  },
  (t) => [index("equipment_org_cat_idx").on(t.orgId, t.category)]
);

export const customers = pgTable(
  "customers",
  {
    id: text("id").primaryKey(),
    orgId: text("org_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    phone: text("phone").notNull(),
    districtCode: text("district_code").references(() => districts.code, {
      onDelete: "set null"
    }),
    address: text("address"),
    sanctionedLoadKw: doublePrecision("sanctioned_load_kw"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
  },
  (t) => [index("customers_org_idx").on(t.orgId)]
);

export const proposals = pgTable(
  "proposals",
  {
    id: text("id").primaryKey(),
    orgId: text("org_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    customerId: text("customer_id").references(() => customers.id, {
      onDelete: "set null"
    }),
    shareSlug: text("share_slug").notNull().unique(),
    tariffVersion: text("tariff_version").notNull(),
    locale: text("locale", { enum: ["en", "bn"] }).notNull().default("en"),
    inputs: jsonb("inputs").notNull(),
    snapshot: jsonb("snapshot").notNull(),
    totalBdt: integer("total_bdt").notNull(),
    pdfUrl: text("pdf_url"),
    status: text("status", { enum: ["draft", "sent", "accepted", "archived"] })
      .notNull()
      .default("draft"),
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
  },
  (t) => [
    uniqueIndex("proposals_share_slug_uidx").on(t.shareSlug),
    index("proposals_org_status_idx").on(t.orgId, t.status)
  ]
);

export const proposalItems = pgTable(
  "proposal_items",
  {
    id: text("id").primaryKey(),
    proposalId: text("proposal_id")
      .notNull()
      .references(() => proposals.id, { onDelete: "cascade" }),
    equipmentId: text("equipment_id").references(() => equipmentCatalog.id, {
      onDelete: "set null"
    }),
    label: text("label").notNull(),
    quantity: integer("quantity").notNull(),
    unitCostBdt: integer("unit_cost_bdt").notNull(),
    unitSellBdt: integer("unit_sell_bdt").notNull()
  },
  (t) => [index("proposal_items_proposal_idx").on(t.proposalId)]
);

export const outageReports = pgTable(
  "outage_reports",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
    districtCode: text("district_code")
      .notNull()
      .references(() => districts.code, { onDelete: "restrict" }),
    area: text("area").notNull(),
    outageType: text("outage_type", {
      enum: ["loadshedding", "maintenance", "power_on"]
    }).notNull(),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull(),
    durationHours: doublePrecision("duration_hours").notNull(),
    severity: text("severity", {
      enum: ["low", "medium", "high", "critical"]
    }).notNull(),
    note: text("note").notNull().default(""),
    status: text("status", {
      enum: ["pending", "verified", "resolved", "dismissed"]
    })
      .notNull()
      .default("pending"),
    anonymizedReporter: text("anonymized_reporter").notNull().default("Local resident"),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
  },
  (t) => [
    index("outages_district_status_idx").on(t.districtCode, t.status),
    index("outages_expires_idx").on(t.expiresAt)
  ]
);

export const outageVotes = pgTable(
  "outage_votes",
  {
    id: text("id").primaryKey(),
    reportId: text("report_id")
      .notNull()
      .references(() => outageReports.id, { onDelete: "cascade" }),
    voterHash: text("voter_hash").notNull(),
    vote: text("vote", { enum: ["confirm", "power_back", "dispute"] }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
  },
  (t) => [uniqueIndex("outage_votes_report_voter_uidx").on(t.reportId, t.voterHash)]
);

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: text("id").primaryKey(),
    orgId: text("org_id").references(() => organizations.id, { onDelete: "set null" }),
    actorId: text("actor_id").references(() => users.id, { onDelete: "set null" }),
    action: text("action").notNull(),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id").notNull(),
    meta: jsonb("meta"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
  },
  (t) => [
    index("audit_logs_org_idx").on(t.orgId),
    index("audit_logs_entity_idx").on(t.entityType, t.entityId)
  ]
);
