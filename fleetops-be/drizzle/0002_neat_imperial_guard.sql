CREATE TABLE "email_templates" (
	"id" varchar(128) PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"html_content" text NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "user_settings" (
	"id" varchar(128) PRIMARY KEY NOT NULL,
	"user_id" text,
	"client_theme" text DEFAULT 'light',
	"client_url" text,
	"is_client_disabled" boolean DEFAULT false
);
--> statement-breakpoint
ALTER TABLE "parts_inventory" RENAME COLUMN "supplier" TO "status";--> statement-breakpoint
ALTER TABLE "parts_inventory" RENAME COLUMN "sales_price" TO "sale_price";--> statement-breakpoint
ALTER TABLE "rentals" RENAME COLUMN "end_date" TO "return_date";--> statement-breakpoint
ALTER TABLE "rentals" RENAME COLUMN "amount" TO "total_amount";--> statement-breakpoint
ALTER TABLE "services" RENAME COLUMN "estimated_cost" TO "cost";--> statement-breakpoint
ALTER TABLE "parts_inventory" DROP CONSTRAINT "parts_inventory_branch_id_branches_id_fk";
--> statement-breakpoint
ALTER TABLE "parts_inventory" ALTER COLUMN "category" SET DATA TYPE varchar;--> statement-breakpoint
ALTER TABLE "parts_inventory" ALTER COLUMN "category" SET DEFAULT 'electric';--> statement-breakpoint
ALTER TABLE "parts_inventory" ALTER COLUMN "quantity" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "parts_inventory" ALTER COLUMN "reorder" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "parts_inventory" ALTER COLUMN "cost_price" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "parts_inventory" ALTER COLUMN "branch_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "rentals" ALTER COLUMN "branch_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "rentals" ALTER COLUMN "status" SET DEFAULT 'active';--> statement-breakpoint
ALTER TABLE "rv_listings" ALTER COLUMN "category" SET DATA TYPE varchar;--> statement-breakpoint
ALTER TABLE "rv_listings" ALTER COLUMN "image_url" SET DATA TYPE varchar(500);--> statement-breakpoint
ALTER TABLE "rv_listings" ALTER COLUMN "branch_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "services" ALTER COLUMN "branch_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "services" ALTER COLUMN "rv_listing_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "rentals" ADD COLUMN "customer_name" varchar(150) NOT NULL;--> statement-breakpoint
ALTER TABLE "rentals" ADD COLUMN "rv_listing_id" varchar(128) NOT NULL;--> statement-breakpoint
ALTER TABLE "rv_listings" ADD COLUMN "year" varchar(4);--> statement-breakpoint
ALTER TABLE "rv_listings" ADD COLUMN "length" varchar(50);--> statement-breakpoint
ALTER TABLE "rv_listings" ADD COLUMN "sleeps" varchar(20);--> statement-breakpoint
ALTER TABLE "rv_listings" ADD COLUMN "transmission" varchar;--> statement-breakpoint
ALTER TABLE "rv_listings" ADD COLUMN "fuel_type" varchar;--> statement-breakpoint
ALTER TABLE "rv_listings" ADD COLUMN "listed_date" date DEFAULT now();--> statement-breakpoint
ALTER TABLE "rv_listings" ADD COLUMN "sale_date" date;--> statement-breakpoint
ALTER TABLE "services" ADD COLUMN "technician_id" varchar(128) NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "password" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "profile_public_id" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "profile_pic" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "permissions" text[];--> statement-breakpoint
ALTER TABLE "user_settings" ADD CONSTRAINT "user_settings_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "parts_inventory" ADD CONSTRAINT "parts_inventory_branch_id_branches_id_fk" FOREIGN KEY ("branch_id") REFERENCES "public"."branches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rentals" ADD CONSTRAINT "rentals_rv_listing_id_rv_listings_id_fk" FOREIGN KEY ("rv_listing_id") REFERENCES "public"."rv_listings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "services" ADD CONSTRAINT "services_technician_id_users_id_fk" FOREIGN KEY ("technician_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rentals" DROP COLUMN "rv_type";--> statement-breakpoint
ALTER TABLE "rv_listings" DROP COLUMN "specification";--> statement-breakpoint
ALTER TABLE "services" DROP COLUMN "rv_type";--> statement-breakpoint
ALTER TABLE "services" DROP COLUMN "technician_name";