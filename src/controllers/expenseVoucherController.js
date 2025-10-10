import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/** ===================== CREATE Expense Voucher ===================== */
export const createExpenseVoucher = async (req, res) => {
  const {
    company_id,
    auto_receipt_no,
    manual_receipt_no,
    voucher_date,
    paid_from_account_id,
    narration,
    items = [],
  } = req.body;

  try {
    const voucher = await prisma.$transaction(async (tx) => {
      // ✅ Calculate total amount
      const totalAmount = items.reduce(
        (acc, i) => acc + parseFloat(i.amount || 0),
        0
      );

      // ✅ Create Expense Voucher
      const created = await tx.expensevouchers.create({
        data: {
          company_id: Number(company_id),
          auto_receipt_no,
          manual_receipt_no,
          voucher_date: new Date(voucher_date),
          paid_from_account_id: Number(paid_from_account_id),
          narration,
          total_amount: totalAmount,
          items: {
            create: items.map((i) => ({
              account_name: i.account_name,
              vendor_id: i.vendor_id ? Number(i.vendor_id) : null,
              amount: parseFloat(i.amount || 0),
              narration: i.narration || null,
            })),
          },
        },
      });

      return created;
    });

    res.json({
      status: true,
      message: "Expense Voucher created successfully",
      data: {
        id: voucher.id,
        total: voucher.total_amount,
      },
    });
  } catch (error) {
    console.error("❌ Create Expense Voucher Error:", error);
    res.status(500).json({ status: false, message: error.message });
  }
};

/** ===================== GET Expense Voucher by ID ===================== */
export const getExpenseVoucherById = async (req, res) => {
  try {
    const { id } = req.params;

    const voucher = await prisma.expensevouchers.findUnique({
      where: { id: Number(id) },
      include: {
        expensevoucher_items: true,
      },
    });

    if (!voucher)
      return res
        .status(404)
        .json({ status: false, message: "Expense Voucher not found" });

    res.json({
      status: true,
      data: voucher,
    });
  } catch (error) {
    console.error("❌ Get Expense Voucher Error:", error);
    res.status(500).json({ status: false, message: error.message });
  }
};

/** ===================== GET Expense Vouchers by Company ===================== */
export const getExpenseVouchersByCompanyId = async (req, res) => {
  try {
    const { companyId } = req.params;

    const vouchers = await prisma.expensevouchers.findMany({
      where: { company_id: Number(companyId) },
      include: { expensevoucher_items: true },
      orderBy: { created_at: "desc" },
    });

    res.json({ status: true, data: vouchers });
  } catch (error) {
    console.error("❌ Get Company Expense Vouchers Error:", error);
    res.status(500).json({ status: false, message: error.message });
  }
};

/** ===================== UPDATE Expense Voucher ===================== */
export const updateExpenseVoucher = async (req, res) => {
  const { id } = req.params;
  const { items, ...fields } = req.body;

  try {
    await prisma.$transaction(async (tx) => {
      // ✅ Update main voucher fields dynamically
      const updateData = Object.entries(fields).reduce((acc, [key, value]) => {
        if (value !== undefined && value !== null) acc[key] = value;
        return acc;
      }, {});

      if (updateData.voucher_date)
        updateData.voucher_date = new Date(updateData.voucher_date);
      if (updateData.company_id)
        updateData.company_id = Number(updateData.company_id);
      if (updateData.paid_from_account_id)
        updateData.paid_from_account_id = Number(
          updateData.paid_from_account_id
        );

      await tx.expensevouchers.update({
        where: { id: Number(id) },
        data: updateData,
      });

      // ✅ If items provided: replace existing
      if (items && Array.isArray(items)) {
        await tx.expensevoucher_items.deleteMany({
          where: { voucher_id: Number(id) },
        });

        const totalAmount = items.reduce(
          (acc, i) => acc + parseFloat(i.amount || 0),
          0
        );

        await tx.expensevoucher_items.createMany({
          data: items.map((i) => ({
            voucher_id: Number(id),
            account_name: i.account_name,
            vendor_id: i.vendor_id ? Number(i.vendor_id) : null,
            amount: parseFloat(i.amount || 0),
            narration: i.narration || null,
          })),
        });

        // ✅ Update total amount
        await tx.expensevouchers.update({
          where: { id: Number(id) },
          data: { total_amount: totalAmount },
        });
      }
    });

    res.json({ status: true, message: "Expense Voucher updated successfully" });
  } catch (error) {
    console.error("❌ Update Expense Voucher Error:", error);
    res.status(500).json({ status: false, message: error.message });
  }
};

/** ===================== DELETE Expense Voucher ===================== */
export const deleteExpenseVoucher = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.$transaction(async (tx) => {
      await tx.expensevoucher_items.deleteMany({
        where: { voucher_id: Number(id) },
      });

      await tx.expensevouchers.delete({
        where: { id: Number(id) },
      });
    });

    res.json({ status: true, message: "Expense Voucher deleted successfully" });
  } catch (error) {
    console.error("❌ Delete Expense Voucher Error:", error);
    res.status(500).json({ status: false, message: error.message });
  }
};
