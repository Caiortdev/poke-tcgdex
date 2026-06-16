-- CreateExtension
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- CreateExtension
CREATE EXTENSION IF NOT EXISTS "unaccent";

-- CreateEnum
CREATE TYPE "Language" AS ENUM ('EN', 'PT', 'JA', 'ES', 'FR', 'DE', 'IT', 'KO', 'ZH');

-- CreateEnum
CREATE TYPE "Region" AS ENUM ('US', 'EU', 'JP', 'BR', 'KR', 'CN', 'INTL');

-- CreateEnum
CREATE TYPE "Supertype" AS ENUM ('Pokemon', 'Trainer', 'Energy');

-- CreateEnum
CREATE TYPE "Treatment" AS ENUM ('normal', 'reverse_holo', 'holo', 'full_art', 'alt_art', 'special_illustration', 'gold', 'jumbo', 'stamped');

-- CreateEnum
CREATE TYPE "Finish" AS ENUM ('matte', 'glossy', 'textured');

-- CreateEnum
CREATE TYPE "Condition" AS ENUM ('NM', 'LP', 'MP', 'HP', 'DMG');

-- CreateEnum
CREATE TYPE "PriceSource" AS ENUM ('tcgplayer', 'cardmarket', 'liga_pokemon', 'card_universe', 'cardrush', 'yuyutei');

-- CreateEnum
CREATE TYPE "Currency" AS ENUM ('USD', 'EUR', 'BRL', 'JPY');

-- CreateEnum
CREATE TYPE "WishlistPriority" AS ENUM ('low', 'med', 'high');

-- CreateEnum
CREATE TYPE "PlanTier" AS ENUM ('free', 'premium');

-- CreateEnum
CREATE TYPE "GradeCompany" AS ENUM ('PSA', 'CGC', 'BGS');

