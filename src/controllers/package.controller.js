import { Package } from "../DB/models/Package.model.js";
import CustomError from "../utilities/customError.js";
import catchError from "../middleware/ErrorHandeling.js";
import imagekit from "../utilities/imagekitConfigration.js";

// Create Package
export const createPackage = catchError(async (req, res, next) => {
  const { title, description, price, category } = req.body;

  if (!title || !description || !price) {
    return next(new CustomError("Title, description, and price are required", 400));
  }

  if (!req.file) {
    return next(new CustomError("Package image is required", 400));
  }

  // Upload image to ImageKit
  const imageBuffer = req.file.buffer;
  const imageName = `package_${Date.now()}_${req.file.originalname}`;

  const uploadResponse = await imagekit.upload({
    file: imageBuffer,
    fileName: imageName,
    folder: "/packages",
  });

  const newPackage = await Package.create({
    title,
    description,
    price: Number(price),
    category: category || "other",
    image: uploadResponse.url,
    createdBy: req.authUser._id,
  });

  res.status(201).json({
    success: true,
    message: "Package created successfully",
    data: newPackage,
  });
});

// Get all packages (for admin)
export const getAllPackages = catchError(async (req, res, next) => {
  const packages = await Package.find()
    .populate("createdBy", "name email")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: packages,
  });
});

// Get active packages by category (for website)
export const getActivePackages = catchError(async (req, res, next) => {
  const { category } = req.query;

  const query = { isActive: true };
  if (category && ["honeymoon", "groups", "other"].includes(category)) {
    query.category = category;
  }

  const packages = await Package.find(query).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: packages,
  });
});

// Get single package
export const getPackageById = catchError(async (req, res, next) => {
  const { id } = req.params;

  const packageData = await Package.findById(id).populate("createdBy", "name email");

  if (!packageData) {
    return next(new CustomError("Package not found", 404));
  }

  res.status(200).json({
    success: true,
    data: packageData,
  });
});

// Update Package
export const updatePackage = catchError(async (req, res, next) => {
  const { id } = req.params;
  const { title, description, price, category, isActive } = req.body;

  const packageData = await Package.findById(id);

  if (!packageData) {
    return next(new CustomError("Package not found", 404));
  }

  // Update fields
  if (title) packageData.title = title;
  if (description) packageData.description = description;
  if (price) packageData.price = Number(price);
  if (category) packageData.category = category;
  if (isActive !== undefined) packageData.isActive = isActive;

  // Handle image update if provided
  if (req.file) {
    // Delete old image from ImageKit (if you store fileId, otherwise skip)
    // For now, we'll just upload new image
    const imageBuffer = req.file.buffer;
    const imageName = `package_${Date.now()}_${req.file.originalname}`;

    const uploadResponse = await imagekit.upload({
      file: imageBuffer,
      fileName: imageName,
      folder: "/packages",
    });

    packageData.image = uploadResponse.url;
  }

  await packageData.save();

  res.status(200).json({
    success: true,
    message: "Package updated successfully",
    data: packageData,
  });
});

// Delete Package
export const deletePackage = catchError(async (req, res, next) => {
  const { id } = req.params;

  const packageData = await Package.findById(id);

  if (!packageData) {
    return next(new CustomError("Package not found", 404));
  }

  await Package.findByIdAndDelete(id);

  res.status(200).json({
    success: true,
    message: "Package deleted successfully",
  });
});


