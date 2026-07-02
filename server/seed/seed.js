import "dotenv/config";
import { connectDB } from "../config/db.js";
import Car from "../models/Car.js";
import mongoose from "mongoose";

// Realistic Indian market data, approx ex-showroom prices (Lakhs INR) and ARAI/real-world mileage.
// Safety ratings based on Global NCAP / Bharat NCAP adult protection stars (0-5) where tested; else reasonable estimate.
const cars = [
  { make: "Maruti Suzuki", model: "Alto K10", variant: "VXI", priceLakhs: 4.5, mileageKmpl: 24.9, segment: "Hatchback", fuelType: "Petrol", safetyRating: 2, seats: 5 },
  { make: "Maruti Suzuki", model: "Wagon R", variant: "VXI", priceLakhs: 6.1, mileageKmpl: 23.5, segment: "Hatchback", fuelType: "Petrol", safetyRating: 2, seats: 5 },
  { make: "Maruti Suzuki", model: "Wagon R", variant: "CNG LXI", priceLakhs: 6.9, mileageKmpl: 33.5, segment: "Hatchback", fuelType: "CNG", safetyRating: 2, seats: 5 },
  { make: "Maruti Suzuki", model: "Swift", variant: "ZXI", priceLakhs: 7.9, mileageKmpl: 22.4, segment: "Hatchback", fuelType: "Petrol", safetyRating: 2, seats: 5 },
  { make: "Maruti Suzuki", model: "Baleno", variant: "Alpha", priceLakhs: 9.5, mileageKmpl: 22.9, segment: "Hatchback", fuelType: "Petrol", safetyRating: 3, seats: 5 },
  { make: "Tata", model: "Tiago", variant: "XZ+", priceLakhs: 7.4, mileageKmpl: 20.1, segment: "Hatchback", fuelType: "Petrol", safetyRating: 4, seats: 5 },
  { make: "Tata", model: "Altroz", variant: "XZ+", priceLakhs: 9.8, mileageKmpl: 19.3, segment: "Hatchback", fuelType: "Petrol", safetyRating: 5, seats: 5 },
  { make: "Hyundai", model: "i20", variant: "Sportz", priceLakhs: 8.8, mileageKmpl: 20.3, segment: "Hatchback", fuelType: "Petrol", safetyRating: 3, seats: 5 },
  { make: "Toyota", model: "Glanza", variant: "V CNG", priceLakhs: 9.2, mileageKmpl: 28.6, segment: "Hatchback", fuelType: "CNG", safetyRating: 3, seats: 5 },
  { make: "Maruti Suzuki", model: "Dzire", variant: "ZXI", priceLakhs: 9.6, mileageKmpl: 24.4, segment: "Sedan", fuelType: "Petrol", safetyRating: 2, seats: 5 },
  { make: "Honda", model: "Amaze", variant: "VX", priceLakhs: 10.5, mileageKmpl: 18.6, segment: "Sedan", fuelType: "Petrol", safetyRating: 4, seats: 5 },
  { make: "Honda", model: "City", variant: "V", priceLakhs: 13.3, mileageKmpl: 18.4, segment: "Sedan", fuelType: "Petrol", safetyRating: 4, seats: 5 },
  { make: "Hyundai", model: "Verna", variant: "SX", priceLakhs: 14.6, mileageKmpl: 18.3, segment: "Sedan", fuelType: "Petrol", safetyRating: 3, seats: 5 },
  { make: "Skoda", model: "Slavia", variant: "Style AT", priceLakhs: 16.9, mileageKmpl: 18.7, segment: "Sedan", fuelType: "Petrol", safetyRating: 5, seats: 5 },
  { make: "Volkswagen", model: "Virtus", variant: "GT", priceLakhs: 17.4, mileageKmpl: 18.1, segment: "Sedan", fuelType: "Petrol", safetyRating: 5, seats: 5 },
  { make: "Tata", model: "Punch", variant: "Creative", priceLakhs: 8.9, mileageKmpl: 18.8, segment: "SUV", fuelType: "Petrol", safetyRating: 5, seats: 5 },
  { make: "Tata", model: "Nexon", variant: "XZ+", priceLakhs: 12.4, mileageKmpl: 17.4, segment: "SUV", fuelType: "Petrol", safetyRating: 5, seats: 5 },
  { make: "Tata", model: "Nexon EV", variant: "Max", priceLakhs: 16.9, mileageKmpl: 0, segment: "SUV", fuelType: "Electric", safetyRating: 5, seats: 5 },
  { make: "Hyundai", model: "Venue", variant: "SX(O)", priceLakhs: 13.2, mileageKmpl: 18.2, segment: "SUV", fuelType: "Petrol", safetyRating: 3, seats: 5 },
  { make: "Hyundai", model: "Creta", variant: "SX(O)", priceLakhs: 19.2, mileageKmpl: 16.8, segment: "SUV", fuelType: "Petrol", safetyRating: 3, seats: 5 },
  { make: "Kia", model: "Seltos", variant: "GTX+", priceLakhs: 20.5, mileageKmpl: 16.5, segment: "SUV", fuelType: "Petrol", safetyRating: 3, seats: 5 },
  { make: "Mahindra", model: "Scorpio-N", variant: "Z8", priceLakhs: 23.9, mileageKmpl: 15.0, segment: "SUV", fuelType: "Diesel", safetyRating: 4, seats: 7 },
  { make: "Mahindra", model: "XUV700", variant: "AX7", priceLakhs: 25.8, mileageKmpl: 15.5, segment: "SUV", fuelType: "Diesel", safetyRating: 5, seats: 7 },
  { make: "MG", model: "ZS EV", variant: "Excite", priceLakhs: 20.9, mileageKmpl: 0, segment: "SUV", fuelType: "Electric", safetyRating: 5, seats: 5 },
  { make: "Toyota", model: "Innova Crysta", variant: "GX", priceLakhs: 22.8, mileageKmpl: 13.7, segment: "MUV", fuelType: "Diesel", safetyRating: 4, seats: 7 },
  { make: "Maruti Suzuki", model: "Ertiga", variant: "ZXI", priceLakhs: 12.3, mileageKmpl: 20.5, segment: "MUV", fuelType: "Petrol", safetyRating: 4, seats: 7 },
  { make: "BMW", model: "3 Series", variant: "330Li", priceLakhs: 52.5, mileageKmpl: 16.1, segment: "Luxury", fuelType: "Petrol", safetyRating: 5, seats: 5 },
  { make: "Mercedes-Benz", model: "C-Class", variant: "C300d", priceLakhs: 68.0, mileageKmpl: 18.0, segment: "Luxury", fuelType: "Diesel", safetyRating: 5, seats: 5 },
  { make: "Audi", model: "Q3", variant: "Premium Plus", priceLakhs: 51.4, mileageKmpl: 15.9, segment: "Luxury", fuelType: "Petrol", safetyRating: 5, seats: 5 },
];

async function run() {
  await connectDB();
  await Car.deleteMany({});
  await Car.insertMany(cars);
  console.log(`Seeded ${cars.length} cars`);
  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
