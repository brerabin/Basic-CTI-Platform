/**
 * GlobeMap.jsx
 * Renders an animated world map with live attack arc visualization.
 * Uses HTML5 Canvas for high-performance rendering of attack flows.
 */

import { useEffect, useRef, useCallback } from "react";
import "./GlobeMap.css";

// Simplified world outline coordinates (mercator projection points)
const MAP_REGIONS = [
  // North America outline
  { path: [[20,60],[30,50],[40,40],[45,35],[50,28],[55,20],[60,15],[65,20],[70,25],[75,30],[70,35],[65,40],[60,45],[55,50],[50,55],[45,55],[40,60],[35,62],[30,60],[25,60],[20,60]], fill: "rgba(0,255,136,0.04)", stroke: "rgba(0,255,136,0.18)" },
  // Europe
  { path: [[49,22],[52,20],[56,18],[58,20],[62,22],[64,24],[66,26],[65,28],[62,30],[60,28],[56,30],[54,28],[52,26],[50,24],[49,22]], fill: "rgba(0,255,136,0.04)", stroke: "rgba(0,255,136,0.18)" },
  // Asia
  { path: [[66,26],[70,22],[76,20],[82,18],[88,20],[94,22],[100,24],[104,26],[102,30],[98,34],[94,36],[90,34],[86,32],[82,30],[78,28],[74,26],[70,28],[66,26]], fill: "rgba(0,255,136,0.04)", stroke: "rgba(0,255,136,0.18)" },
];

/** Convert lat/lng to canvas pixel coordinates */
function latLngToXY(lat, lng, w, h) {
  const x = ((lng + 180) / 360) * w;
  const y = ((90 - lat) / 180) * h;
  return { x, y };
}

/** Render a single attack arc between two points */
function drawArc(ctx, src, dst, color, progress, width = 1) {
  const midX = (src.x + dst.x) / 2;
  const midY = (src.y + dst.y) / 2 - Math.abs(dst.x - src.x) * 0.25;

  ctx.beginPath();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.globalAlpha = 0.7;

  // Draw only up to progress point
  const steps = 60;
  const totalSteps = Math.floor(steps * progress);

  if (totalSteps < 2) return;

  for (let i = 0; i <= totalSteps; i++) {
    const t = i / steps;
    const bx = (1 - t) * (1 - t) * src.x + 2 * (1 - t) * t * midX + t * t * dst.x;
    const by = (1 - t) * (1 - t) * src.y + 2 * (1 - t) * t * midY + t * t * dst.y;
    if (i === 0) ctx.moveTo(bx, by);
    else ctx.lineTo(bx, by);
  }
  ctx.stroke();
  ctx.globalAlpha = 1;
}

