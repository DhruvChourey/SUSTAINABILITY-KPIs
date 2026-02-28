import React, { useEffect, useState } from "react";
import "./CarbonNetZeroCard.css";

const CarbonNetZeroCard = ({ data }) => {
  const [animPct, setAnimPct] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setAnimPct(data.value), 300);
    return () => clearTimeout(timer);
  }, [data.value]);

  // SVG progress ring
  const size = 120;
  const stroke = 8;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animPct / 100) * circumference;

  return (
    <div className="carbon-card netzero-ring-card">
      <div className="carbon-card-icon">🎯</div>
      <h3 className="carbon-card-title">Net-Zero Achievement</h3>

      <div className="ring-container">
        <svg className="progress-ring" width={size} height={size}>
          {/* Track */}
          <circle
            className="ring-track"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={stroke}
          />
          {/* Fill */}
          <circle
            className="ring-fill"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={stroke}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="ring-center-text">
          <span className="ring-pct">{Math.round(animPct)}</span>
          <span className="ring-pct-sign">%</span>
        </div>
      </div>

      <div className="netzero-card-target">
        🎯 Target {data.target_year}
      </div>

      <p className="carbon-caption">{data.description}</p>
    </div>
  );
};

export default CarbonNetZeroCard;
