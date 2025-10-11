// src/controllers/auth.controller.js
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();

// ✅ Existing: Company Login
export const companyLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "email and password are required" });
    }

    const company = await prisma.companies.findUnique({
      where: { email },
      select: {
        id: true,
        name: true,
        email: true,
        password_hash: true,
        plan_id: true,
        status: true,
      },
    });

    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    const ok = await bcrypt.compare(password, company.password_hash);
    if (!ok) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    if (company.status !== "Active") {
      return res.status(403).json({ message: "Company not active" });
    }

    const token = jwt.sign(
      {
        company_id: company.id,
        plan_id: company.plan_id,
        name: company.name,
        email: company.email,
      },
      process.env.JWT_SECRET,
      { expiresIn: "12h" }
    );

    return res.status(200).json({
      message: "Login successful",
      data: {
        id: company.id,
        name: company.name,
        email: company.email,
        plan_id: company.plan_id,
        status: company.status,
      },
      token,
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Internal server error", error: error.message });
  }
};

// ✅ Existing: Get Company Modules
export const myModules = async (req, res) => {
  try {
    const { company_id, plan_id } = req.user;

    const planModules = await prisma.plan_modules.findMany({
      where: { plan_id: plan_id },
      include: {
        modules: {
          select: {
            id: true,
            key: true,
            label: true,
          },
        },
      },
    });

    if (planModules.length === 0) {
      return res.status(404).json({ message: "No modules mapped to your plan" });
    }

    const modules = planModules.map(pm => ({
      id: pm.modules.id,
      key: pm.modules.key,
      label: pm.modules.label,
      module_price: pm.module_price,
    }));

    return res.status(200).json({
      message: "Modules fetched successfully",
      data: {
        company_id,
        plan_id,
        modules,
      },
    });
  } catch (error) {
    console.error("Fetch modules error:", error);
    return res.status(500).json({ message: "Internal server error", error: error.message });
  }
};

// ✅ NEW: Superadmin Login
export const superadminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    // Find user in platform_users table
    const user = await prisma.platform_users.findUnique({
      where: { email },
      select: {
        id: true,
        name: true,
        email: true,
        password_hash: true,
        role: true,
        status: true,
      },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check if user is superadmin
    if (user.role !== "superadmin") {
      return res.status(403).json({ message: "Access denied. Only superadmin can login here." });
    }

    if (user.status !== "Active") {
      return res.status(403).json({ message: "Account is not active" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        user_id: user.id,
        role: user.role,
        name: user.name,
        email: user.email,
      },
      process.env.JWT_SECRET,
      { expiresIn: "12h" }
    );

    return res.status(200).json({
      message: "Superadmin login successful",
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    });
  } catch (error) {
    console.error("Superadmin login error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};