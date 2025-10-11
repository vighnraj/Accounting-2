import { PrismaClient } from "@prisma/client";
import { faker } from '@faker-js/faker';

// Instantiate a single Prisma client.  This will be used for all writes.
const prisma = new PrismaClient();

/*
 * Seed the database with a large amount of realistic dummy data.
 *
 * This script follows the same structure as the user's original seeder
 * but fixes a number of issues that prevented it from running cleanly:
 *
 *   1. The `roles.general_permissions` column in MySQL has a CHECK
 *      constraint requiring valid JSON.  We now seed it with a valid
 *      JSON string (an empty array) rather than arbitrary lorem text.
 *   2. Primary keys that are defined with `@default(autoincrement())`
 *      are no longer manually assigned.  In particular, the
 *      `salesorderquotation.quotation_id` and
 *      `salesorderquotationitems.item_id` fields are omitted so the
 *      database can auto‑increment them.  Likewise, when inserting
 *      sales order items for the full `salesorders` table, we first
 *      collect all created sales orders and reference those IDs.
 *   3. Foreign key references are always drawn from entities that have
 *      actually been created in this seeding run.  For example,
 *      `sales_order_id` on sales order items references an entry in
 *      the `salesOrders` array rather than an arbitrary random
 *      integer.
 *
 * To run this script:
 *
 *   1. Ensure you have installed `@faker-js/faker` in your project
 *      (`npm install @faker-js/faker`).
 *   2. Make sure your `.env` file contains a valid `DATABASE_URL` for
 *      your MySQL server.
 *   3. Run `npx prisma db seed` (or `npx prisma db seed --preview-feature`
 *      if you are on Prisma v5) from the project root.
 */

