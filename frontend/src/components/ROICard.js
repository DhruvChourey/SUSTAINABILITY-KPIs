import React, { useEffect, useState, useRef } from "react";
import "./ROICard.css";

const fmt = (v) =>
  "\u20b9" + (v >= 1_00_00_000
    ? (v / 1_00_00_000).toFixed(2) + " Cr"
    : v >= 1_00_000
    ? (v / 1_00_000).toFixed(2) + " L"
    : v.toLocaleString("en-IN"));

const ROICard = ({ data }) => {
  const isUp = data.trend === "improved";

  /* animated counter */
  const [animROI, setAnimROI] = useState(0);
  const raf = useRef(null);

  useEffect(() => {
    const target = data.value;
    const dur = 1400;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min((now - t0) / dur, 1);
      const e = 1 - Math.pow(1 - p, 3);
      setAnimROI(Math.round(e * target * 10) / 10);
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => raf.current && cancelAnimationFrame(raf.current);
  }, [data.value]);

  return (
    <div className="fin-card roi-card">
      <div className="fin-card-icon">{"\ud83d\udcc8"}</div>
      <h3 className="fin-card-title">Return on Investment</h3>

      <div className="fin-value-row">
        <span className="fin-value">{animROI}%</span>
        <span className={`fin-arrow ${isUp ? "arrow-good" : "arrow-bad"}`}>
          {isUp ? "\u2191" : "\u2193"}
        </span>
      </div>

      <div className="roi-badge">
        <span className="roi-badge-dot" />
        Projected 10-Year ROI: <strong>{data.roi_10yr}%</strong>
      </div>

      <div className="fin-sub-value">
        <span className="fin-sub-label">Total Investment</span>
        <span className="fin-sub-amount gold">{fmt(data.total_investment)}</span>
      </div>

      <div className="fin-sub-value">
        <span className="fin-sub-label">Annual Savings</span>
        <span className="fin-sub-amount good">{fmt(data.annual_savings)}</span>
      </div>

      <div
        className="fin-formula"
        data-tip="(Annual Savings / Total Renewable Investment) \u00d7 100"
      >
        {"\u2139\ufe0f"} Formula-based calculation
      </div>

      <p className="fin-caption">{data.description}</p>
    </div>
  );
};

export default ROICard;
