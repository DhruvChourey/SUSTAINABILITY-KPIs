import React, { useEffect, useState, useRef } from "react";
import Sparkline from "./Sparkline";
import "./BehavioralSection.css";

const NudgeSavingsCard = ({ data }) => {
  const isUp = data.trend === "improved";

  /* animated counter */
  const [animVal, setAnimVal] = useState(0);
  const raf = useRef(null);

  useEffect(() => {
    const target = data.value;
    const dur = 1300;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min((now - t0) / dur, 1);
      const e = 1 - Math.pow(1 - p, 3);
      setAnimVal(Math.round(e * target));
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => raf.current && cancelAnimationFrame(raf.current);
  }, [data.value]);

  /* animated CO₂ counter */
  const [animCO2, setAnimCO2] = useState(0);
  const rafCO2 = useRef(null);

  useEffect(() => {
    const target = data.co2_avoided_kg;
    const dur = 1400;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min((now - t0) / dur, 1);
      const e = 1 - Math.pow(1 - p, 3);
      setAnimCO2(Math.round(e * target));
      if (p < 1) rafCO2.current = requestAnimationFrame(tick);
    };
    rafCO2.current = requestAnimationFrame(tick);
    return () => rafCO2.current && cancelAnimationFrame(rafCO2.current);
  }, [data.co2_avoided_kg]);

  /* animated counter — AI Influence % */
  const [animAI, setAnimAI] = useState(0);
  const rafAI = useRef(null);

  useEffect(() => {
    if (!data.ai_influence_pct) return;
    const target = data.ai_influence_pct;
    const dur = 1500;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min((now - t0) / dur, 1);
      const e = 1 - Math.pow(1 - p, 3);
      setAnimAI(Math.round(e * target * 10) / 10);
      if (p < 1) rafAI.current = requestAnimationFrame(tick);
    };
    rafAI.current = requestAnimationFrame(tick);
    return () => rafAI.current && cancelAnimationFrame(rafAI.current);
  }, [data.ai_influence_pct]);

  const fmtKwh = (v) =>
    v >= 1000
      ? (v / 1000).toFixed(1) + " MWh"
      : v.toLocaleString("en-IN") + " kWh";

  return (
    <div className="beh-card nudge-card">
      <div className="beh-card-icon">{"\ud83d\udca1"}</div>
      <h3 className="beh-card-title">Energy Saved via Nudging</h3>

      <div className="beh-value-row">
        <span className="beh-value">{fmtKwh(animVal)}</span>
        <span className={`beh-arrow ${isUp ? "arrow-good" : "arrow-bad"}`}>
          {isUp ? "\u2191" : "\u2193"}
        </span>
      </div>

      <div className="beh-sub-value">
        <span className="beh-sub-label">per month</span>
      </div>

      <div className="beh-co2-row">
        <span className="beh-co2-icon">{"\ud83c\udf0d"}</span>
        <span className="beh-co2-label">CO\u2082 Avoided:</span>
        <span className="beh-co2-value">
          {animCO2 >= 1000
            ? (animCO2 / 1000).toFixed(1) + " tonnes"
            : animCO2.toLocaleString("en-IN") + " kg"}
        </span>
        <span className="beh-co2-per">/month</span>
      </div>

      {/* ── AI Influence Score Badge ── */}
      {data.ai_influence_pct > 0 && (
        <div
          className="ai-influence-badge"
          data-tip="Percentage of behavioral savings triggered by AI-based predictive alerts."
        >
          <span className="ai-inf-icon">{"\ud83e\udd16"}</span>
          <span className="ai-inf-label">AI Influence Score:</span>
          <span className="ai-inf-value">{animAI}%</span>
        </div>
      )}

      <div
        className="beh-formula"
        data-tip="Baseline Expected Consumption &minus; Actual Consumption After Alert"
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

export default NudgeSavingsCard;