/** Render pulsing node at attack origin */
function drawNode(ctx, x, y, color, intensity = 1) {
  const r = 3 + intensity * 2;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.9;
  ctx.fill();

  // Outer pulse ring
  ctx.beginPath();
  ctx.arc(x, y, r * 2.5, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.5;
  ctx.globalAlpha = 0.2;
  ctx.stroke();
  ctx.globalAlpha = 1;
}

export default function GlobeMap({ attacks }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const arcStateRef = useRef([]);
  const frameRef = useRef(0);

  const renderFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    frameRef.current++;

    // Clear with fade trail effect
    ctx.fillStyle = "rgba(5, 7, 9, 0.25)";
    ctx.fillRect(0, 0, W, H);

    // Draw grid lines (meridians & parallels)
    ctx.strokeStyle = "rgba(0, 255, 136, 0.04)";
    ctx.lineWidth = 0.5;
    for (let lng = -180; lng <= 180; lng += 30) {
      const x = ((lng + 180) / 360) * W;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let lat = -90; lat <= 90; lat += 30) {
      const y = ((90 - lat) / 180) * H;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // Draw map outline (simplified continents)
    const continentPaths = getContinentPaths(W, H);
    continentPaths.forEach(({ points, fill, stroke }) => {
      if (points.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      points.forEach(p => ctx.lineTo(p.x, p.y));
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 0.5;
      ctx.stroke();
    });

    // Update arc states
    arcStateRef.current = arcStateRef.current
      .map(a => ({ ...a, progress: Math.min(1, a.progress + 0.022) }))
      .filter(a => a.progress < 1 || a.age < 60);

    arcStateRef.current = arcStateRef.current.map(a => ({ ...a, age: (a.age || 0) + 1 }));

    // Draw arcs
    arcStateRef.current.forEach(({ src, dst, color, progress, age }) => {
      const fade = age > 45 ? 1 - (age - 45) / 15 : 1;
      ctx.globalAlpha = fade;
      drawArc(ctx, src, dst, color, progress, 1.2);
      if (progress > 0.05) drawNode(ctx, src.x, src.y, color, 0.5);
      if (progress > 0.95) {
        drawNode(ctx, dst.x, dst.y, color, 1.0);
        // Impact flash
        const flash = Math.max(0, 1 - (age - 58) / 5);
        if (flash > 0) {
          ctx.beginPath();
          ctx.arc(dst.x, dst.y, 12 * flash, 0, Math.PI * 2);
          ctx.strokeStyle = color;
          ctx.lineWidth = 1;
          ctx.globalAlpha = flash * 0.5;
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    });

    // Legend
    ctx.font = "9px 'Share Tech Mono', monospace";
    ctx.fillStyle = "rgba(0,255,136,0.4)";
    ctx.fillText(`TRACKING ${arcStateRef.current.length} ACTIVE VECTORS`, 10, H - 10);

    animRef.current = requestAnimationFrame(renderFrame);
  }, []);

  // Push new attacks into arc state
  useEffect(() => {
    if (!attacks.length) return;
    const latest = attacks[attacks.length - 1];
    const canvas = canvasRef.current;
    if (!canvas) return;
    const W = canvas.width, H = canvas.height;
    const src = latLngToXY(latest.src.lat, latest.src.lng, W, H);
    const dst = latLngToXY(latest.dst.lat, latest.dst.lng, W, H);
    arcStateRef.current.push({ src, dst, color: latest.color, progress: 0, age: 0 });
  }, [attacks]);

  useEffect(() => {
    animRef.current = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(animRef.current);
  }, [renderFrame]);

  // Handle resize
  useEffect(() => {
    const resize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const container = canvas.parentElement;
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
    };
    resize();
    const ro = new ResizeObserver(resize);
    if (canvasRef.current) ro.observe(canvasRef.current.parentElement);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="globe-container">
      <canvas ref={canvasRef} className="globe-canvas" />
      <div className="globe-overlay-tl">
        <span className="globe-coord">LAT 0°00' / LNG 0°00'</span>
        <span className="globe-coord">MERCATOR PROJECTION</span>
      </div>
    </div>
  );
}

/** Generate simplified continent paths scaled to canvas */
function getContinentPaths(W, H) {
  const toXY = (lat, lng) => latLngToXY(lat, lng, W, H);
  const fill = "rgba(0,255,136,0.03)";
  const stroke = "rgba(0,255,136,0.15)";
  return [
    // North America
    { fill, stroke, points: [toXY(70,-140),toXY(72,-120),toXY(70,-100),toXY(60,-95),toXY(50,-55),toXY(45,-60),toXY(25,-80),toXY(15,-90),toXY(20,-105),toXY(30,-110),toXY(32,-117),toXY(48,-124),toXY(60,-140),toXY(70,-140)] },
    // South America
    { fill, stroke, points: [toXY(12,-73),toXY(10,-62),toXY(5,-52),toXY(-10,-37),toXY(-23,-43),toXY(-34,-58),toXY(-55,-68),toXY(-55,-73),toXY(-35,-73),toXY(-20,-70),toXY(-5,-80),toXY(5,-77),toXY(12,-73)] },
    // Europe
    { fill, stroke, points: [toXY(71,25),toXY(65,15),toXY(58,8),toXY(52,-2),toXY(44,-10),toXY(36,-10),toXY(36,28),toXY(41,29),toXY(45,30),toXY(50,30),toXY(60,30),toXY(65,25),toXY(71,25)] },
    // Africa
    { fill, stroke, points: [toXY(37,10),toXY(36,35),toXY(22,37),toXY(12,42),toXY(0,42),toXY(-12,40),toXY(-35,27),toXY(-35,18),toXY(-30,16),toXY(-20,12),toXY(-15,12),toXY(0,9),toXY(5,3),toXY(4,8),toXY(12,-15),toXY(15,-17),toXY(20,-17),toXY(30,-10),toXY(37,10)] },
    // Asia
    { fill, stroke, points: [toXY(75,60),toXY(72,135),toXY(50,142),toXY(40,130),toXY(22,115),toXY(10,104),toXY(1,104),toXY(10,77),toXY(23,70),toXY(30,60),toXY(40,50),toXY(50,40),toXY(60,30),toXY(65,25),toXY(75,60)] },
    // Australia
    { fill, stroke, points: [toXY(-17,122),toXY(-13,136),toXY(-13,143),toXY(-38,148),toXY(-39,143),toXY(-35,137),toXY(-32,127),toXY(-22,114),toXY(-17,122)] },
  ];
}
