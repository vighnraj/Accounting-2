import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

/** ======================================================
 * CREATE INCOME VOUCHER
 * ====================================================== */
export const createIncomeVoucher = async (req, res) => {
  const {
    company_id,
    auto_receipt_no,
    manual_receipt_no,
    voucher_date,
    deposited_to,
    received_from,
    narration,
    status,
    entries = [],
  } = req.body;

  try {
    // ✅ Required field validation
    if (
      !company_id ||
      !auto_receipt_no ||
      !voucher_date ||
      !deposited_to ||
      entries.length === 0
    ) {
      return res
        .status(400)
        .json({ success: false, message: "Missing required fields" });
    }

    const total_amount = entries.reduce(
      (sum, e) => sum + parseFloat(e.amount || 0),
      0
    );

    const voucher = await prisma.$transaction(async (tx) => {
      // Create voucher with nested entries
      const created = await tx.income_vouchers.create({
        data: {
          company_id: Number(company_id),
          auto_receipt_no,
          manual_receipt_no: manual_receipt_no ?? null,
          voucher_date: new Date(voucher_date),
          deposited_to,
          received_from: received_from ?? null,
          narration: narration ?? null,
          status: status ?? "pending",
          total_amount,
          entries: {
            create: entries.map((e) => ({
              income_account: e.income_account ?? "Unknown",
              amount: parseFloat(e.amount ?? 0),
              row_narration: e.row_narration ?? null,
            })),
          },
        },
      });
      return created;
    });

    res.json({
      success: true,
      message: "Income voucher created successfully",
      voucher_id: voucher.id,
      total_amount: voucher.total_amount,
    });
  } catch (error) {
    console.error("❌ Create Income Voucher Error:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to create voucher", error: error.message });
  }
};

/** ======================================================
 * GET INCOME VOUCHERS BY COMPANY
 * ====================================================== */
export const getIncomeVouchersByCompany = async (req, res) => {
  try {
    const { company_id } = req.params;
    if (!company_id)
      return res
        .status(400)
        .json({ success: false, message: "Company ID is required" });

    const vouchers = await prisma.income_vouchers.findMany({
      where: { company_id: Number(company_id) },
      include: { entries: true },
      orderBy: { voucher_date: "desc" },
    });

    res.json({
      success: true,
      count: vouchers.length,
      data: vouchers,
    });
  } catch (error) {
    console.error("❌ Get Income Vouchers Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch vouchers",
      error: error.message,
    });
  }
};

/** ======================================================
 * PATCH (UPDATE HEADER ONLY)
 * ====================================================== */
export const patchIncomeVoucher = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (!id)
      return res
        .status(400)
        .json({ success: false, message: "Voucher ID is required" });

    if (!updates || Object.keys(updates).length === 0)
      return res
        .status(400)
        .json({ success: false, message: "No fields provided for update" });

    // Filter valid keys
    const validKeys = [
      "auto_receipt_no",
      "manual_receipt_no",
      "voucher_date",
      "deposited_to",
      "received_from",
      "total_amount",
      "narration",
      "status",
    ];

    const data = {};
    for (const [key, value] of Object.entries(updates)) {
      if (validKeys.includes(key)) {
        data[key] = key === "voucher_date" ? new Date(value) : value ?? null;
      }
    }

    const updated = await prisma.income_vouchers.update({
      where: { id: Number(id) },
      data,
    });

    res.json({
      success: true,
      message: "Income voucher updated successfully",
      voucher_id: updated.id,
    });
  } catch (error) {
    console.error("❌ Patch Income Voucher Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update voucher",
      error: error.message,
    });
  }
};

/** ======================================================
 * DELETE INCOME VOUCHER
 * ====================================================== */
export const deleteIncomeVoucher = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id)
      return res
        .status(400)
        .json({ success: false, message: "Voucher ID is required" });

    // Delete voucher (cascade removes entries)
    await prisma.income_vouchers.delete({
      where: { id: Number(id) },
    });

    res.json({
      success: true,
      message: "Income voucher deleted successfully",
      voucher_id: id,
    });
  } catch (error) {
    console.error("❌ Delete Income Voucher Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete voucher",
      error: error.message,
    });
  }
};
