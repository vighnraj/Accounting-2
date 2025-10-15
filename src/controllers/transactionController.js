// src/controllers/transactionController.js
import * as prismaClient from "@prisma/client";
const { PrismaClient } = prismaClient;
const prisma = new PrismaClient();

// Utility: Safe number conversion (for Decimal)
const toNumber = (val) => {
  if (val == null) return 0;
  if (typeof val === 'object' && typeof val.toNumber === 'function') {
    return val.toNumber();
  }
  return Number(val);
};

// ✅ Create Transaction
export const createTransaction = async (req, res) => {
  try {
    const {
      date,
      company_id,
      balance_type,
      voucher_type,
      voucher_no,
      amount,
      from_type,
      from_id,
      account_type,
      note
    } = req.body;

    // Auto-generate transaction_id
    const transaction_id = "TXN" + Date.now();

    const newTransaction = await prisma.transactions.create({
      data: {
        date: date || null,
        company_id: company_id ? parseInt(company_id) : null,
        transaction_id,
        balance_type: balance_type || null,
        voucher_type: voucher_type || null,
        voucher_no: voucher_no || null,
        amount: amount ? parseFloat(amount) : 0,
        from_type: from_type || null,
        from_id: from_id ? parseInt(from_id) : null,
        account_type: account_type || null,
        note: note || null,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Transaction created successfully",
      data: { transaction_id: newTransaction.transaction_id },
    });
  } catch (error) {
    console.error("Error creating transaction:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create transaction",
      error: error.message,
    });
  }
};

// ✅ Get All Transactions (with joins for company, customer/vendor/account)
export const getAllTransactions = async (req, res) => {
  try {
    const transactions = await prisma.transactions.findMany({
      include: {
        company: {
          select: { name: true },
        },
      },
    });

    // Fetch related names in batches
    const customerIds = transactions
      .filter(t => t.from_type === 'Customer' && t.from_id)
      .map(t => t.from_id);
    const vendorIds = transactions
      .filter(t => t.from_type === 'Vendor' && t.from_id)
      .map(t => t.from_id);
    const accountIds = transactions
      .filter(t => t.from_type === 'Account' && t.from_id)
      .map(t => t.from_id);

    const customers = customerIds.length
      ? await prisma.customers.findMany({
          where: { id: { in: customerIds } },
          select: { id: true, name_english: true },
        })
      : [];
    const vendors = vendorIds.length
      ? await prisma.vendors.findMany({
          where: { id: { in: vendorIds } },
          select: { id: true, name_english: true },
        })
      : [];
    const accounts = accountIds.length
      ? await prisma.accounts.findMany({
          where: { id: { in: accountIds } },
          select: { id: true, account_name: true },
        })
      : [];

    const customerMap = new Map(customers.map(c => [c.id, c.name_english]));
    const vendorMap = new Map(vendors.map(v => [v.id, v.name_english]));
    const accountMap = new Map(accounts.map(a => [a.id, a.account_name]));

    const formatted = transactions.map(txn => {
      let fromField = {};
      if (txn.from_type === 'Customer') {
        fromField.from_customer_name = customerMap.get(txn.from_id) || null;
      } else if (txn.from_type === 'Vendor') {
        fromField.from_vendor_name = vendorMap.get(txn.from_id) || null;
      } else if (txn.from_type === 'Account') {
        fromField.from_account_name = accountMap.get(txn.from_id) || null;
      }

      return {
        id: txn.id,
        transaction_id: txn.transaction_id,
        date: txn.date,
        voucher_type: txn.voucher_type,
        balance_type: txn.balance_type,
        voucher_no: txn.voucher_no,
        amount: toNumber(txn.amount),
        account_type: txn.account_type,
        company_id: txn.company_id,
        company_name: txn.company?.name || null,
        from_type: txn.from_type,
        from_id: txn.from_id,
        ...fromField,
        note: txn.note,
        created_at: txn.created_at,
      };
    });

    return res.status(200).json({
      success: true,
      message: "Transactions fetched successfully",
      data: formatted,
    });
  } catch (error) {
    console.error("Error fetching transactions:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch transactions",
      error: error.message,
    });
  }
};

// ✅ Get Transaction By ID
export const getTransactionById = async (req, res) => {
  try {
    const { id } = req.params;
    const txnId = parseInt(id);

    const transaction = await prisma.transactions.findUnique({
      where: { id: txnId },
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Transaction fetched successfully",
      data: {
        ...transaction,
        amount: toNumber(transaction.amount),
      },
    });
  } catch (error) {
    console.error("Error fetching transaction by ID:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch transaction",
      error: error.message,
    });
  }
};

// ✅ Get Transactions By Company ID
export const getTransactionByCompany = async (req, res) => {
  try {
    const { company_id } = req.params;
    const companyId = parseInt(company_id);

    if (!companyId) {
      return res.status(400).json({
        success: false,
        message: "company_id is required",
      });
    }

    const transactions = await prisma.transactions.findMany({
      where: { company_id: companyId },
    });

    if (transactions.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No transactions found for this company",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Transactions fetched successfully",
      data: transactions.map(t => ({
        ...t,
        amount: toNumber(t.amount),
      })),
    });
  } catch (error) {
    console.error("Error fetching transactions by company:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch transactions",
      error: error.message,
    });
  }
};

// ✅ Update Transaction
export const updateTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const txnId = parseInt(id);
    const data = { ...req.body };

    // Clean and convert fields
    if (data.amount !== undefined) data.amount = parseFloat(data.amount);
    if (data.company_id !== undefined) data.company_id = parseInt(data.company_id) || null;
    if (data.from_id !== undefined) data.from_id = parseInt(data.from_id) || null;

    const existing = await prisma.transactions.findUnique({ where: { id: txnId } });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    const updated = await prisma.transactions.update({
      where: { id: txnId },
      data,
    });

    return res.status(200).json({
      success: true,
      message: "Transaction updated successfully",
    });
  } catch (error) {
    console.error("Error updating transaction:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update transaction",
      error: error.message,
    });
  }
};

// ✅ Delete Transaction
export const deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const txnId = parseInt(id);

    const existing = await prisma.transactions.findUnique({ where: { id: txnId } });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    await prisma.transactions.delete({ where: { id: txnId } });

    return res.status(200).json({
      success: true,
      message: "Transaction deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting transaction:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete transaction",
      error: error.message,
    });
  }
};