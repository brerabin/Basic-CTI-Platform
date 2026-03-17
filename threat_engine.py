"""
threat_engine.py
Core threat intelligence simulation engine.
Generates realistic attack events, threat feeds, and risk scores.

Author: Brerabin
NOTE: All data is simulated for portfolio demonstration purposes.
"""

import random
import math
from datetime import datetime, timedelta
from typing import Optional
import uuid


# ─── Data constants ────────────────────────────────────────────────────────────

COUNTRIES = [
    {"name": "United States",   "code": "US", "lat": 38.9,  "lng": -77.0,  "weight": 1.2},
    {"name": "China",           "code": "CN", "lat": 39.9,  "lng": 116.4,  "weight": 1.5},
    {"name": "Russia",          "code": "RU", "lat": 55.7,  "lng": 37.6,   "weight": 1.4},
    {"name": "Germany",         "code": "DE", "lat": 52.5,  "lng": 13.4,   "weight": 0.9},
    {"name": "United Kingdom",  "code": "GB", "lat": 51.5,  "lng": -0.1,   "weight": 0.9},
    {"name": "Brazil",          "code": "BR", "lat": -15.8, "lng": -47.9,  "weight": 0.8},
    {"name": "India",           "code": "IN", "lat": 28.6,  "lng": 77.2,   "weight": 0.9},
    {"name": "South Korea",     "code": "KR", "lat": 37.5,  "lng": 126.9,  "weight": 0.7},
    {"name": "Iran",            "code": "IR", "lat": 35.7,  "lng": 51.4,   "weight": 1.1},
    {"name": "North Korea",     "code": "KP", "lat": 39.0,  "lng": 125.7,  "weight": 1.2},
    {"name": "Ukraine",         "code": "UA", "lat": 50.4,  "lng": 30.5,   "weight": 0.9},
    {"name": "France",          "code": "FR", "lat": 48.8,  "lng": 2.3,    "weight": 0.8},
    {"name": "Japan",           "code": "JP", "lat": 35.7,  "lng": 139.7,  "weight": 0.8},
    {"name": "Netherlands",     "code": "NL", "lat": 52.4,  "lng": 4.9,    "weight": 0.7},
    {"name": "Canada",          "code": "CA", "lat": 45.4,  "lng": -75.7,  "weight": 0.7},
    {"name": "Nigeria",         "code": "NG", "lat": 9.0,   "lng": 7.5,    "weight": 0.8},
    {"name": "Vietnam",         "code": "VN", "lat": 21.0,  "lng": 105.8,  "weight": 0.7},
]

ATTACK_TYPES = [
    {"type": "DDoS",              "severity": "HIGH",     "color": "#ff8c42"},
    {"type": "Ransomware",        "severity": "CRITICAL", "color": "#ff3355"},
    {"type": "APT Intrusion",     "severity": "CRITICAL", "color": "#ff3355"},
    {"type": "Phishing",          "severity": "MEDIUM",   "color": "#ffd166"},
    {"type": "SQL Injection",     "severity": "MEDIUM",   "color": "#ffd166"},
    {"type": "Zero-Day Exploit",  "severity": "CRITICAL", "color": "#ff3355"},
    {"type": "Botnet C2",         "severity": "HIGH",     "color": "#9d4edd"},
    {"type": "Credential Theft",  "severity": "HIGH",     "color": "#ff8c42"},
    {"type": "Supply Chain",      "severity": "CRITICAL", "color": "#ff3355"},
    {"type": "Cryptojacking",     "severity": "LOW",      "color": "#ffd166"},
    {"type": "Port Scanning",     "severity": "LOW",      "color": "#00d4ff"},
    {"type": "Brute Force",       "severity": "MEDIUM",   "color": "#ff8c42"},
]

APT_GROUPS = [
    "APT28 (Fancy Bear)", "APT29 (Cozy Bear)", "APT41 (Winnti)",
    "Lazarus Group", "Sandworm Team", "Equation Group", "OilRig (APT34)",
    "BlackTech", "DarkHydrus", "MuddyWater",
]

MALWARE_FAMILIES = [
    "BlackCat/ALPHV", "LockBit 3.0", "Emotet", "Qakbot", "Cobalt Strike",
    "Mimikatz", "RedLine Stealer", "Conti", "REvil/Sodinokibi", "BlackMatter",
]

SECTORS = [
    "Healthcare", "Finance", "Government", "Energy", "Education",
    "Manufacturing", "Telecommunications", "Defense", "Retail",
]

