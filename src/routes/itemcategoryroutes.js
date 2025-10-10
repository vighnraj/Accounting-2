// src/routes/itemcategory.routes.js
import { Router } from "express";
import {
  createItemCategory,
  getAllCategoryItem,
} from "../controllers/itemcategorycontroller.js";

const router = Router();

// ✅ Create a new item category
router.post("/", createItemCategory);

// ✅ Get all item categories
router.get("/", getAllCategoryItem);

// Optional: Add update/delete routes later
// router.patch("/:id", updateCategory);
// router.delete("/:id", deleteCategory);

export default router;