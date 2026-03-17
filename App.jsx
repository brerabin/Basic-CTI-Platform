/**
 * Brerabin Cyber Threat Intelligence Platform
 * Author: Brerabin
 * Description: Main application entry point and layout orchestrator
 */

import { useState, useEffect, useCallback } from "react";
import GlobeMap from "./components/maps/GlobeMap";
import ThreatFeed from "./components/feed/ThreatFeed";
import SecurityRadar from "./components/radar/SecurityRadar";
import CyberNews from "./components/news/CyberNews";
import VulnerabilityTracker from "./components/vulnerability/VulnerabilityTracker";
import ThreatScore from "./components/dashboard/ThreatScore";
import StatusBar from "./components/dashboard/StatusBar";
import { SimulationEngine } from "./engine/SimulationEngine";
import "./App.css";

const engine = new SimulationEngine();

export default function App() {
  const [events, setEvents] = useState([]);
  const [threatScore, setThreatScore] = useState(42);
  const [attacks, setAttacks] = useState([]);
  const [radarEvents, setRadarEvents] = useState([]);
  const [activeAttacks, setActiveAttacks] = useState(0);
  const [systemStatus, setSystemStatus] = useState("OPERATIONAL");

  const tick = useCallback(() => {
    const newAttack = engine.generateAttack();
    const newEvent = engine.generateThreatEvent();
    const newRadar = engine.generateRadarEvent();
    const score = engine.computeThreatScore();

    setAttacks((prev) => [...prev.slice(-29), newAttack]);
    setEvents((prev) => [newEvent, ...prev.slice(0, 49)]);
    setRadarEvents((prev) => [...prev.slice(-19), newRadar]);
    setThreatScore(score);
    setActiveAttacks((prev) => Math.max(0, prev + Math.floor(Math.random() * 3 - 1)));
    setSystemStatus(score > 75 ? "ELEVATED" : score > 50 ? "GUARDED" : "OPERATIONAL");
  }, []);

  useEffect(() => {
    tick();
    const interval = setInterval(tick, 2800);
    return () => clearInterval(interval);
  }, [tick]);

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-brand">
          <div className="brand-icon">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <polygon points="14,2 26,8 26,20 14,26 2,20 2,8" stroke="#00ff88" strokeWidth="1.5" fill="none" opacity="0.8"/>
              <circle cx="14" cy="14" r="4" fill="#00ff88" opacity="0.9"/>
              <line x1="14" y1="6" x2="14" y2="10" stroke="#00ff88" strokeWidth="1"/>
              <line x1="14" y1="18" x2="14" y2="22" stroke="#00ff88" strokeWidth="1"/>
              <line x1="6" y1="10" x2="10" y2="12" stroke="#00ff88" strokeWidth="1"/>
              <line x1="18" y1="16" x2="22" y2="18" stroke="#00ff88" strokeWidth="1"/>
            </svg>
          </div>
          <div className="brand-text">
            <span className="brand-name">BRERABIN</span>
            <span className="brand-sub">CYBER THREAT INTELLIGENCE PLATFORM</span>
          </div>
        </div>
        <StatusBar status={systemStatus} activeAttacks={activeAttacks} threatScore={threatScore} />
      </header>

      <main className="dashboard-grid">
        {/* Globe Map - spans 2 columns */}
        <section className="panel panel--globe">
          <div className="panel-header">
            <span className="panel-label">GLOBAL ATTACK MAP</span>
            <span className="panel-badge panel-badge--live">● LIVE</span>
          </div>
          <GlobeMap attacks={attacks} />
        </section>

        {/* Threat Score */}
        <section className="panel panel--score">
          <div className="panel-header">
            <span className="panel-label">THREAT SCORE</span>
          </div>
          <ThreatScore score={threatScore} />
        </section>

        {/* Security Radar */}
        <section className="panel panel--radar">
          <div className="panel-header">
            <span className="panel-label">SECURITY RADAR</span>
            <span className="panel-badge">NETWORK</span>
          </div>
          <SecurityRadar events={radarEvents} />
        </section>

        {/* Threat Feed */}
        <section className="panel panel--feed">
          <div className="panel-header">
            <span className="panel-label">THREAT INTELLIGENCE FEED</span>
            <span className="panel-badge panel-badge--live">● LIVE</span>
          </div>
          <ThreatFeed events={events} />
        </section>

        {/* Vulnerability Tracker */}
        <section className="panel panel--vulns">
          <div className="panel-header">
            <span className="panel-label">CVE VULNERABILITY TRACKER</span>
          </div>
          <VulnerabilityTracker />
        </section>

        {/* Cyber News */}
        <section className="panel panel--news">
          <div className="panel-header">
            <span className="panel-label">CYBER INTELLIGENCE NEWS</span>
          </div>
          <CyberNews />
        </section>
      </main>

      <footer className="app-footer">
        <span>© 2024 BRERABIN CTI PLATFORM</span>
        <span className="footer-disclaimer">⚠ SIMULATED DATA — FOR PORTFOLIO DEMONSTRATION ONLY</span>
        <span>v2.4.1 — BUILD 20241231</span>
      </footer>
    </div>
  );
}
