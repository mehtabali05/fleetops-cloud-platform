import {
  text,
  pgTable,
  varchar,
  boolean,
  timestamp,
  numeric,
  integer,
  index,
  date,
  check,
} from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { createId } from "@paralleldrive/cuid2";

// ─── Shared Helpers ──────────────────────────────────────────────────────────

const timeStamps = {
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").$onUpdateFn(() => new Date()),
};

// Primary key helper only
const idColumn = (columnName: string) =>
  varchar(columnName, { length: 128 })
    .$defaultFn(() => createId())
    .notNull();

// Foreign key helper (nullable by default)
const fkColumn = (columnName: string) =>
  varchar(columnName, { length: 128 });

// ─── companySettings ─────────────────────────────────────────────────────────

export const companySettings = pgTable("company_settings", {
  id: idColumn("id").primaryKey(),
  name: varchar("name").notNull(),
  address: varchar("address"),
  imageUrl: varchar("image_url"),
  email: varchar("email"),
  phoneNumber: varchar("phone_number"),
  website: varchar("website"),

  ...timeStamps,
});

export const emailTemplates = pgTable("email_templates", {
  id: idColumn("id").primaryKey(),
  name: text("name").notNull(),
  htmlContent: text("html_content").notNull(),
  ...timeStamps,
});

// ─── Customers ───────────────────────────────────────────────────────────────

export const customers = pgTable("customers", {
  id: idColumn("id").primaryKey(),

  // Display ID for UI like CUST-001 or CUST-ABC123
  customerCode: varchar("customer_code", { length: 50 }).notNull().unique(),

  fullName: varchar("full_name", { length: 150 }).notNull(),
  email: varchar("email", { length: 150 }).notNull().unique(),
  phoneNumber: varchar("phone_number", { length: 30 }),
  streetAddress: varchar("street_address", { length: 255 }),
  city: varchar("city", { length: 100 }),
  state: varchar("state", { length: 100 }),
  zipCode: varchar("zip_code", { length: 20 }),
  notes: text("notes"),

  // Simple customer-specific status
  status: varchar("status", {
    enum: ["active", "inactive"],
  }).default("active").notNull(),

  userId: text("user_id").references(() => users.id, {
    onDelete: "cascade",
  }),

  // Optional: keep if you want customer segmentation filter
  customerType: varchar("customer_type", {
    enum: ["regular", "vip"],
  }).default("regular").notNull(),

  // Optional branch assignment if manager handles branch-wise customers
  branchId: varchar("branch_id", { length: 128 }).references(() => branches.id, {
    onDelete: "set null",
  }),

  // Optional customer profile photo URL
  profileImage: varchar("profile_image", { length: 500 }),

  // Notification Preferences
  notifyEmail: boolean("notify_email").default(true),
  notifySms: boolean("notify_sms").default(true),
  notifyRentals: boolean("notify_rentals").default(true),
  notifyServices: boolean("notify_services").default(true),
  notifyPayments: boolean("notify_payments").default(true),
  notifyMarketing: boolean("notify_marketing").default(false),
  notifyPartReplacementRequest: boolean("notify_part_replacement_request").default(true),

  ...timeStamps,
}, (table) => ({
  customerCodeIdx: index("customers_customer_code_idx").on(table.customerCode),
  emailIdx: index("customers_email_idx").on(table.email),
  branchIdIdx: index("customers_branch_id_idx").on(table.branchId),
  statusIdx: index("customers_status_idx").on(table.status),
}));

