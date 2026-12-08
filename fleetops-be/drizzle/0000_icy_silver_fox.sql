CREATE TABLE IF NOT EXISTS "branches" (
	"id" varchar(128) PRIMARY KEY NOT NULL,
	"name" varchar NOT NULL,
	"code" varchar(50) NOT NULL,
	"address" varchar(255),
	"phone_number" varchar(30),
	"email_address" varchar(100),
	"branch_manager" varchar(100),
	"access_rentals" boolean DEFAULT false,
	"access_sales" boolean DEFAULT false,
	"access_service_and_maintenance" boolean DEFAULT false,
	"access_part_inventory" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp,
	CONSTRAINT "branches_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "company_settings" (
	"id" varchar(128) PRIMARY KEY NOT NULL,
	"name" varchar NOT NULL,
	"address" varchar,
	"image_url" varchar,
	"email" varchar,
	"phone_number" varchar,
	"website" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "parts_inventory" (
	"id" varchar(128) PRIMARY KEY NOT NULL,
	"name" varchar NOT NULL,
	"category" varchar(100),
	"supplier" varchar(150),
	"part_id" varchar(100),
	"quantity" integer DEFAULT 0,
	"reorder" integer DEFAULT 0,
	"cost_price" numeric(10, 2),
	"sales_price" numeric(10, 2),
	"image_url" varchar(255),
	"branch_id" varchar(128),
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp,
	CONSTRAINT "parts_inventory_part_id_unique" UNIQUE("part_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "rv_listings" (
	"id" varchar(128) PRIMARY KEY NOT NULL,
	"name" varchar(150) NOT NULL,
	"category" varchar(100),
	"price" numeric(10, 2),
	"status" varchar DEFAULT 'available',
	"specification" json,
	"image_url" varchar(255),
	"branch_id" varchar(128),
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "services" (
	"id" varchar(128) PRIMARY KEY NOT NULL,
	"rv_type" varchar(100),
	"technician_name" varchar(100),
	"description" text,
	"status" varchar DEFAULT 'pending',
	"estimated_cost" numeric(10, 2),
	"branch_id" varchar(128),
	"rv_listing_id" varchar(128),
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "users" (
	"id" varchar(128) PRIMARY KEY NOT NULL,
	"name" varchar(100) NOT NULL,
	"email" varchar(100) NOT NULL,
	"phone_number" varchar(30),
	"role" varchar DEFAULT 'user',
	"password" varchar(255) NOT NULL,
	"status" varchar DEFAULT 'active',
	"branch_id" varchar(128),
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "parts_inventory" ADD CONSTRAINT "parts_inventory_branch_id_branches_id_fk" FOREIGN KEY ("branch_id") REFERENCES "public"."branches"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "rv_listings" ADD CONSTRAINT "rv_listings_branch_id_branches_id_fk" FOREIGN KEY ("branch_id") REFERENCES "public"."branches"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "services" ADD CONSTRAINT "services_branch_id_branches_id_fk" FOREIGN KEY ("branch_id") REFERENCES "public"."branches"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "services" ADD CONSTRAINT "services_rv_listing_id_rv_listings_id_fk" FOREIGN KEY ("rv_listing_id") REFERENCES "public"."rv_listings"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "users" ADD CONSTRAINT "users_branch_id_branches_id_fk" FOREIGN KEY ("branch_id") REFERENCES "public"."branches"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
