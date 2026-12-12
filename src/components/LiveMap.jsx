import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMapEvents, useMap, Polyline } from "react-leaflet";
import "leaflet/dist/leaflet.css"; // <--- YEH SABSE ZAROORI HAI
import { Navigation, Crosshair } from "lucide-react";

// Distance Calculator
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1);
}

function MapClickHandler({ onMapClick }) {
  useMapEvents({ click(event) { onMapClick(event.latlng); } });
  return null;
}

function MapResizeFix() {
  const map = useMap();
  useEffect(() => {
    map.invalidateSize();
    const timer = setTimeout(() => map.invalidateSize(), 300);
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => { clearTimeout(timer); observer.disconnect(); };
  }, [map]);
  return null;
}

function AutoLocate() {
  const map = useMap();
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => map.flyTo([pos.coords.latitude, pos.coords.longitude], 14, { duration: 2 }),
        () => console.log("Location permission denied")
      );
    }
  }, [map]);
  return null;
}

function LocateMe() {
  const map = useMap();
  return (
    <button onClick={() => map.locate({ setView: true, maxZoom: 16 })} className="absolute top-20 right-4 z-[1000] p-3 bg-white text-black rounded-full shadow-lg hover:bg-gray-200 transition-colors">
      <Crosshair size={20} />
    </button>
  );
}

export default function LiveMap() {
  const [pickup, setPickup] = useState(null);
  const [drop, setDrop] = useState(null);
  const [selecting, setSelecting] = useState("pickup");

  const handleMapClick = (latlng) => {
    if (selecting === "pickup") {
      setPickup(latlng);
      setSelecting("drop");
    } else {
      setDrop(latlng);
      setSelecting("pickup");
    }
  };

  return (
    // Map wrapper must have height and width
    <div className="w-full h-full relative">
      <MapContainer
        center={[28.6139, 77.2090]}
        zoom={12}
        scrollWheelZoom={true}
        style={{ height: "100%", width: "100%", zIndex: 0 }} // <--- HEIGHT ZAROORI HAI
      >
        <MapResizeFix />
        <AutoLocate />
        
        {/* Free OSM Dark Tiles (No API Key needed) */}
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
        
        <MapClickHandler onMapClick={handleMapClick} />
        <LocateMe />

        {pickup && <CircleMarker center={pickup} radius={8} pathOptions={{ color: "#22c55e", fillColor: "#22c55e", fillOpacity: 1 }} />}
        {drop && <CircleMarker center={drop} radius={8} pathOptions={{ color: "#ef4444", fillColor: "#ef4444", fillOpacity: 1 }} />}
        
        {pickup && drop && <Polyline positions={[pickup, drop]} pathOptions={{ color: "#22d3ee", weight: 4, dashArray: "10, 10" }} />}
      </MapContainer>

      {/* Overlay Info */}
      <div className="absolute top-4 left-4 z-[1000] bg-[#0a1120]/80 backdrop-blur-md p-3 rounded-xl border border-white/10 shadow-xl">
        <p className="text-white text-sm font-bold flex items-center gap-2">
          <Navigation size={14} className="text-cyan-400" />
          {selecting === "pickup" ? "Select Pickup" : "Select Drop"}
        </p>
      </div>
    </div>
  );
}