export const users = pgTable("users", {
  id: idColumn("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  role: varchar("role", { enum: ["admin", "manager", "technician", "customer"] }).default("customer"),
  phoneNumber: varchar("phone_number", { length: 30 }),
  branchId: varchar("branch_id", { length: 128 }).references(
    (): any => branches.id,
    { onDelete: "set null" }
  ),
  status: varchar("status", { enum: ["active", "inactive"] }).default("active"),

  // NEW FIELD FOR TECHNICIAN
  skillCategory: varchar("skill_category", {
    enum: ["general_repair", "electrical", "plumbing", "inspection"],
  }).default("general_repair"),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
  banned: boolean("banned").default(false),
  banReason: text("ban_reason"),
  banExpires: timestamp("ban_expires"),
  password: text("password"), // Add this
  profilePublicId: text("profile_public_id"), // Add this if you need it
  profilePic: text("profile_pic"), // Matches your passport logic
  permissions: text("permissions").array(),
  twoFactorEnabled: boolean("two_factor_enabled").default(false),
}, (table) => ({
  emailIdx: index("users_email_idx").on(table.email),
  roleIdx: index("users_role_idx").on(table.role),
  branchIdIdx: index("users_branch_id_idx").on(table.branchId),
  statusIdx: index("users_status_idx").on(table.status),
}));

export const PERMISSION_TYPES = [
  "rentals:view", "rentals:create", "rentals:edit", "rentals:delete",
  "services:view", "services:create", "services:edit", "services:delete",
  "rv_sales:view", "rv_sales:create", "rv_sales:edit", "rv_sales:delete",
  "parts:view", "parts:create", "parts:edit", "parts:delete",
  "parts_requests:view", "parts_requests:create", "parts_requests:edit", "parts_requests:delete",
  "reports:view", "reports:create", "reports:edit", "reports:delete",
  "users:view", "users:create", "users:edit", "users:delete",
  "settings:access"
] as const;

export type PermissionType = typeof PERMISSION_TYPES[number];

export const branches = pgTable("branches", {
  id: idColumn("id").primaryKey(),
  name: varchar("name", { length: 150 }).notNull(),
  code: varchar("code", { length: 50 }).notNull().unique(),

  streetAddress: varchar("street_address", { length: 255 }),
  city: varchar("city", { length: 100 }),
  state: varchar("state", { length: 100 }),
  zipCode: varchar("zip_code", { length: 20 }),

  status: varchar("status", {
    enum: ["active", "closed"],
  }).default("active"),

  phoneNumber: varchar("phone_number", { length: 30 }),
  emailAddress: varchar("email_address", { length: 100 }),
  technicianId: fkColumn("technician_id").references(() => users.id, {
    onDelete: "set null",
  }),
  branchManagerId: fkColumn("branch_manager_id").references(() => users.id, {
    onDelete: "set null",
  }),
  accessRentals: boolean("access_rentals").default(false),
  accessSales: boolean("access_sales").default(false),
  accessServiceAndMaintenance: boolean("access_service_and_maintenance").default(false),
  accessPartInventory: boolean("access_part_inventory").default(false),

  ...timeStamps,
});

export const userSettings = pgTable("user_settings", {
  id: idColumn("id").primaryKey(),
  userId: text("user_id").references(() => users.id, { onDelete: "cascade" }),
  clientTheme: text("client_theme").default("light"),
  // Flattening clientLink logic
  clientUrl: text("client_url"),
  isClientDisabled: boolean("is_client_disabled").default(false),
  // Notification Preferences
  notifyNewBooking: boolean("notify_new_booking").default(true),
  notifyOverdueReturn: boolean("notify_overdue_return").default(true),
  notifyLowStock: boolean("notify_low_stock").default(true),
  notifyJobAssigned: boolean("notify_job_assigned").default(true),
  notifyJobCompleted: boolean("notify_job_completed").default(true),
  notifyRentalStatusChanged: boolean("notify_rental_status_changed").default(true),
  notifyServiceStatusChanged: boolean("notify_service_status_changed").default(true),
  notifyStatusChanged: boolean("notify_status_changed").default(true),
  notifyPartsUpdates: boolean("notify_parts_updates").default(true),
  notifyStaffClockInOut: boolean("notify_staff_clock_in_out").default(true),
  // New Toggles
  notifyGeneralUpdates: boolean("notify_general_updates").default(true),
  notifyUserManagement: boolean("notify_user_management").default(true),
  notifyPartReplacementRequest: boolean("notify_part_replacement_request").default(true),
  notifyBranchAssignment: boolean("notify_branch_assignment").default(true),
  notifyPermissionChange: boolean("notify_permission_change").default(true),
});

export const userSettingsRelations = relations(userSettings, ({ one }) => ({
  user: one(users, {
    fields: [userSettings.userId],
    references: [users.id],
  }),
}));

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    impersonatedBy: text("impersonated_by"),
  },
  (table) => [index("session_userId_idx").on(table.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("account_userId_idx").on(table.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
);

export const usersRelations = relations(users, ({ many, one }) => ({
  sessions: many(session),
  accounts: many(account),
  userSettings: one(userSettings),
  branch: one(branches, {
    fields: [users.branchId],
    references: [branches.id],
  }),

  rentals: many(rentals),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  users: one(users, {
    fields: [session.userId],
    references: [users.id],
  }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  users: one(users, {
    fields: [account.userId],
    references: [users.id],
  }),
}));

// ─── RV Listing ───────────────────────────────────────────────────────────────

export const rvListings = pgTable("rv_listings", {
  id: idColumn("id").primaryKey(),
  branchId: fkColumn("branch_id").references(() => branches.id, { onDelete: "set null" }),
  name: varchar("name", { length: 150 }).notNull(),
  category: varchar("category", { enum: ["motor-home", "trailer", "camper", "class-a", "class-b", "class-c", "fifth-wheel", "toy-hauler", "pop-up", "truck-camper"] }),
  status: varchar("status", { enum: ["available", "sold", "reserved"] }).default("available"),
  price: numeric("price", { precision: 10, scale: 2 }),

  year: varchar("year", { length: 4 }),
  length: varchar("length", { length: 50 }),
  sleeps: varchar("sleeps", { length: 20 }),
  transmission: varchar("transmission", { enum: ["automatic", "manual"] }),
  fuelType: varchar("fuel_type", { enum: ["gas", "diesel", "electric"] }),

  imageUrl: varchar("image_url", { length: 500 }),
  listedDate: date("listed_date").defaultNow(),
  saleDate: date("sale_date"),

  ...timeStamps,
}, (table) => ({
  branchIdIdx: index("rv_listings_branch_id_idx").on(table.branchId),
  statusIdx: index("rv_listings_status_idx").on(table.status),
  categoryIdx: index("rv_listings_category_idx").on(table.category),
}));

// ─── Rentals ────────────────────────────────────────────────────────

export const rentals = pgTable("rentals", {
  id: idColumn("id").primaryKey(),
  customerName: varchar("customer_name", { length: 150 }).notNull(),
  customerId: fkColumn("customer_id")
    .$type<string | null>()
    .references(() => customers.id, { onDelete: "set null" }),
  branchId: fkColumn("branch_id").references(() => branches.id, { onDelete: "set null" }),
  rvListingId: fkColumn("rv_listing_id").references(() => rvListings.id, { onDelete: "set null" }),

  status: varchar("status", {
    enum: ["active", "confirmed", "pending", "completed", "canceled"],
  }).default("active"),

  startDate: date("start_date").notNull(),
  returnDate: date("return_date").notNull(),
  totalAmount: numeric("total_amount", { precision: 10, scale: 2 }).notNull(),
  isOverdueNotified: boolean("is_overdue_notified").default(false),

  ...timeStamps,
}, (table) => ({
  customerIdIdx: index("rentals_customer_id_idx").on(table.customerId),
  branchIdIdx: index("rentals_branch_id_idx").on(table.branchId),
  rvListingIdIdx: index("rentals_rv_listing_id_idx").on(table.rvListingId),
  statusIdx: index("rentals_status_idx").on(table.status),
  datesIdx: index("rentals_dates_idx").on(table.startDate, table.returnDate),
}));

export const customersRelations = relations(customers, ({ one, many }) => ({
  branch: one(branches, {
    fields: [customers.branchId],
    references: [branches.id],
  }),
  rentals: many(rentals),
}));

export const rentalsRelations = relations(rentals, ({ one, many }) => ({
  branch: one(branches, {
    fields: [rentals.branchId],
    references: [branches.id],
  }),
  rvListing: one(rvListings, {
    fields: [rentals.rvListingId],
    references: [rvListings.id],
  }),
  customer: one(customers, {
    fields: [rentals.customerId],
    references: [customers.id],
  }),
  services: many(services),
}));

// ─── Services / Job ───────────────────────────────────────────────────────────

export const rvListingsRelations = relations(rvListings, ({ one, many }) => ({
  branch: one(branches, {
    fields: [rvListings.branchId],
    references: [branches.id],
  }),

  rentals: many(rentals),
}));

// ─── Services / Job ───────────────────────────────────────────────────────────

export const services = pgTable("services", {
  id: idColumn("id").primaryKey(),

  branchId: fkColumn("branch_id")
    .$type<string | null>()
    .references(() => branches.id, { onDelete: "set null" }),

  rentalId: fkColumn("rental_id")
    .$type<string | null>()
    .references(() => rentals.id, { onDelete: "set null" }),

  rvListingId: fkColumn("rv_listing_id")
    .$type<string | null>()
    .references(() => rvListings.id, { onDelete: "set null" }),

  technicianId: fkColumn("technician_id")
    .$type<string | null>()
    .references(() => users.id, { onDelete: "set null" }),

  jobDescription: text("description"),

  // Standardized service status for entire system
  status: varchar("status", {
    enum: ["pending", "assigned", "in_progress", "waiting_parts", "completed", "cancelled"],
  })
    .default("pending")
    .notNull(),

  priority: varchar("priority", {
    enum: ["low", "medium", "high"],
  })
    .default("medium")
    .notNull(),

  // Dynamic time estimate for technician dashboard
  estimatedHours: numeric("estimated_hours", { precision: 5, scale: 2 }),

  cost: numeric("cost", { precision: 10, scale: 2 }),

  ...timeStamps,
}, (table) => ({
  branchIdIdx: index("services_branch_id_idx").on(table.branchId),
  rentalIdIdx: index("services_rental_id_idx").on(table.rentalId),
  rvListingIdIdx: index("services_rv_listing_id_idx").on(table.rvListingId),
  technicianIdIdx: index("services_technician_id_idx").on(table.technicianId),
  statusIdx: index("services_status_idx").on(table.status),
}));

export const servicesRelations = relations(services, ({ one, many }) => ({
  branch: one(branches, {
    fields: [services.branchId],
    references: [branches.id],
  }),
  rental: one(rentals, {
    fields: [services.rentalId],
    references: [rentals.id],
  }),
  rvListing: one(rvListings, {
    fields: [services.rvListingId],
    references: [rvListings.id],
  }),
  technician: one(users, {
    fields: [services.technicianId],
    references: [users.id],
  }),
  partsRequests: many(partsRequests),
}));

export const partsInventory = pgTable("parts_inventory", {
  id: idColumn("id").primaryKey(),
  name: varchar("name").notNull(),
  description: text("description"),
  partId: varchar("part_id", { length: 100 }).unique(),
  category: varchar("category", {
    enum: ["plumbing", "electric", "appliances", "towing", "brakes", "lighting"]
  }).default("electric"),
  status: varchar("status", {
    enum: ["in stock", "low stock", "out of stock"]
  }).default("in stock"),
  branchId: fkColumn("branch_id").references(() => branches.id, { onDelete: "set null" }),
  quantity: integer("quantity").default(0).notNull(),
  reorder: integer("reorder").default(0).notNull(),
  costPrice: numeric("cost_price", { precision: 10, scale: 2 }).notNull(),
  salePrice: numeric("sale_price", { precision: 10, scale: 2 }).notNull(),
  imageUrl: varchar("image_url", { length: 255 }),
  ...timeStamps,
}, (table) => ({
  branchIdIdx: index("parts_inventory_branch_id_idx").on(table.branchId),
  statusIdx: index("parts_inventory_status_idx").on(table.status),
  categoryIdx: index("parts_inventory_category_idx").on(table.category),
  quantityNonNegative: check("quantity_check", sql`${table.quantity} >= 0`),
  reorderNonNegative: check("reorder_check", sql`${table.reorder} >= 0`),
}));

// ─── Parts REQUEST   ──────────────────────────────────────────────────────────

export const partsRequests = pgTable("parts_requests", {
  id: idColumn("id").primaryKey(),

  serviceId: varchar("service_id", { length: 128 })
    .$type<string>()
    .references(() => services.id, { onDelete: "cascade" })
    .notNull(),

  technicianId: varchar("technician_id", { length: 128 })
    .$type<string>()
    .references(() => users.id, { onDelete: "set null" })
    .notNull(),

  branchId: varchar("branch_id", { length: 128 })
    .$type<string | null>()
    .references(() => branches.id, { onDelete: "set null" }),

  requestedPartName: varchar("requested_part_name", { length: 150 }).notNull(),

  quantity: integer("quantity").notNull().default(1),

  notes: text("notes"),

  partInventoryId: varchar("part_inventory_id", { length: 128 })
    .$type<string | null>()
    .references(() => partsInventory.id, { onDelete: "set null" }),

  status: varchar("status", {
    enum: ["requested", "approved", "rejected", "ready_for_pickup"],
  })
    .default("requested")
    .notNull(),

  managerNote: text("manager_note"),

  ...timeStamps,
}, (table) => ({
  serviceIdIdx: index("parts_requests_service_id_idx").on(table.serviceId),
  technicianIdIdx: index("parts_requests_technician_id_idx").on(table.technicianId),
  branchIdIdx: index("parts_requests_branch_id_idx").on(table.branchId),
  statusIdx: index("parts_requests_status_idx").on(table.status),
}));

export const partsInventoryRelations = relations(partsInventory, ({ one, many }) => ({
  branch: one(branches, {
    fields: [partsInventory.branchId],
    references: [branches.id],
  }),
  requests: many(partsRequests),
}));

export const partsRequestsRelations = relations(partsRequests, ({ one }) => ({
  service: one(services, {
    fields: [partsRequests.serviceId],
    references: [services.id],
  }),
  technician: one(users, {
    fields: [partsRequests.technicianId],
    references: [users.id],
  }),
  branch: one(branches, {
    fields: [partsRequests.branchId],
    references: [branches.id],
  }),
  partInventory: one(partsInventory, {
    fields: [partsRequests.partInventoryId],
    references: [partsInventory.id],
  }),
}));

// ─── Branch Relations ─────────────────────────────────────────────────────────

export const branchRelations = relations(branches, ({ many }) => ({
  users: many(users),
  rvListings: many(rvListings),
  services: many(services),
  partsInventory: many(partsInventory),
  rentals: many(rentals),
}));


export const technicianShifts = pgTable("technician_shifts", {
  id: idColumn("id").primaryKey(),

  technicianId: varchar("technician_id", { length: 128 })
    .$type<string>()
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),

  branchId: varchar("branch_id", { length: 128 })
    .$type<string | null>()
    .references(() => branches.id, { onDelete: "set null" }),

  shiftDate: date("shift_date").notNull(),

  clockInAt: timestamp("clock_in_at").notNull(),
  clockOutAt: timestamp("clock_out_at"),

  status: varchar("status", {
    enum: ["active", "on_break", "completed"],
  }).default("active").notNull(),

  totalBreakMinutes: integer("total_break_minutes").default(0).notNull(),
  totalWorkedMinutes: integer("total_worked_minutes").default(0).notNull(),

  notes: text("notes"),

  ...timeStamps,
}, (table) => ({
  technicianIdIdx: index("technician_shifts_technician_id_idx").on(table.technicianId),
  branchIdIdx: index("technician_shifts_branch_id_idx").on(table.branchId),
  shiftDateIdx: index("technician_shifts_shift_date_idx").on(table.shiftDate),
  statusIdx: index("technician_shifts_status_idx").on(table.status),
}));

export const technicianBreaks = pgTable("technician_breaks", {
  id: idColumn("id").primaryKey(),

  shiftId: varchar("shift_id", { length: 128 })
    .$type<string>()
    .references(() => technicianShifts.id, { onDelete: "cascade" })
    .notNull(),

  technicianId: varchar("technician_id", { length: 128 })
    .$type<string>()
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),

  startedAt: timestamp("started_at").notNull(),
  endedAt: timestamp("ended_at"),
  durationMinutes: integer("duration_minutes").default(0).notNull(),

  ...timeStamps,
}, (table) => ({
  shiftIdIdx: index("technician_breaks_shift_id_idx").on(table.shiftId),
  technicianIdIdx: index("technician_breaks_technician_id_idx").on(table.technicianId),
}));

export const technicianShiftEvents = pgTable("technician_shift_events", {
  id: idColumn("id").primaryKey(),

  shiftId: varchar("shift_id", { length: 128 })
    .$type<string>()
    .references(() => technicianShifts.id, { onDelete: "cascade" })
    .notNull(),

  technicianId: varchar("technician_id", { length: 128 })
    .$type<string>()
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),

  serviceId: varchar("service_id", { length: 128 })
    .$type<string | null>()
    .references(() => services.id, { onDelete: "set null" }),

  type: varchar("type", {
    enum: [
      "clock_in",
      "break_start",
      "break_end",
      "clock_out",
      "job_started",
      "job_resumed",
      "job_completed",
    ],
  }).notNull(),

  label: varchar("label", { length: 255 }).notNull(),
  eventAt: timestamp("event_at").notNull(),

  ...timeStamps,
}, (table) => ({
  shiftIdIdx: index("technician_shift_events_shift_id_idx").on(table.shiftId),
  technicianIdIdx: index("technician_shift_events_technician_id_idx").on(table.technicianId),
  serviceIdIdx: index("technician_shift_events_service_id_idx").on(table.serviceId),
}));

