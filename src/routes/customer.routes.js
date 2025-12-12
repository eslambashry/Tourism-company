import express from "express";
import {
  getAllCustomers,
  getCustomerById,
  createCustomer,
} from "../controllers/customer.controller.js";
import { isAuth } from "../middleware/isAuth.js";
import { systemRoles } from "../utilities/systemRole.js";
import catchError from "../middleware/ErrorHandeling.js";

const router = express.Router();

// Public route (for website - when submitting forms)
router.post("/", catchError(createCustomer));

// Protected routes (admin only)
router.get(
  "/",
  isAuth([systemRoles.SUPER_ADMIN, systemRoles.ADMIN]),
  catchError(getAllCustomers)
);

router.get(
  "/:id",
  isAuth([systemRoles.SUPER_ADMIN, systemRoles.ADMIN]),
  catchError(getCustomerById)
);

export default router;


