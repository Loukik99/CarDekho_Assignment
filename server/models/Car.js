import mongoose from "mongoose";

const carSchema = new mongoose.Schema(
  {
    make: { type: String, required: true, trim: true },
    model: { type: String, required: true, trim: true },
    variant: { type: String, trim: true },
    priceLakhs: { type: Number, required: true, min: 0 },
    mileageKmpl: { type: Number, required: true, min: 0 },
    segment: {
      type: String,
      required: true,
      enum: ["Hatchback", "Sedan", "SUV", "MUV", "Luxury"],
    },
    fuelType: {
      type: String,
      required: true,
      enum: ["Petrol", "Diesel", "CNG", "Electric", "Hybrid"],
    },
    safetyRating: { type: Number, min: 0, max: 5, required: true },
    seats: { type: Number, required: true, min: 2, max: 9 },
  },
  { timestamps: true }
);

carSchema.index({ segment: 1 });
carSchema.index({ fuelType: 1 });
carSchema.index({ priceLakhs: 1 });

export default mongoose.model("Car", carSchema);
