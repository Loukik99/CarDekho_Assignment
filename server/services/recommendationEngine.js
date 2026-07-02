// ── mustHaves vocabulary ──────────────────────────────────────────────
// Data-driven requirement tags. Each tag maps to a hard-filter predicate
// and an optional weight boost. Adding a new tag never touches scoring
// logic below — this is what keeps the engine free of hardcoded cars.
export const MUST_HAVE_TAGS = {
  "7-seater": {
    predicate: (car) => car.seats >= 7,
    boostAxis: null, // pure hard filter, no scoring influence
  },
  "high-safety": {
    predicate: (car) => car.safetyRating >= 4,
    boostAxis: "safety",
  },
  "high-mileage": {
    // Electric cars have no kmpl figure; this filter doesn't apply to them,
    // so they're never excluded by it (avoids punishing EVs for a metric
    // that isn't meaningful for their fuel type).
    predicate: (car) => car.fuelType === "Electric" || car.mileageKmpl >= 18,
    boostAxis: "mileage",
  },
};

const VALID_SEGMENTS = ["Hatchback", "Sedan", "SUV", "MUV", "Luxury"];
const VALID_FUEL_TYPES = ["Petrol", "Diesel", "CNG", "Electric", "Hybrid"];

const BASE_WEIGHTS = { mileage: 0.33, safety: 0.34, price: 0.33 };
const BOOST_AMOUNT = 0.15;

// ── Input validation ──────────────────────────────────────────────────
// Returns { valid: boolean, errors: string[] }. Controller decides how to
// respond (400 + errors) — this stays framework-agnostic on purpose.
export function validateRequirements({ budget, segment, fuelType, mustHaves }) {
  const errors = [];

  if (budget == null || typeof budget !== "number" || budget <= 0) {
    errors.push("budget is required and must be a positive number");
  }

  if (segment != null && !VALID_SEGMENTS.includes(segment)) {
    errors.push(`segment must be one of: ${VALID_SEGMENTS.join(", ")}`);
  }

  if (fuelType != null && !VALID_FUEL_TYPES.includes(fuelType)) {
    errors.push(`fuelType must be one of: ${VALID_FUEL_TYPES.join(", ")}`);
  }

  if (mustHaves != null) {
    if (!Array.isArray(mustHaves)) {
      errors.push("mustHaves must be an array");
    } else {
      const unknown = mustHaves.filter((tag) => !MUST_HAVE_TAGS[tag]);
      if (unknown.length > 0) {
        errors.push(`unknown mustHaves tag(s): ${unknown.join(", ")}. Valid tags: ${Object.keys(MUST_HAVE_TAGS).join(", ")}`);
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

// ── Hard filters ───────────────────────────────────────────────────────
// Cars failing any of these are excluded outright, never scored.
export function applyHardFilters(cars, { budget, segment, fuelType, mustHaves = [] }) {
  return cars.filter((car) => {
    if (budget != null && car.priceLakhs > budget) return false;
    if (segment && car.segment !== segment) return false;
    if (fuelType && car.fuelType !== fuelType) return false;

    for (const tag of mustHaves) {
      const rule = MUST_HAVE_TAGS[tag];
      if (rule && !rule.predicate(car)) return false;
    }

    return true;
  });
}

// ── Weight calculation ─────────────────────────────────────────────────
// Reusable: derives scoring weights from mustHaves tags. Each tag with a
// boostAxis nudges that axis up; the rest is redistributed proportionally
// so weights always sum to 1. No mustHaves → near-equal default weights.
export function calculateWeights(mustHaves = []) {
  const weights = { ...BASE_WEIGHTS };
  const boostAxes = mustHaves
    .map((tag) => MUST_HAVE_TAGS[tag]?.boostAxis)
    .filter(Boolean);

  for (const axis of boostAxes) {
    const otherAxes = Object.keys(weights).filter((a) => a !== axis);
    weights[axis] += BOOST_AMOUNT;
    otherAxes.forEach((a) => {
      weights[a] -= BOOST_AMOUNT / otherAxes.length;
    });
  }

  return weights;
}

function normalize(value, min, max) {
  if (max === min) return 1;
  return (value - min) / (max - min);
}

// ── Scoring ─────────────────────────────────────────────────────────────
// Reusable by both /recommend and /compare — takes any candidate set and
// optional mustHaves (for weight boosting), returns scored + sorted results.
export function scoreCars(cars, { mustHaves = [], budget } = {}) {
  if (cars.length === 0) return [];

  const weights = calculateWeights(mustHaves);

  // Electric cars get a neutral mileage score (0.5) instead of being scored
  // on a metric (kmpl) that doesn't apply to them — prevents them being
  // unfairly dragged to the bottom of mileage-based ranking.
  const nonElectricCars = cars.filter((c) => c.fuelType !== "Electric");
  const mileages = nonElectricCars.map((c) => c.mileageKmpl);
  const mileageMin = mileages.length ? Math.min(...mileages) : 0;
  const mileageMax = mileages.length ? Math.max(...mileages) : 1;

  const safetyRatings = cars.map((c) => c.safetyRating);
  const safetyMin = Math.min(...safetyRatings);
  const safetyMax = Math.max(...safetyRatings);

  const prices = cars.map((c) => c.priceLakhs);
  const priceMin = Math.min(...prices);
  const priceMax = Math.max(...prices);

  const results = cars.map((car) => {
    const mileageScore =
      car.fuelType === "Electric" ? 0.5 : normalize(car.mileageKmpl, mileageMin, mileageMax);
    const safetyScore = normalize(car.safetyRating, safetyMin, safetyMax);

    let priceEfficiencyScore = 1 - normalize(car.priceLakhs, priceMin, priceMax);
    if (budget) {
      const headroom = (budget - car.priceLakhs) / budget;
      priceEfficiencyScore = (priceEfficiencyScore + Math.max(0, headroom)) / 2;
    }

    const score =
      mileageScore * weights.mileage +
      safetyScore * weights.safety +
      priceEfficiencyScore * weights.price;

    return {
      car,
      score: Number(score.toFixed(4)),
      breakdown: {
        mileageScore: Number(mileageScore.toFixed(3)),
        safetyScore: Number(safetyScore.toFixed(3)),
        priceEfficiencyScore: Number(priceEfficiencyScore.toFixed(3)),
        weights,
      },
    };
  });

  return results.sort((a, b) => b.score - a.score);
}

// ── Full pipeline ────────────────────────────────────────────────────────
// filter → score → sort (scoreCars already sorts) → top N.
export function recommendCars(cars, requirements, limit = 5) {
  const filtered = applyHardFilters(cars, requirements);
  const scored = scoreCars(filtered, requirements);
  return scored.slice(0, limit);
}
