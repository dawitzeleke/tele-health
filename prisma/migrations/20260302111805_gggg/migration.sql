/*
  Warnings:

  - The values [Option] on the enum `FormFieldTypes` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "FormFieldTypes_new" AS ENUM ('Text', 'TextArea', 'Number', 'Select', 'Radio', 'CheckBox', 'MultiSelect', 'File');
ALTER TABLE "RequestForm" ALTER COLUMN "fieldType" TYPE "FormFieldTypes_new" USING ("fieldType"::text::"FormFieldTypes_new");
ALTER TYPE "FormFieldTypes" RENAME TO "FormFieldTypes_old";
ALTER TYPE "FormFieldTypes_new" RENAME TO "FormFieldTypes";
DROP TYPE "public"."FormFieldTypes_old";
COMMIT;
