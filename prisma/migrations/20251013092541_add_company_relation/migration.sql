/*
  Warnings:

  - Added the required column `company_id` to the `categories` table without a default value. This is not possible if the table is not empty.
  - Made the column `name` on table `categories` required. This step will fail if there are existing NULL values in that column.
  - Made the column `name` on table `subgroups` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE `categories` ADD COLUMN `company_id` INTEGER NOT NULL,
    MODIFY `name` VARCHAR(100) NOT NULL;

-- AlterTable
ALTER TABLE `subgroups` ADD COLUMN `company_id` INTEGER NULL,
    MODIFY `name` VARCHAR(255) NOT NULL;

-- AddForeignKey
ALTER TABLE `subgroups` ADD CONSTRAINT `subgroups_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `subgroups` ADD CONSTRAINT `subgroups_category_id_fkey` FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `categories` ADD CONSTRAINT `categories_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
