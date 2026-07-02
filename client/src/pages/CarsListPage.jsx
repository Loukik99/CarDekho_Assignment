import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchCars } from "../api";
import CarTable from "../components/CarTable";

function CarsListPage() {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchCars(search ? { search } : {})
      .then((data) => setCars(data.cars))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [search]);

  function toggleSelect(id) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  }

  function goToCompare() {
    navigate("/compare", { state: { carIds: selectedIds } });
  }

  return (
    <div>
      <h1>Browse Cars</h1>
      <div className="toolbar">
        <input
          type="text"
          placeholder="Search by make or model..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search cars"
        />
        <button
          className="btn"
          onClick={goToCompare}
          disabled={selectedIds.length < 2}
        >
          Compare Selected ({selectedIds.length})
        </button>
      </div>

      {loading && <p>Loading cars...</p>}
      {error && <p className="error">Error: {error}</p>}
      {!loading && !error && cars.length === 0 && (
        <div className="empty-state">No cars match this search.</div>
      )}
      {!loading && !error && cars.length > 0 && (
        <CarTable
          cars={cars}
          selectable
          selectedIds={selectedIds}
          onToggleSelect={toggleSelect}
        />
      )}
    </div>
  );
}

export default CarsListPage;
