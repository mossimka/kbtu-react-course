CREATE TYPE "public"."diet" AS ENUM('herbivore', 'carnivore', 'omnivore', 'energy');--> statement-breakpoint
CREATE TYPE "public"."environment" AS ENUM('forest', 'desert', 'ocean', 'ice', 'crystal', 'void');--> statement-breakpoint
CREATE TYPE "public"."size" AS ENUM('S', 'M', 'L', 'XL');--> statement-breakpoint
CREATE TYPE "public"."temperament" AS ENUM('calm', 'playful', 'shy', 'aggressive');--> statement-breakpoint
CREATE TABLE "adoptions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"creature_id" uuid NOT NULL,
	"habitat_id" uuid NOT NULL,
	"happiness" integer NOT NULL,
	"daily_feed_cost" numeric(10, 2) NOT NULL,
	"adopted_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "creatures" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"icon" text NOT NULL,
	"planet" text NOT NULL,
	"diet" "diet" NOT NULL,
	"temperament" "temperament" NOT NULL,
	"size" "size" NOT NULL,
	"danger_level" integer NOT NULL,
	"lifespan_years" integer NOT NULL,
	"daily_food_cost" numeric(10, 2) NOT NULL,
	"preferred_environment" "environment" NOT NULL,
	"description" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "creatures_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "favorites" (
	"user_id" uuid NOT NULL,
	"creature_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "favorites_user_id_creature_id_pk" PRIMARY KEY("user_id","creature_id")
);
--> statement-breakpoint
CREATE TABLE "habitats" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"name" text NOT NULL,
	"environment" "environment" NOT NULL,
	"size" "size" NOT NULL,
	"capacity" integer NOT NULL,
	"daily_budget" numeric(10, 2) NOT NULL,
	"description" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"display_name" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "adoptions" ADD CONSTRAINT "adoptions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "adoptions" ADD CONSTRAINT "adoptions_creature_id_creatures_id_fk" FOREIGN KEY ("creature_id") REFERENCES "public"."creatures"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "adoptions" ADD CONSTRAINT "adoptions_habitat_id_habitats_id_fk" FOREIGN KEY ("habitat_id") REFERENCES "public"."habitats"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "favorites" ADD CONSTRAINT "favorites_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "favorites" ADD CONSTRAINT "favorites_creature_id_creatures_id_fk" FOREIGN KEY ("creature_id") REFERENCES "public"."creatures"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "habitats" ADD CONSTRAINT "habitats_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "adoptions_user_creature_unique" ON "adoptions" USING btree ("user_id","creature_id");--> statement-breakpoint
CREATE INDEX "adoptions_user_id_idx" ON "adoptions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "adoptions_habitat_id_idx" ON "adoptions" USING btree ("habitat_id");--> statement-breakpoint
CREATE INDEX "creatures_planet_idx" ON "creatures" USING btree ("planet");--> statement-breakpoint
CREATE INDEX "creatures_diet_idx" ON "creatures" USING btree ("diet");--> statement-breakpoint
CREATE INDEX "creatures_temperament_idx" ON "creatures" USING btree ("temperament");--> statement-breakpoint
CREATE INDEX "creatures_size_idx" ON "creatures" USING btree ("size");--> statement-breakpoint
CREATE INDEX "creatures_danger_level_idx" ON "creatures" USING btree ("danger_level");--> statement-breakpoint
CREATE INDEX "habitats_user_id_idx" ON "habitats" USING btree ("user_id");