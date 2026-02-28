import React, { useEffect, useState, useRef } from "react";
import Sparkline from "./Sparkline";
import "./OpCostCard.css";

const fmt = (v) =>
  "\u20b9" + (v >= 1_00_00_000
    ? (v / 1_00_00_000).toFixed(2) + " Cr"
    : v >= 1_00_000
    ? (v / 1_00_000).toFixed(2) + " L"
    : v.toLocaleString("en-IN"));

const OpCostCard = ({ data }) => {
  const isUp = data.trend === "improved";

  /* animated counter */
  const [animPct, setAnimPct] = useState(0);
  const raf = useRef(null);

  useEffect(() => {
    const target = data.value;
    const dur = 1200;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min((now - t0) / dur, 1);
      const e = 1 - Math.pow(1 - p, 3);
      setAnimPct(Math.round(e * target * 10) / 10);
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => raf.current && cancelAnimationFrame(raf.current);
  }, [data.value]);

  return (
    <div className="fin-card opcost-card">
      <div className="fin-card-icon">{"\u2699\ufe0f"}</div>
      <h3 className="fin-card-title">Operational Cost Reduction</h3>

      <div className="fin-value-row">
        <span className="fin-value">{animPct}%</span>
        <span className={`fin-arrow ${isUp ? "arrow-good" : "arrow-bad"}`}>
          {isUp ? "\u2191" : "\u2193"}
        </span>
      </div>

      <div className="fin-sub-value">
        <span className="fin-sub-label">OpEx Savings</span>
        <span className="fin-sub-amount good">{fmt(data.opex_savings)}</span>
      </div>

      <div className="opcost-breakdown">
        <div className="opcost-row">
          <span className="opcost-label">Baseline OpEx</span>
          <span className="opcost-val muted">{fmt(data.baseline_opex)}</span>
        </div>
        <div className="opcost-row">
          <span className="opcost-label">Optimized OpEx</span>
          <span className="opcost-val good">{fmt(data.optimized_opex)}</span>
        </div>
        <div className="opcost-row">
          <span className="opcost-label">Peak Shaving Savings</span>
          <span className="opcost-val gold">{fmt(data.peak_savings)}</span>
        </div>
      </div>

      <div
        className="fin-formula"
        data-tip="(Old Operational Cost \u2013 Optimized Cost) / Old Cost \u00d7 100"
      >
        {"\u2139\ufe0f"} Formula-based calculation
      </div>

      {data.sparkline && (
        <div className="fin-sparkline-box">
          <span className="sparkline-label">6-Month Trend</span>
          <Sparkline data={data.sparkline} trend={data.trend} />
        </div>
      )}

      <p className="fin-caption">{data.description}</p>
    </div>
  );
};

export default OpCostCard;
