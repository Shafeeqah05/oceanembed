
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import OceanMap from "./OceanMap.jsx";
import "./SelectPage.css";

export default function SelectPage() {
  const [pin, setPin] = useState({ lat: 14.5, lon: 86.2 });
  const [day, setDay] = useState("2026-12-31");

  const navigate = useNavigate();

  // Identify the selected Bay of Bengal region
  const getRegion = () => {
    if (pin.lat >= 18) return "Northern Bay of Bengal";
    if (pin.lat >= 12) return "Central Bay of Bengal";
    return "Southern Bay of Bengal";
  };

  const region = getRegion();

  function show() {
    navigate(
      `/profile?lat=${pin.lat.toFixed(2)}&lon=${pin.lon.toFixed(2)}&day=${day}`
    );
  }

  return (
    <div className="explore-page">

      {/* Navigation */}
      <header className="explore-navbar">
        <div className="explore-brand">
          <span className="brand-icon">〰</span>
          <span>Ocean<span className="cyan">Embed</span></span>
        </div>

        <nav className="explore-nav">
          <button onClick={() => navigate("/")}>⌂ Home</button>
          <button className="active">Explore</button>
          <button onClick={() => navigate("/profile")}>Analysis</button>
        </nav>
      </header>

      <main className="explore-content">

        {/* Page heading */}
        <section className="explore-heading">
          <button className="back-button" onClick={() => navigate("/")}>
            ← Back to Home
          </button>

          <h1>
            Explore the <span>Bay of Bengal</span>
          </h1>

          <p>
            Select a region on the map and choose a date to view
            temperature predictions.
          </p>

          <div className="heading-line"></div>
        </section>

        {/* Main content */}
        <section className="explore-layout">

          {/* Map */}
          <div className="map-panel">
          
            <div className="map-component">
              <OceanMap
                lat={pin.lat}
                lon={pin.lon}
                onPick={(lat, lon) => setPin({ lat, lon })}
              />
            </div>
          </div>

          {/* Selection panel */}
          <aside className="selection-panel">

            <div className="panel-section">
              <h2>
                <span className="panel-icon">▦</span>
                Select Date
              </h2>

              <input
                className="date-input"
                type="date"
                value={day}
                onChange={(e) => setDay(e.target.value)}
              />
            </div>

            <div className="panel-section region-section">
              <h2>
                <span className="location-icon">●</span>
                Selected Region
              </h2>

              <div className="region-card">
                <div className="region-symbol">〰</div>

                <div>
                  <h3>{region}</h3>
                  <p>
                    {pin.lat.toFixed(2)}° N, {pin.lon.toFixed(2)}° E
                  </p>
                </div>
              </div>
            </div>

            {/* Coordinates */}
            <div className="coordinate-info">
              <div>
                <span>Latitude</span>
                <strong>{pin.lat.toFixed(2)}° N</strong>
              </div>

              <div>
                <span>Longitude</span>
                <strong>{pin.lon.toFixed(2)}° E</strong>
              </div>
            </div>

            <button
              className="temperature-button"
              onClick={show}
              disabled={!day}
            >
              ▥ &nbsp; Show Temperature &nbsp; →
            </button>

          </aside>
        </section>

      </main>
    </div>
  );
}