NEWS_HEADLINES = [
    {"title": "FBI Disrupts Major Ransomware Operation, Seizes Infrastructure",         "source": "CyberScoop",   "category": "LAW ENFORCEMENT"},
    {"title": "Nation-State Actor Exploits Zero-Day in Critical Infrastructure",        "source": "The Record",   "category": "APT"},
    {"title": "Healthcare Sector Reports 300% Surge in Ransomware Attacks Q4 2024",    "source": "HealthISAC",   "category": "SECTOR"},
    {"title": "New APT Group Targets Defense Contractors Across NATO Countries",        "source": "Mandiant",     "category": "APT"},
    {"title": "Critical Vulnerability in Industrial Control Systems Disclosed by CISA", "source": "ICS-CERT",    "category": "VULN"},
    {"title": "Darknet Marketplace Seized by Europol in Joint Operation",               "source": "Europol",      "category": "LAW ENFORCEMENT"},
    {"title": "AI-Powered Phishing Kits Achieve 90% Employee Click-Through Rate",      "source": "Proofpoint",   "category": "THREAT"},
    {"title": "Supply Chain Attack Affects 47 Vendors via Compromised npm Library",     "source": "CISA",         "category": "THREAT"},
    {"title": "CISA Adds 12 New Vulnerabilities to Known Exploited Catalog",           "source": "CISA",         "category": "VULN"},
    {"title": "Chinese APT Group Deploys Novel Living-off-the-Land Technique",         "source": "CrowdStrike",  "category": "APT"},
    {"title": "Lazarus Group Pivots to Cryptocurrency Exchange Targeting",             "source": "Recorded Future","category": "APT"},
    {"title": "MS-ISAC Warns of Active Exploitation of Fortinet Vulnerabilities",      "source": "MS-ISAC",      "category": "VULN"},
]


