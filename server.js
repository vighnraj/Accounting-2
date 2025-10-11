import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import morgan from "morgan";

import fileUpload from "express-fileupload"; // 👈 ADD THIS

import { PrismaClient } from "@prisma/client";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

// Routes
import accountsRoutes from "./src/routes/superadminDhasboard.routes.js";
import planRoutes from "./src/routes/planRoutes.js";
import requestforplanRoutes from "./src/routes/requestforplan.Routes.js"
import authroutes from "./src/routes/auth.Routes.js"
import companyroutes from "./src/routes/companies.Routes.js"
import companyUser from "./src/routes/companyUsers.routes.js"
import voucherRoutes from "./src/routes/voucher.routes.js";
import expenseVoucherRouter from './src/routes/expensevoucher.Routes.js'
import ewaybillRoutes from "./src/routes/ewaybill.routes.js"

import incomeVoucherRoutes from './src/routes/incomeVoucherRoutes.js'
import contravouchersRoutes from './src/routes/contraVoucher.routes.js'
import inventoryadjustmentRoutes from './src/routes/inventoryadjustment.Routes.js'
import stockTransferRoutes from './src/routes/stockTransfer.routes.js'

// Config


dotenv.config();
const app = express();
const prisma = new PrismaClient();

// Middleware
app.use(express.json()); // ← THIS WAS MISSING!
app.use(cors());

app.use(fileUpload({ // 👈 FOR form-data WITH FILES
  useTempFiles: true,
  tempFileDir: './tmp/'
}));

// Serve uploaded files
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, 'uploads');

// ✅ Create uploads folder if it doesn't exist
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
}
app.use(morgan('dev'));
app.use('/uploads', express.static(uploadsDir));

// Routes
app.use("/api/superadmindhasboard", accountsRoutes);
app.use("/api/plans",planRoutes);
app.use("/api/requestforplan",requestforplanRoutes);
app.use("/api/auth",authroutes);
app.use("/api/companies",companyroutes)
app.use("/api/company-users",companyUser)
app.use("/api/voucher", voucherRoutes);
app.use("/api/expensevoucher", expenseVoucherRouter);
app.use("/api/ewaybills",ewaybillRoutes);
app.use("/api", incomeVoucherRoutes);
app.use("/api/contravouchers", contravouchersRoutes);
app.use("/api/inventoryadjustment",inventoryadjustmentRoutes)
app.use("/api/stocktransfers", stockTransferRoutes);



// Root route
app.get("/", (req, res) => {
    res.send("🚀 Server is running successfully!");
});

// Example: get all companies (optional)
app.get("/companies", async (req, res) => {
    try {
        const companies = await prisma.company.findMany();
        res.json(companies);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
