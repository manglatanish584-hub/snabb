
import { useState } from "react";
import Ridecard from "../components/Ridecard";
import "../styles/Home.css";

function Home() {
  const [bookingDone, setBookingDone] = useState(false);
  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");
  const [selectedRide, setSelectedRide] = useState("Auto");
  const [showRides, setShowRides] = useState(false);

  const rides = [
    { name: "Bike", price: 50, time: "5 min away" },
    { name: "Auto", price: 100, time: "8 min away" },
    { name: "Cab", price: 180, time: "10 min away" },
  ];

  const handleSeeRides = () => {
    if (!pickup.trim() || !drop.trim()) {
      alert("Please enter pickup and drop location");
      return;
    }

    setShowRides(true);
  };

  const handleBooking = () => {
    if (!pickup.trim() || !drop.trim()) {
      alert("Please enter pickup and drop location");
      return;
    }

    setBookingDone(true);

    alert(
      `Your ${selectedRide} ride is booked successfully!
    Pickup: ${pickup}
    Drop: ${drop}`
    );
  };

  return (
    <div className="home-container">
      <h1>Book Your Ride</h1>
      <p>Travel anywhere with Snabb.</p>

      <div className="booking-box">
        <h2>Book Your Ride</h2>

        {bookingDone &&
          <div className="booking-success">
            <h2>Booking Confirmed!</h2>
            <p>Ride: {selectedRide}</p>
            <p>Pickup: {pickup}</p>
            <p>Drop: {drop}</p>
            <button onClick={() => {
              setBookingDone(false);
              setPickup("");
              setDrop("");
            }}>
              Book Another Ride
            </button>
          </div>
        } 

        <input
          type="text"
          placeholder="Enter pickup location"
          value={pickup}
          onChange={(e) => {
            setPickup(e.target.value);
            setShowRides(false);
          }}
        />

        <input
          type="text"
          placeholder="Enter drop location"
          value={drop}
          onChange={(e) => {
            setDrop(e.target.value);
            setShowRides(false);
          }}
        />

        <button className="book-button" onClick={handleSeeRides}>
          See Rides
        </button>

        {showRides && (
          <div className="rides-section">
            <h2>Choose Your Ride</h2>

            {rides.map((ride) => (
              <Ridecard
                key={ride.name}
                name={ride.name}
                price={ride.price}
                time={ride.time}
                selected={selectedRide === ride.name}
                onClick={() => setSelectedRide(ride.name)}
              />
            ))}

            <button className="book-button" onClick={handleBooking}>
              Book Ride
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;
