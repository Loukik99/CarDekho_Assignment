import mongoose from "mongoose";
import Car from "../models/Car.js";
import { scoreCars, MUST_HAVE_TAGS } from "../services/recommendationEngine.js";

// POST /api/compare
// Body: { carIds: [id1, id2, ...], mustHaves }
export async function postCompare(req, res) {
  try {
    const { carIds, mustHaves } = req.body;

    if (!Array.isArray(carIds) || carIds.length < 2) {
      return res.status(400).json({ error: "carIds must be an array of at least 2 car IDs" });
    }

    if (mustHaves != null) {
      if (!Array.isArray(mustHaves)) {
        return res.status(400).json({ error: "mustHaves must be an array" });
      }
      const unknown = mustHaves.filter((tag) => !MUST_HAVE_TAGS[tag]);
      if (unknown.length > 0) {
        return res.status(400).json({
          error: `unknown mustHaves tag(s): ${unknown.join(", ")}`,
          validTags: Object.keys(MUST_HAVE_TAGS),
        });
      }
    }

    // Split IDs by format validity before querying. Passing a malformed ID
    // straight to Mongoose's $in throws a CastError — handle it explicitly
    // as a 400 instead of letting it fall through to a generic 500.
    const invalidIds = carIds.filter((id) => !mongoose.Types.ObjectId.isValid(id));
    const wellFormedIds = carIds.filter((id) => mongoose.Types.ObjectId.isValid(id));

    const cars = await Car.find({ _id: { $in: wellFormedIds } });

    // Of the well-formed IDs, some may not correspond to any existing car.
    const foundIds = new Set(cars.map((c) => c._id.toString()));
    const notFoundIds = wellFormedIds.filter((id) => !foundIds.has(id));

    if (cars.length < 2) {
      return res.status(404).json({
        error: "At least 2 valid cars are required to compare",
        found: cars.length,
        invalidIds,
        notFoundIds,
      });
    }

    // No hard filters here: user explicitly chose these cars, compare as-is.
    // mustHaves only influences scoring weights here, never excludes a chosen car.
    // scoreCars sorts by score descending — deterministic for a given data set,
    // so comparison order is always consistent across repeated calls.
    const scored = scoreCars(cars, { mustHaves });

    const response = {
      count: scored.length,
      comparison: scored,
      winner: scored[0].car,
    };

    // Surface partial-failure info without blocking a valid comparison of
    // the remaining cars (e.g. 3 valid IDs + 1 typo still returns a result).
    if (invalidIds.length > 0 || notFoundIds.length > 0) {
      response.warnings = { invalidIds, notFoundIds };
    }

    res.json(response);
  } catch (err) {
    res.status(500).json({ error: "Failed to compare cars", details: err.message });
  }
}
