import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Utility: Convert to number safely (for Decimal/BigInt) - Not strictly needed for roles, but kept for consistency.
const toNumber = (val) => {
  if (val == null) return 0;
  if (typeof val === 'object' && typeof val.toNumber === 'function') {
    return val.toNumber();
  }
  return Number(val);
};

// ✅ Create Role
export const createRole = async (req, res) => {
  try {
    const { role_name, role_type_id, general_permissions = [] } = req.body;

    if (!role_name || !role_type_id) {
      return res.status(400).json({ status: false, message: "role_name and role_type_id are required" });
    }

    // Ensure general_permissions is an array
    const permissionsArray = Array.isArray(general_permissions) ? general_permissions : [];

    const newRole = await prisma.roles.create({
      data: {
        role_name,
        role_type_id: parseInt(role_type_id),
        general_permissions: JSON.stringify(permissionsArray), // Store as JSON string
      },
    });

    res.status(201).json({ status: true, message: "Role created successfully", data: newRole });
  } catch (error) {
    console.error("Error creating role:", error);
    res.status(500).json({ status: false, message: error.message });
  }
};

// ✅ Get All Roles (without type_name)
export const getAllRoles = async (req, res) => {
  try {
    const roles = await prisma.roles.findMany();

    // Parse general_permissions from JSON string to array
    const cleanedRoles = roles.map(role => ({
      ...role,
      general_permissions: role.general_permissions
        ? JSON.parse(role.general_permissions)
        : [],
      type_name: null, // 👈 Since we can't join, set to null
    }));

    res.json({
      status: true,
      message: "Roles fetched successfully",
      data: cleanedRoles,
    });
  } catch (error) {
    console.error("Error fetching roles:", error);
    res.status(500).json({ status: false, message: error.message });
  }
};

// ✅ Get Role By ID (without type_name)
export const getRoleById = async (req, res) => {
  try {
    const { id } = req.params;

    const role = await prisma.roles.findUnique({
      where: { id: parseInt(id) },
    });

    if (!role) {
      return res.status(404).json({ status: false, message: "Role not found" });
    }

    // Parse general_permissions from JSON string to array
    const cleanedRole = {
      ...role,
      general_permissions: role.general_permissions
        ? JSON.parse(role.general_permissions)
        : [],
      type_name: null, // 👈 Since we can't join, set to null
    };

    res.json({
      status: true,
      message: "Role fetched successfully",
      data: cleanedRole,
    });
  } catch (error) {
    console.error("Error fetching role by ID:", error);
    res.status(500).json({ status: false, message: error.message });
  }
};

// ✅ Get Roles by Company ID (without type_name)
export const getRolesByCompanyId = async (req, res) => {
  try {
    const { company_id } = req.params;

    const roles = await prisma.roles.findMany({
      where: {
        company_id: parseInt(company_id),
      },
    });

    if (roles.length === 0) {
      return res.status(404).json({ status: false, message: "No roles found for this company" });
    }

    // Parse general_permissions from JSON string to array
    const cleanedRoles = roles.map(role => ({
      ...role,
      general_permissions: role.general_permissions
        ? JSON.parse(role.general_permissions)
        : [],
      type_name: null, // 👈 Since we can't join, set to null
    }));

    res.json({
      status: true,
      message: "Roles fetched successfully",
      data: cleanedRoles,
    });
  } catch (error) {
    console.error("Error fetching roles by company ID:", error);
    res.status(500).json({ status: false, message: error.message });
  }
};

// ✅ Update Role
export const updateRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role_name, role_type_id, general_permissions } = req.body;

    // Find the existing role
    const existingRole = await prisma.roles.findUnique({
      where: { id: parseInt(id) },
    });

    if (!existingRole) {
      return res.status(404).json({ status: false, message: "Role not found" });
    }

    // Ensure general_permissions is an array
    const permissionsArray = Array.isArray(general_permissions) ? general_permissions : [];

    // Update the role
    const updatedRole = await prisma.roles.update({
      where: { id: parseInt(id) },
      data: {
        role_name: role_name || existingRole.role_name,
        role_type_id: role_type_id ? parseInt(role_type_id) : existingRole.role_type_id,
        general_permissions: JSON.stringify(permissionsArray), // Store as JSON string
      },
    });

    res.json({ status: true, message: "Role updated successfully", data: updatedRole });
  } catch (error) {
    console.error("Error updating role:", error);
    res.status(500).json({ status: false, message: error.message });
  }
};

// ✅ Delete Role
export const deleteRole = async (req, res) => {
  try {
    const { id } = req.params;

    // Find the role first to check existence (optional, but good for user feedback)
    const existingRole = await prisma.roles.findUnique({
      where: { id: parseInt(id) },
    });

    if (!existingRole) {
      return res.status(404).json({ status: false, message: "Role not found" });
    }

    // Delete the role
    const deletedRole = await prisma.roles.delete({
      where: { id: parseInt(id) },
    });

    res.json({ status: true, message: "Role deleted successfully", data: deletedRole });
  } catch (error) {
    // Check if the error is because the record doesn't exist (Prisma will throw an error)
    if (error.code === 'P2025') { // Record to delete does not exist
      return res.status(404).json({ status: false, message: "Role not found" });
    }
    console.error("Error deleting role:", error);
    res.status(500).json({ status: false, message: error.message });
  }
};