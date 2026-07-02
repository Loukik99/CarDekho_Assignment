function Bar({ label, value }) {
  const pct = Math.round(value * 100);
  return (
    <div className="bar-row">
      <span className="bar-label">{label}</span>
      <div className="bar-track">
        <div className="bar-fill" style={{ width: `${pct}%` }} />
      </div>
      <span className="bar-value">{pct}%</span>
    </div>
  );
}

function ScoreBreakdown({ result, isWinner = false }) {
  const { car, score, breakdown } = result;

  return (
    <div className={`score-card${isWinner ? " is-winner" : ""}`}>
      <div className="score-card-header">
        <h3>
          {car.make} {car.model} {car.variant}
          {isWinner && <span className="badge-winner">Winner</span>}
        </h3>
        <span className="score-total">{score}</span>
      </div>
      <p className="spec-line">
        ₹{car.priceLakhs}L · {car.mileageKmpl > 0 ? `${car.mileageKmpl} kmpl` : "—"} · {car.safetyRating}★ safety · {car.seats} seats
      </p>
      <Bar label="Mileage" value={breakdown.mileageScore} />
      <Bar label="Safety" value={breakdown.safetyScore} />
      <Bar label="Price efficiency" value={breakdown.priceEfficiencyScore} />
    </div>
  );
}

export default ScoreBreakdown;
