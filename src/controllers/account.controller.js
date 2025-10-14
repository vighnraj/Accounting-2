import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

// 🔹 Create Account
// 🔹 Create Account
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

    // Optional: Validate company_id if it's required in your business logic
    if (company_id) {
      const company = await prisma.companies.findUnique({
        where: { id: Number(company_id) }
      });
      if (!company) {
        return res.status(400).json({ status: false, message: "Invalid company_id: Company not found" });
      }
    }

    // ✅ Critical: Validate subgroup_id
    if (subgroup_id) {
      const subgroup = await prisma.subgroups.findUnique({
        where: { id: Number(subgroup_id) }
      });
      if (!subgroup) {
        return res.status(400).json({ status: false, message: "Invalid subgroup_id: Subgroup not found" });
      }
    } else {
      // If your schema requires `subgroup_id` (NOT NULL), this should be an error
      // Check your Prisma schema: is `subgroup_id` optional (`Int?`) or required (`Int`)?
    }

    const newAccount = await prisma.accounts.create({
      data: {
        company_id: company_id ? Number(company_id) : null,
        subgroup_id: subgroup_id ? Number(subgroup_id) : null,
        account_name: account_name || null,
        has_bank_details: has_bank_details || "0",
        account_number: account_number || null,
        ifsc_code: ifsc_code || null,
        bank_name_branch: bank_name_branch || null,
      },
    });

    res.status(201).json({
      status: true,
      message: "Account created successfully",
      data: newAccount,
    });
  } catch (error) {
    console.error("Create Account Error:", error);

    // Handle specific Prisma errors
    if (error.code === 'P2003') {
      // Foreign key constraint failed
      return res.status(400).json({
        status: false,
        message: "Foreign key violation: Please check if subgroup_id or company_id exists."
      });
    }

    res.status(500).json({ status: false, message: "Internal server error" });
  }
};

// 🔹 Get All Accounts (with subgroup + company)
export const getAllAccounts = async (req, res) => {
  try {
    const accounts = await prisma.accounts.findMany({
      include: {
        // Assuming relations exist in schema
        // e.g. subgroups and companies models
        subgroups: true,
        companies: true,
      },
    });

    res.json({
      status: true,
      message: "Accounts fetched successfully",
      data: accounts,
    });
  } catch (error) {
    console.error("Get All Accounts Error:", error);
    res.status(500).json({ status: false, message: error.message });
  }
};

// 🔹 Get Account by ID
export const getAccountById = async (req, res) => {
  try {
    const { id } = req.params;

    const account = await prisma.accounts.findUnique({
      where: { id: Number(id) },
      include: {
        subgroups: true,
      },
    });

    if (!account) {
      return res
        .status(404)
        .json({ status: false, message: "Account not found" });
    }

    res.json({
      status: true,
      message: "Account fetched successfully",
      data: account,
    });
  } catch (error) {
    console.error("Get Account By ID Error:", error);
    res.status(500).json({ status: false, message: error.message });
  }
};

// 🔹 Get Accounts by Company
export const getAccountByCompany = async (req, res) => {
  try {
    const { company_id } = req.params;

    if (!company_id) {
      return res
        .status(400)
        .json({ status: false, message: "company_id is required" });
    }

    const accounts = await prisma.accounts.findMany({
      where: { company_id: Number(company_id) },
      include: {
        subgroups: true,
      },
    });

    if (!accounts.length) {
      return res.status(404).json({
        status: false,
        message: "No accounts found for this company",
      });
    }

    res.json({
      status: true,
      message: "Accounts fetched successfully",
      data: accounts,
    });
  } catch (error) {
    console.error("Get Account By Company Error:", error);
    res.status(500).json({ status: false, message: error.message });
  }
};

// 🔹 Update Account
export const updateAccount = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      subgroup_id,
      account_name,
      has_bank_details,
      account_number,
      ifsc_code,
      bank_name_branch,
      company_id,
    } = req.body;

    const updated = await prisma.accounts.update({
      where: { id: Number(id) },
      data: {
        subgroup_id: subgroup_id ? Number(subgroup_id) : null,
        company_id: company_id ? Number(company_id) : null,
        account_name: account_name || null,
        has_bank_details: has_bank_details || "0",
        account_number: account_number || null,
        ifsc_code: ifsc_code || null,
        bank_name_branch: bank_name_branch || null,
      },
    });

    res.json({ status: true, message: "Account updated successfully", data: updated });
  } catch (error) {
    console.error("Update Account Error:", error);
    if (error.code === "P2025") {
      return res
        .status(404)
        .json({ status: false, message: "Account not found" });
    }
    res.status(500).json({ status: false, message: error.message });
  }
};

// 🔹 Delete Account
export const deleteAccount = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.accounts.delete({
      where: { id: Number(id) },
    });

    res.json({ status: true, message: "Account deleted successfully" });
  } catch (error) {
    console.error("Delete Account Error:", error);
    if (error.code === "P2025") {
      return res
        .status(404)
        .json({ status: false, message: "Account not found" });
    }
    res.status(500).json({ status: false, message: error.message });
  }
};
