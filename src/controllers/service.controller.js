import { Service } from "../DB/models/Service.model.js";
import { ServiceRequest } from "../DB/models/ServiceRequest.model.js";
import { Customer } from "../DB/models/Customer.model.js";
import CustomError from "../utilities/customError.js";
import catchError from "../middleware/ErrorHandeling.js";
import imagekit from "../utilities/imagekitConfigration.js";

// Get all services (for website)
export const getAllServices = catchError(async (req, res, next) => {
  const services = await Service.find({ isActive: true }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: services,
  });
});

// Get all services (for admin - including inactive)
export const getAllServicesAdmin = catchError(async (req, res, next) => {
  const services = await Service.find().sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: services,
  });
});

// Get single service
export const getServiceById = catchError(async (req, res, next) => {
  const { id } = req.params;

  const service = await Service.findById(id);

  if (!service) {
    return next(new CustomError("Service not found", 404));
  }

  res.status(200).json({
    success: true,
    data: service,
  });
});

// Create service (admin only)
export const createService = catchError(async (req, res, next) => {
  const { name, description, hasForm } = req.body;

  if (!name || !description) {
    return next(new CustomError("Name and description are required", 400));
  }

  // Check if service name already exists
  const existingService = await Service.findOne({ name });
  if (existingService) {
    return next(new CustomError("Service name already exists", 400));
  }

  let imageUrl = "";
  if (req.file) {
    const imageBuffer = req.file.buffer;
    const imageName = `service_${Date.now()}_${req.file.originalname}`;

    const uploadResponse = await imagekit.upload({
      file: imageBuffer,
      fileName: imageName,
      folder: "/services",
    });

    imageUrl = uploadResponse.url;
  }

  const newService = await Service.create({
    name,
    description,
    image: imageUrl,
    hasForm: hasForm === "true" || hasForm === true,
  });

  res.status(201).json({
    success: true,
    message: "Service created successfully",
    data: newService,
  });
});

// Update service
export const updateService = catchError(async (req, res, next) => {
  const { id } = req.params;
  const { name, description, hasForm, isActive } = req.body;

  const service = await Service.findById(id);

  if (!service) {
    return next(new CustomError("Service not found", 404));
  }

  if (name) service.name = name;
  if (description) service.description = description;
  if (hasForm !== undefined) service.hasForm = hasForm === "true" || hasForm === true;
  if (isActive !== undefined) service.isActive = isActive === "true" || isActive === true;

  if (req.file) {
    const imageBuffer = req.file.buffer;
    const imageName = `service_${Date.now()}_${req.file.originalname}`;

    const uploadResponse = await imagekit.upload({
      file: imageBuffer,
      fileName: imageName,
      folder: "/services",
    });

    service.image = uploadResponse.url;
  }

  await service.save();

  res.status(200).json({
    success: true,
    message: "Service updated successfully",
    data: service,
  });
});

// Submit service request form (for website)
export const submitServiceRequest = catchError(async (req, res, next) => {
  const { serviceId, customerId, formData } = req.body;

  if (!serviceId || !customerId) {
    return next(new CustomError("Service ID and Customer ID are required", 400));
  }

  // Verify service exists and has form
  const service = await Service.findById(serviceId);
  if (!service) {
    return next(new CustomError("Service not found", 404));
  }

  if (!service.hasForm) {
    return next(new CustomError("This service does not accept form submissions", 400));
  }

  // Verify customer exists
  const customer = await Customer.findById(customerId);
  if (!customer) {
    return next(new CustomError("Customer not found", 404));
  }

  const newServiceRequest = await ServiceRequest.create({
    service: serviceId,
    customer: customerId,
    formData: formData || {},
    status: "pending",
  });

  const serviceRequest = await ServiceRequest.findById(newServiceRequest._id)
    .populate("service", "name description")
    .populate("customer", "name email phone");

  res.status(201).json({
    success: true,
    message: "Service request submitted successfully",
    data: serviceRequest,
  });
});

// Get all service requests (for admin)
export const getAllServiceRequests = catchError(async (req, res, next) => {
  const serviceRequests = await ServiceRequest.find()
    .populate("service", "name description")
    .populate("customer", "name email phone")
    .populate("managedBy", "name email")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: serviceRequests,
  });
});

// Update service request status
export const updateServiceRequestStatus = catchError(async (req, res, next) => {
  const { id } = req.params;
  const { status, notes } = req.body;

  const validStatuses = ["pending", "in_progress", "completed", "cancelled"];

  if (status && !validStatuses.includes(status)) {
    return next(
      new CustomError(`Status must be one of: ${validStatuses.join(", ")}`, 400)
    );
  }

  const serviceRequest = await ServiceRequest.findById(id);

  if (!serviceRequest) {
    return next(new CustomError("Service request not found", 404));
  }

  if (status) serviceRequest.status = status;
  if (notes !== undefined) serviceRequest.notes = notes;
  serviceRequest.managedBy = req.authUser._id;

  await serviceRequest.save();

  res.status(200).json({
    success: true,
    message: "Service request updated successfully",
    data: serviceRequest,
  });
});