-- CreateTable
CREATE TABLE "sets" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "language" "Language" NOT NULL,
    "region" "Region" NOT NULL,
    "release_date" TIMESTAMP(3) NOT NULL,
    "total_cards" INTEGER NOT NULL,
    "symbol_url" TEXT,
    "logo_url" TEXT,
    "external_ids" JSONB NOT NULL DEFAULT '{}',
    "parent_set_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cards" (
    "id" TEXT NOT NULL,
    "set_id" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "name_normalized" TEXT NOT NULL,
    "supertype" "Supertype" NOT NULL,
    "subtypes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "types" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "hp" INTEGER,
    "rarity" TEXT,
    "rarity_order" INTEGER NOT NULL DEFAULT 0,
    "artist" TEXT,
    "flavor_text" TEXT,
    "image_small" TEXT,
    "image_large" TEXT,
    "pokedex_number" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cards_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "card_variants" (
    "id" TEXT NOT NULL,
    "card_id" TEXT NOT NULL,
    "treatment" "Treatment" NOT NULL,
    "is_first_edition" BOOLEAN NOT NULL DEFAULT false,
    "finish" "Finish",
    "image_url_override" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "card_variants_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "price_snapshots" (
    "id" TEXT NOT NULL,
    "card_variant_id" TEXT NOT NULL,
    "source" "PriceSource" NOT NULL,
    "currency" "Currency" NOT NULL,
    "market" DECIMAL(12,2),
    "low" DECIMAL(12,2),
    "mid" DECIMAL(12,2),
    "high" DECIMAL(12,2),
    "captured_at" TIMESTAMP(3) NOT NULL,
    "raw_payload" JSONB NOT NULL DEFAULT '{}',

    CONSTRAINT "price_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "email_verified" TIMESTAMP(3),
    "name" TEXT,
    "username" TEXT,
    "image" TEXT,
    "preferred_language" "Language" NOT NULL DEFAULT 'PT',
    "preferred_currency" "Currency" NOT NULL DEFAULT 'BRL',
    "preferred_price_source" "PriceSource" NOT NULL DEFAULT 'liga_pokemon',
    "plan_tier" "PlanTier" NOT NULL DEFAULT 'free',
    "is_public" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "accounts" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "provider_account_id" TEXT NOT NULL,
    "refresh_token" TEXT,
    "access_token" TEXT,
    "expires_at" INTEGER,
    "token_type" TEXT,
    "scope" TEXT,
    "id_token" TEXT,
    "session_state" TEXT,

    CONSTRAINT "accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sessions" (
    "id" TEXT NOT NULL,
    "session_token" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "expires" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "verification_tokens" (
    "identifier" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expires" TIMESTAMP(3) NOT NULL
);

-- CreateTable
CREATE TABLE "user_card_copies" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "card_variant_id" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "condition" "Condition" NOT NULL DEFAULT 'NM',
    "language_override" "Language",
    "is_graded" BOOLEAN NOT NULL DEFAULT false,
    "grade_company" "GradeCompany",
    "grade_score" DECIMAL(4,1),
    "acquired_at" TIMESTAMP(3),
    "acquired_price" DECIMAL(12,2),
    "acquired_currency" "Currency",
    "for_trade" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_card_copies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wishlist_items" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "card_variant_id" TEXT NOT NULL,
    "priority" "WishlistPriority" NOT NULL DEFAULT 'med',
    "accepts_any_variant" BOOLEAN NOT NULL DEFAULT false,
    "max_price" DECIMAL(12,2),
    "max_price_currency" "Currency",
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wishlist_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "sets_code_key" ON "sets"("code");

-- CreateIndex
CREATE INDEX "sets_language_idx" ON "sets"("language");

-- CreateIndex
CREATE INDEX "sets_region_idx" ON "sets"("region");

-- CreateIndex
CREATE INDEX "sets_release_date_idx" ON "sets"("release_date");

-- CreateIndex
CREATE INDEX "cards_name_normalized_idx" ON "cards"("name_normalized");

-- CreateIndex
CREATE INDEX "cards_pokedex_number_idx" ON "cards"("pokedex_number");

-- CreateIndex
CREATE UNIQUE INDEX "cards_set_id_number_key" ON "cards"("set_id", "number");

-- CreateIndex
CREATE INDEX "card_variants_card_id_idx" ON "card_variants"("card_id");

-- CreateIndex
CREATE UNIQUE INDEX "card_variants_card_id_treatment_is_first_edition_key" ON "card_variants"("card_id", "treatment", "is_first_edition");

-- CreateIndex
CREATE INDEX "price_snapshots_card_variant_id_source_captured_at_idx" ON "price_snapshots"("card_variant_id", "source", "captured_at" DESC);

-- CreateIndex
CREATE INDEX "price_snapshots_captured_at_idx" ON "price_snapshots"("captured_at");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "accounts_provider_provider_account_id_key" ON "accounts"("provider", "provider_account_id");

-- CreateIndex
CREATE UNIQUE INDEX "sessions_session_token_key" ON "sessions"("session_token");

-- CreateIndex
CREATE UNIQUE INDEX "verification_tokens_token_key" ON "verification_tokens"("token");

-- CreateIndex
CREATE UNIQUE INDEX "verification_tokens_identifier_token_key" ON "verification_tokens"("identifier", "token");

-- CreateIndex
CREATE INDEX "user_card_copies_user_id_idx" ON "user_card_copies"("user_id");

-- CreateIndex
CREATE INDEX "user_card_copies_user_id_card_variant_id_idx" ON "user_card_copies"("user_id", "card_variant_id");

-- CreateIndex
CREATE INDEX "user_card_copies_for_trade_idx" ON "user_card_copies"("for_trade");

-- CreateIndex
CREATE INDEX "wishlist_items_user_id_idx" ON "wishlist_items"("user_id");

-- CreateIndex
CREATE INDEX "wishlist_items_priority_idx" ON "wishlist_items"("priority");

-- CreateIndex
CREATE UNIQUE INDEX "wishlist_items_user_id_card_variant_id_key" ON "wishlist_items"("user_id", "card_variant_id");

-- AddForeignKey
ALTER TABLE "sets" ADD CONSTRAINT "sets_parent_set_id_fkey" FOREIGN KEY ("parent_set_id") REFERENCES "sets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cards" ADD CONSTRAINT "cards_set_id_fkey" FOREIGN KEY ("set_id") REFERENCES "sets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "card_variants" ADD CONSTRAINT "card_variants_card_id_fkey" FOREIGN KEY ("card_id") REFERENCES "cards"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "price_snapshots" ADD CONSTRAINT "price_snapshots_card_variant_id_fkey" FOREIGN KEY ("card_variant_id") REFERENCES "card_variants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_card_copies" ADD CONSTRAINT "user_card_copies_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_card_copies" ADD CONSTRAINT "user_card_copies_card_variant_id_fkey" FOREIGN KEY ("card_variant_id") REFERENCES "card_variants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wishlist_items" ADD CONSTRAINT "wishlist_items_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wishlist_items" ADD CONSTRAINT "wishlist_items_card_variant_id_fkey" FOREIGN KEY ("card_variant_id") REFERENCES "card_variants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
