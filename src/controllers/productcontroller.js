// src/controllers/product.controller.js
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

// Utility: Convert to number safely
const toNumber = (val) => {
  if (val == null) return null;
  if (typeof val === 'object' && typeof val.toNumber === 'function') {
    return val.toNumber();
  }
  return Number(val);
};

// Import Cloudinary
import cloudinary from "cloudinary";
import fs from "fs";

cloudinary.v2.config({
  cloud_name: "dkqcqrrbp",
  api_key: "418838712271323",
  api_secret: "p12EKWICdyHWx8LcihuWYqIruWQ"
});

// ✅ Create Product
export const createProduct = async (req, res) => {
  try {
    const {
      company_id,
      warehouse_id,
      item_category_id,
      item_name,
      hsn,
      barcode,
      sku,
      description,
      initial_qty,
      min_order_qty,
      as_of_date,
      initial_cost,
      sale_price,
      purchase_price,
      discount,
      tax_account,
      remarks
    } = req.body;

    let imageUrls = [];

    // ✅ Multiple images upload to Cloudinary
    if (req.files && req.files.image) {
      const files = Array.isArray(req.files.image) ? req.files.image : [req.files.image];

      for (const file of files) {
        const uploadResult = await cloudinary.v2.uploader.upload(file.tempFilePath, {
          folder: "products"
        });
        imageUrls.push(uploadResult.secure_url);

        // 🧹 delete temp file
        fs.unlinkSync(file.tempFilePath);
      }
    }

    // ✅ Insert product
    const newProduct = await prisma.products.create({
      data: {
        company_id: company_id ? toNumber(company_id) : null,
        warehouse_id: warehouse_id ? toNumber(warehouse_id) : null,
        item_category_id: item_category_id ? toNumber(item_category_id) : null,
        item_name,
        hsn: hsn || null,
        barcode: barcode || null,
        sku: sku || null,
        description: description || null,
        initial_qty: toNumber(initial_qty) || 0,
        min_order_qty: toNumber(min_order_qty) || 0,
        as_of_date: as_of_date || null,
        initial_cost: toNumber(initial_cost) || 0,
        sale_price: toNumber(sale_price) || 0,
        purchase_price: toNumber(purchase_price) || 0,
        discount: toNumber(discount) || 0,
        tax_account: tax_account || null,
        remarks: remarks || null,
        image: imageUrls.length > 0 ? imageUrls.join(",") : null,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: {
        id: toNumber(newProduct.id),
        company_id: newProduct.company_id ? toNumber(newProduct.company_id) : null,
        warehouse_id: newProduct.warehouse_id ? toNumber(newProduct.warehouse_id) : null,
        item_category_id: newProduct.item_category_id ? toNumber(newProduct.item_category_id) : null,
        item_name: newProduct.item_name,
        hsn: newProduct.hsn,
        barcode: newProduct.barcode,
        sku: newProduct.sku,
        description: newProduct.description,
        initial_qty: toNumber(newProduct.initial_qty),
        min_order_qty: toNumber(newProduct.min_order_qty),
        as_of_date: newProduct.as_of_date,
        initial_cost: toNumber(newProduct.initial_cost),
        sale_price: toNumber(newProduct.sale_price),
        purchase_price: toNumber(newProduct.purchase_price),
        discount: toNumber(newProduct.discount),
        tax_account: newProduct.tax_account,
        remarks: newProduct.remarks,
        image: newProduct.image ? newProduct.image.split(",") : [],
        created_at: newProduct.created_at,
      },
    });
  } catch (error) {
    console.error("Error creating product:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create product",
      error: error.message,
    });
  }
};

