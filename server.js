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
import superadminDhasboard from "./src/routes/superadminDhasboard.routes.js";
import planRoutes from "./src/routes/planRoutes.js";
import requestforplanRoutes from "./src/routes/requestforplan.Routes.js"
import authroutes from "./src/routes/auth.Routes.js"
import companyroutes from "./src/routes/companies.Routes.js"
import companyUser from "./src/routes/companyUsers.routes.js"
import voucherRoutes from "./src/routes/voucher.routes.js";
import expenseVoucherRouter from './src/routes/expensevoucher.Routes.js'
import incomeVoucherRoutes from './src/routes/incomeVoucherRoutes.js'
import contravouchersRoutes from './src/routes/contraVoucher.routes.js'
import inventoryadjustmentRoutes from './src/routes/inventoryadjustment.Routes.js'
<<<<<<< HEAD
import stockTransferRoutes from './src/routes/stockTransfer.routes.js'
=======


import accountRoutes from './src/routes/account.routes.js'
import uomRoutes from "./src/routes/uomroutes.js";
import unitDetailRoutes from "./src/routes/unitdetailroutes.js";
import warehouseRoutes from "./src/routes/warehousesroutes.js";
import itemCategoryRoutes from "./src/routes/itemcategoryroutes.js";

import productRoutes from "./src/routes/productroutes.js";
import serviceRoutes from "./src/routes/serviceroutes.js";
import platformUsersRoutes from "./src/routes/usersroutes.js";
import roleTypesRoutes from "./src/routes/roletyperoutes.js";
<<<<<<< HEAD
import rolesRoutes from "./src/routes/roleroutes.js";
import moduleRoutes from "./src/routes/modulesroutes.js"; 
import permissionroutes from "./src/routes/permissionroutes.js"; 
import vendorRoutes from "./src/routes/vendorsroutes.js";
=======

import taxEntryRoutes from "./src/routes/taxEntry.route.js";
import accountsRoutes from "./src/routes/account.routes.js"
import customersRouter from "./src/routes/cutomers.routes.js";
>>>>>>> f5f24545867286b5ccb137aded4e60a67b96f624



>>>>>>> 9c6cdfc550587e14f542a3280fbebbd7b409eca7
// Config

dotenv.config();
const app = express();
const prisma = new PrismaClient();

// Middleware

app.use(cors());
app.use(express.json());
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
app.use("/api/superadmindhasboard", superadminDhasboard);
app.use("/api/plans",planRoutes);
app.use("/api/requestforplan",requestforplanRoutes);
app.use("/api/auth",authroutes);
app.use("/api/companies",companyroutes)
app.use("/api/company-users",companyUser)
app.use("/api/voucher", voucherRoutes);
app.use("/api/expensevoucher", expenseVoucherRouter);
app.use("/api", incomeVoucherRoutes);
app.use("/api/contravouchers", contravouchersRoutes);
<<<<<<< HEAD
app.use("/api/inventoryadjustment",inventoryadjustmentRoutes)
app.use("/api/stocktransfers", stockTransferRoutes);

=======
app.use("/api/inventoryadjustment",inventoryadjustmentRoutes);
app.use("/api/account", accountRoutes);
app.use("/api/inventoryadjustment",inventoryadjustmentRoutes);
app.use("/api/uoms", uomRoutes);
app.use("/api/unit-details", unitDetailRoutes);
app.use("/api/warehouses", warehouseRoutes);
app.use("/api/item-categories", itemCategoryRoutes);
app.use("/api/products", productRoutes); // ✅ NEW ROUTE
app.use("/api/services", serviceRoutes);
app.use("/api/platform-users", platformUsersRoutes);

app.use("/api/role-types", roleTypesRoutes);
<<<<<<< HEAD
app.use("/api/roles", rolesRoutes);
app.use("/api/modules", moduleRoutes); 
app.use("/api/permissions", permissionroutes);
app.use("/api/vendors", vendorRoutes);
=======
app.use("/api/tax-entries",taxEntryRoutes);
app.use("/api/accounts",accountsRoutes);
app.use("/api/customers", customersRouter);
>>>>>>> f5f24545867286b5ccb137aded4e60a67b96f624

>>>>>>> 9c6cdfc550587e14f542a3280fbebbd7b409eca7

// Root route
app.get("/", (req, res) => {
    res.send("🚀 Server is running successfully!");
    });



// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
