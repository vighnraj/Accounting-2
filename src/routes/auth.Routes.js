// src/routes/auth.routes.js
import { Router } from "express";
import { companyLogin, myModules, superadminLogin } from "../controllers/auth.controller.js";
import { authCompany } from "../middlewares/authCompany.js";

const router = Router();

// Public routes
router.post("/company-login", companyLogin);
router.post("/superadmin-login", superadminLogin); // ✅ NEW

// Protected route
router.get("/me/modules", authCompany, myModules);

export default router;