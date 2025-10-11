import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

/** ✅ Create Stock Transfer (no relations, no items) */
export const createTransfer = async (req, res) => {
  try {
    const {
      company_id,
      voucher_no,
      manual_voucher_no,
      transfer_date,
      destination_warehouse_id,
      notes,
    } = req.body;

    // Validate transfer_date
    const parsedDate = transfer_date ? new Date(transfer_date) : new Date();
    if (isNaN(parsedDate)) {
      return res.status(400).json({ success: false, message: "Invalid transfer date" });
    }

    const transfer = await prisma.transfers.create({
      data: {
        company_id: parseInt(company_id),
        voucher_no: voucher_no || null,
        manual_voucher_no: manual_voucher_no || null,
        transfer_date: parsedDate,
        destination_warehouse_id: parseInt(destination_warehouse_id),
        notes: notes || null,
      },
    });

    res.status(201).json({
      success: true,
      message: "Transfer created successfully",
      data: transfer,
    });
  } catch (error) {
    console.error("❌ Error creating transfer:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create transfer",
      error: error.message,
    });
  }
};

/** ✅ Get All Transfers (simplified) */
export const getAllTransfers = async (req, res) => {
  try {
    const transfers = await prisma.transfers.findMany({
      orderBy: { transfer_date: "desc" },
    });

    res.status(200).json({
      success: true,
      message: "Transfers fetched successfully",
      data: transfers,
    });
  } catch (error) {
    console.error("❌ Error fetching transfers:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch transfers",
      error: error.message,
    });
  }
};

/** ✅ Get Transfers by Company ID (simplified) */
export const getTransfersByCompanyId = async (req, res) => {
  try {
    const { companyId } = req.params;
    const transfers = await prisma.transfers.findMany({
      where: { company_id: parseInt(companyId) },
      orderBy: { transfer_date: "desc" },
    });

    res.status(200).json({
      success: true,
      message: "Transfers fetched successfully",
      data: transfers,
    });
  } catch (error) {
    console.error("❌ Error fetching transfers by company:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch transfers by company",
      error: error.message,
    });
  }
};
