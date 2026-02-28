import React from "react";
import Sparkline from "./Sparkline";
import "./KpiCard.css";

const KpiCard = ({
  title,
  value,
  unit,
  trend,
  delta_pct,
  trend_label,
  baseline_year,
  lower_is_better,
  description,
  formula,
  sparkline,
}) => {
  const isImproved = trend === "improved";

  // Green ↓ for improvement on lower-is-better metrics, green ↑ for higher-is-better
  // Red  ↑ for worsening on lower-is-better metrics, red ↓ for higher-is-better
  const arrow = isImproved
    ? lower_is_better
      ? "↓"
      : "↑"
    : lower_is_better
    ? "↑"
    : "↓";

  const actionWord = isImproved ? "improvement" : "increase";

  return (
    <div className="kpi-card">
      <h3 className="kpi-title">{title}</h3>

      <div className="kpi-value-row">
        <span className="kpi-value">{value.toLocaleString()}</span>
        <span className="kpi-unit">{unit}</span>
        {/* Inline mini trend arrow next to value */}
        <span className={`kpi-value-arrow ${isImproved ? "arrow-improved" : "arrow-worsened"}`}>
          {arrow}
        </span>
      </div>

      {/* Trend insight block */}
      <div className="kpi-trend-block">
        <div className={`kpi-trend ${isImproved ? "trend-improved" : "trend-worsened"}`}>
          <span className="trend-arrow">{arrow}</span>
          <span className="trend-pct">{delta_pct}%</span>
          <span className="trend-text">{actionWord} vs {baseline_year} Baseline</span>
        </div>

        {trend_label && (
          <span className={`kpi-trend-label ${isImproved ? "label-improved" : "label-worsened"}`}>
            <span className="trend-label-dot" />
            {trend_label}
          </span>
        )}
      </div>

      {/* Micro sparkline – 6-month trend */}
      {sparkline && (
        <div className="kpi-sparkline-section">
          <span className="sparkline-heading">6-Month Trend</span>
          <Sparkline data={sparkline} trend={trend} />
        </div>
      )}

      <p className="kpi-description">{description}</p>

      <div className="kpi-formula">
        <span className="formula-label">Formula:</span> {formula}
      </div>
    </div>
  );
};

export default KpiCard;
