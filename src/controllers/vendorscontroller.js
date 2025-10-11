// src/controllers/vendors.controller.js
import { PrismaClient } from "@prisma/client";
import cloudinary from "cloudinary";

const prisma = new PrismaClient();

cloudinary.config({
  cloud_name: 'dkqcqrrbp',
  api_key: '418838712271323',
  api_secret: 'p12EKWICdyHWx8LcihuWYqIruWQ'
});

const toNumber = (val) => {
  if (val == null) return 0;
  if (typeof val === 'object' && typeof val.toNumber === 'function') {
    return val.toNumber();
  }
  return Number(val);
};

// ✅ CREATE Vendor
export const createVendor = async (req, res) => {
  try {
    const {
      company_id,
      name_english,
      name_arabic,
      company_name,
      google_location,
      account_type = "Sundry Creditors",
      balance_type = "Credit",
      account_name,
      account_balance = 0.0,
      creation_date,
      bank_account_number,
      bank_ifsc,
      bank_name_branch,
      country,
      state,
      pincode,
      address,
      state_code,
      shipping_address,
      phone,
      email,
      credit_period = 0,
      enable_gst = "0",
      gstin = "0"
    } = req.body;

    let id_card_image = null;
    let image = null;

    if (req.files?.id_card_image) {
      const result = await cloudinary.uploader.upload(req.files.id_card_image.tempFilePath, {
        folder: "vendors"
      });
      id_card_image = result.secure_url;
    }

    if (req.files?.image) {
      const result = await cloudinary.uploader.upload(req.files.image.tempFilePath, {
        folder: "vendors"
      });
      image = result.secure_url;
    }

    const newVendor = await prisma.vendors.create({
      data: {
        company_id: company_id ? parseInt(company_id) : null,
        name_english,
        name_arabic,
        company_name,
        google_location,
        id_card_image,
        image,
        account_type,
        balance_type,
        account_name,
        account_balance: toNumber(account_balance),
        creation_date,
        bank_account_number,
        bank_ifsc,
        bank_name_branch,
        country,
        state,
        pincode,
        address,
        state_code,
        shipping_address,
        phone,
        email,
        credit_period: parseInt(credit_period),
        enable_gst,
        gstin
      }
    });

    return res.status(201).json({
      status: true,
      message: "Vendor created successfully",
      data: { id: newVendor.id }
    });
  } catch (error) {
    console.error("Error creating vendor:", error);
    return res.status(500).json({
      status: false,
      message: "Failed to create vendor",
      error: error.message
    });
  }
};

// ✅ GET All Vendors — NO RELATION, just raw data
export const getAllVendors = async (req, res) => {
  try {
    // Fetch vendors without include
    const vendors = await prisma.vendors.findMany();

    const formatted = vendors.map(v => ({
      ...v,
      // company_name is already stored as a string field in vendors table
      // so no need to join companies
      account_balance: toNumber(v.account_balance),
      credit_period: v.credit_period || 0
    }));

    return res.status(200).json({
      status: true,
      message: "Vendors fetched successfully",
      data: formatted
    });
  } catch (error) {
    console.error("Error fetching vendors:", error);
    return res.status(500).json({
      status: false,
      message: "Failed to fetch vendors",
      error: error.message
    });
  }
};

// ✅ GET Vendor By ID
export const getVendorById = async (req, res) => {
  try {
    const { id } = req.params;
    const vendorId = parseInt(id);

    const vendor = await prisma.vendors.findUnique({
      where: { id: vendorId }
    });

    if (!vendor) {
      return res.status(404).json({
        status: false,
        message: "Vendor not found"
      });
    }

    return res.status(200).json({
      status: true,
      message: "Vendor fetched successfully",
      data: {
        ...vendor,
        account_balance: toNumber(vendor.account_balance),
        credit_period: vendor.credit_period || 0
      }
    });
  } catch (error) {
    console.error("Error fetching vendor by ID:", error);
    return res.status(500).json({
      status: false,
      message: "Failed to fetch vendor",
      error: error.message
    });
  }
};

// ✅ GET Vendors By Company ID
export const getVendorsByCompany = async (req, res) => {
  try {
    const { company_id } = req.params;
    const companyId = parseInt(company_id);

    if (!companyId) {
      return res.status(400).json({
        status: false,
        message: "company_id is required"
      });
    }

    const vendors = await prisma.vendors.findMany({
      where: { company_id: companyId }
    });

    if (vendors.length === 0) {
      return res.status(404).json({
        status: false,
        message: "No vendors found for this company"
      });
    }

    const formatted = vendors.map(v => ({
      ...v,
      account_balance: toNumber(v.account_balance),
      credit_period: v.credit_period || 0
    }));

    return res.status(200).json({
      status: true,
      message: "Vendors fetched successfully",
      data: formatted
    });
  } catch (error) {
    console.error("Error fetching vendors by company:", error);
    return res.status(500).json({
      status: false,
      message: "Failed to fetch vendors",
      error: error.message
    });
  }
};

// ✅ UPDATE Vendor
export const updateVendor = async (req, res) => {
  try {
    const { id } = req.params;
    const vendorId = parseInt(id);

    const existing = await prisma.vendors.findUnique({ where: { id: vendorId } });
    if (!existing) {
      return res.status(404).json({ status: false, message: "Vendor not found" });
    }

    const updateData = { ...req.body };

    if (req.files?.id_card_image) {
      const result = await cloudinary.uploader.upload(req.files.id_card_image.tempFilePath, {
        folder: "vendors"
      });
      updateData.id_card_image = result.secure_url;
    }

    if (req.files?.image) {
      const result = await cloudinary.uploader.upload(req.files.image.tempFilePath, {
        folder: "vendors"
      });
      updateData.image = result.secure_url;
    }

    if (updateData.account_balance != null) {
      updateData.account_balance = toNumber(updateData.account_balance);
    }
    if (updateData.credit_period != null) {
      updateData.credit_period = parseInt(updateData.credit_period);
    }
    if (updateData.company_id != null) {
      updateData.company_id = parseInt(updateData.company_id);
    }

    const updatedVendor = await prisma.vendors.update({
      where: { id: vendorId },
      data: updateData
    });

    return res.status(200).json({
      status: true,
      message: "Vendor updated successfully",
      data: {
        ...updatedVendor,
        account_balance: toNumber(updatedVendor.account_balance),
        credit_period: updatedVendor.credit_period || 0
      }
    });
  } catch (error) {
    console.error("Error updating vendor:", error);
    return res.status(500).json({
      status: false,
      message: "Failed to update vendor",
      error: error.message
    });
  }
};

// ✅ DELETE Vendor
export const deleteVendor = async (req, res) => {
  try {
    const { id } = req.params;
    const vendorId = parseInt(id);

    const vendor = await prisma.vendors.findUnique({ where: { id: vendorId } });
    if (!vendor) {
      return res.status(404).json({ status: false, message: "Vendor not found" });
    }

    await prisma.vendors.delete({ where: { id: vendorId } });

    return res.status(200).json({
      status: true,
      message: "Vendor deleted successfully"
    });
  } catch (error) {
    console.error("Error deleting vendor:", error);
    return res.status(500).json({
      status: false,
      message: "Failed to delete vendor",
      error: error.message
    });
  }
};