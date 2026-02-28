import React, { useEffect, useState, useRef } from "react";
import Sparkline from "./Sparkline";
import "./BehavioralSection.css";

const EVAdoptionCard = ({ data }) => {
  const isUp = data.trend === "improved";

  /* animated counter */
  const [animVal, setAnimVal] = useState(0);
  const raf = useRef(null);

  useEffect(() => {
    const target = data.value;
    const dur = 1200;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min((now - t0) / dur, 1);
      const e = 1 - Math.pow(1 - p, 3);
      setAnimVal(Math.round(e * target * 10) / 10);
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => raf.current && cancelAnimationFrame(raf.current);
  }, [data.value]);

  return (
    <div className="beh-card ev-card">
      <div className="beh-card-icon">{"\u26a1"}</div>
      <h3 className="beh-card-title">EV Adoption</h3>

      <div className="beh-value-row">
        <span className="beh-value">{animVal}%</span>
        <span className={`beh-arrow ${isUp ? "arrow-good" : "arrow-bad"}`}>
          {isUp ? "\u2191" : "\u2193"}
        </span>
      </div>

      <div className="beh-sub-value">
        <span className="beh-sub-label">EV Vehicles</span>
        <span className="beh-sub-amount teal">
          {data.ev_count.toLocaleString("en-IN")} / {data.total_vehicles.toLocaleString("en-IN")}
        </span>
      </div>

      <div
        className="beh-formula"
        data-tip="(EV Users / Total Campus Vehicles) &times; 100"
      >
        {"\u2139\ufe0f"} Formula-based calculation
      </div>

      {data.sparkline && (
        <div className="beh-sparkline-box">
          <span className="sparkline-label">6-Month Trend</span>
          <Sparkline data={data.sparkline} trend={data.trend} />
        </div>
      )}

      <p className="beh-caption">{data.description}</p>
    </div>
  );
};

export default EVAdoptionCard;
