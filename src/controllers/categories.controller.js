// src/controllers/categories.controller.js
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

// Utility: Convert BigInt/Decimal to Number
const toNumber = (val) => {
  if (val == null) return null;
  if (typeof val === "object" && typeof val.toNumber === "function") {
    return val.toNumber();
  }
  return Number(val);
};

// ✅ CREATE Category
export const createCategory = async (req, res) => {
  try {
    const { company_id, name } = req.body;

    if (!company_id || !name) {
      return res.status(400).json({
        success: false,
        message: "Company ID and Name are required",
      });
    }

    const category = await prisma.categories.create({
      data: {
        company_id: toNumber(company_id),
        name,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: category,
    });
  } catch (error) {
    console.error("Error creating category:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create category",
      error: error.message,
    });
  }
};

// ✅ GET ALL Categories
export const getAllCategories = async (req, res) => {
  try {
    const categories = await prisma.categories.findMany({
      orderBy: { created_at: "desc" },
      include: { subgroups: true }, // linked subgroups
    });

    return res.status(200).json({
      success: true,
      message: "All categories fetched successfully",
      data: categories,
    });
  } catch (error) {
    console.error("Error fetching categories:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch categories",
      error: error.message,
    });
  }
};

// ✅ GET Categories by Company ID
export const getCategoriesByCompany = async (req, res) => {
  try {
    const { company_id } = req.params;

    if (!company_id) {
      return res.status(400).json({
        success: false,
        message: "Company ID is required",
      });
    }

    const categories = await prisma.categories.findMany({
      where: { company_id: toNumber(company_id) },
      orderBy: { created_at: "desc" },
      include: { subgroups: true },
    });

    return res.status(200).json({
      success: true,
      message: `Categories for company ${company_id} fetched successfully`,
      data: categories,
    });
  } catch (error) {
    console.error("Error fetching categories by company:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch categories by company",
      error: error.message,
    });
  }
};

// ✅ GET Category By ID
export const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await prisma.categories.findUnique({
      where: { id: toNumber(id) },
      include: { subgroups: true },
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Category fetched successfully",
      data: category,
    });
  } catch (error) {
    console.error("Error fetching category:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch category",
      error: error.message,
    });
  }
};

// ✅ UPDATE Category
export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Category name is required",
      });
    }

    const category = await prisma.categories.update({
      where: { id: toNumber(id) },
      data: { name },
    });

    return res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: category,
    });
  } catch (error) {
    console.error("Error updating category:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update category",
      error: error.message,
    });
  }
};

// ✅ DELETE Category
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    // Optional: disconnect from subgroups
    await prisma.subgroups.updateMany({
      where: {
        categories: { some: { id: toNumber(id) } },
      },
      data: {
        categories: { disconnect: { id: toNumber(id) } },
      },
    });

    await prisma.categories.delete({
      where: { id: toNumber(id) },
    });

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting category:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete category",
      error: error.message,
    });
  }
};
