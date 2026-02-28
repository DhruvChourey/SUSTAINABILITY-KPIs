import React, { useEffect, useState, useRef, useCallback } from "react";
import "./ProjectionChart.css";

/* ── Helpers ─────────────────────────────────────────────── */
const fmt = (v) => {
  const abs = Math.abs(v);
  const sign = v < 0 ? "-" : "";
  if (abs >= 1_00_00_000) return sign + "\u20b9" + (abs / 1_00_00_000).toFixed(2) + " Cr";
  if (abs >= 1_00_000) return sign + "\u20b9" + (abs / 1_00_000).toFixed(2) + " L";
  return sign + "\u20b9" + abs.toLocaleString("en-IN");
};

/* Catmull-Rom → SVG cubic path (smooth through every point) */
const catmullRomPath = (pts, tension = 0.35) => {
  if (pts.length < 2) return "";
  const n = pts.length;
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(i - 1, 0)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(i + 2, n - 1)];
    const cp1x = p1[0] + ((p2[0] - p0[0]) * tension) / 3;
    const cp1y = p1[1] + ((p2[1] - p0[1]) * tension) / 3;
    const cp2x = p2[0] - ((p3[0] - p1[0]) * tension) / 3;
    const cp2y = p2[1] - ((p3[1] - p1[1]) * tension) / 3;
    d += ` C${cp1x},${cp1y} ${cp2x},${cp2y} ${p2[0]},${p2[1]}`;
  }
  return d;
};

