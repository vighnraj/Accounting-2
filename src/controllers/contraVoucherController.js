import { PrismaClient } from "@prisma/client";
import cloudinary from "cloudinary";
import fs from "fs";

const prisma = new PrismaClient();

cloudinary.v2.config({
  cloud_name: "dkqcqrrbp",
  api_key: "418838712271323",
  api_secret: "p12EKWICdyHWx8LcihuWYqIruWQ",
});

/* =========================================================
   📌 CREATE CONTRA VOUCHER
   ========================================================= */
export const createContraVoucher = async (req, res) => {
  try {
    const {
      voucher_no_manual,
      voucher_date,
      account_from_id,
      account_to_id,
      amount,
      narration,
    } = req.body;

    // ✅ Validate
    if (!voucher_date || !account_from_id || !account_to_id || !amount) {
      return res.status(400).json({
        status: false,
        message: "Required fields missing (voucher_date, accounts, amount)",
      });
    }

    // ✅ Auto voucher number
    const voucher_no_auto = `CON-${Date.now()}-${Math.floor(
      Math.random() * 1000
    )}`;

    // ✅ Upload document (if any)
    let documentUrl = null;
    if (req.files && req.files.document) {
      const file = req.files.document;
      const result = await cloudinary.v2.uploader.upload(file.tempFilePath, {
        folder: "contra_vouchers",
      });
      fs.unlinkSync(file.tempFilePath);
      documentUrl = result.secure_url;
    }

    // ✅ Create record
    const voucher = await prisma.contra_vouchers.create({
      data: {
        voucher_no_auto,
        voucher_no_manual: voucher_no_manual || null,
        voucher_date: new Date(voucher_date),
        account_from_id: Number(account_from_id),
        account_to_id: Number(account_to_id),
        amount: parseFloat(amount),
        document: documentUrl,
        narration: narration || null,
      },
    });

    res.status(201).json({
      status: true,
      message: "Contra Voucher created successfully",
      voucher_no_auto: voucher.voucher_no_auto,
    });
  } catch (error) {
    console.error("❌ Create Contra Voucher Error:", error);
    res.status(500).json({ status: false, message: error.message });
  }
};

/* =========================================================
   📌 GET ALL CONTRA VOUCHERS
   ========================================================= */
export const getAllContraVouchers = async (req, res) => {
  try {
    const vouchers = await prisma.contra_vouchers.findMany({
      include: {
        account_from: {
          select: { id: true, name: true },
        },
        account_to: {
          select: { id: true, name: true },
        },
      },
      orderBy: { id: "desc" },
    });

    const data = vouchers.map((v) => ({
      ...v,
      account_from_name: v.account_from?.name || null,
      account_to_name: v.account_to?.name || null,
    }));

    res.json({
      status: true,
      message: "Contra Vouchers fetched successfully",
      data,
    });
  } catch (error) {
    console.error("❌ Get Contra Vouchers Error:", error);
    res.status(500).json({ status: false, message: error.message });
  }
};

/* =========================================================
   📌 GET CONTRA VOUCHER BY ID
   ========================================================= */
export const getContraVoucherById = async (req, res) => {
  try {
    const { id } = req.params;

    const voucher = await prisma.contra_vouchers.findUnique({
      where: { id: Number(id) },
      include: {
        account_from: { select: { id: true, name: true } },
        account_to: { select: { id: true, name: true } },
      },
    });

    if (!voucher)
      return res
        .status(404)
        .json({ status: false, message: "Contra Voucher not found" });

    res.json({
      status: true,
      message: "Contra Voucher fetched successfully",
      data: {
        ...voucher,
        account_from_name: voucher.account_from?.name || null,
        account_to_name: voucher.account_to?.name || null,
      },
    });
  } catch (error) {
    console.error("❌ Get Contra Voucher By ID Error:", error);
    res.status(500).json({ status: false, message: error.message });
  }
};

/* =========================================================
   📌 UPDATE CONTRA VOUCHER
   ========================================================= */
export const updateContraVoucher = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = { ...req.body };

    // ✅ Upload new document if provided
    if (req.files && req.files.document) {
      const file = req.files.document;
      const result = await cloudinary.v2.uploader.upload(file.tempFilePath, {
        folder: "contra_vouchers",
      });
      fs.unlinkSync(file.tempFilePath);
      updates.document = result.secure_url;
    }

    // ✅ Format data
    const formatted = {};
    for (const [key, value] of Object.entries(updates)) {
      if (value !== undefined && value !== null && value !== "")
        formatted[key] =
          key === "voucher_date"
            ? new Date(value)
            : key === "account_from_id" || key === "account_to_id"
            ? Number(value)
            : key === "amount"
            ? parseFloat(value)
            : value;
    }

    const updated = await prisma.contra_vouchers.update({
      where: { id: Number(id) },
      data: formatted,
    });

    res.json({
      status: true,
      message: "Contra Voucher updated successfully",
      data: updated,
    });
  } catch (error) {
    console.error("❌ Update Contra Voucher Error:", error);
    res.status(500).json({ status: false, message: error.message });
  }
};

/* =========================================================
   📌 DELETE CONTRA VOUCHER
   ========================================================= */
export const deleteContraVoucher = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.contra_vouchers.delete({
      where: { id: Number(id) },
    });

    res.json({
      status: true,
      message: "Contra Voucher deleted successfully",
    });
  } catch (error) {
    console.error("❌ Delete Contra Voucher Error:", error);
    res.status(500).json({ status: false, message: error.message });
  }
};

/* =========================================================
   📌 GET ACCOUNTS (FOR DROPDOWN)
   ========================================================= */
export const getAccounts = async (req, res) => {
  try {
    const accounts = await prisma.accounts.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    });

    res.json({
      status: true,
      message: "Accounts fetched successfully",
      data: accounts,
    });
  } catch (error) {
    console.error("❌ Get Accounts Error:", error);
    res.status(500).json({ status: false, message: error.message });
  }
};
