import { Customer } from "../DB/models/Customer.model.js";
import { Order } from "../DB/models/Order.model.js";
import { ServiceRequest } from "../DB/models/ServiceRequest.model.js";
import CustomError from "../utilities/customError.js";
import catchError from "../middleware/ErrorHandeling.js";

// Get all customers (for admin)
export const getAllCustomers = catchError(async (req, res, next) => {
  const customers = await Customer.find().sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: customers,
  });
});

// Get single customer with orders and service requests
export const getCustomerById = catchError(async (req, res, next) => {
  const { id } = req.params;

  const customer = await Customer.findById(id);

  if (!customer) {
    return next(new CustomError("Customer not found", 404));
  }

  // Get customer orders
  const orders = await Order.find({ customer: id })
    .populate("package", "title price image")
    .sort({ createdAt: -1 });

  // Get customer service requests
  const serviceRequests = await ServiceRequest.find({ customer: id })
    .populate("service", "name description")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: {
      customer,
      orders,
      serviceRequests,
    },
  });
});

// Create customer (for website - when submitting forms)
export const createCustomer = catchError(async (req, res, next) => {
  const { name, email, phone, address } = req.body;

  if (!name || !email || !phone) {
    return next(new CustomError("Name, email, and phone are required", 400));
  }

  // Check if customer already exists with this email
  let customer = await Customer.findOne({ email });

  if (customer) {
    // Update customer info if exists
    if (name) customer.name = name;
    if (phone) customer.phone = phone;
    if (address) customer.address = address;
    await customer.save();
  } else {
    // Create new customer
    customer = await Customer.create({
      name,
      email,
      phone,
      address: address || "",
    });
  }

  res.status(201).json({
    success: true,
    message: "Customer created successfully",
    data: customer,
  });
});


