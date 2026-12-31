
import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router-dom";
import SelectPage from "./SelectPage.jsx";
import ResultPage from "./ResultPage.jsx";

function HeroPage() {
  return (
    <section className="hero-page">
      <header className="hero-header">
        <Link to="/" className="hero-brand">
          <span className="hero-logo">≋</span>
          <span>Ocean<span className="cyan">Embed</span></span>
        </Link>

        <nav className="hero-nav">
          <Link to="/explore">Explore</Link>
          <Link to="/profile">Analysis</Link>
          <a href="#about">About</a>
        </nav>
      </header>

      <div className="hero-content">
        <span className="hero-label">OCEAN EXPLORATION</span>

        <h1>
          Welcome to
          <span className="hero-title">OceanEmbed</span>
        </h1>

        <p className="hero-description">
          Explore the hidden temperatures
          <br />
          beneath our oceans.
        </p>

        <div className="hero-line"></div>

        <Link to="/explore" className="hero-button">
          ◈ Explore Ocean Data <span className="arrow">→</span>
        </Link>

        <div className="hero-features" id="about">
          <div className="hero-feature">
            <span>≋</span>
            <p>Explore<br />Ocean Temperature</p>
          </div>
          <div className="hero-feature">
            <span>◉</span>
            <p>View<br />Depth Profiles</p>
          </div>
          <div className="hero-feature">
            <span>↗</span>
            <p>Understand<br />Uncertainty</p>
          </div>
        </div>
      </div>

      <div className="hero-waves">
        <svg viewBox="0 0 1440 220" preserveAspectRatio="none">
          <path
            d="M0 100 C250 210 420 180 650 130 S1050 170 1440 20 L1440 220 L0 220 Z"
            fill="#0878c9"
            opacity=".17"
          />
          <path
            d="M0 130 C250 220 440 190 690 135 S1100 160 1440 35"
            fill="none"
            stroke="#10bde5"
            strokeWidth="3"
          />
          <path
            d="M0 165 C280 220 480 190 760 150 S1120 200 1440 90"
            fill="none"
            stroke="#168bdf"
            strokeWidth="2"
          />
        </svg>
      </div>
    </section>
  );
}

function Workspace({ children }) {
  return (
    <>
      <aside>
        <div className="brand">
          <i>≋</i>
          <div>
            OceanEmbed
            <small>Bay of Bengal</small>
          </div>
        </div>

        <nav>
          <Link to="/">⌂ Home</Link>
          <Link to="/explore">Explore</Link>
          <Link to="/profile">Analysis</Link>
        </nav>

        <div className="demo">
          <span className="tag">SYNTHETIC DEMO</span>
          <br />
          Simulated subsurface reconstruction workspace.
        </div>
      </aside>

      <main>
        <h1>OceanEmbed</h1>
        <p className="sub">
          Subsurface Ocean Temperature Reconstruction
        </p>

        {children}

        <footer>
          Demo uses simulated data. Not real ocean measurements.
        </footer>
      </main>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HeroPage />} />

        <Route
          path="/explore"
          element={
            <Workspace>
              <SelectPage />
            </Workspace>
          }
        />

        <Route
          path="/profile"
          element={
            <Workspace>
              <ResultPage />
            </Workspace>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
