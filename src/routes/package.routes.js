import express from "express";
import {
  createPackage,
  getAllPackages,
  getActivePackages,
  getPackageById,
  updatePackage,
  deletePackage,
} from "../controllers/package.controller.js";
import { isAuth } from "../middleware/isAuth.js";
import { systemRoles } from "../utilities/systemRole.js";
import { multerCloudFunction } from "../services/multerCloud.js";
import catchError from "../middleware/ErrorHandeling.js";

const router = express.Router();

// Public routes (for website)
router.get("/active", catchError(getActivePackages));
router.get("/:id", catchError(getPackageById));

// Protected routes (admin only)
router.post(
  "/",
  isAuth([systemRoles.SUPER_ADMIN, systemRoles.ADMIN]),
  multerCloudFunction().single("image"),
  catchError(createPackage)
);

router.get(
  "/",
  isAuth([systemRoles.SUPER_ADMIN, systemRoles.ADMIN]),
  catchError(getAllPackages)
);

router.put(
  "/:id",
  isAuth([systemRoles.SUPER_ADMIN, systemRoles.ADMIN]),
  multerCloudFunction().single("image"),
  catchError(updatePackage)
);

router.delete(
  "/:id",
  isAuth([systemRoles.SUPER_ADMIN, systemRoles.ADMIN]),
  catchError(deletePackage)
);

export default router;


