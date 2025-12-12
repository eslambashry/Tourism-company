import express from "express";
import {
  createBanner,
  getAllBanners,
  getActiveBanners,
  getBannerById,
  updateBanner,
  deleteBanner,
} from "../controllers/banner.controller.js";
import { isAuth } from "../middleware/isAuth.js";
import { systemRoles } from "../utilities/systemRole.js";
import { multerCloudFunction } from "../services/multerCloud.js";
import catchError from "../middleware/ErrorHandeling.js";

const router = express.Router();

// Public routes (for website)
router.get("/active", catchError(getActiveBanners));
router.get("/:id", catchError(getBannerById));

// Protected routes (admin only)
router.post(
  "/",
  isAuth([systemRoles.SUPER_ADMIN, systemRoles.ADMIN]),
  multerCloudFunction().single("image"),
  catchError(createBanner)
);

router.get(
  "/",
  isAuth([systemRoles.SUPER_ADMIN, systemRoles.ADMIN]),
  catchError(getAllBanners)
);

router.put(
  "/:id",
  isAuth([systemRoles.SUPER_ADMIN, systemRoles.ADMIN]),
  multerCloudFunction().single("image"),
  catchError(updateBanner)
);

router.delete(
  "/:id",
  isAuth([systemRoles.SUPER_ADMIN, systemRoles.ADMIN]),
  catchError(deleteBanner)
);

export default router;