// ✅ Get All Products (with company, warehouse, category names)
export const getAllProducts = async (req, res) => {
  try {
    // Fetch all products
    const products = await prisma.products.findMany({
      orderBy: { id: 'desc' },
    });

    // Extract unique IDs
    const companyIds = [...new Set(products.map(p => p.company_id).filter(id => id !== null))];
    const warehouseIds = [...new Set(products.map(p => p.warehouse_id).filter(id => id !== null))];
    const categoryIds = [...new Set(products.map(p => p.item_category_id).filter(id => id !== null))];

    // Fetch related data in parallel
    const [companies, warehouses, categories] = await Promise.all([
      companyIds.length > 0 
        ? prisma.companies.findMany({ 
            where: { id: { in: companyIds } },
            select: { id: true, name: true }
          })
        : Promise.resolve([]),
      warehouseIds.length > 0
        ? prisma.warehouses.findMany({
            where: { id: { in: warehouseIds } },
            select: { id: true, warehouse_name: true }
          })
        : Promise.resolve([]),
      categoryIds.length > 0
        ? prisma.item_category.findMany({
            where: { id: { in: categoryIds } },
            select: { id: true, item_category_name: true }
          })
        : Promise.resolve([])
    ]);

    // Create lookup maps
    const companyMap = new Map(companies.map(c => [c.id, c.name]));
    const warehouseMap = new Map(warehouses.map(w => [w.id, w.warehouse_name]));
    const categoryMap = new Map(categories.map(ic => [ic.id, ic.item_category_name]));

    // Format response
    const formattedData = products.map(p => ({
      id: toNumber(p.id),
      company_id: p.company_id ? toNumber(p.company_id) : null,
      company_name: p.company_id ? companyMap.get(p.company_id) || null : null,
      warehouse_id: p.warehouse_id ? toNumber(p.warehouse_id) : null,
      warehouse_name: p.warehouse_id ? warehouseMap.get(p.warehouse_id) || null : null,
      item_category_id: p.item_category_id ? toNumber(p.item_category_id) : null,
      item_category_name: p.item_category_id ? categoryMap.get(p.item_category_id) || null : null,
      item_name: p.item_name,
      hsn: p.hsn,
      barcode: p.barcode,
      sku: p.sku,
      description: p.description,
      initial_qty: toNumber(p.initial_qty),
      min_order_qty: toNumber(p.min_order_qty),
      as_of_date: p.as_of_date,
      initial_cost: toNumber(p.initial_cost),
      sale_price: toNumber(p.sale_price),
      purchase_price: toNumber(p.purchase_price),
      discount: toNumber(p.discount),
      tax_account: p.tax_account,
      remarks: p.remarks,
      image: p.image ? p.image.split(",") : [],
      created_at: p.created_at,
    }));

    return res.status(200).json({
      success: true,
      message: "All products fetched successfully",
      data: formattedData,
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch products",
      error: error.message,
    });
  }
};

// ✅ Get Product By ID
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const productId = parseInt(id, 10);

    if (!productId || isNaN(productId)) {
      return res.status(400).json({ success: false, message: "Valid Product ID required" });
    }

    const product = await prisma.products.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    // Fetch related company, warehouse, category names
    let company_name = null;
    let warehouse_name = null;
    let item_category_name = null;

    if (product.company_id) {
      const company = await prisma.companies.findUnique({
        where: { id: product.company_id },
        select: { name: true }
      });
      company_name = company?.name || null;
    }

    if (product.warehouse_id) {
      const warehouse = await prisma.warehouses.findUnique({
        where: { id: product.warehouse_id },
        select: { warehouse_name: true }
      });
      warehouse_name = warehouse?.warehouse_name || null;
    }

    if (product.item_category_id) {
      const category = await prisma.item_category.findUnique({
        where: { id: product.item_category_id },
        select: { item_category_name: true }
      });
      item_category_name = category?.item_category_name || null;
    }

    return res.status(200).json({
      success: true,
      message: "Product fetched successfully",
      data: {
        id: toNumber(product.id),
        company_id: product.company_id ? toNumber(product.company_id) : null,
        company_name,
        warehouse_id: product.warehouse_id ? toNumber(product.warehouse_id) : null,
        warehouse_name,
        item_category_id: product.item_category_id ? toNumber(product.item_category_id) : null,
        item_category_name,
        item_name: product.item_name,
        hsn: product.hsn,
        barcode: product.barcode,
        sku: product.sku,
        description: product.description,
        initial_qty: toNumber(product.initial_qty),
        min_order_qty: toNumber(product.min_order_qty),
        as_of_date: product.as_of_date,
        initial_cost: toNumber(product.initial_cost),
        sale_price: toNumber(product.sale_price),
        purchase_price: toNumber(product.purchase_price),
        discount: toNumber(product.discount),
        tax_account: product.tax_account,
        remarks: product.remarks,
        image: product.image ? product.image.split(",") : [],
        created_at: product.created_at,
      },
    });
  } catch (error) {
    console.error("Error fetching product by ID:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch product",
      error: error.message,
    });
  }
};