async function main() {
  console.log('Start seeding...');

  /*
   * Platform users
   *
   * Create a handful of administrative users for the application
   * platform.  These users live in the `platform_users` table and
   * represent system‑level accounts rather than company accounts.
   */
  const platformUsers = [];
  for (let i = 0; i < 5; i++) {
    const platformUser = await prisma.platform_users.create({
      data: {
        name: faker.person.fullName(),
        email: faker.internet.email(),
        password_hash: faker.internet.password(),
        role: faker.helpers.arrayElement(['SUPER_ADMIN', 'ADMIN', 'STAFF']),
        status: faker.helpers.arrayElement(['ACTIVE', 'INACTIVE']),
      },
    });
    platformUsers.push(platformUser);
  }

  /*
   * Role types
   *
   * These represent high‑level categories for roles.
   */
  const roleTypes = [];
  for (let i = 0; i < 5; i++) {
    const roleType = await prisma.role_types.create({
      data: {
        type_name: faker.lorem.words(2),
      },
    });
    roleTypes.push(roleType);
  }

  /*
   * Roles
   *
   * Each role belongs to a role type and contains a JSON array of
   * permissions.  The `general_permissions` column is validated by
   * MySQL to contain valid JSON, so we seed it with an empty JSON
   * array to satisfy the constraint.  Use JSON.stringify([]) to
   * generate a proper JSON string.
   */
  const roles = [];
  for (let i = 0; i < 10; i++) {
    const role = await prisma.roles.create({
      data: {
        role_name: faker.lorem.words(2),
        role_type_id: faker.helpers.arrayElement(roleTypes).id,
        general_permissions: JSON.stringify([]),
      },
    });
    roles.push(role);
  }

  /*
   * Role module permissions
   *
   * Assign a random set of CRUD permissions per module to each role.
   */
  for (let i = 0; i < 20; i++) {
    await prisma.role_module_permissions.create({
      data: {
        role_id: faker.helpers.arrayElement(roles).id,
        module_name: faker.lorem.words(2),
        can_create: faker.helpers.arrayElement(['Yes', 'No']),
        can_view: faker.helpers.arrayElement(['Yes', 'No']),
        can_update: faker.helpers.arrayElement(['Yes', 'No']),
        can_delete: faker.helpers.arrayElement(['Yes', 'No']),
        full_access: faker.helpers.arrayElement(['Yes', 'No']),
      },
    });
  }

  /*
   * Plans
   *
   * Different subscription plans that a company can choose.
   */
  const plans = [];
  for (let i = 0; i < 5; i++) {
    const plan = await prisma.plans.create({
      data: {
        name: faker.lorem.words(2),
        base_price: parseFloat(faker.finance.amount({ min: 10, max: 100, dec: 2 })),
        currency: faker.helpers.arrayElement(['USD', 'EUR', 'GBP']),
        invoice_limit: faker.number.int({ min: 10, max: 100 }),
        additional_invoice_price: parseFloat(faker.finance.amount({ min: 1, max: 10, dec: 2 })),
        user_limit: faker.number.int({ min: 1, max: 10 }),
        storage_capacity_gb: faker.number.int({ min: 5, max: 50 }),
        billing_cycle: faker.helpers.arrayElement(['Monthly', 'Quarterly', 'Yearly']),
        status: faker.helpers.arrayElement(['Active', 'Inactive']),
        description: faker.lorem.sentences(2),
      },
    });
    plans.push(plan);
  }

  /*
   * Modules
   *
   * Top‑level modules in the application.  Each module has a unique
   * key and a human‑readable label.
   */
  const modules = [];
  for (let i = 0; i < 10; i++) {
    const module = await prisma.modules.create({
      data: {
        key: faker.lorem.slug(2),
        label: faker.lorem.words(2),
      },
    });
    modules.push(module);
  }

  /*
   * Plan modules
   *
   * Attach a subset of modules to each plan.  The (plan_id, module_id)
   * pair is the primary key, so ensure no duplicates are created.
   */
  const usedPlanModulePairs = new Set();
  for (let i = 0; i < 20; i++) {
    let planId, moduleId, key;
    // generate unique (plan_id, module_id) combinations
    do {
      const plan = faker.helpers.arrayElement(plans);
      const mod = faker.helpers.arrayElement(modules);
      planId = plan.id;
      moduleId = mod.id;
      key = `${planId}-${moduleId}`;
    } while (usedPlanModulePairs.has(key));
    usedPlanModulePairs.add(key);
    await prisma.plan_modules.create({
      data: {
        plan_id: planId,
        module_id: moduleId,
        module_price: parseFloat(faker.finance.amount({ min: 1, max: 20, dec: 2 })),
      },
    });
  }

  /*
   * Companies
   *
   * Each company subscribes to a plan.  The password_hash can be
   * anything since this is demo data.
   */
  const companies = [];
  for (let i = 0; i < 10; i++) {
    const company = await prisma.companies.create({
      data: {
        name: faker.company.name(),
        email: faker.internet.email(),
        password_hash: faker.internet.password(),
        start_date: faker.date.past(),
        expire_date: faker.date.future(),
        plan_id: faker.helpers.arrayElement(plans).id,
        plan_type: faker.lorem.words(2),
        status: faker.helpers.arrayElement(['Active', 'Inactive']),
        logo_url: faker.internet.url(),
      },
    });
    companies.push(company);
  }

  /*
   * Company users
   *
   * Users tied to a specific company (distinct from platform users).
   */
  const companyUsers = [];
  for (let i = 0; i < 20; i++) {
    const companyUser = await prisma.company_users.create({
      data: {
        company_id: faker.helpers.arrayElement(companies).id,
        name: faker.person.fullName(),
        email: faker.internet.email(),
        password_hash: faker.internet.password(),
        role: faker.lorem.words(2),
        status: faker.helpers.arrayElement(['Active', 'Inactive']),
      },
    });
    companyUsers.push(companyUser);
  }

  /*
   * Users
   *
   * The application’s end users.  Each user is tied to a company and
   * optionally a role (for RBAC).  Use a realistic phone number
   * format.  Avoid strings longer than the column length.
   */
  const users = [];
  for (let i = 0; i < 30; i++) {
    const user = await prisma.users.create({
      data: {
        company_id: faker.helpers.arrayElement(companies).id,
        role: faker.lorem.words(2),
        name: faker.person.fullName(),
        phone: `+${faker.number.int({ min: 1000000000, max: 9999999999 })}`,
        email: faker.internet.email(),
        role_id: faker.helpers.arrayElement(roles).id,
        status: faker.lorem.word(),
        password: faker.internet.password(),
        image: faker.internet.url(),
      },
    });
    users.push(user);
  }

  /*
   * Categories
   */
  const categories = [];
  for (let i = 0; i < 10; i++) {
    const category = await prisma.categories.create({
      data: {
        name: faker.lorem.words(2),
      },
    });
    categories.push(category);
  }

  /*
   * Item categories
   *
   * The categories that products belong to.  Company‑specific.
   */
  const itemCategories = [];
  for (let i = 0; i < 10; i++) {
    const itemCategory = await prisma.item_category.create({
      data: {
        company_id: faker.helpers.arrayElement(companies).id,
        item_category_name: faker.lorem.words(2),
      },
    });
    itemCategories.push(itemCategory);
  }

  /*
   * Warehouses
   *
   * Physical locations where stock is stored.
   */
  const warehouses = [];
  for (let i = 0; i < 10; i++) {
    const warehouse = await prisma.warehouses.create({
      data: {
        company_id: faker.helpers.arrayElement(companies).id,
        warehouse_name: faker.lorem.words(2),
        location: faker.location.streetAddress(),
      },
    });
    warehouses.push(warehouse);
  }

  /*
   * UOMs (units of measure)
   */
  const uoms = [];
  for (let i = 0; i < 10; i++) {
    const uom = await prisma.uoms.create({
      data: {
        company_id: faker.helpers.arrayElement(companies).id,
        unit_name: faker.helpers.arrayElement(['kg', 'pcs', 'ltr', 'mtr', 'box', 'dozen']),
      },
    });
    uoms.push(uom);
  }

  /*
   * Unit details
   */
  for (let i = 0; i < 10; i++) {
    await prisma.unit_details.create({
      data: {
        company_id: faker.helpers.arrayElement(companies).id,
        uom_id: faker.helpers.arrayElement(uoms).id,
        weight_per_unit: faker.string.numeric(5),
      },
    });
  }

  /*
   * Subgroups
   *
   * Groups under top‑level categories.  Each has many accounts.
   */
  const subgroups = [];
  for (let i = 0; i < 10; i++) {
    const subgroup = await prisma.subgroups.create({
      data: {
        category_id: faker.helpers.arrayElement(categories).id,
        name: faker.lorem.words(2),
      },
    });
    subgroups.push(subgroup);
  }

  /*
   * Accounts
   *
   * Ledger accounts within subgroups.  Each may have optional bank
   * details attached.
   */
  const accounts = [];
  for (let i = 0; i < 30; i++) {
    /*
     * When inserting accounts we omit the `has_bank_details` field
     * entirely so that MySQL applies its default.  Due to an
     * existing schema mismatch in some environments, the database
     * may store booleans as strings ('0'/'1'), which Prisma cannot
     * coerce back to native Booleans when reading the full record.
     * To avoid this conversion error we use `select` to fetch only
     * the id of the newly created account.  We don’t need the
     * remaining fields for seeding purposes—only the id is used to
     * link vouchers and other records.
     */
    const account = await prisma.accounts.create({
      data: {
        company_id: faker.helpers.arrayElement(companies).id,
        subgroup_id: faker.helpers.arrayElement(subgroups).id,
        account_name: faker.lorem.words(2),
        account_number: faker.finance.accountNumber(),
        ifsc_code: faker.finance.iban().substring(0, 11),
        bank_name_branch: faker.lorem.words(3),
      },
      select: { id: true },
    });
    accounts.push(account);
  }

  /*
   * Customers
   *
   * Entities that buy from the company.  Many fields use faker’s
   * location API for realistic addresses.
   */
  const customers = [];
  for (let i = 0; i < 30; i++) {
    const customer = await prisma.customers.create({
      data: {
        company_id: faker.helpers.arrayElement(companies).id,
        name_english: faker.person.fullName(),
        name_arabic: faker.person.fullName(),
        company_name: faker.company.name(),
        google_location: faker.location.streetAddress(),
        id_card_image: faker.internet.url(),
        image: faker.internet.url(),
        account_type: faker.lorem.words(2),
        balance_type: faker.lorem.words(2),
        account_name: faker.lorem.words(2),
        account_balance: parseFloat(faker.finance.amount({ min: 100, max: 1000, dec: 2 })),
        creation_date: faker.date.past().toISOString().split('T')[0],
        bank_account_number: faker.finance.accountNumber(),
        bank_ifsc: faker.finance.iban().substring(0, 11),
        bank_name_branch: faker.lorem.words(3),
        country: faker.location.country(),
        state: faker.location.state(),
        pincode: faker.location.zipCode(),
        address: faker.location.streetAddress(),
        state_code: faker.location.state({ abbreviated: true }),
        shipping_address: faker.location.streetAddress(),
        phone: `+${faker.number.int({ min: 1000000000, max: 9999999999 })}`,
        email: faker.internet.email(),
        credit_period: faker.number.int({ min: 0, max: 30 }),
        gstin: faker.string.alphanumeric(15),
        enable_gst: faker.helpers.arrayElement(['Yes', 'No']),
      },
    });
    customers.push(customer);
  }

  /*
   * Vendors
   *
   * Entities that sell to the company.
   */
  const vendors = [];
  for (let i = 0; i < 30; i++) {
    const vendor = await prisma.vendors.create({
      data: {
        company_id: faker.helpers.arrayElement(companies).id,
        name_english: faker.person.fullName(),
        name_arabic: faker.person.fullName(),
        company_name: faker.company.name(),
        google_location: faker.location.streetAddress(),
        id_card_image: faker.internet.url(),
        image: faker.internet.url(),
        account_type: faker.lorem.words(2),
        balance_type: faker.lorem.words(2),
        account_name: faker.lorem.words(2),
        account_balance: parseFloat(faker.finance.amount({ min: 100, max: 1000, dec: 2 })),
        creation_date: faker.date.past().toISOString().split('T')[0],
        bank_account_number: faker.finance.accountNumber(),
        bank_ifsc: faker.finance.iban().substring(0, 11),
        bank_name_branch: faker.lorem.words(3),
        country: faker.location.country(),
        state: faker.location.state(),
        pincode: faker.location.zipCode(),
        address: faker.location.streetAddress(),
        state_code: faker.location.state({ abbreviated: true }),
        shipping_address: faker.location.streetAddress(),
        phone: `+${faker.number.int({ min: 1000000000, max: 9999999999 })}`,
        email: faker.internet.email(),
        credit_period: faker.number.int({ min: 0, max: 30 }),
        enable_gst: faker.helpers.arrayElement(['Yes', 'No']),
        gstin: faker.string.alphanumeric(15),
      },
    });
    vendors.push(vendor);
  }

  /*
   * Products
   */
  const products = [];
  for (let i = 0; i < 50; i++) {
    const product = await prisma.products.create({
      data: {
        company_id: faker.helpers.arrayElement(companies).id,
        warehouse_id: faker.helpers.arrayElement(warehouses).id,
        item_category_id: faker.helpers.arrayElement(itemCategories).id,
        item_name: faker.commerce.productName(),
        hsn: faker.string.alphanumeric(6),
        barcode: faker.string.alphanumeric(12),
        sku: faker.string.alphanumeric(8),
        description: faker.lorem.sentences(2),
        initial_qty: faker.number.int({ min: 10, max: 100 }),
        min_order_qty: faker.number.int({ min: 1, max: 10 }),
        as_of_date: faker.date.past().toISOString().split('T')[0],
        initial_cost: parseFloat(faker.finance.amount({ min: 10, max: 100, dec: 2 })),
        sale_price: parseFloat(faker.finance.amount({ min: 15, max: 150, dec: 2 })),
        purchase_price: parseFloat(faker.finance.amount({ min: 10, max: 100, dec: 2 })),
        discount: parseFloat(faker.finance.amount({ min: 0, max: 10, dec: 2 })),
        tax_account: faker.lorem.words(2),
        remarks: faker.lorem.sentences(1),
        image: faker.internet.url(),
      },
    });
    products.push(product);
  }

  /*
   * Services
   */
  for (let i = 0; i < 20; i++) {
    await prisma.services.create({
      data: {
        company_id: faker.helpers.arrayElement(companies).id,
        service_name: faker.lorem.words(2),
        sku: faker.string.alphanumeric(8),
        description: faker.lorem.sentences(2),
        uom: faker.helpers.arrayElement(['kg', 'pcs', 'ltr', 'mtr']),
        price: parseFloat(faker.finance.amount({ min: 50, max: 500, dec: 2 })),
        tax_percent: parseFloat(faker.finance.amount({ min: 0, max: 20, dec: 2 })),
        allow_in_invoice: faker.helpers.arrayElement(['Yes', 'No']),
        remarks: faker.lorem.sentences(1),
      },
    });
  }

  /*
   * Vouchers
   */
  const vouchers = [];
  for (let i = 0; i < 50; i++) {
    const voucher = await prisma.vouchers.create({
      data: {
        company_id: faker.helpers.arrayElement(companies).id,
        voucher_type: faker.helpers.arrayElement(['Sales', 'Purchase', 'Payment', 'Receipt', 'Journal', 'Contra']),
        voucher_number: faker.string.alphanumeric(10),
        date: faker.date.past(),
        from_name: faker.person.fullName(),
        from_email: faker.internet.email(),
        from_phone: `+${faker.number.int({ min: 1000000000, max: 9999999999 })}`,
        from_address: faker.location.streetAddress(),
        notes: faker.lorem.sentences(2),
        logo_url: faker.internet.url(),
        signature_url: faker.internet.url(),
        status: faker.helpers.arrayElement(['Pending', 'Approved', 'Rejected']),
        to_name: faker.person.fullName(),
        transfer_amount: faker.number.int({ min: 100, max: 1000 }),
        from_account: faker.helpers.arrayElement(accounts).id,
        to_account: faker.helpers.arrayElement(accounts).id,
        customer_id: faker.helpers.arrayElement(customers).id,
        vendor_id: faker.helpers.arrayElement(vendors).id,
        manual_voucher_no: faker.string.alphanumeric(10),
      },
    });
    vouchers.push(voucher);
  }

  /*
   * Voucher items
   */
  for (let i = 0; i < 100; i++) {
    await prisma.voucher_items.create({
      data: {
        voucher_id: faker.helpers.arrayElement(vouchers).id,
        item_name: faker.commerce.productName(),
        description: faker.lorem.sentences(1),
        hsn_code: faker.string.alphanumeric(6),
        quantity: parseFloat(faker.finance.amount({ min: 1, max: 10, dec: 2 })),
        rate: parseFloat(faker.finance.amount({ min: 10, max: 100, dec: 2 })),
        amount: parseFloat(faker.finance.amount({ min: 10, max: 200, dec: 2 })),
        tax_type: faker.helpers.arrayElement(['GST', 'VAT', 'None']),
        tax_rate: parseFloat(faker.finance.amount({ min: 0, max: 20, dec: 2 })),
        tax_amount: parseFloat(faker.finance.amount({ min: 0, max: 20, dec: 2 })),
      },
    });
  }

  /*
   * Voucher attachments
   */
  for (let i = 0; i < 50; i++) {
    await prisma.voucher_attachments.create({
      data: {
        voucher_id: faker.helpers.arrayElement(vouchers).id,
        file_name: faker.system.fileName(),
        file_type: faker.system.mimeType(),
        file_url: faker.internet.url(),
        attachment_type: faker.helpers.arrayElement(['Document', 'Image', 'PDF']),
      },
    });
  }

  /*
   * Voucher payments
   */
  for (let i = 0; i < 50; i++) {
    await prisma.voucher_payments.create({
      data: {
        voucher_id: faker.helpers.arrayElement(vouchers).id,
        payment_mode: faker.helpers.arrayElement(['Cash', 'Card', 'Bank Transfer', 'Cheque']),
        payment_amount: parseFloat(faker.finance.amount({ min: 10, max: 500, dec: 2 })),
        payment_reference: faker.string.alphanumeric(10),
        payment_date: faker.date.past(),
      },
    });
  }

  /*
   * Transactions
   */
  for (let i = 0; i < 100; i++) {
    await prisma.transactions.create({
      data: {
        date: faker.date.past().toISOString().split('T')[0],
        company_id: faker.helpers.arrayElement(companies).id,
        transaction_id: faker.string.alphanumeric(10),
        balance_type: faker.helpers.arrayElement(['Receive', 'Pay']),
        voucher_type: faker.helpers.arrayElement(['Sales', 'Purchase', 'Payment', 'Receipt']),
        voucher_no: faker.string.alphanumeric(10),
        amount: parseFloat(faker.finance.amount({ min: 10, max: 1000, dec: 2 })),
        from_type: faker.helpers.arrayElement(['Customer', 'Vendor', 'Bank']),
        from_id: faker.helpers.arrayElement([...customers, ...vendors, ...accounts]).id,
        account_type: faker.helpers.arrayElement(['Customer', 'Vendor', 'Bank']),
        note: faker.lorem.sentences(1),
      },
    });
  }

  /*
   * Adjustments
   */
  const adjustments = [];
  for (let i = 0; i < 20; i++) {
    const adjustment = await prisma.adjustments.create({
      data: {
        company_id: faker.helpers.arrayElement(companies).id,
        voucher_no: faker.string.alphanumeric(10),
        manual_voucher_no: faker.string.alphanumeric(10),
        adjustment_type: faker.helpers.arrayElement(['add', 'remove', 'adjust']),
        adjustment_date: faker.date.past(),
        notes: faker.lorem.sentences(1),
      },
    });
    adjustments.push(adjustment);
  }

  /*
   * Adjustment items
   */
  for (let i = 0; i < 40; i++) {
    await prisma.adjustment_items.create({
      data: {
        adjustment_id: faker.helpers.arrayElement(adjustments).id,
        product_id: faker.helpers.arrayElement(products).id,
        warehouse_id: faker.helpers.arrayElement(warehouses).id,
        quantity: parseFloat(faker.finance.amount({ min: 1, max: 10, dec: 2 })),
        rate: parseFloat(faker.finance.amount({ min: 10, max: 100, dec: 2 })),
        narration: faker.lorem.sentences(1),
      },
    });
  }

  /*
   * Transfers
   */
  const transfers = [];
  for (let i = 0; i < 20; i++) {
    const transfer = await prisma.transfers.create({
      data: {
        company_id: faker.helpers.arrayElement(companies).id,
        voucher_no: faker.string.alphanumeric(10),
        manual_voucher_no: faker.string.alphanumeric(10),
        transfer_date: faker.date.past(),
        destination_warehouse_id: faker.helpers.arrayElement(warehouses).id,
        notes: faker.lorem.sentences(1),
      },
    });
    transfers.push(transfer);
  }

  /*
   * Transfer items
   */
  for (let i = 0; i < 40; i++) {
    await prisma.transfer_items.create({
      data: {
        transfer_id: faker.helpers.arrayElement(transfers).id,
        product_id: faker.helpers.arrayElement(products).id,
        source_warehouse_id: faker.helpers.arrayElement(warehouses).id,
        qty: parseFloat(faker.finance.amount({ min: 1, max: 10, dec: 2 })),
        rate: parseFloat(faker.finance.amount({ min: 10, max: 100, dec: 2 })),
        narration: faker.lorem.sentences(1),
      },
    });
  }

  /*
   * Expense vouchers
   */
  const expenseVouchers = [];
  for (let i = 0; i < 20; i++) {
    const expenseVoucher = await prisma.expensevouchers.create({
      data: {
        company_id: faker.helpers.arrayElement(companies).id,
        auto_receipt_no: faker.string.alphanumeric(10),
        manual_receipt_no: faker.string.alphanumeric(10),
        voucher_date: faker.date.past(),
        paid_from_account_id: faker.helpers.arrayElement(accounts).id,
        narration: faker.lorem.sentences(1),
        total_amount: parseFloat(faker.finance.amount({ min: 100, max: 1000, dec: 2 })),
      },
    });
    expenseVouchers.push(expenseVoucher);
  }

  /*
   * Expense voucher items
   */
  for (let i = 0; i < 40; i++) {
    await prisma.expensevoucher_items.create({
      data: {
        voucher_id: faker.helpers.arrayElement(expenseVouchers).id,
        account_name: faker.lorem.words(2),
        vendor_id: faker.helpers.arrayElement(vendors).id,
        amount: parseFloat(faker.finance.amount({ min: 10, max: 100, dec: 2 })),
        narration: faker.lorem.sentences(1),
      },
    });
  }

  /*
   * Income vouchers
   */
  const incomeVouchers = [];
  for (let i = 0; i < 20; i++) {
    const incomeVoucher = await prisma.income_vouchers.create({
      data: {
        company_id: faker.helpers.arrayElement(companies).id,
        auto_receipt_no: faker.string.alphanumeric(10),
        manual_receipt_no: faker.string.alphanumeric(10),
        voucher_date: faker.date.past(),
        deposited_to: faker.helpers.arrayElement(['Cash', 'Bank', 'Account']),
        received_from: faker.helpers.arrayElement(customers).id,
        total_amount: parseFloat(faker.finance.amount({ min: 100, max: 1000, dec: 2 })),
        narration: faker.lorem.sentences(1),
        status: faker.helpers.arrayElement(['pending', 'approved', 'rejected']),
      },
    });
    incomeVouchers.push(incomeVoucher);
  }

  /*
   * Income voucher entries
   */
  for (let i = 0; i < 40; i++) {
    await prisma.income_voucher_entries.create({
      data: {
        voucher_id: faker.helpers.arrayElement(incomeVouchers).id,
        income_account: faker.lorem.words(2),
        amount: parseFloat(faker.finance.amount({ min: 10, max: 100, dec: 2 })),
        row_narration: faker.lorem.sentences(1),
      },
    });
  }

  /*
   * Sales quotations
   */
  const salesQuotations = [];
  for (let i = 0; i < 20; i++) {
    const salesQuotation = await prisma.salesquotation.create({
      data: {
        company_id: faker.helpers.arrayElement(companies).id,
        customer_id: faker.helpers.arrayElement(customers).id,
        ref_no: faker.string.alphanumeric(10),
        manual_ref_no: faker.string.alphanumeric(10),
        quotation_no: faker.string.alphanumeric(10),
        manual_quo_no: faker.string.alphanumeric(10),
        quotation_date: faker.date.past(),
        valid_till: faker.date.future(),
        sub_total: parseFloat(faker.finance.amount({ min: 100, max: 1000, dec: 2 })),
        tax_total: parseFloat(faker.finance.amount({ min: 10, max: 100, dec: 2 })),
        discount_total: parseFloat(faker.finance.amount({ min: 0, max: 50, dec: 2 })),
        grand_total: parseFloat(faker.finance.amount({ min: 100, max: 1000, dec: 2 })),
        notes: faker.lorem.sentences(1),
        terms_conditions: faker.lorem.sentences(1),
        status: faker.helpers.arrayElement(['draft', 'sent', 'accepted', 'rejected']),
        signature: faker.internet.url(),
        photo: faker.internet.url(),
        /*
         * The attachments column on salesquotation has a CHECK constraint
         * requiring valid JSON.  Use an empty JSON array to satisfy
         * the constraint rather than random text.
         */
        attachments: JSON.stringify([]),
      },
    });
    salesQuotations.push(salesQuotation);
  }

  /*
   * Sales quotation items
   */
  for (let i = 0; i < 40; i++) {
    await prisma.salesquotation_items.create({
      data: {
        quotation_id: faker.helpers.arrayElement(salesQuotations).id,
        product_id: faker.helpers.arrayElement(products).id,
        item_name: faker.commerce.productName(),
        qty: parseFloat(faker.finance.amount({ min: 1, max: 10, dec: 2 })),
        rate: parseFloat(faker.finance.amount({ min: 10, max: 100, dec: 2 })),
        tax: parseFloat(faker.finance.amount({ min: 0, max: 20, dec: 2 })),
        discount: parseFloat(faker.finance.amount({ min: 0, max: 10, dec: 2 })),
        amount: parseFloat(faker.finance.amount({ min: 10, max: 200, dec: 2 })),
      },
    });
  }

  /*
   * Sales orders (short)
   *
   * These correspond to the `sales_orders` model.  We store the
   * created orders in the salesOrders array so that order items can
   * reference them.
   */
  const salesOrders = [];
  for (let i = 0; i < 20; i++) {
    const salesOrder = await prisma.sales_orders.create({
      data: {
        company_id: faker.helpers.arrayElement(companies).id,
        quotation_id: faker.helpers.arrayElement(salesQuotations).id,
        customer_id: faker.helpers.arrayElement(customers).id,
        ref_no: faker.string.alphanumeric(10),
        manual_ref_no: faker.string.alphanumeric(10),
        so_no: faker.string.alphanumeric(10),
        manual_quo_no: faker.string.alphanumeric(10),
        quotation_no: faker.string.alphanumeric(10),
        order_date: faker.date.past(),
        notes: faker.lorem.sentences(1),
        terms_conditions: faker.lorem.sentences(1),
        status: faker.helpers.arrayElement(['draft', 'confirmed', 'shipped', 'delivered']),
        sub_total: parseFloat(faker.finance.amount({ min: 100, max: 1000, dec: 2 })),
        tax_total: parseFloat(faker.finance.amount({ min: 10, max: 100, dec: 2 })),
        discount_total: parseFloat(faker.finance.amount({ min: 0, max: 50, dec: 2 })),
        grand_total: parseFloat(faker.finance.amount({ min: 100, max: 1000, dec: 2 })),
      },
    });
    salesOrders.push(salesOrder);
  }

  /*
   * Sales order items (short)
   */
  for (let i = 0; i < 40; i++) {
    await prisma.sales_order_items.create({
      data: {
        sales_order_id: faker.helpers.arrayElement(salesOrders).id,
        product_id: faker.helpers.arrayElement(products).id,
        item_name: faker.commerce.productName(),
        qty: parseFloat(faker.finance.amount({ min: 1, max: 10, dec: 2 })),
        rate: parseFloat(faker.finance.amount({ min: 10, max: 100, dec: 2 })),
        tax_percent: parseFloat(faker.finance.amount({ min: 0, max: 20, dec: 2 })),
        discount: parseFloat(faker.finance.amount({ min: 0, max: 10, dec: 2 })),
        amount: parseFloat(faker.finance.amount({ min: 10, max: 200, dec: 2 })),
      },
    });
  }

  /*
   * Sales order quotation (full)
   *
   * This corresponds to the `salesorderquotation` model.  We do not
   * manually set the primary key `quotation_id`; Prisma will let
   * MySQL auto‑increment it.  The created records are stored so that
   * items can reference them later.
   */
  const salesOrderQuotations = [];
  for (let i = 0; i < 20; i++) {
    const soq = await prisma.salesorderquotation.create({
      data: {
        company_id: faker.helpers.arrayElement(companies).id,
        customer_name: faker.person.fullName(),
        customer_address: faker.location.streetAddress(),
        customer_email: faker.internet.email(),
        customer_phone: `+${faker.number.int({ min: 1000000000, max: 9999999999 })}`,
        ref_no: faker.string.alphanumeric(10),
        customer_ref: faker.string.alphanumeric(10),
        quotation_no: faker.string.alphanumeric(10),
        manual_quo_no: faker.string.alphanumeric(10),
        quotation_date: faker.date.past(),
        valid_till: faker.date.future(),
        subtotal: parseFloat(faker.finance.amount({ min: 100, max: 1000, dec: 2 })),
        tax: parseFloat(faker.finance.amount({ min: 10, max: 100, dec: 2 })),
        discount: parseFloat(faker.finance.amount({ min: 0, max: 50, dec: 2 })),
        total: parseFloat(faker.finance.amount({ min: 100, max: 1000, dec: 2 })),
        bank_name: faker.company.name(),
        account_no: faker.finance.accountNumber(),
        account_holder: faker.person.fullName(),
        ifsc_code: faker.finance.iban().substring(0, 11),
        notes: faker.lorem.sentences(1),
        terms: faker.lorem.sentences(1),
        signature_url: faker.internet.url(),
        photo_url: faker.internet.url(),
        attachment_url: faker.internet.url(),
        logo_url: faker.internet.url(),
        status: faker.helpers.arrayElement(['Draft', 'Final']),
      },
    });
    salesOrderQuotations.push(soq);
  }

  /*
   * Sales order quotation items (full)
   *
   * Again, do not set the primary key `item_id`; MySQL will auto‑
   * increment it.  Use the quotation IDs from the previously
   * inserted sales order quotations.
   */
  for (let i = 0; i < 40; i++) {
    const selected = faker.helpers.arrayElement(salesOrderQuotations);
    await prisma.salesorderquotationitems.create({
      data: {
        quotation_id: selected.quotation_id,
        item_name: faker.commerce.productName(),
        qty: parseFloat(faker.finance.amount({ min: 1, max: 10, dec: 2 })),
        rate: parseFloat(faker.finance.amount({ min: 10, max: 100, dec: 2 })),
        tax_percent: parseFloat(faker.finance.amount({ min: 0, max: 20, dec: 2 })),
        discount: parseFloat(faker.finance.amount({ min: 0, max: 10, dec: 2 })),
        amount: parseFloat(faker.finance.amount({ min: 10, max: 200, dec: 2 })),
      },
    });
  }

  /*
   * Sales orders (full)
   *
   * Insert the full set of fields into the `salesorders` model.  We
   * capture each created record in the salesOrdersFull array to
   * reference later when seeding salesorderitems.
   */
  const salesOrdersFull = [];
  for (let i = 0; i < 20; i++) {
    const sof = await prisma.salesorders.create({
      data: {
        company_id: faker.helpers.arrayElement(companies).id,
        company_name: faker.company.name(),
        company_address: faker.location.streetAddress(),
        company_email: faker.internet.email(),
        company_phone: `+${faker.number.int({ min: 1000000000, max: 9999999999 })}`,
        customer_address: faker.location.streetAddress(),
        customer_email: faker.internet.email(),
        customer_phone: `+${faker.number.int({ min: 1000000000, max: 9999999999 })}`,
        quotation_no: faker.string.alphanumeric(10),
        manual_qua_no: faker.string.alphanumeric(10),
        quotation_date: faker.date.past(),
        valid_till: faker.date.future(),
        /*
         * The items column on salesorders has a CHECK constraint
         * requiring valid JSON.  Use an empty JSON array rather than
         * random text to satisfy the constraint.
         */
        items: JSON.stringify([]),
        sub_total: parseFloat(faker.finance.amount({ min: 100, max: 1000, dec: 2 })),
        tax: parseFloat(faker.finance.amount({ min: 10, max: 100, dec: 2 })),
        discount: parseFloat(faker.finance.amount({ min: 0, max: 50, dec: 2 })),
        total: parseFloat(faker.finance.amount({ min: 100, max: 1000, dec: 2 })),
        bank_details: faker.lorem.sentences(2),
        notes: faker.lorem.sentences(1),
        terms_and_condition: faker.lorem.sentences(1),
        signature_url: faker.internet.url(),
        photo_url: faker.internet.url(),
        attach_file_url: faker.internet.url(),
        logo_url: faker.internet.url(),
        quotation_status: faker.datatype.boolean(),
        so_no: faker.string.alphanumeric(10),
        manual_so: faker.string.alphanumeric(10),
        bill_to_attention_name: faker.person.fullName(),
        bill_to_comp_name: faker.company.name(),
        bill_to_comp_address: faker.location.streetAddress(),
        bill_to_comp_phone: `+${faker.number.int({ min: 1000000000, max: 9999999999 })}`,
        bill_to_comp_email: faker.internet.email(),
        ship_to_attention_name: faker.person.fullName(),
        ship_to_comp_name: faker.company.name(),
        ship_to_comp_address: faker.location.streetAddress(),
        ship_to_comp_phone: `+${faker.number.int({ min: 1000000000, max: 9999999999 })}`,
        ship_to_comp_email: faker.internet.email(),
        sales_status: faker.datatype.boolean(),
        challan_no: faker.string.alphanumeric(10),
        manual_dc_no: faker.string.alphanumeric(10),
        driver_details: faker.lorem.sentences(1),
        delivery_challan_status: faker.datatype.boolean(),
        invoice_no: faker.string.alphanumeric(10),
        manual_invoice_no: faker.string.alphanumeric(10),
        bill_to_cust_name: faker.person.fullName(),
        bill_to_cust_addr: faker.location.streetAddress(),
        bill_to_cust_email: faker.internet.email(),
        bill_to_cust_phone: `+${faker.number.int({ min: 1000000000, max: 9999999999 })}`,
        ship_to_cust_name: faker.person.fullName(),
        ship_to_cust_addr: faker.location.streetAddress(),
        ship_to_cust_email: faker.internet.email(),
        ship_to_cust_phone: `+${faker.number.int({ min: 1000000000, max: 9999999999 })}`,
        invoice_status: faker.datatype.boolean(),
        payment_no: faker.string.alphanumeric(10),
        manual_pym_no: faker.string.alphanumeric(10),
        received_cust_name: faker.person.fullName(),
        received_addr: faker.location.streetAddress(),
        received_email: faker.internet.email(),
        received_phone: `+${faker.number.int({ min: 1000000000, max: 9999999999 })}`,
        amount_received: parseFloat(faker.finance.amount({ min: 10, max: 500, dec: 2 })),
        total_amount: parseFloat(faker.finance.amount({ min: 100, max: 1000, dec: 2 })),
        payment_status: faker.helpers.arrayElement(['Pending', 'Partial', 'Paid']),
        total_invoice: parseFloat(faker.finance.amount({ min: 100, max: 1000, dec: 2 })),
        total_amount_received: parseFloat(faker.finance.amount({ min: 10, max: 500, dec: 2 })),
        balance: parseFloat(faker.finance.amount({ min: 0, max: 500, dec: 2 })),
        payment_notes: faker.lorem.sentences(1),
        payment_step_status: faker.datatype.boolean(),
      },
    });
    salesOrdersFull.push(sof);
  }

  /*
   * Sales order items (full)
   *
   * Use the IDs from the previously created salesOrdersFull array.
   * Again, allow MySQL to auto‑generate the primary key.
   */
  for (let i = 0; i < 40; i++) {
    await prisma.salesorderitems.create({
      data: {
        sales_order_id: faker.helpers.arrayElement(salesOrdersFull).id,
        item_name: faker.commerce.productName(),
        qty: parseFloat(faker.finance.amount({ min: 1, max: 10, dec: 2 })),
        rate: parseFloat(faker.finance.amount({ min: 10, max: 100, dec: 2 })),
        tax_percent: parseFloat(faker.finance.amount({ min: 0, max: 20, dec: 2 })),
        discount: parseFloat(faker.finance.amount({ min: 0, max: 10, dec: 2 })),
        amount: parseFloat(faker.finance.amount({ min: 10, max: 200, dec: 2 })),
      },
    });
  }

  /*
   * EWay bills
   */
  for (let i = 0; i < 20; i++) {
    await prisma.ewaybills.create({
      data: {
        company_id: faker.helpers.arrayElement(companies).id,
        bill_no: faker.string.alphanumeric(10),
        bill_date: faker.date.past(),
        from_location: faker.location.city(),
        to_location: faker.location.city(),
        value: parseFloat(faker.finance.amount({ min: 100, max: 1000, dec: 2 })),
        valid_until: faker.date.future(),
        status: faker.helpers.arrayElement(['Active', 'Inactive', 'Expired']),
      },
    });
  }

  /*
   * Tax entries
   */
  for (let i = 0; i < 20; i++) {
    await prisma.tax_entries.create({
      data: {
        company_id: faker.helpers.arrayElement(companies).id,
        type: faker.helpers.arrayElement(['TDS', 'TCS', 'GST']),
        party: faker.company.name(),
        pan: faker.string.alphanumeric(10),
        amount: parseFloat(faker.finance.amount({ min: 100, max: 1000, dec: 2 })),
        rate: parseFloat(faker.finance.amount({ min: 1, max: 10, dec: 2 })),
        tax_amount: parseFloat(faker.finance.amount({ min: 1, max: 100, dec: 2 })),
        entry_date: faker.date.past(),
      },
    });
  }

  /*
   * Plan requests
   */
  for (let i = 0; i < 10; i++) {
    await prisma.plan_requests.create({
      data: {
        company_id: faker.helpers.arrayElement(companies).id,
        plan_id: faker.helpers.arrayElement(plans).id,
        billing_cycle: faker.helpers.arrayElement(['Monthly', 'Yearly']),
        request_date: faker.date.past(),
        status: faker.helpers.arrayElement(['Pending', 'Approved', 'Rejected']),
      },
    });
  }

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });