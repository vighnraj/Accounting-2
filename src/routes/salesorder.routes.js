import { Router } from "express";
import { saveOrUpdateSalesOrder } from "../controllers/salesOrderController.js";

const router = Router();

router.post("/", saveOrUpdateSalesOrder);

export default router;