import { useState } from "react";

const SEGMENTS = ["Hatchback", "Sedan", "SUV", "MUV", "Luxury"];
const FUEL_TYPES = ["Petrol", "Diesel", "CNG", "Electric", "Hybrid"];
const MUST_HAVE_OPTIONS = ["7-seater", "high-safety", "high-mileage"];

function RecommendForm({ onSubmit }) {
  const [budget, setBudget] = useState("");
  const [segment, setSegment] = useState("");
  const [fuelType, setFuelType] = useState("");
  const [mustHaves, setMustHaves] = useState([]);

  function toggleMustHave(tag) {
    setMustHaves((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit({
      budget: Number(budget),
      segment: segment || undefined,
      fuelType: fuelType || undefined,
      mustHaves: mustHaves.length ? mustHaves : undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Budget (Lakhs)
        <input
          type="number"
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
          required
          min="1"
        />
      </label>

      <label>
        Segment
        <select value={segment} onChange={(e) => setSegment(e.target.value)}>
          <option value="">Any</option>
          {SEGMENTS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>

      <label>
        Fuel Type
        <select value={fuelType} onChange={(e) => setFuelType(e.target.value)}>
          <option value="">Any</option>
          {FUEL_TYPES.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      </label>

      <fieldset>
        <legend>Must Haves</legend>
        {MUST_HAVE_OPTIONS.map((tag) => (
          <label key={tag}>
            <input
              type="checkbox"
              checked={mustHaves.includes(tag)}
              onChange={() => toggleMustHave(tag)}
            />
            {tag}
          </label>
        ))}
      </fieldset>

      <button type="submit" className="btn">Get Recommendations</button>
    </form>
  );
}

export default RecommendForm;
