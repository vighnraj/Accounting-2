import { Router } from "express";
import {
  createTransfer,
  getAllTransfers,
  getTransfersByCompanyId,
} from "../controllers/stockTransfer.controller.js";

const router = Router();

router.post("/", createTransfer); // ✅ Create
router.get("/", getAllTransfers); // ✅ All
router.get("/company/:companyId", getTransfersByCompanyId); // ✅ Filter by company

export default router;
