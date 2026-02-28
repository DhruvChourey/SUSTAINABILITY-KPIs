import React, { useEffect, useState, useRef } from "react";
import "./NetZeroProgress.css";

/**
 * Net-Zero Progress section – animated progress bar driven by renewable % KPI.
 *
 * Props.data shape:
 *   achievement_pct  – current % toward net-zero (0-100)
 *   renewable_pct    – live renewable contribution %
 *   target_pct       – 100 (full renewable dominance)
 *   target_year      – e.g. 2030
 *   current_year     – e.g. 2025
 *   milestones       – [{ year, label, pct }]
 */
const NetZeroProgress = ({ data }) => {
  const [animatedPct, setAnimatedPct] = useState(0);
  const barRef = useRef(null);

  // Animate from 0 → achievement_pct on mount / data change
  useEffect(() => {
    // Small delay so the CSS transition is visible
    const timer = setTimeout(() => {
      setAnimatedPct(data.achievement_pct);
    }, 200);
    return () => clearTimeout(timer);
  }, [data.achievement_pct]);

  // Years remaining
  const yearsLeft = data.target_year - data.current_year;

  return (
    <section className="netzero">
      {/* Header row */}
      <div className="netzero-header">
        <div>
          <h2 className="netzero-title">Net-Zero Progress</h2>
          <p className="netzero-subtitle">
            Tracking campus renewable dominance toward {data.target_year} net-zero target
          </p>
        </div>
        <div className="netzero-target-badge">
          🎯 Target {data.target_year}
        </div>
      </div>

      {/* Big stat + progress bar */}
      <div className="netzero-body">
        {/* Left: big percentage */}
        <div className="netzero-stat">
          <span className="netzero-big-pct">{Math.round(animatedPct)}</span>
          <span className="netzero-big-unit">%</span>
          <p className="netzero-stat-label">Net-Zero Achievement</p>
          <p className="netzero-stat-sub">
            {data.renewable_pct}% renewable of {data.target_pct}% target
          </p>
        </div>

        {/* Right: bar + milestones */}
        <div className="netzero-bar-area">
          {/* Progress bar */}
          <div className="netzero-track">
            <div
              ref={barRef}
              className="netzero-fill"
              style={{ width: `${animatedPct}%` }}
            >
              <span className="netzero-fill-label">
                {Math.round(animatedPct)}%
              </span>
            </div>
          </div>

          {/* Scale labels */}
          <div className="netzero-scale">
            <span>0%</span>
            <span>25%</span>
            <span>50%</span>
            <span>75%</span>
            <span>100%</span>
          </div>

          {/* Milestones */}
          <div className="netzero-milestones">
            {data.milestones.map((m, i) => {
              const isPast = m.pct <= data.achievement_pct;
              const isCurrent = m.label === "Current";
              return (
                <div
                  key={i}
                  className={`netzero-ms ${isPast ? "ms-done" : ""} ${isCurrent ? "ms-current" : ""}`}
                  style={{ left: `${m.pct}%` }}
                >
                  <span className="ms-dot" />
                  <span className="ms-text">
                    {m.label} ({m.year})
                  </span>
                </div>
              );
            })}
          </div>

          {/* Sub-text */}
          <p className="netzero-dominance-text">
            Renewable dominance target &mdash; {yearsLeft} year{yearsLeft !== 1 ? "s" : ""} remaining
          </p>
        </div>
      </div>
    </section>
  );
};

export default NetZeroProgress;
