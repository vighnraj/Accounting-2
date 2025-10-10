// src/controllers/warehouses.controller.js
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

// Utility: Convert to number safely (for Decimal/BigInt)
const toNumber = (val) => {
  if (val == null) return 0;
  if (typeof val === 'object' && typeof val.toNumber === 'function') {
    return val.toNumber();
  }
  return Number(val);
};

// ✅ Create Warehouse
export const createWarehouse = async (req, res) => {
  try {
    const { company_id, warehouse_name, location } = req.body;

    // Validate required fields
    if (!warehouse_name) {
      return res.status(400).json({ success: false, message: "Warehouse name is required" });
    }

    const newWarehouse = await prisma.warehouses.create({
      data: {
        company_id: company_id ? toNumber(company_id) : null,
        warehouse_name,
        location: location || null,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Warehouse created successfully",
      data: {
        id: toNumber(newWarehouse.id),
        company_id: newWarehouse.company_id ? toNumber(newWarehouse.company_id) : null,
        warehouse_name: newWarehouse.warehouse_name,
        location: newWarehouse.location,
      },
    });
  } catch (error) {
    console.error("Error creating warehouse:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create warehouse",
      error: error.message,
    });
  }
};

// ✅ Get All Warehouses
export const getAllWarehouses = async (req, res) => {
    try {
      const warehouses = await prisma.warehouses.findMany();
  
      // Extract unique company IDs
      const companyIds = [
        ...new Set(
          warehouses
            .map(w => w.company_id)
            .filter(id => id !== null)
        )
      ];
  
      // Fetch all relevant companies in one query
      const companiesMap = {};
      if (companyIds.length > 0) {
        const companies = await prisma.companies.findMany({
          where: { id: { in: companyIds } },
          select: { id: true, name: true }
        });
        companies.forEach(c => {
          companiesMap[c.id] = c.name;
        });
      }
  
      const formattedWarehouses = warehouses.map(w => ({
        ...w,
        id: toNumber(w.id),
        company_id: w.company_id ? toNumber(w.company_id) : null,
        company_name: w.company_id ? companiesMap[w.company_id] || null : null,
      }));
  
      return res.status(200).json({
        success: true,
        message: "Warehouses fetched successfully",
        data: formattedWarehouses,
      });
    } catch (error) {
      console.error("Error fetching warehouses:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to fetch warehouses",
        error: error.message,
      });
    }
  };

  export const getWarehouseById = async (req, res) => {
    try {
      const { id } = req.params;
      const warehouseId = parseInt(id);
  
      if (isNaN(warehouseId)) {
        return res.status(400).json({ success: false, message: "Invalid warehouse ID" });
      }
  
      const warehouse = await prisma.warehouses.findUnique({
        where: { id: warehouseId },
      });
  
      if (!warehouse) {
        return res.status(404).json({ success: false, message: "Warehouse not found" });
      }
  
      let company_name = null;
      if (warehouse.company_id) {
        const company = await prisma.companies.findUnique({
          where: { id: warehouse.company_id },
          select: { name: true }
        });
        company_name = company?.name || null;
      }
  
      const formattedWarehouse = {
        ...warehouse,
        id: toNumber(warehouse.id),
        company_id: warehouse.company_id ? toNumber(warehouse.company_id) : null,
        company_name,
      };
  
      return res.status(200).json({
        success: true,
        message: "Warehouse fetched successfully",
        data: formattedWarehouse,
      });
    } catch (error) {
      console.error("Error fetching warehouse by ID:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to fetch warehouse",
        error: error.message,
      });
    }
  };

// ✅ Update Warehouse
export const updateWarehouse = async (req, res) => {
  try {
    const { id } = req.params;
    const { warehouse_name, location } = req.body;

    if (!id) {
      return res.status(400).json({ success: false, message: "Warehouse ID is required" });
    }

    const warehouseId = parseInt(id);

    // Check if warehouse exists
    const existingWarehouse = await prisma.warehouses.findUnique({
      where: { id: warehouseId },
    });

    if (!existingWarehouse) {
      return res.status(404).json({ success: false, message: "Warehouse not found" });
    }

    const updatedWarehouse = await prisma.warehouses.update({
      where: { id: warehouseId },
      data: {
        warehouse_name: warehouse_name || existingWarehouse.warehouse_name,
        location: location || null,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Warehouse updated successfully",
      data: {
        id: toNumber(updatedWarehouse.id),
        company_id: updatedWarehouse.company_id ? toNumber(updatedWarehouse.company_id) : null,
        warehouse_name: updatedWarehouse.warehouse_name,
        location: updatedWarehouse.location,
      },
    });
  } catch (error) {
    console.error("Error updating warehouse:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update warehouse",
      error: error.message,
    });
  }
};

// ✅ Delete Warehouse
export const deleteWarehouse = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ success: false, message: "Warehouse ID is required" });
    }

    const warehouseId = parseInt(id);

    // Check if warehouse exists
    const existingWarehouse = await prisma.warehouses.findUnique({
      where: { id: warehouseId },
    });

    if (!existingWarehouse) {
      return res.status(404).json({ success: false, message: "Warehouse not found" });
    }

    await prisma.warehouses.delete({
      where: { id: warehouseId },
    });

    return res.status(200).json({
      success: true,
      message: "Warehouse deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting warehouse:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete warehouse",
      error: error.message,
    });
  }
};