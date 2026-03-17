/**
 * ThreatScore.jsx
 * Renders an animated arc gauge showing the current threat risk score.
 */

import "./ThreatScore.css";

function getScoreColor(score) {
  if (score >= 75) return "#ff3355";
  if (score >= 50) return "#ff8c42";
  if (score >= 25) return "#ffd166";
  return "#00ff88";
}

function getScoreLabel(score) {
  if (score >= 75) return "CRITICAL";
  if (score >= 50) return "ELEVATED";
  if (score >= 25) return "GUARDED";
  return "NORMAL";
}

export default function ThreatScore({ score }) {
  const color = getScoreColor(score);
  const label = getScoreLabel(score);

  // SVG arc math
  const cx = 80, cy = 80, r = 62;
  const startAngle = -210 * (Math.PI / 180);
  const endAngle = 30 * (Math.PI / 180);
  const totalArc = endAngle - startAngle;
  const progressArc = startAngle + (score / 100) * totalArc;

  const arcPath = (from, to) => {
    const x1 = cx + r * Math.cos(from);
    const y1 = cy + r * Math.sin(from);
    const x2 = cx + r * Math.cos(to);
    const y2 = cy + r * Math.sin(to);
    const large = (to - from) > Math.PI ? 1 : 0;
    return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`;
  };

  return (
    <div className="threat-score-container">
      <svg viewBox="0 0 160 140" className="score-gauge">
        {/* Track */}
        <path d={arcPath(startAngle, endAngle)} fill="none" stroke="rgba(0,255,136,0.08)" strokeWidth="8" strokeLinecap="round" />
        {/* Progress */}
        <path d={arcPath(startAngle, progressArc)} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 6px ${color}80)`, transition: "d 0.5s ease" }} />
        {/* Score text */}
        <text x={cx} y={cy - 6} textAnchor="middle" fill={color} fontSize="32" fontFamily="'Rajdhani', sans-serif" fontWeight="700"
          style={{ filter: `drop-shadow(0 0 10px ${color}60)` }}>{score}</text>
        <text x={cx} y={cy + 14} textAnchor="middle" fill={color} fontSize="9" fontFamily="'Share Tech Mono', monospace" letterSpacing="2">
          {label}
        </text>
        {/* Tick marks */}
        {[0, 25, 50, 75, 100].map((val) => {
          const angle = startAngle + (val / 100) * totalArc;
          const x1 = cx + (r - 12) * Math.cos(angle);
          const y1 = cy + (r - 12) * Math.sin(angle);
          const x2 = cx + (r - 4) * Math.cos(angle);
          const y2 = cy + (r - 4) * Math.sin(angle);
          const tx = cx + (r - 22) * Math.cos(angle);
          const ty = cy + (r - 22) * Math.sin(angle);
          return (
            <g key={val}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(0,255,136,0.3)" strokeWidth="1" />
              <text x={tx} y={ty + 3} textAnchor="middle" fill="rgba(0,255,136,0.3)" fontSize="7" fontFamily="'Share Tech Mono', monospace">{val}</text>
            </g>
          );
        })}
      </svg>

      <div className="score-stats">
        <div className="score-stat">
          <span className="score-stat-key">RISK LEVEL</span>
          <span className="score-stat-val" style={{ color }}>{label}</span>
        </div>
        <div className="score-stat">
          <span className="score-stat-key">INDEX</span>
          <span className="score-stat-val">{score}/100</span>
        </div>
      </div>

      <div className="score-zones">
        {[
          { label: "CRITICAL", min: 75, color: "#ff3355" },
          { label: "ELEVATED", min: 50, color: "#ff8c42" },
          { label: "GUARDED",  min: 25, color: "#ffd166" },
          { label: "NORMAL",   min: 0,  color: "#00ff88" },
        ].map(z => (
          <div className="score-zone" key={z.label}>
            <span className="zone-dot" style={{ background: z.color, boxShadow: `0 0 4px ${z.color}80` }} />
            <span className="zone-label" style={{ color: z.color }}>{z.label}</span>
            <span className="zone-range dim">{z.min}+</span>
          </div>
        ))}
      </div>
    </div>
  );
}
