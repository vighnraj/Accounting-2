// src/controllers/subgroup.controller.js
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

// Utility: Convert BigInt/Decimal to Number
const toNumber = (val) => {
  if (val == null) return null;
  if (typeof val === 'object' && typeof val.toNumber === 'function') {
    return val.toNumber();
  }
  return Number(val);
};

// ✅ CREATE Subgroup
export const createSubgroup = async (req, res) => {
  try {
    const { company_id, name, category_ids } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Subgroup name is required",
      });
    }

    if (!company_id) {
      return res.status(400).json({
        success: false,
        message: "Company ID is required",
      });
    }

    const newSubgroup = await prisma.subgroups.create({
      data: {
        company_id: toNumber(company_id),
        name,
        categories: {
          connect: category_ids?.map(id => ({ id: toNumber(id) })) || [],
        },
      },
      include: {
        categories: true,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Subgroup created successfully",
      data: {
        ...newSubgroup,
        id: toNumber(newSubgroup.id),
        company_id: toNumber(newSubgroup.company_id),
        category_ids: newSubgroup.categories.map(c => toNumber(c.id)),
        category_names: newSubgroup.categories.map(c => c.name),
      },
    });
  } catch (error) {
    console.error("Error creating subgroup:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create subgroup",
      error: error.message,
    });
  }
};

// ✅ GET ALL Subgroups by Company ID
export const getAllSubgroups = async (req, res) => {
  try {
    const { company_id } = req.params;
    
    if (!company_id) {
      return res.status(400).json({
        success: false,
        message: "Company ID is required",
      });
    }

    const subgroups = await prisma.subgroups.findMany({
      where: {
        company_id: toNumber(company_id)
      },
      include: {
        categories: true,
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    const formatted = subgroups.map(sg => ({
      id: toNumber(sg.id),
      company_id: toNumber(sg.company_id),
      name: sg.name || "Unnamed Subgroup",
      created_at: sg.created_at,
      category_ids: sg.categories.map(c => toNumber(c.id)),
      category_names: sg.categories.map(c => c.name),
    }));

    return res.status(200).json({
      success: true,
      message: "All subgroups fetched successfully",
      data: formatted,
    });
  } catch (error) {
    console.error("Error in getAllSubgroups:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch subgroups",
      error: error.message,
    });
  }
};

// ✅ GET Subgroup By ID and Company ID
export const getSubgroupById = async (req, res) => {
  try {
    const { id, company_id } = req.params;
    const subgroupId = toNumber(id);
    const companyId = toNumber(company_id);

    const subgroup = await prisma.subgroups.findFirst({
      where: { 
        id: subgroupId,
        company_id: companyId
      },
      include: {
        categories: true,
      },
    });

    if (!subgroup) {
      return res.status(404).json({
        success: false,
        message: "Subgroup not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Subgroup fetched successfully",
      data: {
        ...subgroup,
        id: toNumber(subgroup.id),
        company_id: toNumber(subgroup.company_id),
        category_ids: subgroup.categories.map(c => toNumber(c.id)),
        category_names: subgroup.categories.map(c => c.name),
      },
    });
  } catch (error) {
    console.error("Error fetching subgroup:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch subgroup",
      error: error.message,
    });
  }
};

// ✅ UPDATE Subgroup
export const updateSubgroup = async (req, res) => {
  try {
    const { id, company_id } = req.params;
    const { name, category_ids } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Subgroup name is required",
      });
    }

    const subgroupId = toNumber(id);
    const companyId = toNumber(company_id);

    const existing = await prisma.subgroups.findFirst({ 
      where: { 
        id: subgroupId,
        company_id: companyId
      } 
    });
    
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Subgroup not found",
      });
    }

    const updated = await prisma.subgroups.update({
      where: { id: subgroupId },
      data: {
        name,
        categories: {
          set: category_ids?.map(id => ({ id: toNumber(id) })) || [],
        },
      },
      include: {
        categories: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Subgroup updated successfully",
      data: {
        ...updated,
        id: toNumber(updated.id),
        company_id: toNumber(updated.company_id),
        category_ids: updated.categories.map(c => toNumber(c.id)),
        category_names: updated.categories.map(c => c.name),
      },
    });
  } catch (error) {
    console.error("Error updating subgroup:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update subgroup",
      error: error.message,
    });
  }
};

// ✅ DELETE Subgroup
export const deleteSubgroup = async (req, res) => {
  try {
    const { id, company_id } = req.params;
    const subgroupId = toNumber(id);
    const companyId = toNumber(company_id);

    const existing = await prisma.subgroups.findFirst({ 
      where: { 
        id: subgroupId,
        company_id: companyId
      } 
    });
    
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Subgroup not found",
      });
    }

    // Delete accounts associated with this subgroup
    await prisma.accounts.deleteMany({
      where: { subgroup_id: subgroupId },
    });

    await prisma.subgroups.delete({
      where: { id: subgroupId },
    });

    return res.status(200).json({
      success: true,
      message: "Subgroup deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting subgroup:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete subgroup",
      error: error.message,
    });
  }
};
