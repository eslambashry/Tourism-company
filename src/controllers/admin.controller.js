import { Admin } from "../DB/models/Admin.model.js";
import CustomError from "../utilities/customError.js";
import { generateToken } from "../utilities/tokenFunctions.js";
import { systemRoles } from "../utilities/systemRole.js";
import catchError from "../middleware/ErrorHandeling.js";

// Login Admin
export const login = catchError(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new CustomError("Email and password are required", 400));
  }

  const admin = await Admin.findOne({ email, isActive: true });

  if (!admin) {
    return next(new CustomError("Invalid email or password", 401));
  }

  const isPasswordMatch = await admin.comparePassword(password);

  if (!isPasswordMatch) {
    return next(new CustomError("Invalid email or password", 401));
  }

  const token = generateToken({
    payload: { _id: admin._id, email: admin.email, role: admin.role },
    signature: process.env.SIGN_IN_TOKEN_SECRET,
    expiresIn: "7d",
  });

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: {
      token,
      admin: {
        _id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    },
  });
});

// Create new admin (only SuperAdmin can do this)
export const createAdmin = catchError(async (req, res, next) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return next(new CustomError("Name, email, and password are required", 400));
  }

  // Check if email already exists
  const existingAdmin = await Admin.findOne({ email });
  if (existingAdmin) {
    return next(new CustomError("Email already exists", 400));
  }

  // Only SuperAdmin can create other admins, and can assign any role
  // Regular admin can only create admins with admin role
  const adminRole = req.authUser.role === systemRoles.SUPER_ADMIN 
    ? (role || systemRoles.ADMIN)
    : systemRoles.ADMIN;

  const newAdmin = await Admin.create({
    name,
    email,
    password,
    role: adminRole,
  });

  res.status(201).json({
    success: true,
    message: "Admin created successfully",
    data: {
      _id: newAdmin._id,
      name: newAdmin.name,
      email: newAdmin.email,
      role: newAdmin.role,
    },
  });
});

// Get all admins
export const getAllAdmins = catchError(async (req, res, next) => {
  const admins = await Admin.find({}, "name email role isActive createdAt");

  res.status(200).json({
    success: true,
    data: admins,
  });
});

// Get current admin profile
export const getProfile = catchError(async (req, res, next) => {
  const admin = await Admin.findById(req.authUser._id, "name email role isActive createdAt");

  res.status(200).json({
    success: true,
    data: admin,
  });
});


