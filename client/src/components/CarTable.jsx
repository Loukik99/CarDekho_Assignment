function CarTable({ cars, selectable = false, selectedIds = [], onToggleSelect }) {
  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            {selectable && <th className="checkbox-cell"></th>}
            <th>Make</th>
            <th>Model</th>
            <th>Segment</th>
            <th>Fuel</th>
            <th>Price (Lakhs)</th>
            <th>Mileage</th>
            <th>Safety</th>
            <th>Seats</th>
          </tr>
        </thead>
        <tbody>
          {cars.map((car) => (
            <tr key={car._id}>
              {selectable && (
                <td className="checkbox-cell">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(car._id)}
                    onChange={() => onToggleSelect(car._id)}
                    aria-label={`Select ${car.make} ${car.model} for comparison`}
                  />
                </td>
              )}
              <td>{car.make}</td>
              <td>{car.model}</td>
              <td>{car.segment}</td>
              <td>{car.fuelType}</td>
              <td>₹{car.priceLakhs}L</td>
              <td>{car.mileageKmpl > 0 ? `${car.mileageKmpl} kmpl` : "—"}</td>
              <td>{car.safetyRating}★</td>
              <td>{car.seats}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default CarTable;
