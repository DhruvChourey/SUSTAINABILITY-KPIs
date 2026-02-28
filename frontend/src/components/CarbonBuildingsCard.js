import React, { useState, useEffect, useRef } from "react";
import "./CarbonBuildingsCard.css";

const CarbonBuildingsCard = ({ data }) => {
  const slices = data.source_breakdown || [];

  /* ── Animated pie reveal ── */
  const [animPct, setAnimPct] = useState(0);
  const rafRef = useRef(null);

  useEffect(() => {
    if (!slices.length) return;
    const duration = 1200;
    const start = performance.now();
    const tick = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimPct(eased);
      if (progress < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => rafRef.current && cancelAnimationFrame(rafRef.current);
  }, [slices.length]);

  /* ── Hover state ── */
  const [hovered, setHovered] = useState(null);

  /* ── SVG pie geometry ── */
  const size = 110;
  const cx = size / 2;
  const cy = size / 2;
  const r = 42;

  const buildPaths = () => {
    const paths = [];
    let cumAngle = -90; // start at 12 o'clock
    slices.forEach((s, i) => {
      const sweep = (s.pct / 100) * 360 * animPct;
      const startRad = (cumAngle * Math.PI) / 180;
      const endRad = ((cumAngle + sweep) * Math.PI) / 180;
      const x1 = cx + r * Math.cos(startRad);
      const y1 = cy + r * Math.sin(startRad);
      const x2 = cx + r * Math.cos(endRad);
      const y2 = cy + r * Math.sin(endRad);
      const largeArc = sweep > 180 ? 1 : 0;
      const d = [
        `M ${cx} ${cy}`,
        `L ${x1} ${y1}`,
        `A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`,
        "Z",
      ].join(" ");
      paths.push({ d, color: s.color, idx: i });
      cumAngle += sweep;
    });
    return paths;
  };

  return (
    <div className="carbon-card buildings-card">
      <div className="carbon-card-icon">{"\ud83c\udfd7\ufe0f"}</div>
      <h3 className="carbon-card-title">Carbon Avoided per Building</h3>

      <div className="buildings-list">
        {data.buildings.map((b, i) => {
          const pct = Math.round((b.avoided_tonnes / b.capacity_tonnes) * 100);
          return (
            <div className="building-row" key={i}>
              <div className="building-info">
                <span className="building-icon">{b.icon}</span>
                <span className="building-name">{b.name}</span>
                <span className="building-tonnes">{b.avoided_tonnes} t</span>
              </div>
              <div className="building-bar-track">
                <div
                  className="building-bar-fill"
                  style={{ width: `${pct}%`, animationDelay: `${i * 0.2}s` }}
                >
                  <span className="building-bar-label">{pct}%</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Pie Chart: Source Breakdown ── */}
      {slices.length > 0 && (
        <div className="pie-section">
          <span className="pie-heading">Carbon Reduction Source Breakdown</span>

          <div className="pie-layout">
            <div className="pie-chart-wrap">
              <svg
                viewBox={`0 0 ${size} ${size}`}
                className="pie-svg"
                width={size}
                height={size}
              >
                {buildPaths().map((p) => (
                  <path
                    key={p.idx}
                    d={p.d}
                    fill={p.color}
                    stroke="#0b1a12"
                    strokeWidth="1.2"
                    opacity={hovered === null || hovered === p.idx ? 1 : 0.35}
                    style={{ transition: "opacity 0.25s ease" }}
                    onMouseEnter={() => setHovered(p.idx)}
                    onMouseLeave={() => setHovered(null)}
                  />
                ))}
                {/* Center hole for donut look */}
                <circle cx={cx} cy={cy} r="20" fill="#0b1a12" />
              </svg>

              {/* Hover tooltip */}
              {hovered !== null && slices[hovered] && (
                <div className="pie-tooltip" style={{ borderColor: slices[hovered].color }}>
                  <strong style={{ color: slices[hovered].color }}>
                    {slices[hovered].label}
                  </strong>
                  <span>{slices[hovered].tonnes} tonnes</span>
                  <span>{slices[hovered].pct}%</span>
                </div>
              )}
            </div>

            {/* Legend */}
            <div className="pie-legend">
              {slices.map((s, i) => (
                <div
                  className={`legend-item ${hovered === i ? "legend-active" : ""}`}
                  key={i}
                  onMouseEnter={() => setHovered(i)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <span className="legend-dot" style={{ background: s.color }} />
                  <span className="legend-label">{s.label}</span>
                  <span className="legend-pct" style={{ color: s.color }}>
                    {s.pct}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <p className="carbon-caption">{data.description}</p>
    </div>
  );
};

export default CarbonBuildingsCard;
