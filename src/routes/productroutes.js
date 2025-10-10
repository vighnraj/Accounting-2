// src/routes/product.routes.js
import { Router } from "express";
import {
  createProduct,
  getAllProducts,
  getProductById,
  getProductsByCompanyId,
  updateProduct,
  deleteProduct,
} from "../controllers/productcontroller.js";

const router = Router();

// ✅ Create a new product
router.post("/", createProduct);

// ✅ Get all products
router.get("/", getAllProducts);

// ✅ Get a single product by ID
router.get("/:id", getProductById);

// ✅ Get products by company ID
router.get("/getProductsByCompanyId/:company_id", getProductsByCompanyId);

// ✅ Update a product
router.patch("/:id", updateProduct);

// ✅ Delete a product
router.delete("/:id", deleteProduct);

export default router;