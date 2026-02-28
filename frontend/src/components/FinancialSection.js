import React, { useState, useCallback, useMemo } from "react";
import CostSavingsCard from "./CostSavingsCard";
import ROICard from "./ROICard";
import PaybackCard from "./PaybackCard";
import OpCostCard from "./OpCostCard";
import ProjectionChart from "./ProjectionChart";
import "./FinancialSection.css";

const FinancialSection = ({ data }) => {
  const [mode, setMode] = useState("ai"); // "ai" | "standard"

  const toggle = useCallback((m) => setMode(m), []);

  /* Pick the correct dataset based on toggle */
  const active = useMemo(() => {
    if (mode === "ai") {
      return {
        cost_savings: data.cost_savings,
        roi: data.roi,
        payback: data.payback,
        op_cost: data.op_cost,
      };
    }
    return data.standard;
  }, [mode, data]);

  if (!data) return null;

  return (
    <section className="financial-section">
      <div className="financial-header">
        <div className="financial-header-left">
          <h2 className="financial-section-title">Financial KPIs</h2>
          <p className="financial-section-subtitle">
            Cost savings, ROI &amp; payback analysis &mdash; business viability
            metrics for smart campus investments
          </p>
        </div>

        {/* ── AI / Standard Toggle ── */}
        <div className="fin-mode-toggle-wrap">
          <div className="fin-mode-toggle">
            <button
              className={`fin-toggle-btn ${mode === "ai" ? "active ai-active" : ""}`}
              onClick={() => toggle("ai")}
            >
              <span className="toggle-icon">{"\u2728"}</span> AI Optimized
            </button>
            <button
              className={`fin-toggle-btn ${mode === "standard" ? "active std-active" : ""}`}
              onClick={() => toggle("standard")}
            >
              <span className="toggle-icon">{"\u2600\ufe0f"}</span> Standard
              Mode
            </button>
            <div
              className={`toggle-slider ${mode === "standard" ? "slider-right" : ""}`}
            />
          </div>
          <p className="fin-mode-note">
            Standard Mode assumes renewable generation without AI optimization.
          </p>
        </div>
      </div>

      <div className={`financial-grid ${mode === "standard" ? "mode-standard" : "mode-ai"}`} key={mode}>
        <CostSavingsCard data={active.cost_savings} mode={mode} />
        <ROICard data={active.roi} mode={mode} />
        <PaybackCard data={active.payback} mode={mode} />
        <OpCostCard data={active.op_cost} mode={mode} />
      </div>

      {/* ── 10-Year Projection Chart ── */}
      {data.projection && <ProjectionChart projection={data.projection} />}
    </section>
  );
};

export default FinancialSection;
