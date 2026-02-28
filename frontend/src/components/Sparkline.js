import React, { useRef, useEffect, useState } from "react";
import "./Sparkline.css";

/**
 * Micro sparkline chart – pure SVG, no dependencies.
 *
 * Props:
 *   data     – { labels: string[], values: number[] }
 *   trend    – "improved" | "worsened"
 *   width    – SVG width  (default 160)
 *   height   – SVG height (default 40)
 */
const Sparkline = ({ data, trend, width = 160, height = 40 }) => {
  const pathRef = useRef(null);
  const fillRef = useRef(null);
  const [animated, setAnimated] = useState(false);

  const hasData = data && data.values && data.values.length >= 2;

  // Animate on mount: dash-offset reveal  (hook must run every render)
  useEffect(() => {
    if (!hasData) return;
    const pathEl = pathRef.current;
    const fillEl = fillRef.current;
    if (!pathEl) return;

    const length = pathEl.getTotalLength();
    pathEl.style.strokeDasharray = `${length}`;
    pathEl.style.strokeDashoffset = `${length}`;

    if (fillEl) fillEl.style.opacity = "0";

    // Trigger reflow then animate
    requestAnimationFrame(() => {
      pathEl.style.transition =
        "stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1)";
      pathEl.style.strokeDashoffset = "0";

      if (fillEl) {
        fillEl.style.transition = "opacity 0.8s ease 0.6s";
        fillEl.style.opacity = "1";
      }
      setAnimated(true);
    });
  }, [data, hasData]);

  if (!hasData) return null;

  const values = data.values;
  const n = values.length;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  // Padding inside the SVG
  const px = 4;
  const py = 6;
  const innerW = width - px * 2;
  const innerH = height - py * 2;

  // Map data → points
  const points = values.map((v, i) => ({
    x: px + (i / (n - 1)) * innerW,
    y: py + innerH - ((v - min) / range) * innerH,
  }));

  // Smooth curve via Catmull-Rom → cubic bezier
  const catmullRom = (pts) => {
    const d = [`M ${pts[0].x},${pts[0].y}`];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i === 0 ? 0 : i - 1];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[i + 2 < pts.length ? i + 2 : i + 1];

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      d.push(`C ${cp1x},${cp1y} ${cp2x},${cp2y} ${p2.x},${p2.y}`);
    }
    return d.join(" ");
  };

  const linePath = catmullRom(points);

  // Fill area path (close under the line)
  const fillPath = `${linePath} L ${points[n - 1].x},${height} L ${points[0].x},${height} Z`;

  const strokeColor = trend === "improved" ? "#34d399" : "#f87171";
  const fillColor =
    trend === "improved" ? "rgba(52,211,153,0.10)" : "rgba(248,113,113,0.10)";
  const glowId = `glow-${trend}`;

  // Dot on the latest point
  const lastPt = points[n - 1];

  return (
    <div className="sparkline-wrapper">
      <svg
        className="sparkline-svg"
        viewBox={`0 0 ${width} ${height}`}
        width={width}
        height={height}
        preserveAspectRatio="none"
      >
        <defs>
          <filter id={glowId} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Area fill */}
        <path ref={fillRef} d={fillPath} fill={fillColor} />

        {/* Line */}
        <path
          ref={pathRef}
          d={linePath}
          fill="none"
          stroke={strokeColor}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter={`url(#${glowId})`}
        />

        {/* Latest-value dot */}
        <circle
          cx={lastPt.x}
          cy={lastPt.y}
          r="3"
          fill={strokeColor}
          className={animated ? "sparkline-dot sparkline-dot--visible" : "sparkline-dot"}
        />
      </svg>

      {/* Month range label */}
      <span className="sparkline-range">
        {data.labels[0]} – {data.labels[n - 1]}
      </span>
    </div>
  );
};

export default Sparkline;
