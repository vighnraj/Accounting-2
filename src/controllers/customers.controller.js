import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
import cloudinary from "cloudinary";
cloudinary.config({
  cloud_name: "dkqcqrrbp",
  api_key: "418838712271323",
  api_secret: "p12EKWICdyHWx8LcihuWYqIruWQ",
});

// CREATE Customer
export const createCustomer = async (req, res) => {
  try {
    const {
      company_id,
      name_english,
      name_arabic,
      company_name,
      google_location,
      account_type,
      balance_type,
      account_name,
      account_balance,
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
      credit_period,
      gstin,
      enable_gst,
    } = req.body;

    let id_card_image = null;
    let image = null;

    if (req.files?.id_card_image) {
      const result = await cloudinary.uploader.upload(
        req.files.id_card_image.tempFilePath,
        { folder: "customers" }
      );
      id_card_image = result.secure_url;
    }

    if (req.files?.image) {
      const result = await cloudinary.uploader.upload(req.files.image.tempFilePath, {
        folder: "customers",
      });
      image = result.secure_url;
    }

    const customer = await prisma.customers.create({
      data: {
        company_id: company_id || null,
        name_english: name_english || null,
        name_arabic: name_arabic || null,
        company_name: company_name || null,
        google_location: google_location || null,
        id_card_image,
        image,
        account_type: account_type || "Sundry Debtors",
        balance_type: balance_type || "Debit",
        account_name: account_name || null,
        account_balance: account_balance ? parseFloat(account_balance) : 0.0,
        creation_date: creation_date || null,
        bank_account_number: bank_account_number || null,
        bank_ifsc: bank_ifsc || null,
        bank_name_branch: bank_name_branch || null,
        country: country || null,
        state: state || null,
        pincode: pincode || null,
        address: address || null,
        state_code: state_code || null,
        shipping_address: shipping_address || null,
        phone: phone || null,
        email: email || null,
        credit_period: credit_period || 0,
        gstin: gstin || null,
        enable_gst: enable_gst || null,
      },
    });

    res.status(201).json({ status: true, message: "Customer created successfully", data: customer });
  } catch (error) {
    console.error("Create Customer Error:", error);
    res.status(500).json({ status: false, message: error.message });
  }
};

// GET All Customers
export const getAllCustomers = async (req, res) => {
  try {
    const customers = await prisma.customers.findMany();
    res.json({ status: true, message: "Customers fetched successfully", data: customers });
  } catch (error) {
    res.status(500).json({ status: false, message: error.message });
  }
};

// GET Customer By ID
export const getCustomerById = async (req, res) => {
  try {
    const { id } = req.params;
    const customer = await prisma.customers.findUnique({ where: { id: parseInt(id) } });

    if (!customer) {
      return res.status(404).json({ status: false, message: "Customer not found" });
    }

    res.json({ status: true, message: "Customer fetched successfully", data: customer });
  } catch (error) {
    res.status(500).json({ status: false, message: error.message });
  }
};

// UPDATE Customer
export const updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const fields = { ...req.body };

    if (req.files?.id_card_image) {
      const result = await cloudinary.uploader.upload(req.files.id_card_image.tempFilePath, {
        folder: "customers",
      });
      fields.id_card_image = result.secure_url;
    }

    if (req.files?.image) {
      const result = await cloudinary.uploader.upload(req.files.image.tempFilePath, {
        folder: "customers",
      });
      fields.image = result.secure_url;
    }

    const customer = await prisma.customers.update({
      where: { id: parseInt(id) },
      data: fields,
    });

    res.json({ status: true, message: "Customer updated successfully", data: customer });
  } catch (error) {
    if (error.code === "P2025") {
      // Prisma error when record not found
      return res.status(404).json({ status: false, message: "Customer not found" });
    }
    res.status(500).json({ status: false, message: error.message });
  }
};

// DELETE Customer
export const deleteCustomer = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.customers.delete({
      where: { id: parseInt(id) },
    });

    res.json({ status: true, message: "Customer deleted successfully" });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({ status: false, message: "Customer not found" });
    }
    res.status(500).json({ status: false, message: error.message });
  }
};

// GET Customers by Company
export const getCustomersByCompany = async (req, res) => {
  try {
    const { company_id } = req.params;

    if (!company_id) {
      return res.status(400).json({ status: false, message: "company_id is required" });
    }

    const customers = await prisma.customers.findMany({
      where: { company_id: parseInt(company_id) },
    });

    if (!customers.length) {
      return res.status(404).json({ status: false, message: "No customers found for this company" });
    }

    res.json({ status: true, message: "Customers fetched successfully", data: customers });
  } catch (error) {
    res.status(500).json({ status: false, message: error.message });
  }
};
