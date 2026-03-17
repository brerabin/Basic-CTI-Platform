/**
 * StatusBar.jsx
 * Header status indicators showing system state, active attacks, and threat level.
 */

import "./StatusBar.css";

const STATUS_MAP = {
  OPERATIONAL: { color: "#00ff88", ind: "" },
  GUARDED:     { color: "#ffd166", ind: "--warn" },
  ELEVATED:    { color: "#ff8c42", ind: "--warn" },
  CRITICAL:    { color: "#ff3355", ind: "--danger" },
};

export default function StatusBar({ status, activeAttacks, threatScore }) {
  const { color, ind } = STATUS_MAP[status] || STATUS_MAP.OPERATIONAL;
  const now = new Date();
  const utc = now.toUTCString().split(' ').slice(1, 5).join(' ');

  return (
    <div className="status-bar">
      <div className="status-item">
        <span className={`status-indicator${ind}`} />
        <span className="status-key">SYSTEM</span>
        <span className={`status-val${ind ? ` status-val${ind}` : ""}`} style={{ color }}>{status}</span>
      </div>
      <div className="status-divider" />
      <div className="status-item">
        <span className="status-key">ACTIVE VECTORS</span>
        <span className="status-val">{activeAttacks}</span>
      </div>
      <div className="status-divider" />
      <div className="status-item">
        <span className="status-key">THREAT IDX</span>
        <span className={`status-val${threatScore > 50 ? " status-val--warn" : ""}`}>{threatScore}/100</span>
      </div>
      <div className="status-divider" />
      <div className="status-item">
        <span className="status-key">UTC</span>
        <span className="status-val status-val--time">{utc}</span>
      </div>
    </div>
  );
}
