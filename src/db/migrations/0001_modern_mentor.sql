CREATE TABLE "content_collection_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"collection_id" uuid NOT NULL,
	"content_entry_id" uuid NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"notes" text,
	CONSTRAINT "content_collection_entries_unique" UNIQUE("collection_id","content_entry_id")
);
--> statement-breakpoint
CREATE TABLE "content_collections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"campaign_id" uuid,
	"name" text NOT NULL,
	"description" text,
	"metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "content_field_values" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"content_entry_id" uuid NOT NULL,
	"field_id" uuid,
	"field_key" text NOT NULL,
	"value_text" text,
	"value_number" double precision,
	"value_boolean" boolean,
	"value_ref" uuid
);
--> statement-breakpoint
CREATE TABLE "content_relationship_types" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"key" text NOT NULL,
	"label" text NOT NULL,
	"inverse_label" text,
	"is_system" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "content_relationship_types_org_key_unique" UNIQUE("organization_id","key")
);
--> statement-breakpoint
CREATE TABLE "content_relationships" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"source_entry_id" uuid NOT NULL,
	"target_entry_id" uuid NOT NULL,
	"relationship_type" text DEFAULT 'connected_to' NOT NULL,
	"label" text,
	"notes" text,
	"visibility" text DEFAULT 'campaign' NOT NULL,
	"metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "content_type_fields" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"content_type_id" uuid NOT NULL,
	"label" text NOT NULL,
	"key" text NOT NULL,
	"field_type" text DEFAULT 'short_text' NOT NULL,
	"description" text,
	"required" boolean DEFAULT false NOT NULL,
	"filterable" boolean DEFAULT false NOT NULL,
	"sortable" boolean DEFAULT false NOT NULL,
	"player_visible_default" boolean DEFAULT false NOT NULL,
	"config" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "content_type_fields_type_key_unique" UNIQUE("content_type_id","key")
);
--> statement-breakpoint
CREATE TABLE "content_types" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"key" text NOT NULL,
	"name" text NOT NULL,
	"plural_name" text,
	"icon" text,
	"color" text,
	"description" text,
	"parent_type_id" uuid,
	"is_system" boolean DEFAULT false NOT NULL,
	"behaviors" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "content_types_org_key_unique" UNIQUE("organization_id","key")
);
--> statement-breakpoint
ALTER TABLE "content_entries" ADD COLUMN "content_type_id" uuid;--> statement-breakpoint
ALTER TABLE "content_collection_entries" ADD CONSTRAINT "content_collection_entries_collection_id_content_collections_id_fk" FOREIGN KEY ("collection_id") REFERENCES "public"."content_collections"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_collection_entries" ADD CONSTRAINT "content_collection_entries_content_entry_id_content_entries_id_fk" FOREIGN KEY ("content_entry_id") REFERENCES "public"."content_entries"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_collections" ADD CONSTRAINT "content_collections_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_collections" ADD CONSTRAINT "content_collections_campaign_id_campaigns_id_fk" FOREIGN KEY ("campaign_id") REFERENCES "public"."campaigns"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_field_values" ADD CONSTRAINT "content_field_values_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_field_values" ADD CONSTRAINT "content_field_values_content_entry_id_content_entries_id_fk" FOREIGN KEY ("content_entry_id") REFERENCES "public"."content_entries"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_field_values" ADD CONSTRAINT "content_field_values_field_id_content_type_fields_id_fk" FOREIGN KEY ("field_id") REFERENCES "public"."content_type_fields"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_field_values" ADD CONSTRAINT "content_field_values_value_ref_content_entries_id_fk" FOREIGN KEY ("value_ref") REFERENCES "public"."content_entries"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_relationship_types" ADD CONSTRAINT "content_relationship_types_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_relationships" ADD CONSTRAINT "content_relationships_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_relationships" ADD CONSTRAINT "content_relationships_source_entry_id_content_entries_id_fk" FOREIGN KEY ("source_entry_id") REFERENCES "public"."content_entries"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_relationships" ADD CONSTRAINT "content_relationships_target_entry_id_content_entries_id_fk" FOREIGN KEY ("target_entry_id") REFERENCES "public"."content_entries"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_type_fields" ADD CONSTRAINT "content_type_fields_content_type_id_content_types_id_fk" FOREIGN KEY ("content_type_id") REFERENCES "public"."content_types"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_types" ADD CONSTRAINT "content_types_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "content_collection_entries_collection_idx" ON "content_collection_entries" USING btree ("collection_id");--> statement-breakpoint
CREATE INDEX "content_collection_entries_entry_idx" ON "content_collection_entries" USING btree ("content_entry_id");--> statement-breakpoint
CREATE INDEX "content_collections_org_idx" ON "content_collections" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "content_field_values_entry_idx" ON "content_field_values" USING btree ("content_entry_id");--> statement-breakpoint
CREATE INDEX "content_field_values_lookup_idx" ON "content_field_values" USING btree ("organization_id","field_key","value_text");--> statement-breakpoint
CREATE INDEX "content_field_values_ref_idx" ON "content_field_values" USING btree ("value_ref");--> statement-breakpoint
CREATE INDEX "content_relationships_source_idx" ON "content_relationships" USING btree ("source_entry_id");--> statement-breakpoint
CREATE INDEX "content_relationships_target_idx" ON "content_relationships" USING btree ("target_entry_id");--> statement-breakpoint
CREATE INDEX "content_relationships_org_idx" ON "content_relationships" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "content_type_fields_type_idx" ON "content_type_fields" USING btree ("content_type_id");--> statement-breakpoint
CREATE INDEX "content_types_org_idx" ON "content_types" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "content_types_parent_idx" ON "content_types" USING btree ("parent_type_id");--> statement-breakpoint
ALTER TABLE "content_entries" ADD CONSTRAINT "content_entries_content_type_id_content_types_id_fk" FOREIGN KEY ("content_type_id") REFERENCES "public"."content_types"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "content_entries_content_type_idx" ON "content_entries" USING btree ("content_type_id");