// ✅ Get Products By Company ID
export const getProductsByCompanyId = async (req, res) => {
  try {
    const { company_id } = req.params;
    const companyId = parseInt(company_id, 10);

    if (!companyId || isNaN(companyId)) {
      return res.status(400).json({ success: false, message: "Valid Company ID required" });
    }

    const products = await prisma.products.findMany({
      where: { company_id: companyId },
      orderBy: { id: 'desc' },
    });

    // Fetch related warehouse and category names
    const warehouseIds = [...new Set(products.map(p => p.warehouse_id).filter(id => id !== null))];
    const categoryIds = [...new Set(products.map(p => p.item_category_id).filter(id => id !== null))];

    const [warehouses, categories] = await Promise.all([
      warehouseIds.length > 0
        ? prisma.warehouses.findMany({
            where: { id: { in: warehouseIds } },
            select: { id: true, warehouse_name: true }
          })
        : Promise.resolve([]),
      categoryIds.length > 0
        ? prisma.item_category.findMany({
            where: { id: { in: categoryIds } },
            select: { id: true, item_category_name: true }
          })
        : Promise.resolve([])
    ]);

    const warehouseMap = new Map(warehouses.map(w => [w.id, w.warehouse_name]));
    const categoryMap = new Map(categories.map(ic => [ic.id, ic.item_category_name]));

    const formattedData = products.map(p => ({
      id: toNumber(p.id),
      company_id: toNumber(p.company_id),
      warehouse_id: p.warehouse_id ? toNumber(p.warehouse_id) : null,
      warehouse_name: p.warehouse_id ? warehouseMap.get(p.warehouse_id) || null : null,
      item_category_id: p.item_category_id ? toNumber(p.item_category_id) : null,
      item_category_name: p.item_category_id ? categoryMap.get(p.item_category_id) || null : null,
      item_name: p.item_name,
      hsn: p.hsn,
      barcode: p.barcode,
      sku: p.sku,
      description: p.description,
      initial_qty: toNumber(p.initial_qty),
      min_order_qty: toNumber(p.min_order_qty),
      as_of_date: p.as_of_date,
      initial_cost: toNumber(p.initial_cost),
      sale_price: toNumber(p.sale_price),
      purchase_price: toNumber(p.purchase_price),
      discount: toNumber(p.discount),
      tax_account: p.tax_account,
      remarks: p.remarks,
      image: p.image ? p.image.split(",") : [],
      created_at: p.created_at,
    }));

    return res.status(200).json({
      success: true,
      message: "Products fetched successfully by company",
      data: formattedData,
    });
  } catch (error) {
    console.error("Error fetching products by company ID:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch products",
      error: error.message,
    });
  }
};

