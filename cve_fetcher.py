"""
cve_fetcher.py
CVE Vulnerability Intelligence Module

Simulates NVD (National Vulnerability Database) CVE data.
In production, this module would integrate with:
  - NVD API v2: https://services.nvd.nist.gov/rest/json/cves/2.0
  - CISA KEV: https://www.cisa.gov/known-exploited-vulnerabilities-catalog
  - EPSS API: https://api.first.org/data/v1/epss

Author: Brerabin
"""

import random
from datetime import datetime, timedelta
import uuid


SOFTWARE_LIST = [
    "Microsoft Exchange Server",
    "Apache Log4j",
    "OpenSSL",
    "VMware vCenter Server",
    "Cisco IOS XE",
    "Fortinet FortiGate",
    "Atlassian Confluence",
    "Oracle WebLogic Server",
    "Spring Framework",
    "Palo Alto PAN-OS",
    "F5 BIG-IP",
    "SolarWinds Orion",
    "Pulse Secure VPN",
    "Citrix ADC / Gateway",
    "Adobe Acrobat Reader",
    "Microsoft SharePoint",
    "Ivanti Connect Secure",
    "MOVEit Transfer",
    "Barracuda ESG",
    "Juniper Junos OS",
]

DESCRIPTIONS = [
    "Remote code execution vulnerability via malformed HTTP request parsing",
    "Privilege escalation through stack-based buffer overflow in authentication module",
    "Authentication bypass in management web interface allowing unauthenticated access",
    "Arbitrary file read via path traversal in file upload handler",
    "SQL injection in search parameter leading to full database exfiltration",
    "Denial of service via memory exhaustion in TLS session handling",
    "Reflected cross-site scripting in web administration interface",
    "OS command injection in diagnostic API endpoint",
    "Heap corruption in XML/SOAP request parser",
    "Server-side request forgery in webhook callback handler",
    "Deserialization of untrusted data in Java object handling",
    "Integer overflow leading to arbitrary memory write in crypto library",
    "Race condition in privilege check allows local privilege escalation",
    "Use-after-free in browser engine JavaScript parser",
    "Improper access control allows lateral movement in cloud environment",
]

VECTORS = [
    "NETWORK",
    "NETWORK",
    "NETWORK",
    "LOCAL",
    "ADJACENT",
]

CWES = [
    ("CWE-78",  "OS Command Injection"),
    ("CWE-89",  "SQL Injection"),
    ("CWE-79",  "Cross-site Scripting"),
    ("CWE-119", "Buffer Overflow"),
    ("CWE-416", "Use After Free"),
    ("CWE-502", "Deserialization of Untrusted Data"),
    ("CWE-22",  "Path Traversal"),
    ("CWE-287", "Improper Authentication"),
    ("CWE-918", "SSRF"),
    ("CWE-190", "Integer Overflow"),
]

SEVERITY_BANDS = [
    {"label": "CRITICAL", "color": "#ff3355", "range": (9.0, 10.0), "weight": 15},
    {"label": "HIGH",     "color": "#ff8c42", "range": (7.0, 8.9),  "weight": 30},
    {"label": "MEDIUM",   "color": "#ffd166", "range": (4.0, 6.9),  "weight": 35},
    {"label": "LOW",      "color": "#00ff88", "range": (0.1, 3.9),  "weight": 20},
]


class CVEFetcher:
    """
    Simulates fetching CVE data from vulnerability intelligence sources.

    Production integration targets:
    - NVD API v2 (National Vulnerability Database)
    - CISA Known Exploited Vulnerabilities catalog
    - FIRST.org EPSS (Exploit Prediction Scoring System)
    """

    def __init__(self):
        self._cache: list[dict] = []
        self._generate_cache(50)

    def _generate_cache(self, count: int) -> None:
        """Pre-generates a pool of CVE entries for consistent API responses."""
        self._cache = []
        for i in range(count):
            sev = random.choices(
                SEVERITY_BANDS,
                weights=[s["weight"] for s in SEVERITY_BANDS],
                k=1,
            )[0]
            lo, hi = sev["range"]
            cvss = round(random.uniform(lo, hi), 1)

            year = random.randint(2022, 2024)
            cve_num = random.randint(1000, 99999)
            cwe = random.choice(CWES)
            published = datetime.utcnow() - timedelta(days=random.randint(0, 90))
            kev = random.random() < 0.25  # 25% chance of being in CISA KEV

            self._cache.append({
                "id":          f"CVE-{year}-{cve_num}",
                "software":    SOFTWARE_LIST[i % len(SOFTWARE_LIST)],
                "severity":    sev["label"],
                "color":       sev["color"],
                "cvss":        cvss,
                "epss":        round(random.uniform(0.001, 0.85), 3),
                "vector":      random.choice(VECTORS),
                "cwe_id":      cwe[0],
                "cwe_name":    cwe[1],
                "description": DESCRIPTIONS[i % len(DESCRIPTIONS)],
                "published":   published.strftime("%Y-%m-%d"),
                "modified":    (published + timedelta(days=random.randint(0, 10))).strftime("%Y-%m-%d"),
                "kev":         kev,   # CISA Known Exploited Vulnerability
                "patch_available": random.random() < 0.8,
            })

    def get_cves(
        self,
        limit: int = 20,
        severity: str = "ALL",
        sort_by: str = "cvss",
    ) -> list[dict]:
        """
        Returns filtered and sorted CVE vulnerability entries.

        Args:
            limit:     Maximum number of CVEs to return
            severity:  Filter by severity band (ALL | CRITICAL | HIGH | MEDIUM | LOW)
            sort_by:   Sort field (cvss | epss | published)

        Returns:
            List of CVE dictionaries sorted by the specified field.
        """
        results = self._cache.copy()

        if severity != "ALL":
            results = [c for c in results if c["severity"] == severity]

        sort_map = {
            "cvss":      lambda c: c["cvss"],
            "epss":      lambda c: c["epss"],
            "published": lambda c: c["published"],
        }
        key_fn = sort_map.get(sort_by, sort_map["cvss"])
        results.sort(key=key_fn, reverse=True)

        return results[:limit]

    def get_cve_by_id(self, cve_id: str) -> dict | None:
        """Returns a specific CVE by ID."""
        for cve in self._cache:
            if cve["id"].upper() == cve_id.upper():
                return cve
        return None

    def get_kev_entries(self) -> list[dict]:
        """Returns only CISA Known Exploited Vulnerability entries."""
        return [c for c in self._cache if c["kev"]]

    def get_statistics(self) -> dict:
        """Returns aggregate CVE statistics for the current cache."""
        by_severity = {}
        for sev in ["CRITICAL", "HIGH", "MEDIUM", "LOW"]:
            subset = [c for c in self._cache if c["severity"] == sev]
            by_severity[sev] = len(subset)

        return {
            "total":          len(self._cache),
            "by_severity":    by_severity,
            "kev_count":      sum(1 for c in self._cache if c["kev"]),
            "patched":        sum(1 for c in self._cache if c["patch_available"]),
            "avg_cvss":       round(sum(c["cvss"] for c in self._cache) / len(self._cache), 2),
            "avg_epss":       round(sum(c["epss"] for c in self._cache) / len(self._cache), 3),
        }
