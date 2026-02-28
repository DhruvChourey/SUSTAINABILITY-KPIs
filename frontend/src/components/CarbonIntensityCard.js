import React, { useState, useEffect, useRef } from "react";
import Sparkline from "./Sparkline";
import "./CarbonIntensityCard.css";

const CarbonIntensityCard = ({ data }) => {
  const isImproved = data.trend === "improved";
  const ws = data.without_solar;

  /* ── Toggle state ── */
  const [withSolar, setWithSolar] = useState(true);

  /* ── Animated value counter ── */
  const targetValue = withSolar ? data.value : ws?.value ?? data.value;
  const [displayValue, setDisplayValue] = useState(targetValue);
  const rafRef = useRef(null);
  const prevTarget = useRef(targetValue);

  useEffect(() => {
    const from = prevTarget.current;
    const to = targetValue;
    prevTarget.current = to;
    if (from === to) { setDisplayValue(to); return; }

    const duration = 650;
    const start = performance.now();

    const tick = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const val = from + (to - from) * eased;
      setDisplayValue(Math.round(val * 100) / 100);
      if (progress < 1) rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => rafRef.current && cancelAnimationFrame(rafRef.current);
  }, [targetValue]);

  return (
    <div className="carbon-card intensity-card">
      <div className="carbon-card-icon">{"\u2697\ufe0f"}</div>
      <h3 className="carbon-card-title">Carbon Intensity</h3>

      {/* ── Toggle Switch ── */}
      <div className="intensity-toggle">
        <button
          className={`toggle-btn ${withSolar ? "toggle-active" : ""}`}
          onClick={() => setWithSolar(true)}
        >
          {"\u2600\ufe0f"} With Solar
        </button>
        <button
          className={`toggle-btn ${!withSolar ? "toggle-active toggle-active--no-solar" : ""}`}
          onClick={() => setWithSolar(false)}
        >
          {"\ud83c\udfed"} Without Solar
        </button>
      </div>

      <div className="carbon-value-row">
        <span className={`carbon-value ${!withSolar ? "value-no-solar" : ""}`}>
          {displayValue.toFixed(2)}
        </span>
        <span className="carbon-unit">{data.unit}</span>
        {withSolar && (
          <span className={`carbon-arrow ${isImproved ? "arrow-good" : "arrow-bad"}`}>
            {isImproved ? "\u2193" : "\u2191"}
          </span>
        )}
        {!withSolar && (
          <span className="carbon-arrow arrow-bad">{"\u2191"}</span>
        )}
      </div>

      {/* Baseline badge OR increase badge */}
      {withSolar ? (
        <div className={`carbon-badge ${isImproved ? "badge-good" : "badge-bad"}`}>
          <span className="badge-arrow">{isImproved ? "\u2193" : "\u2191"}</span>
          <span className="badge-pct">{data.delta_pct}%</span>
          <span className="badge-text">vs {data.baseline_year} Baseline</span>
        </div>
      ) : (
        ws && (
          <div className="carbon-badge badge-bad">
            <span className="badge-arrow">{"\u2191"}</span>
            <span className="badge-pct">{ws.increase_pct}%</span>
            <span className="badge-text">higher without renewables</span>
          </div>
        )
      )}

      {/* Warning when no-solar */}
      {!withSolar && (
        <p className="intensity-warning">
          {"\u26a0\ufe0f"} Carbon intensity increases without renewable integration.
        </p>
      )}

      {/* Emission factor tooltip */}
      <div
        className="intensity-factor"
        data-tip={`Grid emission factor used for calculation: ${data.emission_factor} kg CO\u2082 per kWh`}
      >
        <span className="factor-icon">{"\u2139\ufe0f"}</span>
        <span>Emission factor: {data.emission_factor} kg CO{"\u2082"}/kWh</span>
      </div>

      {data.sparkline && (
        <div className="carbon-sparkline-box">
          <span className="sparkline-label">6-Month Trend</span>
          <Sparkline data={data.sparkline} trend={data.trend} />
        </div>
      )}

      <p className="carbon-caption">{data.description}</p>
    </div>
  );
};

export default CarbonIntensityCard;
