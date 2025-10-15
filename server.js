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

import contravouchersRoutes from './src/routes/contraVoucher.routes.js'
import inventoryadjustmentRoutes from './src/routes/inventoryadjustment.Routes.js'

import stockTransferRoutes from './src/routes/stockTransfer.routes.js'


import accountRoutes from './src/routes/account.routes.js'
import uomRoutes from "./src/routes/uomroutes.js";
import unitDetailRoutes from "./src/routes/unitdetailroutes.js";
import warehouseRoutes from "./src/routes/warehousesroutes.js";
import itemCategoryRoutes from "./src/routes/itemcategoryroutes.js";

import productRoutes from "./src/routes/productroutes.js";
import serviceRoutes from "./src/routes/serviceroutes.js";
import platformUsersRoutes from "./src/routes/usersroutes.js";
import roleTypesRoutes from "./src/routes/roletyperoutes.js";
import rolesRoutes from "./src/routes/roleroutes.js";
import moduleRoutes from "./src/routes/modulesroutes.js"; 
import permissionroutes from "./src/routes/permissionroutes.js"; 
import vendorRoutes from "./src/routes/vendorsroutes.js";
import adminuserRoutes from "./src/routes/adminuser.routes.js";

import taxEntryRoutes from "./src/routes/taxEntry.route.js";
import accountsRoutes from "./src/routes/account.routes.js"
import customersRouter from "./src/routes/cutomers.routes.js";

import companySettingsRoutes from "./src/routes/companySetting.routes.js"
import subgroups from "./src/routes/subgroup.routes.js"
import salesOrderRoutes from "./src/routes/salesorder.routes.js"
import categoriesroutes from "./src/routes/category.routes.js"
import incomeVoucherRoutes from "./src/routes/incomeVoucherRoutes.js"
import transactionroutes from "./src/routes/transaction.routes.js"
// import tdsTcsroutes from "./src/routes/tdsTcs.routes.js"


// Config

dotenv.config();
const app = express();
const prisma = new PrismaClient();

// Middleware
app.use(express.urlencoded({ extended: true }));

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

app.use("/api/contravouchers", contravouchersRoutes);

app.use("/api/inventoryadjustment",inventoryadjustmentRoutes)
app.use("/api/stocktransfers", stockTransferRoutes);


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
app.use("/api/roles", rolesRoutes);
app.use("/api/modules", moduleRoutes); 
app.use("/api/permissions", permissionroutes);
app.use("/api/vendors", vendorRoutes);
app.use("/api/tax-entries",taxEntryRoutes);
app.use("/api/customers", customersRouter);

app.use("/api/companysetting", companySettingsRoutes);
app.use("/api/adminuser",adminuserRoutes)
app.use("/api/subgroups", subgroups)
app.use('/api/salesorder', salesOrderRoutes);
app.use("/api/categories", categoriesroutes);
app.use("/api/income-vouchers", incomeVoucherRoutes);
app.use("/api/transactions", transactionroutes);
// app.use("/api/tds-tcs", tdsTcsroutes);




// Root route
app.get("/", (req, res) => {
    res.send("🚀 Server is running successfully!");
    });



// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
