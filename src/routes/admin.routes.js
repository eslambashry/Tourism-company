import express from "express";
import {
  login,
  createAdmin,
  getAllAdmins,
  getProfile,
} from "../controllers/admin.controller.js";
import { isAuth } from "../middleware/isAuth.js";
import { systemRoles } from "../utilities/systemRole.js";

const router = express.Router();

// Public routes
router.post("/login", login);

// Protected routes - SuperAdmin only
router.post(
  "/create",
  isAuth([systemRoles.SUPER_ADMIN, systemRoles.ADMIN]),
  createAdmin
);

// Protected routes - All admins
router.get("/all", isAuth([systemRoles.SUPER_ADMIN, systemRoles.ADMIN]), getAllAdmins);
router.get("/profile", isAuth([systemRoles.SUPER_ADMIN, systemRoles.ADMIN]), getProfile);

export default router;


