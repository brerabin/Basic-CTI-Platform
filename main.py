"""
Brerabin Cyber Threat Intelligence Platform - FastAPI Backend
Author: Brerabin
Description: REST API serving threat intelligence, CVE data, and simulated attack events.

DISCLAIMER: All threat data is simulated for portfolio demonstration purposes.
This platform does not collect, store, or transmit real attack data.
"""

from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import uvicorn
import logging
from datetime import datetime

from api.threat_engine import ThreatEngine
from api.cve_fetcher import CVEFetcher
from api.event_simulator import EventSimulator

# ─── Logging ──────────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger("brerabin.api")

# ─── App ──────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="Brerabin CTI Platform API",
    description="Cyber Threat Intelligence REST API — Simulated Data",
    version="2.4.1",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Service instances ────────────────────────────────────────────────────────
threat_engine   = ThreatEngine()
cve_fetcher     = CVEFetcher()
event_simulator = EventSimulator()


# ─── Routes ───────────────────────────────────────────────────────────────────

@app.get("/api/health", tags=["System"])
async def health_check():
    """System health check endpoint."""
    return {
        "status": "operational",
        "timestamp": datetime.utcnow().isoformat(),
        "version": "2.4.1",
        "components": {
            "threat_engine":   "online",
            "cve_fetcher":     "online",
            "event_simulator": "online",
            "database":        "online",
        },
    }


@app.get("/api/attacks", tags=["Attacks"])
async def get_attacks(limit: int = Query(default=20, le=100)):
    """
    Returns simulated global cyber attack events.
    Each event includes source/destination coordinates and attack metadata.
    """
    attacks = threat_engine.generate_attacks(limit)
    logger.info(f"Served {len(attacks)} attack events")
    return {"count": len(attacks), "attacks": attacks}


@app.get("/api/threat-feed", tags=["Threat Intelligence"])
async def get_threat_feed(
    limit: int = Query(default=30, le=100),
    severity: str = Query(default="ALL", regex="^(ALL|CRITICAL|HIGH|MEDIUM|LOW)$"),
):
    """
    Returns simulated threat intelligence feed events.
    Optionally filtered by severity level.
    """
    events = threat_engine.generate_threat_events(limit, severity)
    return {
        "count": len(events),
        "severity_filter": severity,
        "events": events,
    }


@app.get("/api/cves", tags=["Vulnerabilities"])
async def get_cves(
    limit: int = Query(default=20, le=50),
    severity: str = Query(default="ALL", regex="^(ALL|CRITICAL|HIGH|MEDIUM|LOW)$"),
    sort_by: str = Query(default="cvss", regex="^(cvss|epss|published)$"),
):
    """
    Returns simulated CVE vulnerability entries.
    Supports filtering by severity and sorting by CVSS/EPSS score.
    
    NOTE: In production this would integrate with NVD API (nvd.nist.gov).
    """
    cves = cve_fetcher.get_cves(limit=limit, severity=severity, sort_by=sort_by)
    return {
        "count": len(cves),
        "filters": {"severity": severity, "sort_by": sort_by},
        "vulnerabilities": cves,
    }


@app.get("/api/threat-score", tags=["Threat Intelligence"])
async def get_threat_score():
    """
    Calculates and returns the current global threat risk score (0-100).
    Score is derived from active attack vectors, severity distribution, and
    geopolitical threat indicators.
    """
    score_data = threat_engine.calculate_threat_score()
    return score_data


@app.get("/api/radar-events", tags=["Network"])
async def get_radar_events(limit: int = Query(default=15, le=50)):
    """
    Returns simulated network radar events for the security radar visualization.
    Includes port scans, botnet beacons, lateral movement, and C2 communications.
    """
    events = event_simulator.generate_radar_events(limit)
    return {"count": len(events), "events": events}


@app.get("/api/news", tags=["Intelligence"])
async def get_news(limit: int = Query(default=10, le=30)):
    """
    Returns cybersecurity news headlines.
    In production, this fetches from real RSS feeds (CyberScoop, CISA, etc.)
    """
    news = threat_engine.get_news_headlines(limit)
    return {"count": len(news), "articles": news}


@app.get("/api/apt-groups", tags=["Threat Intelligence"])
async def get_apt_groups():
    """Returns tracked APT group profiles and recent activity."""
    return {"groups": threat_engine.get_apt_profiles()}


@app.get("/api/statistics", tags=["Analytics"])
async def get_statistics():
    """Returns platform statistics for the last 24 hours."""
    return event_simulator.get_statistics()


# ─── Entry point ──────────────────────────────────────────────────────────────
if __name__ == "__main__":
    logger.info("Starting Brerabin CTI Platform API...")
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info",
    )
