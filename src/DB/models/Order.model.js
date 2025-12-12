import mongoose from "mongoose";

const orderStatusEnum = ["received", "in_progress", "completed"];

const orderSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: [true, "Customer is required"],
    },
    package: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Package",
      required: [true, "Package is required"],
    },
    status: {
      type: String,
      enum: orderStatusEnum,
      default: "received",
    },
    totalPrice: {
      type: Number,
      required: [true, "Total price is required"],
      min: [0, "Price must be positive"],
    },
    notes: {
      type: String,
      trim: true,
    },
    managedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
    },
  },
  {
    timestamps: true,
  }
);

export const Order = mongoose.model("Order", orderSchema);


