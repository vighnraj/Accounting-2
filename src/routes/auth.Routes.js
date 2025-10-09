// src/routes/auth.routes.js
import { Router } from "express";
import { companyLogin, myModules } from "../controllers/auth.controller.js";
import { authCompany } from "../middlewares/authCompany.js";

const router = Router();

// Public route: Company login
router.post("/company-login", companyLogin);

// Protected route: Get modules assigned to the company's plan
router.get("/me/modules", authCompany, myModules);

export default router;