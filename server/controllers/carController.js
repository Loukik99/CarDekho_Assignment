import Car from "../models/Car.js";
import { buildCarFilter, buildCarSort } from "../services/carQueryService.js";

// GET /api/cars
// Query params: search, segment, fuelType, maxPrice, minSeats, minSafetyRating, sortBy, order
export async function getCars(req, res) {
  try {
    const filter = buildCarFilter(req.query);
    const sort = buildCarSort(req.query);

    const cars = await Car.find(filter).sort(sort);
    res.json({ count: cars.length, cars });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch cars", details: err.message });
  }
}
