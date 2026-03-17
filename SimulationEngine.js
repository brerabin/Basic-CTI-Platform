/**
 * SimulationEngine.js
 * Generates realistic simulated cyber attack events, threat intelligence,
 * radar detections, and vulnerability data for the CTI platform.
 *
 * NOTE: All data is simulated for portfolio demonstration purposes.
 */

const COUNTRIES = [
  { name: "United States", code: "US", lat: 38.9, lng: -77.0 },
  { name: "China", code: "CN", lat: 39.9, lng: 116.4 },
  { name: "Russia", code: "RU", lat: 55.7, lng: 37.6 },
  { name: "Germany", code: "DE", lat: 52.5, lng: 13.4 },
  { name: "United Kingdom", code: "GB", lat: 51.5, lng: -0.1 },
  { name: "Brazil", code: "BR", lat: -15.8, lng: -47.9 },
  { name: "India", code: "IN", lat: 28.6, lng: 77.2 },
  { name: "South Korea", code: "KR", lat: 37.5, lng: 126.9 },
  { name: "Iran", code: "IR", lat: 35.7, lng: 51.4 },
  { name: "North Korea", code: "KP", lat: 39.0, lng: 125.7 },
  { name: "Ukraine", code: "UA", lat: 50.4, lng: 30.5 },
  { name: "France", code: "FR", lat: 48.8, lng: 2.3 },
  { name: "Japan", code: "JP", lat: 35.7, lng: 139.7 },
  { name: "Israel", code: "IL", lat: 31.8, lng: 35.2 },
  { name: "Netherlands", code: "NL", lat: 52.4, lng: 4.9 },
  { name: "Canada", code: "CA", lat: 45.4, lng: -75.7 },
  { name: "Australia", code: "AU", lat: -35.3, lng: 149.1 },
  { name: "Nigeria", code: "NG", lat: 9.0, lng: 7.5 },
  { name: "Vietnam", code: "VN", lat: 21.0, lng: 105.8 },
  { name: "Singapore", code: "SG", lat: 1.3, lng: 103.8 },
];

const ATTACK_TYPES = [
  { type: "DDoS", color: "#ff3355", severity: "CRITICAL" },
  { type: "Ransomware", color: "#ff8c42", severity: "HIGH" },
  { type: "APT Intrusion", color: "#ff3355", severity: "CRITICAL" },
  { type: "Phishing", color: "#ffd166", severity: "MEDIUM" },
  { type: "SQL Injection", color: "#ffd166", severity: "MEDIUM" },
  { type: "Zero-Day Exploit", color: "#ff3355", severity: "CRITICAL" },
  { type: "Botnet C2", color: "#9d4edd", severity: "HIGH" },
  { type: "Credential Theft", color: "#ff8c42", severity: "HIGH" },
  { type: "Supply Chain", color: "#ff3355", severity: "CRITICAL" },
  { type: "Cryptojacking", color: "#ffd166", severity: "LOW" },
  { type: "Port Scanning", color: "#00d4ff", severity: "LOW" },
  { type: "Brute Force", color: "#ff8c42", severity: "MEDIUM" },
];

const APT_GROUPS = [
  "APT28 (Fancy Bear)", "APT29 (Cozy Bear)", "APT41 (Winnti)",
  "Lazarus Group", "Sandworm", "Equation Group",
  "OilRig (APT34)", "Cozy Bear", "BlackTech", "DarkHydrus",
];

const MALWARE_FAMILIES = [
  "BlackCat", "LockBit 3.0", "Emotet", "Qakbot",
  "Cobalt Strike", "Mimikatz", "RedLine Stealer", "Conti",
  "REvil", "WannaCry", "BlackMatter", "Hive",
];

const SECTORS = [
  "Healthcare", "Finance", "Government", "Energy", "Education",
  "Manufacturing", "Telecommunications", "Defense", "Retail", "Transportation",
];

const RADAR_EVENT_TYPES = [
  { label: "PORT SCAN", color: "#00d4ff" },
  { label: "SYN FLOOD", color: "#ff3355" },
  { label: "BOTNET C2", color: "#9d4edd" },
  { label: "DNS EXFIL", color: "#ff8c42" },
  { label: "BRUTE FORCE", color: "#ffd166" },
  { label: "LATERAL MOVE", color: "#ff3355" },
  { label: "C2 BEACON", color: "#9d4edd" },
  { label: "DATA STAGING", color: "#ff8c42" },
];

