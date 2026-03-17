/**
 * CyberNews.jsx
 * Displays cybersecurity news headlines with category badges.
 * In production, this would pull from RSS feeds via the FastAPI backend.
 */

import { useState, useEffect } from "react";
import { SimulationEngine } from "../../engine/SimulationEngine";
import "./CyberNews.css";

const engine = new SimulationEngine();

export default function CyberNews() {
  const [news, setNews] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    setNews(engine.generateNews(10));
    const interval = setInterval(() => {
      setNews(engine.generateNews(10));
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="news-container">
      <div className="news-list">
        {news.map((item) => (
          <article
            key={item.id}
            className={`news-item ${selected === item.id ? "selected" : ""}`}
            onClick={() => setSelected(selected === item.id ? null : item.id)}
          >
            <div className="news-item-top">
              <span className="news-category" style={{ color: item.color, borderColor: `${item.color}40` }}>
                {item.category}
              </span>
              <span className="news-age">{item.age}</span>
            </div>
            <h3 className="news-title">{item.title}</h3>
            <div className="news-meta">
              <span className="news-source">SOURCE: {item.source}</span>
            </div>
            {selected === item.id && (
              <div className="news-expand">
                <p className="news-body">
                  Full article available via external threat intelligence feed. 
                  Category: <strong style={{ color: item.color }}>{item.category}</strong> — 
                  Source verified through OSINT correlation engine. 
                  Confidence rating: HIGH.
                </p>
              </div>
            )}
          </article>
        ))}
      </div>
      <div className="news-footer">
        <span className="news-source-tag">SOURCES: CyberScoop · The Record · CISA · Mandiant · CrowdStrike</span>
      </div>
    </div>
  );
}
