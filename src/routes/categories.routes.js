// src/routes/categories.routes.js
import express from "express";
import {
  createCategory,
  getAllCategories,
  getCategoriesByCompany,
  getCategoryById,
  updateCategory,
  deleteCategory,
} from "../controllers/categories.controller.js";

const router = express.Router();

// Routes
router.post("/", createCategory);                 // Create
router.get("/", getAllCategories);               // Get all categories
router.get("/company/:company_id", getCategoriesByCompany); // Get by company ID
router.get("/:id", getCategoryById);             // Get by ID
router.put("/:id", updateCategory);              // Update
router.delete("/:id", deleteCategory);           // Delete

export default router;
