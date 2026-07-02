import Car from "../models/Car.js";
import { recommendCars, validateRequirements } from "../services/recommendationEngine.js";

// POST /api/recommend
// Body: { budget, segment, fuelType, mustHaves, limit }
export async function postRecommend(req, res) {
  try {
    const { budget, segment, fuelType, mustHaves, limit } = req.body;

    const { valid, errors } = validateRequirements({ budget, segment, fuelType, mustHaves });
    if (!valid) {
      return res.status(400).json({ error: "Invalid recommendation request", details: errors });
    }

    const cars = await Car.find({}); // small dataset, filter/score in-memory (see recommendationEngine.js)
    const recommendations = recommendCars(cars, { budget, segment, fuelType, mustHaves }, limit || 5);

    if (recommendations.length === 0) {
      return res.json({
        count: 0,
        recommendations: [],
        message: "No cars match these requirements. Try relaxing budget, segment, or mustHaves.",
      });
    }

    res.json({ count: recommendations.length, recommendations });
  } catch (err) {
    res.status(500).json({ error: "Failed to generate recommendations", details: err.message });
  }
}