/* ── Component ───────────────────────────────────────────── */
const ProjectionChart = ({ projection }) => {
  /* Layout constants */
  const W = 900,
    H = 400;
  const PAD = { top: 40, right: 30, bottom: 60, left: 80 };
  const cw = W - PAD.left - PAD.right;
  const ch = H - PAD.top - PAD.bottom;

  /* Tooltip state */
  const [tip, setTip] = useState(null);
  const svgRef = useRef(null);

  /* Animate line drawing via stroke-dashoffset */
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setDrawn(true), 100);
    return () => clearTimeout(t);
  }, []);

  /* ── Compute pixel coords ── */
  const aiPts = projection.ai.points;
  const stdPts = projection.standard.points;

  const allVals = [...aiPts, ...stdPts].map((p) => p.cumulative);
  const minY = Math.min(0, ...allVals);
  const maxY = Math.max(0, ...allVals);
  const rangeY = maxY - minY || 1;

  const xScale = (yr) => PAD.left + ((yr - 1) / 9) * cw;
  const yScale = (v) => PAD.top + ch - ((v - minY) / rangeY) * ch;

  const aiCoords = aiPts.map((p) => [xScale(p.year), yScale(p.cumulative)]);
  const stdCoords = stdPts.map((p) => [xScale(p.year), yScale(p.cumulative)]);

  const aiPath = catmullRomPath(aiCoords);
  const stdPath = catmullRomPath(stdCoords);

  /* Zero-line y */
  const zeroY = yScale(0);

  /* Break-even coords */
  const aiBE = projection.ai.breakeven_year;
  const stdBE = projection.standard.breakeven_year;
  const beX = aiBE ? PAD.left + ((aiBE - 1) / 9) * cw : null;

  /* Y-axis ticks (5 nice ticks) */
  const yTicks = [];
  const step = rangeY / 5;
  for (let i = 0; i <= 5; i++) {
    const v = minY + step * i;
    yTicks.push(v);
  }

  /* Area fill path (AI line, closed at zero-line) */
  const aiArea = (() => {
    if (!aiCoords.length) return "";
    let d = `M${aiCoords[0][0]},${zeroY}`;
    d += ` L${aiCoords[0][0]},${aiCoords[0][1]}`;
    d += catmullRomPath(aiCoords).slice(aiCoords[0][0].toString().length + 1 + aiCoords[0][1].toString().length + 1); // strip M prefix
    d += ` L${aiCoords[aiCoords.length - 1][0]},${zeroY} Z`;
    return d;
  })();

  /* Mouse interaction */
  const handleMouseMove = useCallback(
    (e) => {
      if (!svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      const mx = ((e.clientX - rect.left) / rect.width) * W;
      // find nearest year
      let nearest = 1;
      let minDist = Infinity;
      for (let yr = 1; yr <= 10; yr++) {
        const d = Math.abs(xScale(yr) - mx);
        if (d < minDist) {
          minDist = d;
          nearest = yr;
        }
      }
      const aiVal = aiPts[nearest - 1]?.cumulative;
      const stdVal = stdPts[nearest - 1]?.cumulative;
      setTip({
        year: nearest,
        x: xScale(nearest),
        aiY: yScale(aiVal),
        stdY: yScale(stdVal),
        aiVal,
        stdVal,
      });
    },
    [aiPts, stdPts] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const handleMouseLeave = useCallback(() => setTip(null), []);

  /* Path length estimate for dash animation */
  const pathLen = 2200;

  return (
    <div className="projection-panel">
      <div className="projection-header">
        <h3 className="projection-title">10-Year Financial Impact Projection</h3>
        <div className="projection-legend">
          <span className="legend-item legend-ai">
            <span className="legend-line ai-line" /> AI Optimized
          </span>
          <span className="legend-item legend-std">
            <span className="legend-line std-line" /> Without AI
          </span>
          <span className="legend-item legend-be">
            <span className="legend-dot" /> Break-even
          </span>
        </div>
      </div>

      <div className="projection-chart-wrap">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="projection-svg"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          <defs>
            <linearGradient id="aiAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#34d399" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#34d399" stopOpacity="0.01" />
            </linearGradient>
            <linearGradient id="aiLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#34d399" />
              <stop offset="100%" stopColor="#6ee7b7" />
            </linearGradient>
            <filter id="aiGlow">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* ── Grid lines ── */}
          {yTicks.map((v, i) => (
            <g key={i}>
              <line
                x1={PAD.left}
                x2={W - PAD.right}
                y1={yScale(v)}
                y2={yScale(v)}
                className="grid-line"
              />
              <text x={PAD.left - 10} y={yScale(v) + 4} className="y-label">
                {fmt(Math.round(v))}
              </text>
            </g>
          ))}

          {/* Zero line (thicker) */}
          <line
            x1={PAD.left}
            x2={W - PAD.right}
            y1={zeroY}
            y2={zeroY}
            className="zero-line"
          />

          {/* X-axis labels */}
          {Array.from({ length: 10 }, (_, i) => i + 1).map((yr) => (
            <text key={yr} x={xScale(yr)} y={H - PAD.bottom + 24} className="x-label">
              Yr {yr}
            </text>
          ))}

          {/* ── Area fill ── */}
          <path d={aiArea} fill="url(#aiAreaGrad)" className={drawn ? "area-reveal" : "area-hidden"} />

          {/* ── Standard (Without AI) line — dashed grey ── */}
          <path
            d={stdPath}
            className={`std-path ${drawn ? "line-drawn" : ""}`}
          />

          {/* ── AI Optimized line — solid green ── */}
          <path
            d={aiPath}
            className={`ai-path ${drawn ? "line-drawn" : ""}`}
            filter="url(#aiGlow)"
            style={{
              strokeDasharray: pathLen,
              strokeDashoffset: drawn ? 0 : pathLen,
            }}
          />

          {/* Data points — AI */}
          {aiCoords.map(([x, y], i) => (
            <circle
              key={`ai-${i}`}
              cx={x}
              cy={y}
              r={4}
              className={`dot-ai ${drawn ? "dot-visible" : ""}`}
              style={{ transitionDelay: `${0.8 + i * 0.06}s` }}
            />
          ))}

          {/* Data points — Standard */}
          {stdCoords.map(([x, y], i) => (
            <circle
              key={`std-${i}`}
              cx={x}
              cy={y}
              r={3}
              className={`dot-std ${drawn ? "dot-visible" : ""}`}
              style={{ transitionDelay: `${1.0 + i * 0.06}s` }}
            />
          ))}

          {/* ── Break-even marker (AI) ── */}
          {beX && (
            <g className={`be-marker ${drawn ? "be-visible" : ""}`}>
              <line x1={beX} x2={beX} y1={PAD.top} y2={H - PAD.bottom} className="be-line" />
              <circle cx={beX} cy={zeroY} r={7} className="be-dot" />
              <rect
                x={beX - 52}
                y={zeroY - 32}
                width={104}
                height={22}
                rx={6}
                className="be-label-bg"
              />
              <text x={beX} y={zeroY - 17} className="be-label-text">
                Break-even {aiBE} yr
              </text>
            </g>
          )}

          {/* ── Tooltip hover line & circles ── */}
          {tip && (
            <g>
              <line
                x1={tip.x}
                x2={tip.x}
                y1={PAD.top}
                y2={H - PAD.bottom}
                className="tip-line"
              />
              <circle cx={tip.x} cy={tip.aiY} r={6} className="tip-dot-ai" />
              <circle cx={tip.x} cy={tip.stdY} r={5} className="tip-dot-std" />
            </g>
          )}
        </svg>

        {/* Tooltip card (HTML overlay for better text rendering) */}
        {tip && (
          <div
            className="projection-tooltip"
            style={{
              left: `${(tip.x / W) * 100}%`,
              top: `${(Math.min(tip.aiY, tip.stdY) / H) * 100 - 6}%`,
            }}
          >
            <div className="tip-year">Year {tip.year}</div>
            <div className="tip-row tip-ai">
              <span className="tip-swatch ai-sw" />
              AI Optimized: <strong>{fmt(tip.aiVal)}</strong>
            </div>
            <div className="tip-row tip-std-row">
              <span className="tip-swatch std-sw" />
              Without AI: <strong>{fmt(tip.stdVal)}</strong>
            </div>
            {tip.aiVal > tip.stdVal && (
              <div className="tip-diff">
                AI Advantage: <strong>{fmt(tip.aiVal - tip.stdVal)}</strong>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Summary stats bar ── */}
      <div className="projection-stats">
        <div className="pstat">
          <span className="pstat-label">Total Investment</span>
          <span className="pstat-value gold">{fmt(projection.investment)}</span>
        </div>
        <div className="pstat">
          <span className="pstat-label">AI Annual Savings</span>
          <span className="pstat-value green">{fmt(projection.ai.annual_savings)}</span>
        </div>
        <div className="pstat">
          <span className="pstat-label">Standard Annual Savings</span>
          <span className="pstat-value muted">{fmt(projection.standard.annual_savings)}</span>
        </div>
        <div className="pstat">
          <span className="pstat-label">AI Break-even</span>
          <span className="pstat-value green">{aiBE} years</span>
        </div>
        <div className="pstat">
          <span className="pstat-label">Standard Break-even</span>
          <span className="pstat-value muted">{stdBE ? `${stdBE} years` : ">10 yr"}</span>
        </div>
        <div className="pstat highlight">
          <span className="pstat-label">10-Year AI Advantage</span>
          <span className="pstat-value green">
            {fmt(
              aiPts[aiPts.length - 1].cumulative -
                stdPts[stdPts.length - 1].cumulative
            )}
          </span>
        </div>
      </div>

      <p className="projection-caption">
        Projected 10-year financial impact of AI-driven Net-Zero transition.
      </p>
    </div>
  );
};

export default ProjectionChart;
