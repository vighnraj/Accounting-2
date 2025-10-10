// src/routes/warehouses.routes.js
import { Router } from "express";
import {
  createWarehouse,
  getAllWarehouses,
  getWarehouseById,
  updateWarehouse,
  deleteWarehouse,
} from "../controllers/warehousescontroller.js";

const router = Router();

// ✅ Create a new warehouse
router.post("/", createWarehouse);

// ✅ Get all warehouses
router.get("/", getAllWarehouses);

// ✅ Get a single warehouse by ID
router.get("/:id", getWarehouseById);

// ✅ Update a warehouse
router.patch("/:id", updateWarehouse); // Using PATCH as per your original code

// ✅ Delete a warehouse
router.delete("/:id", deleteWarehouse);

export default router;