export const technicianShiftsRelations = relations(technicianShifts, ({ one, many }) => ({
  technician: one(users, {
    fields: [technicianShifts.technicianId],
    references: [users.id],
  }),
  branch: one(branches, {
    fields: [technicianShifts.branchId],
    references: [branches.id],
  }),
  breaks: many(technicianBreaks),
  events: many(technicianShiftEvents),
}));

export const technicianBreaksRelations = relations(technicianBreaks, ({ one }) => ({
  shift: one(technicianShifts, {
    fields: [technicianBreaks.shiftId],
    references: [technicianShifts.id],
  }),
  technician: one(users, {
    fields: [technicianBreaks.technicianId],
    references: [users.id],
  }),
}));

export const technicianShiftEventsRelations = relations(technicianShiftEvents, ({ one }) => ({
  shift: one(technicianShifts, {
    fields: [technicianShiftEvents.shiftId],
    references: [technicianShifts.id],
  }),
  technician: one(users, {
    fields: [technicianShiftEvents.technicianId],
    references: [users.id],
  }),
  service: one(services, {
    fields: [technicianShiftEvents.serviceId],
    references: [services.id],
  }),
}));


export const invoices = pgTable("invoices", {
  id: idColumn("id").primaryKey(),

  invoiceNumber: varchar("invoice_number", { length: 50 }).notNull().unique(),

  customerId: varchar("customer_id", { length: 128 })
    .$type<string>()
    .references(() => customers.id, { onDelete: "cascade" })
    .notNull(),

  rentalId: varchar("rental_id", { length: 128 })
    .$type<string | null>()
    .references(() => rentals.id, { onDelete: "set null" }),

  serviceId: varchar("service_id", { length: 128 })
    .$type<string | null>()
    .references(() => services.id, { onDelete: "set null" }),

  type: varchar("type", {
    enum: ["rental", "service"],
  }).notNull(),

  amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
  paidAmount: numeric("paid_amount", { precision: 10, scale: 2 }).default("0"),

  status: varchar("status", {
    enum: ["paid", "pending"],
  }).default("paid").notNull(),

  dueDate: date("due_date"),

  paidDate: date("paid_date"),

  description: text("description"),

  ...timeStamps,
}, (table) => ({
  customerIdIdx: index("invoices_customer_id_idx").on(table.customerId),
  invoiceNumberIdx: index("invoices_invoice_number_idx").on(table.invoiceNumber),
  statusIdx: index("invoices_status_idx").on(table.status),
  rentalIdIdx: index("invoices_rental_id_idx").on(table.rentalId),
  serviceIdIdx: index("invoices_service_id_idx").on(table.serviceId),
}));

