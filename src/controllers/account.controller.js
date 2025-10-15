// src/controllers/account.controller.js

import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

/**
 * ✅ Create Account
 * POST /api/accounts
 */
export const createAccount = async (req, res) => {
  try {
    const {
      company_id,
      subgroup_id,
      account_name,
      has_bank_details,
      account_number,
      ifsc_code,
      bank_name_branch,
    } = req.body;
    
    const companyId = parseInt(company_id);
      
    // Validation
    if (!account_name || !subgroup_id || !companyId) {
      return res.status(400).json({
        success: false,
        message: "Account name, subgroup_id, and company_id are required",
      });
    }

    const newAccount = await prisma.accounts.create({
      data: {
        company_id: companyId,
        subgroup_id,
        account_name,
        has_bank_details: has_bank_details || "No",
        account_number,
        ifsc_code,
        bank_name_branch,
      },
    });

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: newAccount,
    });
  } catch (error) {
    console.error("Create Account Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create account",
      error: error.message,
    });
  }
};

/**
 * ✅ Get All Accounts (Optionally by company)
 * GET /api/accounts?company_id=1
 */
export const getAllAccounts = async (req, res) => {
  try {
    const { company_id } = req.query;

    const whereClause = {
      deleted_at: null,
      ...(company_id ? { company_id: Number(company_id) } : {}),
    };

    const accounts = await prisma.accounts.findMany({
      where: whereClause,
      include: {
        subgroups: {
          select: { id: true, name: true },
        },
        company: {
          select: { id: true, name: true },
        },
      },
      orderBy: { id: "desc" },
    });

    res.json({
      success: true,
      message: "Accounts fetched successfully",
      data: accounts,
    });
  } catch (error) {
    console.error("Get All Accounts Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch accounts",
      error: error.message,
    });
  }
};

/**
 * ✅ Get Accounts by Subgroup
 * GET /api/accounts/subgroup/:subgroup_id
 */
export const getAccountsBySubgroup = async (req, res) => {
  try {
    const { subgroup_id } = req.params;

    const accounts = await prisma.accounts.findMany({
      where: {
        subgroup_id: Number(subgroup_id),
        deleted_at: null,
      },
      orderBy: { id: "desc" },
    });

    res.json({
      success: true,
      message: "Accounts fetched successfully by subgroup",
      data: accounts,
    });
  } catch (error) {
    console.error("Get Accounts by Subgroup Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch accounts by subgroup",
      error: error.message,
    });
  }
};

/**
 * ✅ Get Accounts by Subgroup ID (optionally filter by company_id)
 */


/**
 * ✅ Get Single Account
 * GET /api/accounts/:id
 */
export const getAccountById = async (req, res) => {
  try {
    const { id } = req.params;
    const account = await prisma.accounts.findUnique({
      where: { id: Number(id) },
      include: {
        subgroups: { select: { id: true, name: true } },
        company: { select: { id: true, name: true } },
      },
    });

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Account not found",
      });
    }

    res.json({
      success: true,
      message: "Account fetched successfully",
      data: account,
    });
  } catch (error) {
    console.error("Get Account By ID Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch account",
      error: error.message,
    });
  }
};



/**
 * ✅ Get Accounts by Company ID
 * GET /api/accounts/company/:company_id
 */
export const getAccountsByCompany = async (req, res) => {
  try {
    const { company_id } = req.params;

    if (!company_id) {
      return res.status(400).json({
        success: false,
        message: "company_id is required",
      });
    }

    const accounts = await prisma.accounts.findMany({
      where: {
        company_id: Number(company_id),
        deleted_at: null,
      },
      include: {
        subgroups: { select: { id: true, name: true } },
        company: { select: { id: true, name: true } },
      },
      orderBy: { id: "desc" },
    });

    res.json({
      success: true,
      message: `Accounts fetched successfully for company ID ${company_id}`,
      data: accounts,
    });
  } catch (error) {
    console.error("Get Accounts by Company Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch accounts by company",
      error: error.message,
    });
  }
};



/**
 * ✅ Update Account
 * PUT /api/accounts/:id
 */
export const updateAccount = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      account_name,
      has_bank_details,
      account_number,
      ifsc_code,
      bank_name_branch,
    } = req.body;

    const accountExists = await prisma.accounts.findUnique({
      where: { id: Number(id) },
    });

    if (!accountExists) {
      return res
        .status(404)
        .json({ success: false, message: "Account not found" });
    }

    const updatedAccount = await prisma.accounts.update({
      where: { id: Number(id) },
      data: {
        account_name,
        has_bank_details,
        account_number,
        ifsc_code,
        bank_name_branch,
      },
    });

    res.json({
      success: true,
      message: "Account updated successfully",
      data: updatedAccount,
    });
  } catch (error) {
    console.error("Update Account Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update account",
      error: error.message,
    });
  }
};

/**
 * ✅ Soft Delete Account
 * DELETE /api/accounts/:id
 */
export const deleteAccount = async (req, res) => {
  try {
    const { id } = req.params;

    const accountExists = await prisma.accounts.findUnique({
      where: { id: Number(id) },
    });

    if (!accountExists) {
      return res
        .status(404)
        .json({ success: false, message: "Account not found" });
    }

    await prisma.accounts.update({
      where: { id: Number(id) },
      data: { deleted_at: new Date() },
    });

    res.json({
      success: true,
      message: "Account deleted successfully (soft delete)",
    });
  } catch (error) {
    console.error("Delete Account Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete account",
      error: error.message,
    });
  }
};
