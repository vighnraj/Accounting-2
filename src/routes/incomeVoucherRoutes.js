import express from "express";
import { 
  createIncomeVoucher, 
  getIncomeVouchersByCompany, 
  patchIncomeVoucher,
  deleteIncomeVoucher 
} from "../controllers/incomeVoucherController.js";

const router = express.Router();

router.post("/income-vouchers", createIncomeVoucher);                     
router.get("/income-vouchers/company/:company_id", getIncomeVouchersByCompany);
router.patch("/income-vouchers/:id", patchIncomeVoucher);
router.delete("/income-vouchers/:id", deleteIncomeVoucher);   // 🔹 Full Update

export default router;
