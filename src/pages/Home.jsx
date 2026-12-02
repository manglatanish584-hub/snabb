import "../styles/Home.css";
function Home() {
  return (
    <div className="home-container">
      <h1>Book Your Ride</h1>
      <p>Travel anywhere with Snabb.</p>

      <div className="booking-box">
        <h2>Book Your Ride</h2>

        <input
            type="text"
            placeholder="Enter pickup location"
        />
        <input
            type="text"
            placeholder="Enter drop location"
        />

        <button>See Rides</button>
      </div>

    </div>
  );
}

export default Home;