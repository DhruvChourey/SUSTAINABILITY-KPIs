import React, { useEffect, useState, useRef } from "react";
import Sparkline from "./Sparkline";
import "./CostSavingsCard.css";

const fmt = (v) =>
  "\u20b9" + (v >= 1_00_00_000
    ? (v / 1_00_00_000).toFixed(2) + " Cr"
    : v >= 1_00_000
    ? (v / 1_00_000).toFixed(2) + " L"
    : v.toLocaleString("en-IN"));

const CostSavingsCard = ({ data }) => {
  const isUp = data.trend === "improved";

  /* animated counter — main pct */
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

  /* animated counter — AI savings */
  const [animAI, setAnimAI] = useState(0);
  const rafAI = useRef(null);

  useEffect(() => {
    if (!data.ai_savings) return;
    const target = data.ai_savings;
    const dur = 1400;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min((now - t0) / dur, 1);
      const e = 1 - Math.pow(1 - p, 3);
      setAnimAI(Math.round(e * target));
      if (p < 1) rafAI.current = requestAnimationFrame(tick);
    };
    rafAI.current = requestAnimationFrame(tick);
    return () => rafAI.current && cancelAnimationFrame(rafAI.current);
  }, [data.ai_savings]);

  return (
    <div className="fin-card savings-card">
      <div className="fin-card-icon">{"\ud83d\udcb0"}</div>
      <h3 className="fin-card-title">Cost Savings</h3>

      <div className="fin-value-row">
        <span className="fin-value">{animPct}%</span>
        <span className={`fin-arrow ${isUp ? "arrow-good" : "arrow-bad"}`}>
          {isUp ? "\u2191" : "\u2193"}
        </span>
      </div>

      <div className="fin-sub-value">
        <span className="fin-sub-label">Annual Savings</span>
        <span className="fin-sub-amount good">{fmt(data.annual_savings)}</span>
      </div>

      {/* ── AI-Driven Savings Row ── */}
      {data.ai_savings > 0 && (
        <div
          className="ai-savings-row"
          data-tip="Savings generated specifically through AI-based load forecasting and optimization."
        >
          <span className="ai-savings-badge">{"\ud83e\udd16"} AI</span>
          <span className="ai-savings-label">AI-Driven Savings:</span>
          <span className="ai-savings-value">{fmt(animAI)}</span>
          <span className="ai-savings-per">/year</span>
        </div>
      )}

      <div
        className="fin-formula"
        data-tip="(Baseline Bill \u2013 Current Bill) / Baseline Bill \u00d7 100"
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

export default CostSavingsCard;
