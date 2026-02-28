import React from "react";
import ParticipationCard from "./ParticipationCard";
import NudgeSavingsCard from "./NudgeSavingsCard";
import EVAdoptionCard from "./EVAdoptionCard";
import LeaderboardCard from "./LeaderboardCard";
import "./BehavioralSection.css";

const BehavioralSection = ({ data }) => {
  if (!data) return null;

  return (
    <section className="behavioral-section">
      <h2 className="behavioral-section-title">
        Behavioral &amp; Engagement KPIs
      </h2>
      <p className="behavioral-section-subtitle">
        Campus community participation, behavioral nudges &amp; gamified
        sustainability tracking
      </p>

      <div className="behavioral-grid">
        <ParticipationCard data={data.participation} />
        <NudgeSavingsCard data={data.nudge_savings} />
        <EVAdoptionCard data={data.ev_adoption} />
        <LeaderboardCard data={data.leaderboard} />
      </div>
    </section>
  );
};

export default BehavioralSection;
