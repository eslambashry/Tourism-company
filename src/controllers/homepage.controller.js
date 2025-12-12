import { Banner } from "../DB/models/Banner.model.js";
import { Package } from "../DB/models/Package.model.js";
import catchError from "../middleware/ErrorHandeling.js";

// Get homepage data (banners + main packages)
export const getHomepageData = catchError(async (req, res, next) => {
  // Get active banners
  const banners = await Banner.find({ isActive: true })
    .sort({ order: 1, createdAt: -1 })
    .select("title image link");

  // Get main packages (honeymoon and groups)
  const honeymoonPackages = await Package.find({
    isActive: true,
    category: "honeymoon",
  })
    .sort({ createdAt: -1 })
    .select("title description price image category")
    .limit(6);

  const groupPackages = await Package.find({
    isActive: true,
    category: "groups",
  })
    .sort({ createdAt: -1 })
    .select("title description price image category")
    .limit(6);

  res.status(200).json({
    success: true,
    data: {
      banners,
      packages: {
        honeymoon: honeymoonPackages,
        groups: groupPackages,
      },
    },
  });
});


