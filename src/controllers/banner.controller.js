import { Banner } from "../DB/models/Banner.model.js";
import CustomError from "../utilities/customError.js";
import catchError from "../middleware/ErrorHandeling.js";
import imagekit from "../utilities/imagekitConfigration.js";

// Create Banner
export const createBanner = catchError(async (req, res, next) => {
  const { title, link, order } = req.body;

  if (!req.file) {
    return next(new CustomError("Banner image is required", 400));
  }

  // Upload image to ImageKit
  const imageBuffer = req.file.buffer;
  const imageName = `banner_${Date.now()}_${req.file.originalname}`;

  const uploadResponse = await imagekit.upload({
    file: imageBuffer,
    fileName: imageName,
    folder: "/banners",
  });

  const newBanner = await Banner.create({
    title: title || "",
    image: uploadResponse.url,
    link: link || "",
    order: order ? Number(order) : 0,
    createdBy: req.authUser._id,
  });

  res.status(201).json({
    success: true,
    message: "Banner created successfully",
    data: newBanner,
  });
});

// Get all banners (for admin)
export const getAllBanners = catchError(async (req, res, next) => {
  const banners = await Banner.find()
    .populate("createdBy", "name email")
    .sort({ order: 1, createdAt: -1 });

  res.status(200).json({
    success: true,
    data: banners,
  });
});

// Get active banners (for website)
export const getActiveBanners = catchError(async (req, res, next) => {
  const banners = await Banner.find({ isActive: true })
    .sort({ order: 1, createdAt: -1 });

  res.status(200).json({
    success: true,
    data: banners,
  });
});

// Get single banner
export const getBannerById = catchError(async (req, res, next) => {
  const { id } = req.params;

  const banner = await Banner.findById(id).populate("createdBy", "name email");

  if (!banner) {
    return next(new CustomError("Banner not found", 404));
  }

  res.status(200).json({
    success: true,
    data: banner,
  });
});

// Update Banner
export const updateBanner = catchError(async (req, res, next) => {
  const { id } = req.params;
  const { title, link, order, isActive } = req.body;

  const banner = await Banner.findById(id);

  if (!banner) {
    return next(new CustomError("Banner not found", 404));
  }

  // Update fields
  if (title !== undefined) banner.title = title;
  if (link !== undefined) banner.link = link;
  if (order !== undefined) banner.order = Number(order);
  if (isActive !== undefined) banner.isActive = isActive;

  // Handle image update if provided
  if (req.file) {
    const imageBuffer = req.file.buffer;
    const imageName = `banner_${Date.now()}_${req.file.originalname}`;

    const uploadResponse = await imagekit.upload({
      file: imageBuffer,
      fileName: imageName,
      folder: "/banners",
    });

    banner.image = uploadResponse.url;
  }

  await banner.save();

  res.status(200).json({
    success: true,
    message: "Banner updated successfully",
    data: banner,
  });
});

// Delete Banner
export const deleteBanner = catchError(async (req, res, next) => {
  const { id } = req.params;

  const banner = await Banner.findById(id);

  if (!banner) {
    return next(new CustomError("Banner not found", 404));
  }

  await Banner.findByIdAndDelete(id);

  res.status(200).json({
    success: true,
    message: "Banner deleted successfully",
  });
});


