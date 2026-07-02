import { useEffect, useState } from "react";
import { useLocation, Link } from "react-router-dom";
import { postCompare } from "../api";
import ScoreBreakdown from "../components/ScoreBreakdown";

function ComparePage() {
  const location = useLocation();
  const carIds = location.state?.carIds || [];

  const [comparison, setComparison] = useState(null);
  const [winner, setWinner] = useState(null);
  const [warnings, setWarnings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (carIds.length < 2) {
      setError("Select at least 2 cars from Browse Cars to compare.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    postCompare(carIds)
      .then((data) => {
        setComparison(data.comparison);
        setWinner(data.winner);
        setWarnings(data.warnings || null);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
    // Depend on a stable primitive, not the carIds array reference itself —
    // `location.state?.carIds || []` creates a new array every render when
    // state is absent, which would otherwise re-trigger this effect forever.
  }, [carIds.join(",")]);

  return (
    <div>
      <h1>Compare Cars</h1>
      <p><Link to="/">← Back to Browse</Link></p>

      {loading && <p>Comparing...</p>}
      {error && <div className="empty-state error">{error}</div>}

      {warnings && (
        <p className="error">
          Some selections were skipped (invalid or not found): {[...warnings.invalidIds, ...warnings.notFoundIds].join(", ")}
        </p>
      )}

      {comparison && (
        <div className="results-grid">
          {comparison.map((result) => (
            <ScoreBreakdown
              key={result.car._id}
              result={result}
              isWinner={winner && result.car._id === winner._id}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default ComparePage;
