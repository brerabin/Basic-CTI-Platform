"""
event_simulator.py
Network Event Simulator

Generates simulated network security events for the radar visualization
and platform statistics. Emulates what a real SIEM or EDR would surface.

Author: Brerabin
"""

import random
import math
from datetime import datetime, timedelta


RADAR_EVENT_TYPES = [
    {"label": "PORT SCAN",    "color": "#00d4ff", "severity": "LOW",      "protocol": "TCP"},
    {"label": "SYN FLOOD",    "color": "#ff3355", "severity": "HIGH",     "protocol": "TCP"},
    {"label": "BOTNET C2",    "color": "#9d4edd", "severity": "HIGH",     "protocol": "HTTPS"},
    {"label": "DNS EXFIL",    "color": "#ff8c42", "severity": "HIGH",     "protocol": "DNS"},
    {"label": "BRUTE FORCE",  "color": "#ffd166", "severity": "MEDIUM",   "protocol": "SSH"},
    {"label": "LATERAL MOVE", "color": "#ff3355", "severity": "CRITICAL", "protocol": "SMB"},
    {"label": "C2 BEACON",    "color": "#9d4edd", "severity": "CRITICAL", "protocol": "HTTPS"},
    {"label": "DATA STAGING", "color": "#ff8c42", "severity": "HIGH",     "protocol": "FTP"},
    {"label": "ARP SPOOF",    "color": "#ffd166", "severity": "MEDIUM",   "protocol": "ARP"},
    {"label": "ICMP SWEEP",   "color": "#00d4ff", "severity": "LOW",      "protocol": "ICMP"},
]

PROTOCOLS = ["TCP", "UDP", "HTTPS", "DNS", "SSH", "SMB", "ICMP", "RDP"]


def _rand_private_ip() -> str:
    ranges = [
        f"192.168.{random.randint(0,254)}.{random.randint(1,254)}",
        f"10.{random.randint(0,254)}.{random.randint(0,254)}.{random.randint(1,254)}",
        f"172.{random.randint(16,31)}.{random.randint(0,254)}.{random.randint(1,254)}",
    ]
    return random.choice(ranges)


def _rand_public_ip() -> str:
    return f"{random.randint(1,254)}.{random.randint(0,254)}.{random.randint(0,254)}.{random.randint(1,254)}"


class EventSimulator:
    """
    Simulates network security events for radar visualization and analytics.
    In production, events would be sourced from:
    - Zeek/Bro IDS logs
    - Suricata alerts
    - Firewall deny logs
    - EDR telemetry
    """

    def __init__(self):
        self._counter = random.randint(50_000, 900_000)

    def _next_id(self) -> str:
        self._counter += 1
        return f"NET-{self._counter:08d}"

    def generate_radar_events(self, count: int = 15) -> list[dict]:
        """
        Generates network events for the security radar visualization.
        Each event has polar coordinates (angle, distance) for radar rendering.
        """
        events = []
        for _ in range(count):
            evt_type = random.choice(RADAR_EVENT_TYPES)
            angle = random.uniform(0, math.pi * 2)
            dist = random.uniform(0.1, 0.92)

            events.append({
                "id":        self._next_id(),
                "label":     evt_type["label"],
                "color":     evt_type["color"],
                "severity":  evt_type["severity"],
                "protocol":  evt_type["protocol"],
                "angle":     round(angle, 4),
                "dist":      round(dist, 4),
                "x":         round(math.cos(angle) * dist, 4),
                "y":         round(math.sin(angle) * dist, 4),
                "size":      round(random.uniform(3, 9), 1),
                "src_ip":    _rand_private_ip() if random.random() < 0.4 else _rand_public_ip(),
                "dst_ip":    _rand_private_ip(),
                "dst_port":  random.choice([22, 80, 443, 445, 3389, 53, 8080, 3306]),
                "packets":   random.randint(1, 50_000),
                "timestamp": datetime.utcnow().isoformat(),
            })

        return events

    def get_statistics(self) -> dict:
        """
        Returns simulated platform statistics for the last 24 hours.
        Reflects realistic order-of-magnitude values for enterprise environments.
        """
        now = datetime.utcnow()

        # Generate hourly event counts for the past 24h
        hourly_events = []
        for i in range(24):
            hour = now - timedelta(hours=23 - i)
            base = random.randint(800, 2500)
            spike = 3000 if random.random() < 0.1 else 0  # occasional spike
            hourly_events.append({
                "hour":   hour.strftime("%H:00"),
                "events": base + spike,
            })

        # Attack type breakdown
        attack_breakdown = {
            "DDoS":             random.randint(120, 800),
            "Phishing":         random.randint(300, 1200),
            "Brute Force":      random.randint(500, 2000),
            "Ransomware":       random.randint(10, 80),
            "Port Scanning":    random.randint(1000, 5000),
            "APT Intrusion":    random.randint(5, 30),
            "Supply Chain":     random.randint(2, 15),
        }

        # Severity distribution
        total_events = sum(hourly_events[i]["events"] for i in range(24))
        severity_dist = {
            "CRITICAL": int(total_events * 0.04),
            "HIGH":     int(total_events * 0.18),
            "MEDIUM":   int(total_events * 0.43),
            "LOW":      int(total_events * 0.35),
        }

        # Top targeted countries
        top_targets = [
            {"country": "United States",  "attacks": random.randint(3000, 8000)},
            {"country": "Germany",        "attacks": random.randint(1000, 3000)},
            {"country": "United Kingdom", "attacks": random.randint(800, 2500)},
            {"country": "Japan",          "attacks": random.randint(600, 2000)},
            {"country": "India",          "attacks": random.randint(500, 1800)},
        ]

        return {
            "window":            "24h",
            "generated_at":      now.isoformat(),
            "total_events":      total_events,
            "blocked_attacks":   int(total_events * random.uniform(0.88, 0.97)),
            "unique_attackers":  random.randint(800, 3500),
            "active_incidents":  random.randint(3, 18),
            "hourly_events":     hourly_events,
            "attack_breakdown":  attack_breakdown,
            "severity_dist":     severity_dist,
            "top_targets":       top_targets,
            "mean_dwell_time":   f"{random.randint(8, 48)}h",
            "false_positive_rate": round(random.uniform(0.02, 0.08), 3),
        }
