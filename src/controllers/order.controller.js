import { Order } from "../DB/models/Order.model.js";
import { Customer } from "../DB/models/Customer.model.js";
import { Package } from "../DB/models/Package.model.js";
import CustomError from "../utilities/customError.js";
import catchError from "../middleware/ErrorHandeling.js";

// Get all orders (for admin)
export const getAllOrders = catchError(async (req, res, next) => {
  const orders = await Order.find()
    .populate("customer", "name email phone")
    .populate("package", "title price image")
    .populate("managedBy", "name email")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: orders,
  });
});

// Get single order
export const getOrderById = catchError(async (req, res, next) => {
  const { id } = req.params;

  const order = await Order.findById(id)
    .populate("customer", "name email phone address")
    .populate("package", "title description price image category")
    .populate("managedBy", "name email");

  if (!order) {
    return next(new CustomError("Order not found", 404));
  }

  res.status(200).json({
    success: true,
    data: order,
  });
});

// Update order status
export const updateOrderStatus = catchError(async (req, res, next) => {
  const { id } = req.params;
  const { status, notes } = req.body;

  const validStatuses = ["received", "in_progress", "completed"];
  
  if (status && !validStatuses.includes(status)) {
    return next(new CustomError(`Status must be one of: ${validStatuses.join(", ")}`, 400));
  }

  const order = await Order.findById(id);

  if (!order) {
    return next(new CustomError("Order not found", 404));
  }

  if (status) order.status = status;
  if (notes !== undefined) order.notes = notes;
  order.managedBy = req.authUser._id;

  await order.save();

  res.status(200).json({
    success: true,
    message: "Order status updated successfully",
    data: order,
  });
});

// Create order (for website - when customer books a package)
export const createOrder = catchError(async (req, res, next) => {
  const { customerId, packageId, notes } = req.body;

  if (!customerId || !packageId) {
    return next(new CustomError("Customer ID and Package ID are required", 400));
  }

  // Verify customer exists
  const customer = await Customer.findById(customerId);
  if (!customer) {
    return next(new CustomError("Customer not found", 404));
  }

  // Verify package exists and is active
  const packageData = await Package.findById(packageId);
  if (!packageData) {
    return next(new CustomError("Package not found", 404));
  }

  if (!packageData.isActive) {
    return next(new CustomError("Package is not available", 400));
  }

  const newOrder = await Order.create({
    customer: customerId,
    package: packageId,
    totalPrice: packageData.price,
    notes: notes || "",
    status: "received",
  });

  const order = await Order.findById(newOrder._id)
    .populate("customer", "name email phone")
    .populate("package", "title price image");

  res.status(201).json({
    success: true,
    message: "Order created successfully",
    data: order,
  });
});


