import { useState } from "react";
import { postRecommend } from "../api";
import RecommendForm from "../components/RecommendForm";
import ScoreBreakdown from "../components/ScoreBreakdown";

function RecommendPage() {
  const [results, setResults] = useState(null);
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(requirements) {
    setLoading(true);
    setError(null);
    setMessage(null);
    setResults(null);
    try {
      const data = await postRecommend(requirements);
      setResults(data.recommendations);
      if (data.count === 0) setMessage(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1>Find Your Car</h1>
      <div className="layout-split">
        <RecommendForm onSubmit={handleSubmit} />

        <div>
          {loading && <p>Finding recommendations...</p>}
          {error && <p className="error">Error: {error}</p>}
          {message && <div className="empty-state">{message}</div>}

          {results && results.length > 0 && (
            <div className="results-grid">
              <h2>Top Recommendations</h2>
              {results.map((result) => (
                <ScoreBreakdown key={result.car._id} result={result} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default RecommendPage;
