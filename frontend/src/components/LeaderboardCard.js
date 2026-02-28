import React, { useEffect, useState, useRef } from "react";
import "./BehavioralSection.css";

const MEDALS = ["\ud83e\udd47", "\ud83e\udd48", "\ud83e\udd49"];

const LeaderboardCard = ({ data }) => {
  /* animated forecast counter */
  const [animFc, setAnimFc] = useState(0);
  const rafFc = useRef(null);
  const fc = data.forecast;

  useEffect(() => {
    if (!fc) return;
    const target = fc.value;
    const dur = 1600;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min((now - t0) / dur, 1);
      const e = 1 - Math.pow(1 - p, 3);
      setAnimFc(Math.round(e * target * 10) / 10);
      if (p < 1) rafFc.current = requestAnimationFrame(tick);
    };
    rafFc.current = requestAnimationFrame(tick);
    return () => rafFc.current && cancelAnimationFrame(rafFc.current);
  }, [fc]);

  return (
    <div className="beh-card leaderboard-card">
      <div className="beh-card-icon">{"\ud83c\udfc6"}</div>
      <h3 className="beh-card-title">Sustainability Leaderboard</h3>

      <div className="lb-list">
        {data.rankings.map((dept, i) => (
          <div key={dept.rank} className={`lb-row lb-rank-${dept.rank}`}>
            <span className="lb-medal">{MEDALS[i]}</span>
            <div className="lb-info">
              <span className="lb-name">{dept.name}</span>
              <div className="lb-stats">
                <span
                  className="lb-stat"
                  data-tip={`Energy Intensity: ${dept.energy_intensity} kWh/m\u00b2`}
                >
                  {"\u26a1"} {dept.energy_intensity} kWh/m&sup2;
                </span>
                <span
                  className="lb-stat"
                  data-tip={`Participation Rate: ${dept.participation_rate}%`}
                >
                  {"\ud83d\udc65"} {dept.participation_rate}%
                </span>
                <span
                  className="lb-stat"
                  data-tip={`Efficiency Improvement: ${dept.efficiency_improvement}%`}
                >
                  {"\ud83d\udcc8"} +{dept.efficiency_improvement}%
                </span>
              </div>
            </div>
            {/* Progress / score bar */}
            <div className="lb-bar-wrap">
              <div
                className="lb-bar-fill"
                style={{
                  width: `${100 - i * 15}%`,
                  animationDelay: `${0.3 + i * 0.15}s`,
                }}
              />
            </div>
          </div>
        ))}
      </div>

      <p className="beh-caption">{data.description}</p>

      {/* ── Engagement Forecast Panel ── */}
      {fc && (
        <div className="forecast-panel">
          <div className="forecast-header">
            <span className="forecast-icon">{"\ud83d\udcc8"}</span>
            <span className="forecast-title">Engagement Forecast</span>
            <span className="forecast-confidence"
                  data-tip={`R\u00b2-based confidence from linear regression on 6-month trend data.`}
            >
              {fc.confidence}% confidence
            </span>
          </div>
          <p className="forecast-body">
            Participation expected to reach{" "}
            <strong className="forecast-value">{animFc}%</strong>{" "}
            by {fc.label}.
          </p>
          <span className="forecast-note">
            {"\ud83e\udd16"} Based on AI trend forecasting.
          </span>
        </div>
      )}
    </div>
  );
};

export default LeaderboardCard;
