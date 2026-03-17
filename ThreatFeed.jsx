/**
 * ThreatFeed.jsx
 * Displays a real-time scrolling feed of simulated threat intelligence events.
 */

import { useRef, useEffect } from "react";
import "./ThreatFeed.css";

const SEVERITY_COLORS = {
  CRITICAL: "#ff3355",
  HIGH:     "#ff8c42",
  MEDIUM:   "#ffd166",
  LOW:      "#00ff88",
};

function timeAgo(ts) {
  const secs = Math.floor((Date.now() - ts) / 1000);
  if (secs < 60) return `${secs}s ago`;
  const mins = Math.floor(secs / 60);
  return `${mins}m ago`;
}

function ThreatEventItem({ event }) {
  const color = SEVERITY_COLORS[event.severity] || "#00ff88";
  return (
    <div className="threat-item" style={{ "--accent": color }}>
      <div className="threat-item-bar" style={{ background: color }} />
      <div className="threat-item-body">
        <div className="threat-item-header">
          <span className="threat-severity" style={{ color }}>
            {event.severity}
          </span>
          <span className="threat-type">{event.type}</span>
          <span className="threat-time">{timeAgo(event.timestamp)}</span>
        </div>
        <p className="threat-desc">{event.description}</p>
        <div className="threat-meta">
          <span className="threat-ioc" title="Indicator of Compromise">
            IOC: {event.ioc}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function ThreatFeed({ events }) {
  const scrollRef = useRef(null);

  // Auto-scroll to top when new events arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [events.length]);

  return (
    <div className="threat-feed" ref={scrollRef}>
      {events.length === 0 && (
        <div className="threat-empty">AWAITING INTELLIGENCE DATA...</div>
      )}
      {events.map((evt) => (
        <ThreatEventItem key={evt.id} event={evt} />
      ))}
    </div>
  );
}