class ThreatEngine:
    """
    Core threat intelligence simulation engine.
    Generates realistic threat data for the CTI platform dashboard.
    """

    def __init__(self):
        self._score = 42.0
        self._event_counter = random.randint(10_000, 90_000)

    def _next_id(self) -> str:
        self._event_counter += 1
        return f"EVT-{self._event_counter:06d}"

    def _rand_country(self) -> dict:
        weights = [c["weight"] for c in COUNTRIES]
        return random.choices(COUNTRIES, weights=weights, k=1)[0]

    def _rand_country_pair(self) -> tuple[dict, dict]:
        src = self._rand_country()
        dst = src
        while dst["code"] == src["code"]:
            dst = self._rand_country()
        return src, dst

    def _jitter(self, val: float, amount: float = 2.0) -> float:
        return val + random.uniform(-amount, amount)

    def _generate_ioc(self) -> str:
        kind = random.choice(["ip", "domain", "hash"])
        if kind == "ip":
            return f"{random.randint(1,254)}.{random.randint(0,254)}.{random.randint(0,254)}.{random.randint(1,254)}"
        elif kind == "domain":
            words = ["c2", "malware", "botnet", "exfil", "beacon", "drop", "payload"]
            tlds = [".xyz", ".tk", ".cc", ".ru", ".cn", ".top", ".online"]
            return f"{random.choice(words)}{random.randint(10,999)}{random.choice(tlds)}"
        else:
            return "".join(random.choices("0123456789abcdef", k=32))

    def generate_attacks(self, count: int = 20) -> list[dict]:
        """Generate simulated global attack event flows."""
        attacks = []
        for _ in range(count):
            src, dst = self._rand_country_pair()
            atk = random.choice(ATTACK_TYPES)
            attacks.append({
                "id": self._next_id(),
                "src": {
                    "country": src["name"],
                    "code": src["code"],
                    "lat": self._jitter(src["lat"]),
                    "lng": self._jitter(src["lng"]),
                },
                "dst": {
                    "country": dst["name"],
                    "code": dst["code"],
                    "lat": self._jitter(dst["lat"]),
                    "lng": self._jitter(dst["lng"]),
                },
                "type":      atk["type"],
                "severity":  atk["severity"],
                "color":     atk["color"],
                "magnitude": round(random.uniform(0.3, 1.0), 2),
                "timestamp": datetime.utcnow().isoformat(),
            })
        return attacks

    def generate_threat_events(
        self,
        count: int = 30,
        severity_filter: str = "ALL",
    ) -> list[dict]:
        """Generate simulated threat intelligence feed events."""
        events = []
        country = self._rand_country()
        atk = random.choice(ATTACK_TYPES)

        desc_templates = [
            lambda: f"{random.choice(APT_GROUPS)} targeting {random.choice(SECTORS)} sector in {country['name']}",
            lambda: f"{atk['type']} campaign detected originating from {country['name']}",
            lambda: f"{random.choice(MALWARE_FAMILIES)} ransomware deployed against {random.choice(SECTORS)} infrastructure",
            lambda: f"Credential dump sale detected on darknet — {random.randint(10, 500)}K accounts exposed",
            lambda: f"Zero-day exploit for {'Windows Server' if random.random() > 0.5 else 'Apache HTTP'} being actively traded",
            lambda: f"Botnet C2 infrastructure identified in {country['name']} — {random.randint(1, 50)}K nodes",
            lambda: f"{random.choice(APT_GROUPS)} spear-phishing campaign targets {random.choice(SECTORS)} executives",
            lambda: f"Supply chain compromise in npm registry detected — {random.randint(1,50)} malicious packages",
            lambda: f"DDoS amplification attack peaking at {random.randint(100, 3200)} Gbps targeting {random.choice(SECTORS)}",
            lambda: f"Exposed cloud credentials discovered in public repository — {random.choice(['AWS', 'Azure', 'GCP'])}",
        ]

        for _ in range(count):
            atk = random.choice(ATTACK_TYPES)
            if severity_filter != "ALL" and atk["severity"] != severity_filter:
                continue
            country = self._rand_country()
            events.append({
                "id":          self._next_id(),
                "type":        atk["type"],
                "severity":    atk["severity"],
                "color":       atk["color"],
                "description": random.choice(desc_templates)(),
                "country":     country["name"],
                "ioc":         self._generate_ioc(),
                "timestamp":   datetime.utcnow().isoformat(),
            })

        return events

    def calculate_threat_score(self) -> dict:
        """
        Calculates a composite threat risk score based on multiple indicators.
        Score components: active vectors (40%), severity mix (35%), geopolitical (25%).
        """
        delta = random.uniform(-3.0, 5.0)
        self._score = max(10.0, min(95.0, self._score + delta))
        score = round(self._score, 1)

        if score >= 75:
            level, color = "CRITICAL", "#ff3355"
        elif score >= 50:
            level, color = "ELEVATED", "#ff8c42"
        elif score >= 25:
            level, color = "GUARDED", "#ffd166"
        else:
            level, color = "NORMAL", "#00ff88"

        components = {
            "active_vectors":  round(random.uniform(30, 60), 1),
            "severity_mix":    round(random.uniform(25, 50), 1),
            "geopolitical":    round(random.uniform(15, 35), 1),
        }

        return {
            "score":      score,
            "level":      level,
            "color":      color,
            "components": components,
            "timestamp":  datetime.utcnow().isoformat(),
            "trend":      random.choice(["increasing", "stable", "decreasing"]),
        }

    def get_news_headlines(self, limit: int = 10) -> list[dict]:
        """Returns cybersecurity news headlines (simulated RSS feed data)."""
        category_colors = {
            "LAW ENFORCEMENT": "#00ff88",
            "APT":             "#ff3355",
            "SECTOR":          "#ffd166",
            "VULN":            "#ff8c42",
            "THREAT":          "#9d4edd",
        }
        headlines = random.sample(NEWS_HEADLINES, min(limit, len(NEWS_HEADLINES)))
        return [
            {
                **h,
                "id":    str(uuid.uuid4()),
                "color": category_colors.get(h["category"], "#00d4ff"),
                "age":   f"{random.randint(1, 12)}h ago",
                "url":   "#",  # Would be real URL in production
            }
            for h in headlines
        ]

    def get_apt_profiles(self) -> list[dict]:
        """Returns threat actor profiles for tracked APT groups."""
        origins = {
            "APT28 (Fancy Bear)":   "Russia",
            "APT29 (Cozy Bear)":    "Russia",
            "APT41 (Winnti)":       "China",
            "Lazarus Group":        "North Korea",
            "Sandworm Team":        "Russia",
            "Equation Group":       "United States",
            "OilRig (APT34)":       "Iran",
            "BlackTech":            "China",
        }
        return [
            {
                "name":          name,
                "origin":        origins.get(name, "Unknown"),
                "activity":      random.choice(["ACTIVE", "MONITORING", "DORMANT"]),
                "targets":       random.sample(SECTORS, k=3),
                "last_seen":     (datetime.utcnow() - timedelta(days=random.randint(0, 30))).strftime("%Y-%m-%d"),
                "threat_level":  random.choice(["CRITICAL", "HIGH", "MEDIUM"]),
            }
            for name in list(origins.keys())[:8]
        ]