let _threatScore = 42;
let _eventCounter = 10000;

export class SimulationEngine {
  constructor() {
    this._score = 42;
    this._counter = Math.floor(Math.random() * 90000 + 10000);
    this._lastAttackIdx = -1;
  }

  _rand(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  _randFloat(min, max) {
    return Math.random() * (max - min) + min;
  }

  _randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  _uniquePair() {
    let src, dst;
    do {
      src = this._rand(COUNTRIES);
      dst = this._rand(COUNTRIES);
    } while (src.code === dst.code);
    return { src, dst };
  }

  generateAttack() {
    const { src, dst } = this._uniquePair();
    const attackType = this._rand(ATTACK_TYPES);
    return {
      id: `atk-${++this._counter}`,
      src: { lat: src.lat + this._randFloat(-2, 2), lng: src.lng + this._randFloat(-2, 2), country: src.name, code: src.code },
      dst: { lat: dst.lat + this._randFloat(-2, 2), lng: dst.lng + this._randFloat(-2, 2), country: dst.name, code: dst.code },
      type: attackType.type,
      color: attackType.color,
      severity: attackType.severity,
      timestamp: Date.now(),
      magnitude: this._randFloat(0.3, 1.0),
    };
  }

  generateThreatEvent() {
    const attackType = this._rand(ATTACK_TYPES);
    const country = this._rand(COUNTRIES);
    const templates = [
      () => `${this._rand(APT_GROUPS)} targeting ${this._rand(SECTORS)} sector in ${country.name}`,
      () => `${attackType.type} campaign detected originating from ${country.name}`,
      () => `${this._rand(MALWARE_FAMILIES)} ransomware deployed against ${this._rand(SECTORS)} infrastructure`,
      () => `Credential dump sale detected on darknet — ${this._randInt(10, 500)}K accounts`,
      () => `Zero-day exploit for ${this._rand(["Windows", "Linux", "Apache", "Exchange", "Chrome"])} being actively traded`,
      () => `Botnet C2 infrastructure identified in ${country.name} — ${this._randInt(1, 50)}K nodes`,
      () => `${this._rand(APT_GROUPS)} spear-phishing campaign targets ${this._rand(SECTORS)} executives`,
      () => `Supply chain compromise in ${this._rand(["npm", "PyPI", "Maven", "Docker Hub"])} detected`,
      () => `DDoS amplification attack peaking at ${this._randInt(100, 3200)} Gbps`,
      () => `Exposed API keys detected for ${this._rand(["AWS", "Azure", "GCP", "GitHub"])} accounts`,
    ];

    return {
      id: `evt-${++this._counter}`,
      type: attackType.type,
      severity: attackType.severity,
      color: attackType.color,
      description: this._rand(templates)(),
      country: country.name,
      timestamp: Date.now(),
      ioc: this._generateIOC(),
    };
  }

  generateRadarEvent() {
    const evtType = this._rand(RADAR_EVENT_TYPES);
    const angle = this._randFloat(0, Math.PI * 2);
    const dist = this._randFloat(0.15, 0.9);
    return {
      id: `rad-${++this._counter}`,
      angle,
      dist,
      label: evtType.label,
      color: evtType.color,
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist,
      size: this._randFloat(3, 8),
      timestamp: Date.now(),
    };
  }

  computeThreatScore() {
    const delta = this._randFloat(-3, 5);
    this._score = Math.max(10, Math.min(95, this._score + delta));
    return Math.round(this._score);
  }

  _generateIOC() {
    const types = ["IP", "HASH", "DOMAIN"];
    const t = this._rand(types);
    if (t === "IP") {
      return `${this._randInt(1,254)}.${this._randInt(0,254)}.${this._randInt(0,254)}.${this._randInt(1,254)}`;
    } else if (t === "DOMAIN") {
      const words = ["malware","c2","botnet","phish","exfil","beacon","drop"];
      return `${this._rand(words)}${this._randInt(10,999)}.${this._rand(["xyz","tk","cc","ru","cn"])}`;
    } else {
      return Array.from({ length: 16 }, () => Math.floor(Math.random()*16).toString(16)).join('');
    }
  }

  generateCVEs(count = 15) {
    const software = [
      "Microsoft Exchange","Apache Log4j","OpenSSL","VMware vCenter",
      "Cisco IOS","Fortinet FortiGate","Atlassian Confluence","Oracle WebLogic",
      "Spring Framework","Palo Alto PAN-OS","F5 BIG-IP","SolarWinds Orion",
      "Pulse Secure VPN","Citrix ADC","Adobe Acrobat",
    ];
    const descriptions = [
      "Remote code execution via malformed request",
      "Privilege escalation through buffer overflow",
      "Authentication bypass in management interface",
      "Arbitrary file read via path traversal",
      "SQL injection leading to data exfiltration",
      "Denial of service via memory exhaustion",
      "Cross-site scripting in web interface",
      "Command injection in API endpoint",
      "Heap corruption in XML parser",
      "SSRF vulnerability in webhook handler",
    ];
    const severities = [
      { label: "CRITICAL", color: "#ff3355", range: [9.0, 10.0] },
      { label: "HIGH",     color: "#ff8c42", range: [7.0, 8.9] },
      { label: "MEDIUM",   color: "#ffd166", range: [4.0, 6.9] },
      { label: "LOW",      color: "#00ff88", range: [0.1, 3.9] },
    ];

    return Array.from({ length: count }, (_, i) => {
      const year = this._randInt(2022, 2024);
      const id = this._randInt(1000, 99999);
      const sev = severities[Math.floor(Math.random() < 0.3 ? 0 : Math.random() < 0.5 ? 1 : Math.random() < 0.8 ? 2 : 3)];
      const [lo, hi] = sev.range;
      const score = (Math.random() * (hi - lo) + lo).toFixed(1);
      return {
        id: `CVE-${year}-${id}`,
        software: software[i % software.length],
        severity: sev.label,
        color: sev.color,
        score: parseFloat(score),
        description: descriptions[i % descriptions.length],
        published: new Date(Date.now() - Math.random() * 30 * 86400000).toLocaleDateString(),
        epss: (Math.random() * 0.8).toFixed(3),
      };
    });
  }

  generateNews(count = 8) {
    const headlines = [
      { title: "FBI Disrupts Major Ransomware Operation, Seizes Infrastructure", source: "CyberScoop", category: "LAW ENFORCEMENT" },
      { title: "Nation-State Actor Exploits Zero-Day in Critical Infrastructure", source: "The Record", category: "APT" },
      { title: "Healthcare Sector Reports 300% Surge in Cyberattacks", source: "HealthISAC", category: "SECTOR" },
      { title: "New APT Group Targets Defense Contractors Across NATO Countries", source: "Mandiant", category: "APT" },
      { title: "Critical Vulnerability in Industrial Control Systems Disclosed", source: "ICS-CERT", category: "VULN" },
      { title: "Darknet Marketplace Seized by Europol in Joint Operation", source: "Europol", category: "LAW ENFORCEMENT" },
      { title: "AI-Powered Phishing Kits Achieving 90% Click-Through Rates", source: "Proofpoint", category: "THREAT" },
      { title: "Supply Chain Attack Affects 47 Software Vendors via Compromised Library", source: "CISA", category: "THREAT" },
      { title: "CISA Adds 12 New Vulnerabilities to Known Exploited Catalog", source: "CISA", category: "VULN" },
      { title: "Chinese APT Group Deploys Novel Living-off-the-Land Technique", source: "CrowdStrike", category: "APT" },
    ];

    const categoryColors = {
      "LAW ENFORCEMENT": "#00ff88",
      "APT": "#ff3355",
      "SECTOR": "#ffd166",
      "VULN": "#ff8c42",
      "THREAT": "#9d4edd",
    };

    return headlines.slice(0, count).map((h, i) => ({
      ...h,
      id: `news-${i}`,
      color: categoryColors[h.category] || "#00d4ff",
      age: `${Math.floor(Math.random() * 12 + 1)}h ago`,
    }));
  }
}
