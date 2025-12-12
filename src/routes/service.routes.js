import express from "express";
import {
  getAllServices,
  getAllServicesAdmin,
  getServiceById,
  createService,
  updateService,
  submitServiceRequest,
  getAllServiceRequests,
  updateServiceRequestStatus,
} from "../controllers/service.controller.js";
import { isAuth } from "../middleware/isAuth.js";
import { systemRoles } from "../utilities/systemRole.js";
import { multerCloudFunction } from "../services/multerCloud.js";
import catchError from "../middleware/ErrorHandeling.js";

const router = express.Router();

// Public routes (for website)
router.get("/", catchError(getAllServices));
router.get("/:id", catchError(getServiceById));
router.post("/request", catchError(submitServiceRequest));

// Protected routes (admin only)
router.get(
  "/admin/all",
  isAuth([systemRoles.SUPER_ADMIN, systemRoles.ADMIN]),
  catchError(getAllServicesAdmin)
);

router.post(
  "/",
  isAuth([systemRoles.SUPER_ADMIN, systemRoles.ADMIN]),
  multerCloudFunction().single("image"),
  catchError(createService)
);

router.put(
  "/:id",
  isAuth([systemRoles.SUPER_ADMIN, systemRoles.ADMIN]),
  multerCloudFunction().single("image"),
  catchError(updateService)
);

router.get(
  "/requests/all",
  isAuth([systemRoles.SUPER_ADMIN, systemRoles.ADMIN]),
  catchError(getAllServiceRequests)
);

router.put(
  "/requests/:id/status",
  isAuth([systemRoles.SUPER_ADMIN, systemRoles.ADMIN]),
  catchError(updateServiceRequestStatus)
);

export default router;


