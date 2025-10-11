-- CreateTable
CREATE TABLE `users` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `company_id` INTEGER NULL,
    `role_id` INTEGER NULL,
    `name` VARCHAR(255) NULL,
    `phone` VARCHAR(255) NULL,
    `email` VARCHAR(150) NOT NULL,
    `status` VARCHAR(255) NULL,
    `password` VARCHAR(255) NULL,
    `image` VARCHAR(500) NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `role_label` VARCHAR(255) NULL,

    UNIQUE INDEX `users_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `subgroups` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `category_id` INTEGER NULL,
    `name` VARCHAR(255) NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `accounts` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `subgroup_id` INTEGER NULL,
    `company_id` INTEGER NULL,
    `account_name` VARCHAR(100) NULL,
    `has_bank_details` VARCHAR(255) NULL,
    `account_number` VARCHAR(255) NULL,
    `ifsc_code` VARCHAR(20) NULL,
    `bank_name_branch` VARCHAR(255) NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `accounts_subgroup_id_fkey`(`subgroup_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `vouchers` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `company_id` INTEGER NOT NULL,
    `voucher_type` VARCHAR(50) NOT NULL,
    `voucher_number` VARCHAR(100) NOT NULL,
    `date` DATE NOT NULL,
    `from_name` VARCHAR(255) NULL,
    `from_email` VARCHAR(255) NULL,
    `from_phone` VARCHAR(50) NULL,
    `from_address` TEXT NULL,
    `notes` TEXT NULL,
    `logo_url` VARCHAR(255) NULL,
    `signature_url` VARCHAR(255) NULL,
    `status` VARCHAR(50) NULL DEFAULT 'Pending',
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `to_name` VARCHAR(255) NULL,
    `transfer_amount` INTEGER NULL,
    `from_account` INTEGER NULL,
    `to_account` INTEGER NULL,
    `customer_id` INTEGER NULL,
    `vendor_id` INTEGER NULL,
    `manual_voucher_no` VARCHAR(255) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `transactions` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `date` VARCHAR(255) NULL,
    `company_id` INTEGER NULL,
    `transaction_id` VARCHAR(50) NULL,
    `balance_type` VARCHAR(255) NULL,
    `voucher_type` VARCHAR(100) NULL,
    `voucher_no` VARCHAR(100) NULL,
    `amount` DECIMAL(15, 2) NULL,
    `from_type` VARCHAR(255) NULL,
    `from_id` INTEGER NULL,
    `account_type` VARCHAR(255) NULL,
    `note` TEXT NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `voucher_items` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `voucher_id` INTEGER NOT NULL,
    `item_name` VARCHAR(255) NOT NULL,
    `description` TEXT NULL,
    `hsn_code` VARCHAR(50) NULL,
    `quantity` DECIMAL(10, 2) NULL DEFAULT 1.00,
    `rate` DECIMAL(10, 2) NULL,
    `amount` DECIMAL(10, 2) NULL,
    `tax_type` VARCHAR(20) NULL DEFAULT 'None',
    `tax_rate` DECIMAL(5, 2) NULL DEFAULT 0.00,
    `tax_amount` DECIMAL(10, 2) NULL DEFAULT 0.00,

    INDEX `voucher_id`(`voucher_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `plans` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(100) NOT NULL,
    `base_price` DECIMAL(10, 2) NULL DEFAULT 0.00,
    `currency` VARCHAR(10) NULL DEFAULT 'USD',
    `invoice_limit` INTEGER NULL DEFAULT 0,
    `additional_invoice_price` DECIMAL(10, 2) NULL DEFAULT 0.00,
    `user_limit` INTEGER NULL DEFAULT 1,
    `storage_capacity_gb` INTEGER NULL DEFAULT 5,
    `billing_cycle` ENUM('Monthly', 'Quarterly', 'Yearly') NULL DEFAULT 'Monthly',
    `status` ENUM('Active', 'Inactive') NULL DEFAULT 'Active',
    `description` TEXT NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `categories` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(100) NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `contra_vouchers` (
    `id` INTEGER NOT NULL,
    `voucher_no_auto` VARCHAR(50) NOT NULL,
    `voucher_no_manual` VARCHAR(50) NULL,
    `voucher_date` DATE NOT NULL,
    `account_from_id` INTEGER NOT NULL,
    `account_to_id` INTEGER NOT NULL,
    `amount` DECIMAL(12, 2) NOT NULL,
    `document` VARCHAR(255) NULL,
    `narration` TEXT NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `customers` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `company_id` INTEGER NOT NULL,
    `name_english` VARCHAR(255) NULL,
    `name_arabic` VARCHAR(255) NULL,
    `company_name` VARCHAR(255) NULL,
    `google_location` VARCHAR(500) NULL,
    `id_card_image` VARCHAR(500) NULL,
    `image` VARCHAR(500) NULL,
    `account_type` VARCHAR(100) NULL,
    `balance_type` VARCHAR(50) NULL,
    `account_name` VARCHAR(255) NULL,
    `account_balance` DECIMAL(15, 2) NULL,
    `creation_date` VARCHAR(255) NULL,
    `bank_account_number` VARCHAR(100) NULL,
    `bank_ifsc` VARCHAR(50) NULL,
    `bank_name_branch` VARCHAR(255) NULL,
    `country` VARCHAR(100) NULL,
    `state` VARCHAR(100) NULL,
    `pincode` VARCHAR(20) NULL,
    `address` TEXT NULL,
    `state_code` VARCHAR(50) NULL,
    `shipping_address` TEXT NULL,
    `phone` VARCHAR(50) NULL,
    `email` VARCHAR(150) NULL,
    `credit_period` INTEGER NULL,
    `gstin` VARCHAR(50) NULL,
    `enable_gst` BOOLEAN NOT NULL DEFAULT false,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `income_vouchers` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `company_id` INTEGER NOT NULL,
    `auto_receipt_no` VARCHAR(50) NOT NULL,
    `manual_receipt_no` VARCHAR(50) NULL,
    `voucher_date` DATE NOT NULL,
    `deposited_to` VARCHAR(100) NOT NULL,
    `received_from` INTEGER NULL,
    `total_amount` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `narration` TEXT NULL,
    `status` VARCHAR(255) NULL DEFAULT 'pending',
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `auto_receipt_no`(`auto_receipt_no`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `modules` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `key` VARCHAR(50) NOT NULL,
    `label` VARCHAR(100) NOT NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `key`(`key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `products` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `company_id` INTEGER NULL,
    `warehouse_id` INTEGER NULL,
    `item_category_id` INTEGER NULL,
    `item_name` VARCHAR(255) NULL,
    `hsn` VARCHAR(100) NULL,
    `barcode` VARCHAR(100) NULL,
    `sku` VARCHAR(100) NULL,
    `description` TEXT NULL,
    `initial_qty` INTEGER NULL,
    `min_order_qty` INTEGER NULL,
    `as_of_date` VARCHAR(255) NULL,
    `initial_cost` DECIMAL(15, 2) NULL,
    `sale_price` DECIMAL(15, 2) NULL,
    `purchase_price` DECIMAL(15, 2) NULL,
    `discount` DECIMAL(5, 2) NULL,
    `tax_account` VARCHAR(255) NULL,
    `remarks` TEXT NULL,
    `image` VARCHAR(500) NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `roles` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `role_name` VARCHAR(100) NULL,
    `role_type_id` INTEGER NULL,
    `general_permissions` VARCHAR(500) NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sales_order_items` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `sales_order_id` INTEGER NOT NULL,
    `product_id` INTEGER NULL,
    `item_name` VARCHAR(255) NULL,
    `qty` DECIMAL(10, 2) NULL DEFAULT 1.00,
    `rate` DECIMAL(12, 2) NULL DEFAULT 0.00,
    `tax_percent` DECIMAL(5, 2) NULL DEFAULT 0.00,
    `discount` DECIMAL(12, 2) NULL DEFAULT 0.00,
    `amount` DECIMAL(12, 2) NULL DEFAULT 0.00,

    INDEX `sales_order_id`(`sales_order_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `services` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `company_id` INTEGER NULL,
    `service_name` VARCHAR(255) NULL,
    `sku` VARCHAR(100) NULL,
    `description` TEXT NULL,
    `uom` VARCHAR(100) NULL,
    `price` DECIMAL(15, 2) NULL,
    `tax_percent` DECIMAL(5, 2) NULL,
    `allow_in_invoice` VARCHAR(255) NULL,
    `remarks` TEXT NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `vendors` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `company_id` INTEGER NULL,
    `name_english` VARCHAR(255) NULL,
    `name_arabic` VARCHAR(255) NULL,
    `company_name` VARCHAR(255) NULL,
    `google_location` VARCHAR(500) NULL,
    `id_card_image` VARCHAR(500) NULL,
    `image` VARCHAR(500) NULL,
    `account_type` VARCHAR(100) NULL,
    `balance_type` VARCHAR(50) NULL,
    `account_name` VARCHAR(255) NULL,
    `account_balance` DECIMAL(15, 2) NULL,
    `creation_date` VARCHAR(255) NULL,
    `bank_account_number` VARCHAR(100) NULL,
    `bank_ifsc` VARCHAR(50) NULL,
    `bank_name_branch` VARCHAR(255) NULL,
    `country` VARCHAR(100) NULL,
    `state` VARCHAR(100) NULL,
    `pincode` VARCHAR(255) NULL,
    `address` TEXT NULL,
    `state_code` VARCHAR(50) NULL,
    `shipping_address` TEXT NULL,
    `phone` VARCHAR(50) NULL,
    `email` VARCHAR(150) NULL,
    `credit_period` INTEGER NULL,
    `enable_gst` VARCHAR(255) NULL,
    `gstin` VARCHAR(255) NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `warehouses` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `company_id` INTEGER NULL,
    `warehouse_name` VARCHAR(255) NULL,
    `location` VARCHAR(255) NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `adjustment_items` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `adjustment_id` INTEGER NOT NULL,
    `product_id` INTEGER NOT NULL,
    `warehouse_id` INTEGER NOT NULL,
    `quantity` DECIMAL(10, 2) NOT NULL,
    `rate` DECIMAL(10, 2) NULL DEFAULT 0.00,
    `narration` TEXT NULL,

    INDEX `adjustment_id`(`adjustment_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `adjustments` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `company_id` INTEGER NOT NULL,
    `voucher_no` VARCHAR(50) NOT NULL,
    `manual_voucher_no` VARCHAR(50) NULL,
    `adjustment_type` ENUM('add', 'remove', 'adjust') NOT NULL,
    `adjustment_date` DATE NOT NULL,
    `notes` TEXT NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `company_id`(`company_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `companies` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(150) NOT NULL,
    `email` VARCHAR(120) NOT NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `start_date` DATE NULL,
    `expire_date` DATE NULL,
    `plan_id` INTEGER NOT NULL,
    `plan_type` VARCHAR(255) NULL,
    `status` ENUM('Active', 'Inactive') NULL DEFAULT 'Active',
    `logo_url` VARCHAR(255) NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `email`(`email`),
    INDEX `plan_id`(`plan_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `company_users` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `company_id` INTEGER NOT NULL,
    `name` VARCHAR(100) NULL,
    `email` VARCHAR(120) NULL,
    `password_hash` VARCHAR(255) NULL,
    `role` VARCHAR(255) NULL,
    `status` ENUM('Active', 'Inactive') NULL DEFAULT 'Active',
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `email`(`email`),
    INDEX `company_id`(`company_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ewaybills` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `company_id` INTEGER NOT NULL,
    `bill_no` VARCHAR(50) NOT NULL,
    `bill_date` DATE NOT NULL,
    `from_location` VARCHAR(255) NOT NULL,
    `to_location` VARCHAR(255) NOT NULL,
    `value` DECIMAL(12, 2) NOT NULL,
    `valid_until` DATE NOT NULL,
    `status` ENUM('Active', 'Inactive', 'Expired') NULL DEFAULT 'Active',
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `bill_no`(`bill_no`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `expensevoucher_items` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `voucher_id` INTEGER NOT NULL,
    `account_name` VARCHAR(255) NULL,
    `vendor_id` INTEGER NULL,
    `amount` DECIMAL(12, 2) NULL DEFAULT 0.00,
    `narration` VARCHAR(255) NULL,

    INDEX `fk_expensevoucher_items`(`voucher_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `expensevouchers` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `company_id` INTEGER NOT NULL,
    `auto_receipt_no` VARCHAR(50) NOT NULL,
    `manual_receipt_no` VARCHAR(50) NULL,
    `voucher_date` DATE NOT NULL,
    `paid_from_account_id` INTEGER NOT NULL,
    `narration` TEXT NULL,
    `total_amount` DECIMAL(12, 2) NULL DEFAULT 0.00,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `income_voucher_entries` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `voucher_id` INTEGER NOT NULL,
    `income_account` VARCHAR(100) NOT NULL,
    `amount` DECIMAL(12, 2) NOT NULL,
    `row_narration` TEXT NULL,

    INDEX `voucher_id`(`voucher_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `item_category` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `company_id` INTEGER NULL,
    `item_category_name` VARCHAR(255) NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `plan_modules` (
    `plan_id` INTEGER NOT NULL,
    `module_id` INTEGER NOT NULL,
    `module_price` DECIMAL(10, 2) NULL DEFAULT 0.00,

    INDEX `module_id`(`module_id`),
    PRIMARY KEY (`plan_id`, `module_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `plan_requests` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `company_id` INTEGER NOT NULL,
    `plan_id` INTEGER NOT NULL,
    `billing_cycle` ENUM('Monthly', 'Yearly') NULL DEFAULT 'Monthly',
    `request_date` DATE NULL DEFAULT (curdate()),
    `status` ENUM('Pending', 'Approved', 'Rejected') NULL DEFAULT 'Pending',

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `platform_users` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(100) NOT NULL,
    `email` VARCHAR(120) NOT NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `role` ENUM('SUPER_ADMIN', 'ADMIN', 'STAFF') NULL DEFAULT 'ADMIN',
    `status` ENUM('ACTIVE', 'INACTIVE') NULL DEFAULT 'ACTIVE',
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `email`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `role_module_permissions` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `role_id` INTEGER NULL,
    `module_name` VARCHAR(255) NULL,
    `can_create` VARCHAR(255) NULL,
    `can_view` VARCHAR(255) NULL,
    `can_update` VARCHAR(255) NULL,
    `can_delete` VARCHAR(255) NULL,
    `full_access` VARCHAR(255) NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `role_types` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `type_name` VARCHAR(100) NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sales_orders` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `company_id` INTEGER NOT NULL,
    `quotation_id` INTEGER NULL,
    `customer_id` INTEGER NOT NULL,
    `ref_no` VARCHAR(100) NULL,
    `manual_ref_no` VARCHAR(100) NULL,
    `so_no` VARCHAR(100) NULL,
    `manual_quo_no` VARCHAR(100) NULL,
    `quotation_no` VARCHAR(100) NULL,
    `order_date` DATE NOT NULL,
    `notes` TEXT NULL,
    `terms_conditions` TEXT NULL,
    `status` VARCHAR(50) NULL DEFAULT 'draft',
    `sub_total` DECIMAL(12, 2) NULL DEFAULT 0.00,
    `tax_total` DECIMAL(12, 2) NULL DEFAULT 0.00,
    `discount_total` DECIMAL(12, 2) NULL DEFAULT 0.00,
    `grand_total` DECIMAL(12, 2) NULL DEFAULT 0.00,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `salesorder` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `company_id` INTEGER NOT NULL,
    `company_name` VARCHAR(255) NULL,
    `company_address` TEXT NULL,
    `company_email` VARCHAR(255) NULL,
    `company_phone` VARCHAR(50) NULL,
    `logo_url` TEXT NULL,
    `qoutation_to_customer_name` VARCHAR(255) NULL,
    `qoutation_to_customer_address` TEXT NULL,
    `qoutation_to_customer_email` VARCHAR(255) NULL,
    `qoutation_to_customer_phone` VARCHAR(50) NULL,
    `ref_no` VARCHAR(100) NULL,
    `Manual_ref_ro` VARCHAR(100) NULL,
    `Payment_no` VARCHAR(100) NULL,
    `Manual_payment_no` VARCHAR(100) NULL,
    `invoice_no` VARCHAR(100) NULL,
    `Manual_invoice_no` VARCHAR(100) NULL,
    `Manual_SO_ref` VARCHAR(100) NULL,
    `Challan_no` VARCHAR(100) NULL,
    `Manual_challan_no` VARCHAR(100) NULL,
    `Manual_DC_no` VARCHAR(100) NULL,
    `SO_no` VARCHAR(100) NULL,
    `customer_ref` VARCHAR(100) NULL,
    `quotation_no` VARCHAR(100) NULL,
    `manual_quo_no` VARCHAR(100) NULL,
    `quotation_date` DATE NULL,
    `valid_till` DATE NULL,
    `due_date` DATE NULL,
    `subtotal` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `tax` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `discount` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `total` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `bank_name` VARCHAR(255) NULL,
    `account_no` VARCHAR(100) NULL,
    `account_holder` VARCHAR(255) NULL,
    `ifsc_code` VARCHAR(50) NULL,
    `notes` TEXT NULL,
    `terms` TEXT NULL,
    `signature_url` TEXT NULL,
    `photo_url` TEXT NULL,
    `attachment_url` TEXT NULL,
    `bill_to_attention_name` VARCHAR(255) NULL,
    `bill_to_company_name` VARCHAR(255) NULL,
    `bill_to_company_address` TEXT NULL,
    `bill_to_company_phone` VARCHAR(50) NULL,
    `bill_to_company_email` VARCHAR(255) NULL,
    `bill_to_customer_name` VARCHAR(255) NULL,
    `bill_to_customer_address` TEXT NULL,
    `bill_to_customer_email` VARCHAR(255) NULL,
    `bill_to_customer_phone` VARCHAR(50) NULL,
    `ship_to_attention_name` VARCHAR(255) NULL,
    `ship_to_company_name` VARCHAR(255) NULL,
    `ship_to_company_address` TEXT NULL,
    `ship_to_company_phone` VARCHAR(50) NULL,
    `ship_to_company_email` VARCHAR(255) NULL,
    `ship_to_customer_name` VARCHAR(255) NULL,
    `ship_to_customer_address` TEXT NULL,
    `ship_to_customer_email` VARCHAR(255) NULL,
    `ship_to_customer_phone` VARCHAR(50) NULL,
    `payment_received_customer_name` VARCHAR(255) NULL,
    `payment_received_customer_address` TEXT NULL,
    `payment_received_customer_email` VARCHAR(255) NULL,
    `payment_received_customer_phone` VARCHAR(50) NULL,
    `driver_name` VARCHAR(255) NULL,
    `driver_phone` VARCHAR(50) NULL,
    `amount_received` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `total_amount` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `payment_status` ENUM('Pending', 'Partial', 'Paid') NULL DEFAULT 'Pending',
    `total_invoice` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `balance` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `payment_note` TEXT NULL,
    `quotation_status` VARCHAR(50) NULL DEFAULT 'Pending',
    `sales_order_status` VARCHAR(50) NULL DEFAULT 'Pending',
    `delivery_challan_status` VARCHAR(50) NULL DEFAULT 'Pending',
    `invoice_status` VARCHAR(50) NULL DEFAULT 'Pending',
    `draft_status` ENUM('Draft', 'Final') NULL DEFAULT 'Draft',
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `salesorderitems` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `sales_order_id` INTEGER NOT NULL,
    `item_name` VARCHAR(255) NOT NULL,
    `qty` DECIMAL(10, 2) NULL DEFAULT 0.00,
    `rate` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `tax_percent` DECIMAL(5, 2) NULL DEFAULT 0.00,
    `discount` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `amount` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `fk_salesOrderItems`(`sales_order_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `salesorderquotation` (
    `quotation_id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` INTEGER NOT NULL,
    `customer_name` VARCHAR(255) NOT NULL,
    `customer_address` TEXT NULL,
    `customer_email` VARCHAR(255) NULL,
    `customer_phone` VARCHAR(50) NULL,
    `ref_no` VARCHAR(100) NULL,
    `customer_ref` VARCHAR(100) NULL,
    `quotation_no` VARCHAR(100) NULL,
    `manual_quo_no` VARCHAR(100) NULL,
    `quotation_date` DATE NULL,
    `valid_till` DATE NULL,
    `subtotal` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `tax` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `discount` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `total` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `bank_name` VARCHAR(255) NULL,
    `account_no` VARCHAR(50) NULL,
    `account_holder` VARCHAR(255) NULL,
    `ifsc_code` VARCHAR(20) NULL,
    `notes` TEXT NULL,
    `terms` TEXT NULL,
    `signature_url` VARCHAR(500) NULL,
    `photo_url` VARCHAR(500) NULL,
    `attachment_url` VARCHAR(500) NULL,
    `logo_url` VARCHAR(500) NULL,
    `status` ENUM('Draft', 'Final') NULL DEFAULT 'Draft',
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    PRIMARY KEY (`quotation_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `salesorderquotationitems` (
    `item_id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `quotation_id` INTEGER UNSIGNED NOT NULL,
    `item_name` VARCHAR(255) NOT NULL,
    `qty` DECIMAL(10, 2) NULL DEFAULT 0.00,
    `rate` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `tax_percent` DECIMAL(5, 2) NULL DEFAULT 0.00,
    `discount` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `amount` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `fk_quotation_items`(`quotation_id`),
    PRIMARY KEY (`item_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `salesorders` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `company_id` INTEGER NULL,
    `company_name` VARCHAR(255) NULL,
    `company_address` TEXT NULL,
    `company_email` VARCHAR(255) NULL,
    `company_phone` VARCHAR(50) NULL,
    `customer_address` TEXT NULL,
    `customer_email` VARCHAR(255) NULL,
    `customer_phone` VARCHAR(50) NULL,
    `quotation_no` VARCHAR(100) NULL,
    `manual_qua_no` VARCHAR(100) NULL,
    `quotation_date` DATE NULL,
    `valid_till` DATE NULL,
    `items` LONGTEXT NULL,
    `sub_total` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `tax` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `discount` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `total` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `bank_details` LONGTEXT NULL,
    `notes` TEXT NULL,
    `terms_and_condition` TEXT NULL,
    `signature_url` VARCHAR(1000) NULL,
    `photo_url` VARCHAR(1000) NULL,
    `attach_file_url` VARCHAR(1000) NULL,
    `logo_url` VARCHAR(1000) NULL,
    `quotation_status` BOOLEAN NULL DEFAULT false,
    `so_no` VARCHAR(100) NULL,
    `manual_so` VARCHAR(100) NULL,
    `bill_to_attention_name` VARCHAR(255) NULL,
    `bill_to_comp_name` VARCHAR(255) NULL,
    `bill_to_comp_address` TEXT NULL,
    `bill_to_comp_phone` VARCHAR(50) NULL,
    `bill_to_comp_email` VARCHAR(255) NULL,
    `ship_to_attention_name` VARCHAR(255) NULL,
    `ship_to_comp_name` VARCHAR(255) NULL,
    `ship_to_comp_address` TEXT NULL,
    `ship_to_comp_phone` VARCHAR(50) NULL,
    `ship_to_comp_email` VARCHAR(255) NULL,
    `sales_status` BOOLEAN NULL DEFAULT false,
    `challan_no` VARCHAR(100) NULL,
    `manual_dc_no` VARCHAR(100) NULL,
    `driver_details` LONGTEXT NULL,
    `delivery_challan_status` BOOLEAN NULL DEFAULT false,
    `invoice_no` VARCHAR(100) NULL,
    `manual_invoice_no` VARCHAR(100) NULL,
    `bill_to_cust_name` VARCHAR(255) NULL,
    `bill_to_cust_addr` TEXT NULL,
    `bill_to_cust_email` VARCHAR(255) NULL,
    `bill_to_cust_phone` VARCHAR(50) NULL,
    `ship_to_cust_name` VARCHAR(255) NULL,
    `ship_to_cust_addr` TEXT NULL,
    `ship_to_cust_email` VARCHAR(255) NULL,
    `ship_to_cust_phone` VARCHAR(50) NULL,
    `invoice_status` BOOLEAN NULL DEFAULT false,
    `payment_no` VARCHAR(100) NULL,
    `manual_pym_no` VARCHAR(100) NULL,
    `received_cust_name` VARCHAR(255) NULL,
    `received_addr` TEXT NULL,
    `received_email` VARCHAR(255) NULL,
    `received_phone` VARCHAR(50) NULL,
    `amount_received` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `total_amount` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `payment_status` VARCHAR(50) NULL DEFAULT 'pending',
    `total_invoice` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `total_amount_received` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `balance` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `payment_notes` TEXT NULL,
    `payment_step_status` BOOLEAN NULL DEFAULT false,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `salesquotation` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `company_id` INTEGER NOT NULL,
    `customer_id` INTEGER NOT NULL,
    `ref_no` VARCHAR(100) NULL,
    `manual_ref_no` VARCHAR(100) NULL,
    `quotation_no` VARCHAR(100) NOT NULL,
    `manual_quo_no` VARCHAR(100) NULL,
    `quotation_date` DATE NOT NULL,
    `valid_till` DATE NULL,
    `sub_total` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `tax_total` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `discount_total` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `grand_total` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `notes` TEXT NULL,
    `terms_conditions` TEXT NULL,
    `status` ENUM('draft', 'sent', 'accepted', 'rejected') NULL DEFAULT 'draft',
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `signature` VARCHAR(255) NULL,
    `photo` VARCHAR(255) NULL,
    `attachments` LONGTEXT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `salesquotation_items` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `quotation_id` INTEGER NOT NULL,
    `product_id` INTEGER NOT NULL,
    `item_name` VARCHAR(255) NOT NULL,
    `qty` DECIMAL(10, 2) NOT NULL,
    `rate` DECIMAL(15, 2) NOT NULL,
    `tax` DECIMAL(5, 2) NULL DEFAULT 0.00,
    `discount` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `amount` DECIMAL(15, 2) NOT NULL,

    INDEX `quotation_id`(`quotation_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `tax_entries` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `company_id` INTEGER NOT NULL,
    `type` VARCHAR(50) NOT NULL,
    `party` VARCHAR(150) NOT NULL,
    `pan` VARCHAR(20) NOT NULL,
    `amount` DECIMAL(12, 2) NOT NULL,
    `rate` DECIMAL(5, 2) NOT NULL,
    `tax_amount` DECIMAL(12, 2) NOT NULL,
    `entry_date` DATE NOT NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `company_id`(`company_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `transfer_items` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `transfer_id` INTEGER NOT NULL,
    `product_id` INTEGER NOT NULL,
    `source_warehouse_id` INTEGER NOT NULL,
    `qty` DECIMAL(10, 2) NOT NULL,
    `rate` DECIMAL(15, 2) NULL DEFAULT 0.00,
    `narration` VARCHAR(255) NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `product_id`(`product_id`),
    INDEX `source_warehouse_id`(`source_warehouse_id`),
    INDEX `transfer_id`(`transfer_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `transfers` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `company_id` INTEGER NOT NULL,
    `voucher_no` VARCHAR(50) NOT NULL,
    `manual_voucher_no` VARCHAR(50) NULL,
    `transfer_date` DATE NOT NULL,
    `destination_warehouse_id` INTEGER NOT NULL,
    `notes` TEXT NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `unit_details` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `company_id` INTEGER NULL,
    `uom_id` INTEGER NULL,
    `weight_per_unit` VARCHAR(255) NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `uoms` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `company_id` INTEGER NULL,
    `unit_name` VARCHAR(100) NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `voucher_attachments` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `voucher_id` INTEGER NOT NULL,
    `file_name` VARCHAR(255) NOT NULL,
    `file_type` VARCHAR(100) NOT NULL,
    `file_url` VARCHAR(255) NOT NULL,
    `attachment_type` VARCHAR(50) NOT NULL,

    INDEX `voucher_id`(`voucher_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `voucher_payments` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `voucher_id` INTEGER NOT NULL,
    `payment_mode` VARCHAR(50) NOT NULL,
    `payment_amount` DECIMAL(10, 2) NOT NULL,
    `payment_reference` VARCHAR(100) NULL,
    `payment_date` DATE NULL,

    INDEX `voucher_id`(`voucher_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `company_settings` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `company_name` VARCHAR(255) NULL,
    `email` VARCHAR(255) NULL,
    `phone_number` VARCHAR(50) NULL,
    `address` TEXT NULL,
    `country` ENUM('USA', 'India', 'UAE', 'France', 'Australia') NULL,
    `city` ENUM('NewYork', 'Mumbai', 'Dubai', 'Paris') NULL,
    `state` ENUM('Alaska', 'California', 'TamilNadu', 'Dubai') NULL,
    `postal_code` VARCHAR(20) NULL,
    `currency` ENUM('USD', 'EUR', 'GBP', 'AED', 'INR', 'SAR', 'JPY') NULL,
    `gstin` VARCHAR(20) NULL,
    `company_icon` VARCHAR(500) NULL,
    `favicon` VARCHAR(500) NULL,
    `company_logo` VARCHAR(500) NULL,
    `company_dark_logo` VARCHAR(500) NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `company_settings_company_name_idx`(`company_name`),
    INDEX `company_settings_email_idx`(`email`),
    INDEX `company_settings_gstin_idx`(`gstin`),
    INDEX `company_settings_country_idx`(`country`),
    INDEX `company_settings_city_idx`(`city`),
    INDEX `company_settings_state_idx`(`state`),
    INDEX `company_settings_currency_idx`(`currency`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `users` ADD CONSTRAINT `users_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `users` ADD CONSTRAINT `users_role_id_fkey` FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `accounts` ADD CONSTRAINT `accounts_subgroup_id_fkey` FOREIGN KEY (`subgroup_id`) REFERENCES `subgroups`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `voucher_items` ADD CONSTRAINT `voucher_items_ibfk_1` FOREIGN KEY (`voucher_id`) REFERENCES `vouchers`(`id`) ON DELETE CASCADE ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `sales_order_items` ADD CONSTRAINT `sales_order_items_ibfk_1` FOREIGN KEY (`sales_order_id`) REFERENCES `sales_orders`(`id`) ON DELETE CASCADE ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `adjustment_items` ADD CONSTRAINT `adjustment_items_ibfk_1` FOREIGN KEY (`adjustment_id`) REFERENCES `adjustments`(`id`) ON DELETE CASCADE ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `adjustments` ADD CONSTRAINT `adjustments_ibfk_1` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `companies` ADD CONSTRAINT `companies_ibfk_1` FOREIGN KEY (`plan_id`) REFERENCES `plans`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `company_users` ADD CONSTRAINT `company_users_ibfk_1` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `expensevoucher_items` ADD CONSTRAINT `fk_expensevoucher_items` FOREIGN KEY (`voucher_id`) REFERENCES `expensevouchers`(`id`) ON DELETE CASCADE ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `income_voucher_entries` ADD CONSTRAINT `income_voucher_entries_ibfk_1` FOREIGN KEY (`voucher_id`) REFERENCES `income_vouchers`(`id`) ON DELETE CASCADE ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `plan_modules` ADD CONSTRAINT `plan_modules_ibfk_1` FOREIGN KEY (`plan_id`) REFERENCES `plans`(`id`) ON DELETE CASCADE ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `plan_modules` ADD CONSTRAINT `plan_modules_ibfk_2` FOREIGN KEY (`module_id`) REFERENCES `modules`(`id`) ON DELETE CASCADE ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `salesorderitems` ADD CONSTRAINT `fk_salesOrderItems` FOREIGN KEY (`sales_order_id`) REFERENCES `salesorder`(`id`) ON DELETE CASCADE ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `salesorderquotationitems` ADD CONSTRAINT `fk_quotation_items` FOREIGN KEY (`quotation_id`) REFERENCES `salesorderquotation`(`quotation_id`) ON DELETE CASCADE ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `salesquotation_items` ADD CONSTRAINT `salesquotation_items_ibfk_1` FOREIGN KEY (`quotation_id`) REFERENCES `salesquotation`(`id`) ON DELETE CASCADE ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `tax_entries` ADD CONSTRAINT `tax_entries_ibfk_1` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `transfer_items` ADD CONSTRAINT `transfer_items_ibfk_1` FOREIGN KEY (`transfer_id`) REFERENCES `transfers`(`id`) ON DELETE CASCADE ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `transfer_items` ADD CONSTRAINT `transfer_items_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `transfer_items` ADD CONSTRAINT `transfer_items_ibfk_3` FOREIGN KEY (`source_warehouse_id`) REFERENCES `warehouses`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `voucher_attachments` ADD CONSTRAINT `voucher_attachments_ibfk_1` FOREIGN KEY (`voucher_id`) REFERENCES `vouchers`(`id`) ON DELETE CASCADE ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `voucher_payments` ADD CONSTRAINT `voucher_payments_ibfk_1` FOREIGN KEY (`voucher_id`) REFERENCES `vouchers`(`id`) ON DELETE CASCADE ON UPDATE RESTRICT;
