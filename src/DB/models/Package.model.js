import mongoose from "mongoose";

const packageSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Package title is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Package description is required"],
    },
    price: {
      type: Number,
      required: [true, "Package price is required"],
      min: [0, "Price must be positive"],
    },
    image: {
      type: String,
      required: [true, "Package image is required"],
    },
    category: {
      type: String,
      enum: ["honeymoon", "groups", "other"],
      default: "other",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Package = mongoose.model("Package", packageSchema);