export const invoicesRelations = relations(invoices, ({ one }) => ({
  customer: one(customers, {
    fields: [invoices.customerId],
    references: [customers.id],
  }),
  rental: one(rentals, {
    fields: [invoices.rentalId],
    references: [rentals.id],
  }),
  service: one(services, {
    fields: [invoices.serviceId],
    references: [services.id],
  }),
}));


export const notifications = pgTable("notifications", {
  id: idColumn("id").primaryKey(),
  userId: text("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  type: varchar("type", { enum: ["Rental", "Service", "Payment", "System"] }).notNull(),
  isUnread: boolean("is_unread").default(true).notNull(),
  relatedId: varchar("related_id", { length: 128 }), // Track source e.g. rentalId
  ...timeStamps,
}, (table) => ({
  userIdIdx: index("notifications_user_id_idx").on(table.userId),
  isUnreadIdx: index("notifications_is_unread_idx").on(table.isUnread),
  userUnreadIdx: index("notifications_user_unread_idx").on(table.userId, table.isUnread),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}));

// ─── System Security & Logs ──────────────────────────────────────────────────

export const systemSecuritySettings = pgTable("system_security_settings", {
  id: idColumn("id").primaryKey(),
  passwordMinLength: integer("password_min_length").default(8).notNull(),
  passwordRequireNumber: boolean("password_require_number").default(true).notNull(),
  passwordRequireSymbol: boolean("password_require_symbol").default(true).notNull(),
  twoFactorEnabled: boolean("two_factor_enabled").default(false).notNull(),
  otpExpirySeconds: integer("otp_expiry_seconds").default(300).notNull(),
  otpMaxRetries: integer("otp_max_retries").default(3).notNull(),
  sessionTimeoutMinutes: integer("session_timeout_minutes").default(30).notNull(),
  ...timeStamps,
});

export const systemLogs = pgTable("system_logs", {
  id: idColumn("id").primaryKey(),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  action: varchar("action", { length: 100 }).notNull(), // e.g. LOGIN_SUCCESS, LOGIN_FAILURE, etc.
  details: text("details"),
  ipAddress: varchar("ip_address", { length: 50 }),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("system_logs_user_id_idx").on(table.userId),
  actionIdx: index("system_logs_action_idx").on(table.action),
  createdAtIdx: index("system_logs_created_at_idx").on(table.createdAt),
}));

export const systemLogsRelations = relations(systemLogs, ({ one }) => ({
  user: one(users, {
    fields: [systemLogs.userId],
    references: [users.id],
  }),
}));

export const systemSecuritySettingsInsertSchema = createInsertSchema(systemSecuritySettings);
export const systemLogsInsertSchema = createInsertSchema(systemLogs);

export const partsInventoryInsertSchema = createInsertSchema(partsInventory);
export const rentalsInsertSchema = createInsertSchema(rentals);
export const customerInsertSchema = createInsertSchema(customers);
export const partsRequestInsertSchema = createInsertSchema(partsRequests);
export const technicianShiftInsertSchema = createInsertSchema(technicianShifts);
export const technicianBreakInsertSchema = createInsertSchema(technicianBreaks);
export const technicianShiftEventInsertSchema = createInsertSchema(technicianShiftEvents);

// ─── Insert Schemas (Zod) ─────────────────────────────────────────────────────

export const companySettingsInsertSchema = createInsertSchema(companySettings);
export const branchInsertSchema = createInsertSchema(branches);
export const userInsertSchema = createInsertSchema(users);
export const rvListingInsertSchema = createInsertSchema(rvListings);
export const serviceInsertSchema = createInsertSchema(services);