import { Router } from "express";
<<<<<<< HEAD
import {
  createAccount,
  getAllAccounts,
  getAccountById,
  updateAccount,
  deleteAccount,
  getAccountByCompany,
} from "../controllers/account.controller.js";
=======
import { createAccount,  getAllAccounts, getAccountById, updateAccount, deleteAccount, getAccountByCompany } from "../controllers/accounts.controller.js";
>>>>>>> 854f4053b683ab3da3a3aa2564799588a33a6a7d
import { authCompany } from "../middlewares/authCompany.js";

const router = Router();

<<<<<<< HEAD
// 🔹 Routes
=======
>>>>>>> 854f4053b683ab3da3a3aa2564799588a33a6a7d
router.post("/", createAccount);
router.get("/", getAllAccounts);
router.get("/:id", getAccountById);
router.patch("/:id", updateAccount);
router.delete("/:id", deleteAccount);
router.get("/getAccountByCompany/:company_id", getAccountByCompany);

<<<<<<< HEAD
=======


>>>>>>> 854f4053b683ab3da3a3aa2564799588a33a6a7d
export default router;