// ✅ Update Product
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const productId = parseInt(id, 10);

    if (!productId || isNaN(productId)) {
      return res.status(400).json({ success: false, message: "Valid Product ID required" });
    }

    const existingProduct = await prisma.products.findUnique({ where: { id: productId } });
    if (!existingProduct) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    let imageUrls = [];
    let newImageString = null;

    // ✅ if new images uploaded, upload to Cloudinary
    if (req.files && req.files.image) {
      const files = Array.isArray(req.files.image) ? req.files.image : [req.files.image];

      for (const file of files) {
        const uploadResult = await cloudinary.v2.uploader.upload(file.tempFilePath, {
          folder: "products"
        });
        imageUrls.push(uploadResult.secure_url);
        fs.unlinkSync(file.tempFilePath);
      }
      newImageString = imageUrls.join(",");
    }

    const fields = req.body;

    // Prepare update data
    const updateData = {
      company_id: fields.company_id !== undefined ? toNumber(fields.company_id) : existingProduct.company_id,
      warehouse_id: fields.warehouse_id !== undefined ? toNumber(fields.warehouse_id) : existingProduct.warehouse_id,
      item_category_id: fields.item_category_id !== undefined ? toNumber(fields.item_category_id) : existingProduct.item_category_id,
      item_name: fields.item_name !== undefined ? fields.item_name : existingProduct.item_name,
      hsn: fields.hsn !== undefined ? fields.hsn : existingProduct.hsn,
      barcode: fields.barcode !== undefined ? fields.barcode : existingProduct.barcode,
      sku: fields.sku !== undefined ? fields.sku : existingProduct.sku,
      description: fields.description !== undefined ? fields.description : existingProduct.description,
      initial_qty: fields.initial_qty !== undefined ? toNumber(fields.initial_qty) : existingProduct.initial_qty,
      min_order_qty: fields.min_order_qty !== undefined ? toNumber(fields.min_order_qty) : existingProduct.min_order_qty,
      as_of_date: fields.as_of_date !== undefined ? fields.as_of_date : existingProduct.as_of_date,
      initial_cost: fields.initial_cost !== undefined ? toNumber(fields.initial_cost) : existingProduct.initial_cost,
      sale_price: fields.sale_price !== undefined ? toNumber(fields.sale_price) : existingProduct.sale_price,
      purchase_price: fields.purchase_price !== undefined ? toNumber(fields.purchase_price) : existingProduct.purchase_price,
      discount: fields.discount !== undefined ? toNumber(fields.discount) : existingProduct.discount,
      tax_account: fields.tax_account !== undefined ? fields.tax_account : existingProduct.tax_account,
      remarks: fields.remarks !== undefined ? fields.remarks : existingProduct.remarks,
      image: newImageString !== null ? newImageString : existingProduct.image,
    };

    const updatedProduct = await prisma.products.update({
      where: { id: productId },
      data: updateData,
    });

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: {
        id: toNumber(updatedProduct.id),
        company_id: updatedProduct.company_id ? toNumber(updatedProduct.company_id) : null,
        warehouse_id: updatedProduct.warehouse_id ? toNumber(updatedProduct.warehouse_id) : null,
        item_category_id: updatedProduct.item_category_id ? toNumber(updatedProduct.item_category_id) : null,
        item_name: updatedProduct.item_name,
        hsn: updatedProduct.hsn,
        barcode: updatedProduct.barcode,
        sku: updatedProduct.sku,
        description: updatedProduct.description,
        initial_qty: toNumber(updatedProduct.initial_qty),
        min_order_qty: toNumber(updatedProduct.min_order_qty),
        as_of_date: updatedProduct.as_of_date,
        initial_cost: toNumber(updatedProduct.initial_cost),
        sale_price: toNumber(updatedProduct.sale_price),
        purchase_price: toNumber(updatedProduct.purchase_price),
        discount: toNumber(updatedProduct.discount),
        tax_account: updatedProduct.tax_account,
        remarks: updatedProduct.remarks,
        image: updatedProduct.image ? updatedProduct.image.split(",") : [],
        created_at: updatedProduct.created_at,
      },
    });
  } catch (error) {
    console.error("Error updating product:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update product",
      error: error.message,
    });
  }
};

// ✅ Delete Product
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const productId = parseInt(id, 10);

    if (!productId || isNaN(productId)) {
      return res.status(400).json({ success: false, message: "Valid Product ID required" });
    }

    const existingProduct = await prisma.products.findUnique({ where: { id: productId } });
    if (!existingProduct) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    await prisma.products.delete({ where: { id: productId } });

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting product:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete product",
      error: error.message,
    });
  }
};