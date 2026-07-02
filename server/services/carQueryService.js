const ALLOWED_SORT_FIELDS = ["priceLakhs", "mileageKmpl", "safetyRating"];
const DEFAULT_SORT_FIELD = "priceLakhs";

// Escapes regex metacharacters in raw user input before it's used to build a
// RegExp. Without this, a crafted search string (e.g. nested quantifiers)
// can cause catastrophic backtracking and hang the event loop (ReDoS).
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Builds a Mongoose filter object from query params.
export function buildCarFilter(query) {
  const { search, segment, fuelType, maxPrice, minSeats, minSafetyRating } = query;
  const filter = {};

  if (search) {
    const regex = new RegExp(escapeRegex(search.trim()), "i"); // case-insensitive, literal partial match
    filter.$or = [{ make: regex }, { model: regex }];
  }

  if (segment) filter.segment = segment;
  if (fuelType) filter.fuelType = fuelType;
  if (maxPrice) filter.priceLakhs = { $lte: Number(maxPrice) };
  if (minSeats) filter.seats = { $gte: Number(minSeats) };
  if (minSafetyRating) filter.safetyRating = { $gte: Number(minSafetyRating) };

  return filter;
}

// Builds a Mongoose sort object from query params, validating against allowed fields.
export function buildCarSort(query) {
  const { sortBy, order } = query;

  const field = ALLOWED_SORT_FIELDS.includes(sortBy) ? sortBy : DEFAULT_SORT_FIELD;
  const direction = order === "desc" ? -1 : 1;

  return { [field]: direction };
}
