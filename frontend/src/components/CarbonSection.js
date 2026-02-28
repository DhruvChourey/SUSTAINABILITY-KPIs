import React from "react";
import CarbonReductionCard from "./CarbonReductionCard";
import CarbonBuildingsCard from "./CarbonBuildingsCard";
import CarbonIntensityCard from "./CarbonIntensityCard";
import CarbonNetZeroCard from "./CarbonNetZeroCard";
import "./CarbonSection.css";

const CarbonSection = ({ data }) => {
  if (!data) return null;

  return (
    <section className="carbon-section">
      <h2 className="carbon-section-title">Carbon KPIs</h2>
      <p className="carbon-section-subtitle">
        Campus-wide carbon reduction tracking &mdash; emissions, offsets &amp;
        Net-Zero progress
      </p>

      <div className="carbon-grid">
        <CarbonReductionCard data={data.co2_reduction} />
        <CarbonBuildingsCard data={data.carbon_avoided_buildings} />
        <CarbonIntensityCard data={data.carbon_intensity} />
        <CarbonNetZeroCard data={data.netzero_achievement} />
      </div>
    </section>
  );
};

export default CarbonSection;
