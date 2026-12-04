
function Ridecard({ name, price, time, selected, onClick }) {
  return (
    <div
      className={`ride-card ${selected ? "selected" : ""}`}
      onClick={onClick}
    >
      <div>
        <h3>{name}</h3>
        <p>{time}</p>
      </div>

      <h3>₹{price}</h3>

      {selected && <p>Selected ✓</p>}
    </div>
  );
}

export default Ridecard;
