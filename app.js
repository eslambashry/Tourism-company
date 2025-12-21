import color from "@colors/colors"
import express from "express";
import cors from 'cors'
import morgan from "morgan";
import { db } from "./src/DB/dataBaseConnection.js";
<<<<<<< HEAD
import tabbyRoutes from "./src/modules/tabby/tabby.routes.js";
=======
import { globalResponse } from "./src/middleware/ErrorHandeling.js";

// Import routes
import adminRoutes from "./src/routes/admin.routes.js";
import packageRoutes from "./src/routes/package.routes.js";
import bannerRoutes from "./src/routes/banner.routes.js";
import orderRoutes from "./src/routes/order.routes.js";
import customerRoutes from "./src/routes/customer.routes.js";
import serviceRoutes from "./src/routes/service.routes.js";
import homepageRoutes from "./src/routes/homepage.routes.js";
>>>>>>> baef237fe35c01944ab8e1a05c7f86e384d1ea44

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

<<<<<<< HEAD
app.use("/api/payment/", tabbyRoutes);
=======
// Database connection
db;

// API Routes
app.use("/api/admin", adminRoutes);
app.use("/api/packages", packageRoutes);
app.use("/api/banners", bannerRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/homepage", homepageRoutes);

// Homepage route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Tourism Company API",
    version: "1.0.0",
  });
});

// Global error handler (must be last)
app.use(globalResponse);
>>>>>>> baef237fe35c01944ab8e1a05c7f86e384d1ea44

app.listen(port, () => console.log("💡 "+`app port is `.yellow.bold  +  `${port} `.rainbow.bold+ "🌴 "));