-- Migration: invoice-relational-model
-- Replaces the flat legacy `invoices` table (JSON columns) with the
-- relational invoice model: Business, Client, Invoice, InvoiceItems,
-- InvoiceTax, Payment. Removes the Media Kit / Creator tables.
--
-- DATA-PRESERVING: legacy invoice rows are migrated into the new tables
-- (business per user from seller_details, client per invoice from
-- customer_details, items/tax/payment from their JSON columns) BEFORE
-- the legacy tables are dropped.

-- ============================================================
-- 1. Create new tables (mirrors prisma/migrations/..._invoice_relational_model)
-- ============================================================

-- CreateTable
CREATE TABLE "Business" (
    "id" UUID NOT NULL,
    "owner_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "legal_name" TEXT,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "tax_id" TEXT,
    "address" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Business_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Client" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "tax_id" TEXT,
    "address" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Client_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Invoice" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "client_id" UUID NOT NULL,
    "invoice_number" TEXT NOT NULL,
    "status" "InvoiceStatus" NOT NULL DEFAULT 'Draft',
    "amount" DECIMAL(12,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "issued_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "due_date" TIMESTAMP(3),
    "paid_date" TIMESTAMP(3),
    "metadata" JSONB,
    "payment_details" JSONB,
    "subtotal" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "discount_amount" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "tax_amount" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "amount_paid" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "Invoice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InvoiceItems" (
    "id" UUID NOT NULL,
    "invoice_id" UUID NOT NULL,
    "description" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unitPrice" DECIMAL(12,2) NOT NULL,
    "total" DECIMAL(12,2) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InvoiceItems_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InvoiceTax" (
    "id" UUID NOT NULL,
    "invoice_id" UUID NOT NULL,
    "label" TEXT NOT NULL,
    "rate" DECIMAL(5,2) NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InvoiceTax_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Payment" (
    "id" UUID NOT NULL,
    "invoice_id" UUID NOT NULL,
    "account_name" TEXT NOT NULL,
    "account_number" TEXT NOT NULL,
    "ifsc_code" TEXT NOT NULL,
    "bank_name" TEXT NOT NULL,
    "another_id" TEXT NOT NULL,

    CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Business_owner_id_key" ON "Business"("owner_id");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_invoice_id_key" ON "Payment"("invoice_id");

-- AddForeignKey
ALTER TABLE "Business" ADD CONSTRAINT "Business_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Client" ADD CONSTRAINT "Client_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "Business"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "Business"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "Client"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InvoiceItems" ADD CONSTRAINT "InvoiceItems_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "Invoice"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InvoiceTax" ADD CONSTRAINT "InvoiceTax_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "Invoice"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "Invoice"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ============================================================
-- 2. Data migration: legacy `invoices` -> new tables
-- Business/Client ids are deterministic (md5 of a stable key) so
-- later statements can reference them without temp tables.
-- ============================================================

-- 2a. One Business per user (from their latest seller_details).
INSERT INTO "Business" ("id", "owner_id", "name", "legal_name", "email", "phone", "tax_id", "address", "created_at", "updated_at")
SELECT
  (md5('business:' || u.user_id::text))::uuid,
  u.user_id,
  COALESCE(NULLIF(s ->> 'businessName', ''), NULLIF(s ->> 'name', ''), 'My Business'),
  NULL,
  COALESCE(NULLIF(s ->> 'email', ''), usr.email, ''),
  NULLIF(s ->> 'phone', ''),
  NULLIF(s ->> 'taxId', ''),
  jsonb_build_object(
    'addressLine', COALESCE(s ->> 'addressLine', ''),
    'city', COALESCE(s ->> 'city', ''),
    'state', COALESCE(s ->> 'state', ''),
    'postalCode', COALESCE(s ->> 'postalCode', ''),
    'country', COALESCE(s ->> 'country', '')
  ),
  NOW(),
  NOW()
FROM (SELECT DISTINCT user_id FROM invoices) u
LEFT JOIN LATERAL (
  SELECT seller_details AS s FROM invoices WHERE user_id = u.user_id ORDER BY created_at DESC LIMIT 1
) s ON true
LEFT JOIN users usr ON usr.id = u.user_id;

-- 2b. One Client per legacy invoice (from customer_details).
INSERT INTO "Client" ("id", "business_id", "name", "email", "phone", "tax_id", "address", "created_at", "updated_at")
SELECT
  (md5('client:' || i.id::text))::uuid,
  (md5('business:' || i.user_id::text))::uuid,
  COALESCE(NULLIF(c ->> 'name', ''), 'Client'),
  COALESCE(c ->> 'email', ''),
  NULLIF(c ->> 'phone', ''),
  NULLIF(c ->> 'taxId', ''),
  jsonb_build_object(
    'addressLine', COALESCE(c ->> 'addressLine', ''),
    'city', COALESCE(c ->> 'city', ''),
    'state', COALESCE(c ->> 'state', ''),
    'postalCode', COALESCE(c ->> 'postalCode', ''),
    'country', COALESCE(c ->> 'country', '')
  ),
  i.created_at,
  i.updated_at
FROM invoices i,
LATERAL (SELECT i.customer_details AS c) x;

-- 2c. Invoices (ids preserved so existing links keep working).
INSERT INTO "Invoice" ("id", "user_id", "business_id", "client_id", "invoice_number", "status", "amount", "currency", "issued_at", "due_date", "paid_date", "metadata", "subtotal", "discount_amount", "tax_amount", "amount_paid", "created_at", "updated_at")
SELECT
  i.id,
  i.user_id,
  (md5('business:' || i.user_id::text))::uuid,
  (md5('client:' || i.id::text))::uuid,
  i.invoice_number,
  i.status,
  i.amount,
  i.currency,
  i.issued_at,
  i.due_date,
  i.paid_date,
  jsonb_build_object(
    'notes', COALESCE(i.notes, ''),
    'terms', COALESCE(i.terms, ''),
    'source', COALESCE(i.metadata ->> 'source', 'manual')
  ),
  i.subtotal,
  i.discount_amount,
  i.tax_amount,
  i.amount_paid,
  i.created_at,
  i.updated_at
FROM invoices i;

-- 2d. Line items from the legacy items JSON array.
INSERT INTO "InvoiceItems" ("id", "invoice_id", "description", "quantity", "unitPrice", "total", "created_at")
SELECT
  gen_random_uuid(),
  i.id,
  COALESCE(NULLIF(item ->> 'description', ''), item ->> 'name', ''),
  COALESCE((item ->> 'quantity')::int, 1),
  COALESCE((item ->> 'unitPrice')::numeric, 0),
  COALESCE(
    (item ->> 'lineTotal')::numeric,
    COALESCE((item ->> 'quantity')::numeric, 0) * COALESCE((item ->> 'unitPrice')::numeric, 0)
  ),
  i.created_at
FROM invoices i,
LATERAL jsonb_array_elements(COALESCE(i.items, '[]'::jsonb)) AS item;

-- 2e. Tax row (only when a real tax was set).
INSERT INTO "InvoiceTax" ("id", "invoice_id", "label", "rate", "amount", "created_at")
SELECT gen_random_uuid(), i.id, i.tax_label, i.tax_rate, i.tax_amount, i.created_at
FROM invoices i
WHERE NULLIF(i.tax_label, '') IS NOT NULL
  AND (i.tax_rate <> 0 OR i.tax_amount <> 0);

-- 2f. Payment details (only when account info was entered).
INSERT INTO "Payment" ("id", "invoice_id", "account_name", "account_number", "ifsc_code", "bank_name", "another_id")
SELECT
  gen_random_uuid(),
  i.id,
  COALESCE(p ->> 'accountName', ''),
  COALESCE(p ->> 'accountNumber', ''),
  COALESCE(p ->> 'ifscOrSwift', ''),
  COALESCE(p ->> 'bankName', ''),
  COALESCE(p ->> 'upiOrPaypal', '')
FROM invoices i,
LATERAL (SELECT i.payment_details AS p) x
WHERE NULLIF(COALESCE((i.payment_details ->> 'accountName'), ''), '') IS NOT NULL
   OR NULLIF(COALESCE((i.payment_details ->> 'accountNumber'), ''), '') IS NOT NULL;

-- ============================================================
-- 3. Drop legacy tables + dead enums (data already migrated above)
-- ============================================================

DROP TABLE IF EXISTS "media_kit_rate_deliverables";
DROP TABLE IF EXISTS "media_kit_work_items";
DROP TABLE IF EXISTS "media_kits";
DROP TABLE IF EXISTS "creators";
DROP TABLE IF EXISTS "invoices";

DROP TYPE IF EXISTS "CreatorType";
DROP TYPE IF EXISTS "MediaKitCategory";
DROP TYPE IF EXISTS "MediaKitCurrency";
