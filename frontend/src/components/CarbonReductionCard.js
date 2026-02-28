import React, { useEffect, useState, useRef } from "react";
import Sparkline from "./Sparkline";
import "./CarbonReductionCard.css";

const CarbonReductionCard = ({ data }) => {
  const isImproved = data.trend === "improved";
  const fc = data.forecast;

  /* ── Animated counter for forecast value ── */
  const [animValue, setAnimValue] = useState(0);
  const rafRef = useRef(null);

  useEffect(() => {
    if (!fc) return;
    const target = fc.forecast_value;
    const duration = 1400; // ms
    const start = performance.now();

    const tick = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimValue(Math.round(eased * target * 10) / 10);
      if (progress < 1) rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => rafRef.current && cancelAnimationFrame(rafRef.current);
  }, [fc]);

  return (
    <div className="carbon-card co2-reduction-card">
      <div className="carbon-card-icon">🌿</div>
      <h3 className="carbon-card-title">CO₂ Reduction</h3>

      <div className="carbon-value-row">
        <span className="carbon-value">{data.value.toLocaleString()}</span>
        <span className="carbon-unit">{data.unit}</span>
        <span className={`carbon-arrow ${isImproved ? "arrow-good" : "arrow-bad"}`}>
          {isImproved ? "↓" : "↑"}
        </span>
      </div>

      <div className={`carbon-badge ${isImproved ? "badge-good" : "badge-bad"}`}>
        <span className="badge-arrow">{isImproved ? "↓" : "↑"}</span>
        <span className="badge-pct">{data.reduction_pct}%</span>
        <span className="badge-text">reduction vs {data.baseline_year} Baseline</span>
      </div>

      {/* ── AI Forecast Row ── */}
      {fc && (
        <div
          className="forecast-row"
          data-tip="Projected carbon reduction based on AI demand forecasting and renewable expansion roadmap."
        >
          <span className="forecast-icon">📈</span>
          <span className="forecast-label">
            Projected {fc.forecast_year} Reduction:
          </span>
          <span className="forecast-value">
            {animValue.toLocaleString()}
          </span>
          <span className="forecast-unit">tonnes</span>
          <span className="forecast-tag">AI Forecast</span>
          <span className="forecast-confidence">{Math.round(fc.confidence * 100)}% conf.</span>
        </div>
      )}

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

export default CarbonReductionCard;
