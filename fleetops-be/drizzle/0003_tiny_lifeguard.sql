CREATE TABLE "customers" (
	"id" varchar(128) PRIMARY KEY NOT NULL,
	"customer_code" varchar(50) NOT NULL,
	"full_name" varchar(150) NOT NULL,
	"email" varchar(150) NOT NULL,
	"phone_number" varchar(30),
	"street_address" varchar(255),
	"city" varchar(100),
	"state" varchar(100),
	"zip_code" varchar(20),
	"notes" text,
	"status" varchar DEFAULT 'active' NOT NULL,
	"user_id" text,
	"customer_type" varchar DEFAULT 'regular' NOT NULL,
	"branch_id" varchar(128),
	"profile_image" varchar(500),
	"notify_email" boolean DEFAULT true,
	"notify_sms" boolean DEFAULT true,
	"notify_rentals" boolean DEFAULT true,
	"notify_services" boolean DEFAULT true,
	"notify_payments" boolean DEFAULT true,
	"notify_marketing" boolean DEFAULT false,
	"notify_part_replacement_request" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp,
	CONSTRAINT "customers_customer_code_unique" UNIQUE("customer_code"),
	CONSTRAINT "customers_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "invoices" (
	"id" varchar(128) PRIMARY KEY NOT NULL,
	"invoice_number" varchar(50) NOT NULL,
	"customer_id" varchar(128) NOT NULL,
	"rental_id" varchar(128),
	"service_id" varchar(128),
	"type" varchar NOT NULL,
	"amount" numeric(10, 2) NOT NULL,
	"paid_amount" numeric(10, 2) DEFAULT '0',
	"status" varchar DEFAULT 'paid' NOT NULL,
	"due_date" date,
	"paid_date" date,
	"description" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp,
	CONSTRAINT "invoices_invoice_number_unique" UNIQUE("invoice_number")
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" varchar(128) PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"title" varchar(255) NOT NULL,
	"description" text NOT NULL,
	"type" varchar NOT NULL,
	"is_unread" boolean DEFAULT true NOT NULL,
	"related_id" varchar(128),
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "parts_requests" (
	"id" varchar(128) PRIMARY KEY NOT NULL,
	"service_id" varchar(128) NOT NULL,
	"technician_id" varchar(128) NOT NULL,
	"branch_id" varchar(128),
	"requested_part_name" varchar(150) NOT NULL,
	"quantity" integer DEFAULT 1 NOT NULL,
	"notes" text,
	"part_inventory_id" varchar(128),
	"status" varchar DEFAULT 'requested' NOT NULL,
	"manager_note" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "system_logs" (
	"id" varchar(128) PRIMARY KEY NOT NULL,
	"user_id" text,
	"action" varchar(100) NOT NULL,
	"details" text,
	"ip_address" varchar(50),
	"user_agent" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "system_security_settings" (
	"id" varchar(128) PRIMARY KEY NOT NULL,
	"password_min_length" integer DEFAULT 8 NOT NULL,
	"password_require_number" boolean DEFAULT true NOT NULL,
	"password_require_symbol" boolean DEFAULT true NOT NULL,
	"two_factor_enabled" boolean DEFAULT false NOT NULL,
	"otp_expiry_seconds" integer DEFAULT 300 NOT NULL,
	"otp_max_retries" integer DEFAULT 3 NOT NULL,
	"session_timeout_minutes" integer DEFAULT 30 NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "technician_breaks" (
	"id" varchar(128) PRIMARY KEY NOT NULL,
	"shift_id" varchar(128) NOT NULL,
	"technician_id" varchar(128) NOT NULL,
	"started_at" timestamp NOT NULL,
	"ended_at" timestamp,
	"duration_minutes" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "technician_shift_events" (
	"id" varchar(128) PRIMARY KEY NOT NULL,
	"shift_id" varchar(128) NOT NULL,
	"technician_id" varchar(128) NOT NULL,
	"service_id" varchar(128),
	"type" varchar NOT NULL,
	"label" varchar(255) NOT NULL,
	"event_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "technician_shifts" (
	"id" varchar(128) PRIMARY KEY NOT NULL,
	"technician_id" varchar(128) NOT NULL,
	"branch_id" varchar(128),
	"shift_date" date NOT NULL,
	"clock_in_at" timestamp NOT NULL,
	"clock_out_at" timestamp,
	"status" varchar DEFAULT 'active' NOT NULL,
	"total_break_minutes" integer DEFAULT 0 NOT NULL,
	"total_worked_minutes" integer DEFAULT 0 NOT NULL,
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "parts_inventory" DROP CONSTRAINT "parts_inventory_branch_id_branches_id_fk";
--> statement-breakpoint
ALTER TABLE "rentals" DROP CONSTRAINT "rentals_rv_listing_id_rv_listings_id_fk";
--> statement-breakpoint
ALTER TABLE "parts_inventory" ALTER COLUMN "branch_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "rentals" ALTER COLUMN "branch_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "rentals" ALTER COLUMN "rv_listing_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "rv_listings" ALTER COLUMN "branch_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "services" ALTER COLUMN "branch_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "services" ALTER COLUMN "rv_listing_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "services" ALTER COLUMN "technician_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "services" ALTER COLUMN "status" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "id" SET DATA TYPE varchar(128);--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'customer';--> statement-breakpoint
ALTER TABLE "branches" ADD COLUMN "technician_id" varchar(128);--> statement-breakpoint
ALTER TABLE "branches" ADD COLUMN "branch_manager_id" varchar(128);--> statement-breakpoint
ALTER TABLE "parts_inventory" ADD COLUMN "description" text;--> statement-breakpoint
ALTER TABLE "rentals" ADD COLUMN "customer_id" varchar(128);--> statement-breakpoint
ALTER TABLE "rentals" ADD COLUMN "is_overdue_notified" boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE "services" ADD COLUMN "rental_id" varchar(128);--> statement-breakpoint
ALTER TABLE "services" ADD COLUMN "priority" varchar DEFAULT 'medium' NOT NULL;--> statement-breakpoint
ALTER TABLE "services" ADD COLUMN "estimated_hours" numeric(5, 2);--> statement-breakpoint
ALTER TABLE "user_settings" ADD COLUMN "notify_new_booking" boolean DEFAULT true;--> statement-breakpoint
ALTER TABLE "user_settings" ADD COLUMN "notify_overdue_return" boolean DEFAULT true;--> statement-breakpoint
ALTER TABLE "user_settings" ADD COLUMN "notify_low_stock" boolean DEFAULT true;--> statement-breakpoint
ALTER TABLE "user_settings" ADD COLUMN "notify_job_assigned" boolean DEFAULT true;--> statement-breakpoint
ALTER TABLE "user_settings" ADD COLUMN "notify_job_completed" boolean DEFAULT true;--> statement-breakpoint
ALTER TABLE "user_settings" ADD COLUMN "notify_rental_status_changed" boolean DEFAULT true;--> statement-breakpoint
ALTER TABLE "user_settings" ADD COLUMN "notify_service_status_changed" boolean DEFAULT true;--> statement-breakpoint
ALTER TABLE "user_settings" ADD COLUMN "notify_status_changed" boolean DEFAULT true;--> statement-breakpoint
ALTER TABLE "user_settings" ADD COLUMN "notify_parts_updates" boolean DEFAULT true;--> statement-breakpoint
ALTER TABLE "user_settings" ADD COLUMN "notify_staff_clock_in_out" boolean DEFAULT true;--> statement-breakpoint
ALTER TABLE "user_settings" ADD COLUMN "notify_general_updates" boolean DEFAULT true;--> statement-breakpoint
ALTER TABLE "user_settings" ADD COLUMN "notify_user_management" boolean DEFAULT true;--> statement-breakpoint
ALTER TABLE "user_settings" ADD COLUMN "notify_part_replacement_request" boolean DEFAULT true;--> statement-breakpoint
ALTER TABLE "user_settings" ADD COLUMN "notify_branch_assignment" boolean DEFAULT true;--> statement-breakpoint
ALTER TABLE "user_settings" ADD COLUMN "notify_permission_change" boolean DEFAULT true;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "skill_category" varchar DEFAULT 'general_repair';--> statement-breakpoint
ALTER TABLE "customers" ADD CONSTRAINT "customers_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customers" ADD CONSTRAINT "customers_branch_id_branches_id_fk" FOREIGN KEY ("branch_id") REFERENCES "public"."branches"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_rental_id_rentals_id_fk" FOREIGN KEY ("rental_id") REFERENCES "public"."rentals"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_service_id_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."services"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "parts_requests" ADD CONSTRAINT "parts_requests_service_id_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "parts_requests" ADD CONSTRAINT "parts_requests_technician_id_users_id_fk" FOREIGN KEY ("technician_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "parts_requests" ADD CONSTRAINT "parts_requests_branch_id_branches_id_fk" FOREIGN KEY ("branch_id") REFERENCES "public"."branches"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "parts_requests" ADD CONSTRAINT "parts_requests_part_inventory_id_parts_inventory_id_fk" FOREIGN KEY ("part_inventory_id") REFERENCES "public"."parts_inventory"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "system_logs" ADD CONSTRAINT "system_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "technician_breaks" ADD CONSTRAINT "technician_breaks_shift_id_technician_shifts_id_fk" FOREIGN KEY ("shift_id") REFERENCES "public"."technician_shifts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "technician_breaks" ADD CONSTRAINT "technician_breaks_technician_id_users_id_fk" FOREIGN KEY ("technician_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "technician_shift_events" ADD CONSTRAINT "technician_shift_events_shift_id_technician_shifts_id_fk" FOREIGN KEY ("shift_id") REFERENCES "public"."technician_shifts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "technician_shift_events" ADD CONSTRAINT "technician_shift_events_technician_id_users_id_fk" FOREIGN KEY ("technician_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "technician_shift_events" ADD CONSTRAINT "technician_shift_events_service_id_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."services"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "technician_shifts" ADD CONSTRAINT "technician_shifts_technician_id_users_id_fk" FOREIGN KEY ("technician_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "technician_shifts" ADD CONSTRAINT "technician_shifts_branch_id_branches_id_fk" FOREIGN KEY ("branch_id") REFERENCES "public"."branches"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "customers_customer_code_idx" ON "customers" USING btree ("customer_code");--> statement-breakpoint
CREATE INDEX "customers_email_idx" ON "customers" USING btree ("email");--> statement-breakpoint
CREATE INDEX "customers_branch_id_idx" ON "customers" USING btree ("branch_id");--> statement-breakpoint
CREATE INDEX "customers_status_idx" ON "customers" USING btree ("status");--> statement-breakpoint
CREATE INDEX "invoices_customer_id_idx" ON "invoices" USING btree ("customer_id");--> statement-breakpoint
CREATE INDEX "invoices_invoice_number_idx" ON "invoices" USING btree ("invoice_number");--> statement-breakpoint
CREATE INDEX "invoices_status_idx" ON "invoices" USING btree ("status");--> statement-breakpoint
CREATE INDEX "invoices_rental_id_idx" ON "invoices" USING btree ("rental_id");--> statement-breakpoint
CREATE INDEX "invoices_service_id_idx" ON "invoices" USING btree ("service_id");--> statement-breakpoint
CREATE INDEX "notifications_user_id_idx" ON "notifications" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "notifications_is_unread_idx" ON "notifications" USING btree ("is_unread");--> statement-breakpoint
CREATE INDEX "notifications_user_unread_idx" ON "notifications" USING btree ("user_id","is_unread");--> statement-breakpoint
CREATE INDEX "parts_requests_service_id_idx" ON "parts_requests" USING btree ("service_id");--> statement-breakpoint
CREATE INDEX "parts_requests_technician_id_idx" ON "parts_requests" USING btree ("technician_id");--> statement-breakpoint
CREATE INDEX "parts_requests_branch_id_idx" ON "parts_requests" USING btree ("branch_id");--> statement-breakpoint
CREATE INDEX "parts_requests_status_idx" ON "parts_requests" USING btree ("status");--> statement-breakpoint
CREATE INDEX "system_logs_user_id_idx" ON "system_logs" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "system_logs_action_idx" ON "system_logs" USING btree ("action");--> statement-breakpoint
CREATE INDEX "system_logs_created_at_idx" ON "system_logs" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "technician_breaks_shift_id_idx" ON "technician_breaks" USING btree ("shift_id");--> statement-breakpoint
CREATE INDEX "technician_breaks_technician_id_idx" ON "technician_breaks" USING btree ("technician_id");--> statement-breakpoint
CREATE INDEX "technician_shift_events_shift_id_idx" ON "technician_shift_events" USING btree ("shift_id");--> statement-breakpoint
CREATE INDEX "technician_shift_events_technician_id_idx" ON "technician_shift_events" USING btree ("technician_id");--> statement-breakpoint
CREATE INDEX "technician_shift_events_service_id_idx" ON "technician_shift_events" USING btree ("service_id");--> statement-breakpoint
CREATE INDEX "technician_shifts_technician_id_idx" ON "technician_shifts" USING btree ("technician_id");--> statement-breakpoint
CREATE INDEX "technician_shifts_branch_id_idx" ON "technician_shifts" USING btree ("branch_id");--> statement-breakpoint
CREATE INDEX "technician_shifts_shift_date_idx" ON "technician_shifts" USING btree ("shift_date");--> statement-breakpoint
CREATE INDEX "technician_shifts_status_idx" ON "technician_shifts" USING btree ("status");--> statement-breakpoint
ALTER TABLE "branches" ADD CONSTRAINT "branches_technician_id_users_id_fk" FOREIGN KEY ("technician_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "branches" ADD CONSTRAINT "branches_branch_manager_id_users_id_fk" FOREIGN KEY ("branch_manager_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "parts_inventory" ADD CONSTRAINT "parts_inventory_branch_id_branches_id_fk" FOREIGN KEY ("branch_id") REFERENCES "public"."branches"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rentals" ADD CONSTRAINT "rentals_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rentals" ADD CONSTRAINT "rentals_rv_listing_id_rv_listings_id_fk" FOREIGN KEY ("rv_listing_id") REFERENCES "public"."rv_listings"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "services" ADD CONSTRAINT "services_rental_id_rentals_id_fk" FOREIGN KEY ("rental_id") REFERENCES "public"."rentals"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "parts_inventory_branch_id_idx" ON "parts_inventory" USING btree ("branch_id");--> statement-breakpoint
CREATE INDEX "parts_inventory_status_idx" ON "parts_inventory" USING btree ("status");--> statement-breakpoint
CREATE INDEX "parts_inventory_category_idx" ON "parts_inventory" USING btree ("category");--> statement-breakpoint
CREATE INDEX "rentals_customer_id_idx" ON "rentals" USING btree ("customer_id");--> statement-breakpoint
CREATE INDEX "rentals_branch_id_idx" ON "rentals" USING btree ("branch_id");--> statement-breakpoint
CREATE INDEX "rentals_rv_listing_id_idx" ON "rentals" USING btree ("rv_listing_id");--> statement-breakpoint
CREATE INDEX "rentals_status_idx" ON "rentals" USING btree ("status");--> statement-breakpoint
CREATE INDEX "rentals_dates_idx" ON "rentals" USING btree ("start_date","return_date");--> statement-breakpoint
CREATE INDEX "rv_listings_branch_id_idx" ON "rv_listings" USING btree ("branch_id");--> statement-breakpoint
CREATE INDEX "rv_listings_status_idx" ON "rv_listings" USING btree ("status");--> statement-breakpoint
CREATE INDEX "rv_listings_category_idx" ON "rv_listings" USING btree ("category");--> statement-breakpoint
CREATE INDEX "services_branch_id_idx" ON "services" USING btree ("branch_id");--> statement-breakpoint
CREATE INDEX "services_rental_id_idx" ON "services" USING btree ("rental_id");--> statement-breakpoint
CREATE INDEX "services_rv_listing_id_idx" ON "services" USING btree ("rv_listing_id");--> statement-breakpoint
CREATE INDEX "services_technician_id_idx" ON "services" USING btree ("technician_id");--> statement-breakpoint
CREATE INDEX "services_status_idx" ON "services" USING btree ("status");--> statement-breakpoint
CREATE INDEX "users_email_idx" ON "users" USING btree ("email");--> statement-breakpoint
CREATE INDEX "users_role_idx" ON "users" USING btree ("role");--> statement-breakpoint
CREATE INDEX "users_branch_id_idx" ON "users" USING btree ("branch_id");--> statement-breakpoint
CREATE INDEX "users_status_idx" ON "users" USING btree ("status");--> statement-breakpoint
ALTER TABLE "branches" DROP COLUMN "branch_manager";--> statement-breakpoint
ALTER TABLE "parts_inventory" ADD CONSTRAINT "quantity_check" CHECK ("parts_inventory"."quantity" >= 0);--> statement-breakpoint
ALTER TABLE "parts_inventory" ADD CONSTRAINT "reorder_check" CHECK ("parts_inventory"."reorder" >= 0);