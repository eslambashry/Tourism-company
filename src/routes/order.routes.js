import express from "express";
import {
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  createOrder,
} from "../controllers/order.controller.js";
import { isAuth } from "../middleware/isAuth.js";
import { systemRoles } from "../utilities/systemRole.js";
import catchError from "../middleware/ErrorHandeling.js";

const router = express.Router();

// Public route (for website - customer booking)
router.post("/", catchError(createOrder));

// Protected routes (admin only)
router.get(
  "/",
  isAuth([systemRoles.SUPER_ADMIN, systemRoles.ADMIN]),
  catchError(getAllOrders)
);

router.get(
  "/:id",
  isAuth([systemRoles.SUPER_ADMIN, systemRoles.ADMIN]),
  catchError(getOrderById)
);

router.put(
  "/:id/status",
  isAuth([systemRoles.SUPER_ADMIN, systemRoles.ADMIN]),
  catchError(updateOrderStatus)
);

export default router;


