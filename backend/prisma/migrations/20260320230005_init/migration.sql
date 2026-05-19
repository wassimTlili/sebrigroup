-- CreateEnum
CREATE TYPE "public"."Role" AS ENUM ('admin', 'employe', 'logistique');

-- CreateEnum
CREATE TYPE "public"."StatutPaiement" AS ENUM ('paye', 'non_paye', 'partiel');

-- CreateEnum
CREATE TYPE "public"."StatutLivraison" AS ENUM ('en_attente', 'en_cours', 'livree');

-- CreateEnum
CREATE TYPE "public"."StatutCamion" AS ENUM ('actif', 'en_maintenance');

-- CreateTable
CREATE TABLE "public"."utilisateurs" (
    "id" SERIAL NOT NULL,
    "nom" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" "public"."Role" NOT NULL DEFAULT 'employe',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "utilisateurs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."clients" (
    "id" SERIAL NOT NULL,
    "nom" TEXT NOT NULL,
    "telephone" TEXT NOT NULL,
    "adresse" TEXT NOT NULL,
    "email" TEXT,
    "date_creation" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "clients_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."factures" (
    "id" SERIAL NOT NULL,
    "numero_facture" TEXT NOT NULL,
    "client_id" INTEGER NOT NULL,
    "date_facture" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "quantite_sable" DOUBLE PRECISION NOT NULL,
    "prix_unitaire" DOUBLE PRECISION NOT NULL,
    "total" DOUBLE PRECISION NOT NULL,
    "statut_paiement" "public"."StatutPaiement" NOT NULL DEFAULT 'non_paye',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "factures_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."livraisons" (
    "id" SERIAL NOT NULL,
    "facture_id" INTEGER NOT NULL,
    "camion_id" INTEGER NOT NULL,
    "date_livraison" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "adresse_livraison" TEXT NOT NULL,
    "quantite_livree" DOUBLE PRECISION NOT NULL,
    "statut" "public"."StatutLivraison" NOT NULL DEFAULT 'en_attente',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "livraisons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."camions" (
    "id" SERIAL NOT NULL,
    "immatriculation" TEXT NOT NULL,
    "capacite" DOUBLE PRECISION NOT NULL,
    "chauffeur" TEXT NOT NULL,
    "statut" "public"."StatutCamion" NOT NULL DEFAULT 'actif',
    "date_creation" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "camions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "utilisateurs_email_key" ON "public"."utilisateurs"("email");

-- CreateIndex
CREATE UNIQUE INDEX "clients_email_key" ON "public"."clients"("email");

-- CreateIndex
CREATE UNIQUE INDEX "factures_numero_facture_key" ON "public"."factures"("numero_facture");

-- CreateIndex
CREATE UNIQUE INDEX "camions_immatriculation_key" ON "public"."camions"("immatriculation");

-- AddForeignKey
ALTER TABLE "public"."factures" ADD CONSTRAINT "factures_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."livraisons" ADD CONSTRAINT "livraisons_facture_id_fkey" FOREIGN KEY ("facture_id") REFERENCES "public"."factures"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."livraisons" ADD CONSTRAINT "livraisons_camion_id_fkey" FOREIGN KEY ("camion_id") REFERENCES "public"."camions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
