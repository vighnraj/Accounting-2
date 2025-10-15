import express from "express";
import {
  createAccount,
  getAllAccounts,
  getAccountsBySubgroup,
  getAccountById,
  updateAccount,
  deleteAccount,
  getAccountsByCompany,
} from "../controllers/account.controller.js";

const router = express.Router();

router.post("/", createAccount);
router.get("/", getAllAccounts);
router.get("/subgroup/:subgroup_id", getAccountsBySubgroup);
router.get("/company/:company_id", getAccountsByCompany);
router.get("/:id", getAccountById);
router.put("/:id", updateAccount);
router.delete("/:id", deleteAccount);

export default router;
