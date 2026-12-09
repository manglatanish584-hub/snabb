import { useEffect, useState } from "react";

import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMapEvents,
  useMap,
} from "react-leaflet";

function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click(event) {
      onMapClick(event.latlng);
    },
  });

  return null;
}

function MapResizeFix() {
  const map = useMap();

  useEffect(() => {
    const container = map.getContainer();

    const observer = new ResizeObserver(() => {
      map.invalidateSize();
    });

    observer.observe(container);

    const frame = requestAnimationFrame(() => {
      map.invalidateSize();
    });

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [map]);

  return null;
}

function LiveMap() {
  const [pickup, setPickup] = useState(null);
  const [drop, setDrop] = useState(null);
  const [selecting, setSelecting] = useState("pickup");

  const handleMapClick = (coordinates) => {
    if (selecting === "pickup") {
      setPickup(coordinates);
      setSelecting("drop");
    } else {
      setDrop(coordinates);
      setSelecting("pickup");
    }
  };

  const resetLocations = () => {
    setPickup(null);
    setDrop(null);
    setSelecting("pickup");
  };

  return (
    <div className="w-full rounded-2xl overflow-hidden border border-cyan-400/20 bg-[#0b1424]">
      <div className="p-5 flex flex-wrap justify-between items-center gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">
            Live Ride Map
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            Click on the map to select your locations.
          </p>
        </div>

        <button
          onClick={resetLocations}
          className="px-4 py-2 rounded-lg bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 transition"
        >
          Reset
        </button>
      </div>

      <div className="px-5 pb-3 flex flex-wrap gap-4 text-sm">
        <span className="text-green-400">
          ● Pickup Location
        </span>
        <span className="text-red-400">
          ● Drop Location
        </span>
      </div>

      <MapContainer
        center={[28.6139, 77.2090]}
        zoom={12}
        scrollWheelZoom={true}
        className="w-full h-[420px]"
      >

        <MapResizeFix />
        
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapClickHandler onMapClick={handleMapClick} />

        {pickup && (
          <CircleMarker
            center={pickup}
            radius={9}
            pathOptions={{
              color: "#22c55e",
              fillColor: "#22c55e",
              fillOpacity: 1,
            }}
          >
            <Popup>Pickup Location</Popup>
          </CircleMarker>
        )}

        {drop && (
          <CircleMarker
            center={drop}
            radius={9}
            pathOptions={{
              color: "#ef4444",
              fillColor: "#ef4444",
              fillOpacity: 1,
            }}
          >
            <Popup>Drop Location</Popup>
          </CircleMarker>
        )}
      </MapContainer>

      <div className="p-5 text-sm text-gray-300">
        {!pickup && (
          <p>Click on the map to select your pickup location.</p>
        )}

        {pickup && !drop && (
          <p>Pickup selected! Now select your drop location.</p>
        )}

        {pickup && drop && (
          <p className="text-green-400">
            Both locations selected successfully!
          </p>
        )}
      </div>
    </div>
  );
}

export default LiveMap;
