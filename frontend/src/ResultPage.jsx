
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import ProfileChart from "./ProfileChart.jsx";

export default function ResultPage() {
  const [params] = useSearchParams();
  const query = params.toString();

  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    fetch(`/api/profile?${query}`)
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((d) => {
        if (active) {
          setData(d);
          setError("");
        }
      })
      .catch(() => {
        if (active) {
          setError(
            "Could not load the profile. Check that the backend is running."
          );
        }
      });

    return () => {
      active = false;
    };
  }, [query]);

  if (error) {
    return (
      <p className="error">
        {error} <Link to="/">Go back</Link>
      </p>
    );
  }

  if (!data) {
    return <p className="hint">Loading ocean temperature profile...</p>;
  }

  const surfaceTemp = data.temps[0];
  const bottomTemp = data.temps[data.temps.length - 1];
  const maxRmse = Math.max(...Object.values(data.rmse));

  const selectedLat = Number(params.get("lat"));

const location =
  selectedLat >= 17
    ? "Northern Bay of Bengal"
    : selectedLat >= 11
    ? "Central Bay of Bengal"
    : "Southern Bay of Bengal";

  return (
    <main className="analysis-page">

      {/* Page heading */}
      <header className="analysis-header">

        <div className="analysis-heading">
          <Link to="/" className="analysis-back">
            ← Back to Map
          </Link>

          <div className="analysis-title-row">
            <span className="analysis-thermometer">♨</span>

            <div>
              <h1>
                Ocean Temperature <span>Analysis</span>
              </h1>
              <p>
                Explore the temperature profile and ocean conditions
                in the Bay of Bengal.
              </p>
            </div>
          </div>
        </div>

        <div className="analysis-meta">
          <div>
            <span className="meta-icon">📍</span>
            <div>
              <small>Location</small>
              <strong>{location}</strong>
            </div>
          </div>

          <div>
            <span className="meta-icon">▦</span>
            <div>
              <small>Date</small>
              <strong>{params.get("day")}</strong>
            </div>
          </div>
        </div>

      </header>

      {/* Main dashboard */}
      <section className="analysis-layout">

        {/* Temperature chart */}
        <div className="analysis-card temperature-card">

          <h2>
            <span className="card-icon">▥</span>
            Temperature vs Depth
          </h2>

          <div className="analysis-legend">
            <span>
              <i className="legend-prediction"></i>
              Prediction
            </span>

            <span>
              <i className="legend-uncertainty"></i>
              Uncertainty Range
            </span>

            <span>
              <i className="legend-reference"></i>
              Synthetic Reference
            </span>
          </div>

          <ProfileChart data={data} />

          <p className="chart-caption">
            Depth: 0–1000 m · Temperature: °C
          </p>

        </div>

        {/* Right side information */}
        <div className="analysis-sidebar">

          {/* Status card */}
          <div className="analysis-card status-card">

            <div className="status-heading">
              <span>ℹ</span>
              <h2>Prediction Overview</h2>
            </div>

            <p>
              Ocean temperature profile generated successfully
              using the current synthetic demo dataset.
            </p>

            <span className="status-tag">
              Synthetic Demo
            </span>

          </div>

          {/* Key insights */}
          <div className="analysis-card insights-card">

            <h2>
              <span className="card-icon">✦</span>
              Key Insights
            </h2>

            <div className="insight-row">
              <span className="insight-check">✓</span>
              <p>
                Surface Temperature:
                <strong>{surfaceTemp.toFixed(1)} °C</strong>
              </p>
            </div>

            <div className="insight-row">
              <span className="insight-check">✓</span>
              <p>
                Temperature at 1000 m:
                <strong>{bottomTemp.toFixed(1)} °C</strong>
              </p>
            </div>

            <div className="insight-row">
              <span className="insight-check">✓</span>
              <p>
                Average Uncertainty:
                <strong>± {data.uncertainty.toFixed(2)} °C</strong>
              </p>
            </div>

          </div>

          {/* Model performance */}
          <div className="analysis-card condition-card">

            <h2>
              <span className="card-icon">🌊</span>
              Model Performance
            </h2>

            <div className="performance-value">
              <span>OceanEmbed RMSE</span>
              <strong>{data.rmse.OceanEmbed.toFixed(2)} °C</strong>
            </div>

            <div className="performance-track">
              <div
                className="performance-fill"
                style={{
                  width: `${(data.rmse.OceanEmbed / maxRmse) * 100}%`
                }}
              />
            </div>

            <p>
              Lower RMSE indicates lower prediction error.
            </p>

          </div>

        </div>
      </section>

      {/* Model comparison */}
      <section className="analysis-card comparison-card">

        <div className="comparison-heading">
          <div>
            <h2>Model Comparison</h2>
            <p>RMSE (°C) · Lower is better</p>
          </div>

          <span className="status-tag">Synthetic Test Set</span>
        </div>

        {Object.entries(data.rmse).map(([name, value]) => (
          <div
            key={name}
            className={`comparison-bar ${
              name === "OceanEmbed" ? "comparison-highlight" : ""
            }`}
          >
            <div className="comparison-label">
              <strong>{name}</strong>
              <span>{value.toFixed(2)} °C</span>
            </div>

            <div className="comparison-track">
              <div
                className="comparison-fill"
                style={{
                  width: `${(value / maxRmse) * 100}%`
                }}
              />
            </div>
          </div>
        ))}

      </section>

      {/* Scientific note */}
      <footer className="analysis-note">
        <span>ℹ</span>
        <p>
          <strong>Note:</strong> These results use synthetic demo data.
          Temperature predictions and uncertainty should be validated
          against real ocean observations before drawing scientific
          or cyclone-risk conclusions.
        </p>
      </footer>

    </main>
  );
}
