import express from "express";
import {
  createContraVoucher,
  getAllContraVouchers,
  getContraVoucherById,
  updateContraVoucher,
  deleteContraVoucher,
  getAccounts
} from "../controllers/contraVoucherController.js";

const router = express.Router();

router.get("/accounts", getAccounts);
router.post("/contra-vouchers", createContraVoucher);
router.get("/contra-vouchers", getAllContraVouchers);
router.get("/contra-vouchers/:id", getContraVoucherById);
router.put("/contra-vouchers/:id", updateContraVoucher);
router.delete("/contra-vouchers/:id", deleteContraVoucher);

export default router;
