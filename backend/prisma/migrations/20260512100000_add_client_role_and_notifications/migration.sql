-- AlterEnum: add 'client' value to Role enum
ALTER TYPE "public"."Role" ADD VALUE 'client';

-- CreateEnum: NotificationType
CREATE TYPE "public"."NotificationType" AS ENUM (
  'facture_creee',
  'facture_modifiee',
  'facture_payee',
  'facture_supprimee',
  'livraison_creee',
  'livraison_modifiee',
  'livraison_en_cours',
  'livraison_livree',
  'livraison_supprimee'
);

-- AlterTable: add utilisateur_id to clients
ALTER TABLE "public"."clients" ADD COLUMN "utilisateur_id" INTEGER;

-- CreateIndex: unique constraint on utilisateur_id
CREATE UNIQUE INDEX "clients_utilisateur_id_key" ON "public"."clients"("utilisateur_id");

-- AddForeignKey: clients.utilisateur_id -> utilisateurs.id
ALTER TABLE "public"."clients" ADD CONSTRAINT "clients_utilisateur_id_fkey"
  FOREIGN KEY ("utilisateur_id") REFERENCES "public"."utilisateurs"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateTable: notifications
CREATE TABLE "public"."notifications" (
  "id" SERIAL NOT NULL,
  "utilisateur_id" INTEGER NOT NULL,
  "type" "public"."NotificationType" NOT NULL,
  "titre" TEXT NOT NULL,
  "message" TEXT NOT NULL,
  "lien" TEXT,
  "entity_type" TEXT,
  "entity_id" INTEGER,
  "lu" BOOLEAN NOT NULL DEFAULT false,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "notifications_utilisateur_id_lu_idx" ON "public"."notifications"("utilisateur_id", "lu");
CREATE INDEX "notifications_utilisateur_id_created_at_idx" ON "public"."notifications"("utilisateur_id", "created_at");

-- AddForeignKey
ALTER TABLE "public"."notifications" ADD CONSTRAINT "notifications_utilisateur_id_fkey"
  FOREIGN KEY ("utilisateur_id") REFERENCES "public"."utilisateurs"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
