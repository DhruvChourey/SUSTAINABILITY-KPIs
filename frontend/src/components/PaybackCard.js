import React, { useEffect, useState, useRef } from "react";
import "./PaybackCard.css";

const fmt = (v) =>
  "\u20b9" + (v >= 1_00_00_000
    ? (v / 1_00_00_000).toFixed(2) + " Cr"
    : v >= 1_00_000
    ? (v / 1_00_000).toFixed(2) + " L"
    : v.toLocaleString("en-IN"));

const PaybackCard = ({ data }) => {
  /* animated counter & bar */
  const [animYrs, setAnimYrs] = useState(0);
  const [barWidth, setBarWidth] = useState(0);
  const raf = useRef(null);

  useEffect(() => {
    const target = data.value;
    const maxYrs = 10; // scale bar against 10-year horizon
    const dur = 1400;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min((now - t0) / dur, 1);
      const e = 1 - Math.pow(1 - p, 3);
      setAnimYrs(Math.round(e * target * 10) / 10);
      setBarWidth(Math.round(e * (target / maxYrs) * 100));
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => raf.current && cancelAnimationFrame(raf.current);
  }, [data.value]);

  return (
    <div className="fin-card payback-card">
      <div className="fin-card-icon">{"\u23f3"}</div>
      <h3 className="fin-card-title">Payback Period</h3>

      <div className="fin-value-row">
        <span className={`fin-value ${data.is_fast ? "payback-fast" : ""}`}>
          {animYrs}
        </span>
        <span className="fin-unit">years</span>
      </div>

      {/* Progress bar */}
      <div className="payback-bar-section">
        <span className="payback-bar-label">Break-even timeline</span>
        <div className="payback-bar-track">
          <div
            className={`payback-bar-fill ${data.is_fast ? "bar-fast" : "bar-slow"}`}
            style={{ width: `${barWidth}%` }}
          />
          <div className="payback-bar-marker" style={{ left: `${barWidth}%` }}>
            <span className="marker-label">{data.value} yr</span>
          </div>
        </div>
        <div className="payback-bar-axis">
          <span>0</span>
          <span>5 yr</span>
          <span>10 yr</span>
        </div>
      </div>

      {data.is_fast && (
        <div className="payback-fast-badge">
          {"\u2705"} Under 5-year break-even
        </div>
      )}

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
        data-tip="Total Investment / Annual Savings"
      >
        {"\u2139\ufe0f"} Formula-based calculation
      </div>

      <p className="fin-caption">{data.description}</p>
    </div>
  );
};

export default PaybackCard;
