import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function App() {
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [birthTime, setBirthTime] = useState("");
  const [birthPlace, setBirthPlace] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const searchName = async (e) => {
    e?.preventDefault();
    const clean = name.trim();

    if (!clean) {
      setError("Please enter a name.");
      setResult(null);
      return;
    }

    const hasBirthDetails = birthDate || birthTime || birthPlace.trim();
    if (hasBirthDetails && (!birthDate || !birthTime || !birthPlace.trim())) {
      setError("For Rashi Fal, please enter your birth date, time, and place.");
      setResult(null);
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(`${API_BASE_URL}/names/search`, {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: clean,
          birthDate,
          birthTime,
          birthPlace: birthPlace.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
      }

      setResult(data.name);
    } catch (err) {
      setError(
        err.message.includes("Failed to fetch")
          ? "Backend is not running. Start it with npm run dev."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  const tryName = (value) => {
    setName(value);
    setResult(null);
    setError("");
  };

  return (
    <main className="app">
      <nav className="nav">
        <div className="brand">
          <span className="brand-mark">न</span>
          Naam Gyan
        </div>
        <span className="tagline">Know your name. Discover its story.</span>
      </nav>

      <section className="hero">
        <div className="eyebrow">NAME MEANING & DAILY RASHI FAL</div>
        <h1>Discover your <em>story</em></h1>
        <p className="subtitle">
          Explore your name and get an AI-generated daily Rashi Fal using your birth date, time, and place.
        </p>

        <form className="search" onSubmit={searchName}>
          <div className="name-entry">
            <span className="search-icon">⌕</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter a name — try Raj"
              aria-label="Enter a name"
              autoComplete="off"
              required
            />
          </div>
          <div className="birth-fields">
            <label>
              Birth date (optional)
              <input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
              />
            </label>
            <label>
              Birth time (optional)
              <input
                type="time"
                value={birthTime}
                onChange={(e) => setBirthTime(e.target.value)}
              />
            </label>
            <label>
              Birthplace (optional)
              <input
                type="text"
                value={birthPlace}
                onChange={(e) => setBirthPlace(e.target.value)}
                placeholder="City, country"
                maxLength={120}
                autoComplete="off"
              />
            </label>
          </div>
          <div className="birth-hint">
            Leave all three blank for name details only. Fill in all three to include a daily Rashi Fal.
          </div>
          <button type="submit" disabled={loading}>
            {loading ? "Discovering..." : "Discover"}
          </button>
        </form>

        {loading && (
          <div className="ai-status">
            ✨ AI is preparing your name details and daily Rashi Fal...
          </div>
        )}

        {error && <div className="error">{error}</div>}

        <p className="privacy-note">
          Your name and any birth details you provide are not saved by Naam Gyan. They are sent to Gemini, which may process requests under its own privacy policy.
        </p>

        <div className="hint">
          Try{" "}
          <button type="button" onClick={() => tryName("Raj")}>Raj</button>{" "}
          or{" "}
          <button type="button" onClick={() => tryName("Aarav")}>Aarav</button>
        </div>
      </section>

      {result && (
        <section className="result">
          <div className="name-card">
            <div className="name-label">YOUR NAME</div>
            <h2>{result.name}</h2>
            <div className="meaning">{result.meaning}</div>
            <div className="source-badge">✨ AI DISCOVERED</div>
          </div>

          <div className="details">
            <Info number="01" title="Origin" value={result.origin} />
            <Info number="02" title="Language" value={result.language} />
            <Info number="03" title="Gender association" value={result.gender} />
            <Info number="04" title="Cultural context" value={result.cultural} />
            <Info number="05" title="Similar names" value={result.similar} />
            <Info number="06" title="Name variants" value={result.variants} />
          </div>

          {result.rashi && result.rashifal && (
            <article className="rashifal-card">
              <div className="forecast-label">DAILY RASHI FAL · AI-GENERATED ESTIMATE</div>
              <h3>{result.rashi}</h3>
              <p>{result.rashifal}</p>
              <div className="astrology-note">
                For reflection and entertainment only; this AI-generated reading is not a precise birth chart or professional advice.
              </div>
            </article>
          )}
        </section>
      )}

      <footer>
        <span>NAAM GYAN</span>
        <span>Discover • Understand • Remember</span>
      </footer>
    </main>
  );
}

function Info({ number, title, value }) {
  return (
    <article className="info">
      <div className="number">{number}</div>
      <div>
        <h3>{title}</h3>
        <p>{value}</p>
      </div>
    </article>
  );
}

createRoot(document.getElementById("root")).render(<App />);
