/**
 * SecurityRadar.jsx
 * Animated radar sweep with network event detection visualization.
 * Renders a classic radar scope with rotating sweep and blip markers.
 */

import { useEffect, useRef } from "react";
import "./SecurityRadar.css";

export default function SecurityRadar({ events }) {
  const canvasRef = useRef(null);
  const sweepRef = useRef(0);
  const animRef = useRef(null);
  const blipsRef = useRef([]);

  useEffect(() => {
    if (events.length === 0) return;
    const latest = events[events.length - 1];
    blipsRef.current = [
      ...blipsRef.current.slice(-24),
      {
        ...latest,
        age: 0,
        screenX: 0.5 + latest.x * 0.45,
        screenY: 0.5 + latest.y * 0.45,
      }
    ];
  }, [events]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const render = () => {
      const ctx = canvas.getContext("2d");
      const size = Math.min(canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const r = size * 0.46;

      // Background
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#060a0d";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Outer glow
      const grad = ctx.createRadialGradient(cx, cy, r * 0.3, cx, cy, r);
      grad.addColorStop(0, "rgba(0,255,136,0.03)");
      grad.addColorStop(1, "rgba(0,255,136,0)");
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // Concentric rings
      [0.25, 0.5, 0.75, 1.0].forEach((scale) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r * scale, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(0,255,136,0.15)";
        ctx.lineWidth = 0.5;
        ctx.stroke();
      });

      // Cross-hairs
      ctx.strokeStyle = "rgba(0,255,136,0.12)";
      ctx.lineWidth = 0.5;
      ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - r * 0.71, cy - r * 0.71); ctx.lineTo(cx + r * 0.71, cy + r * 0.71); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + r * 0.71, cy - r * 0.71); ctx.lineTo(cx - r * 0.71, cy + r * 0.71); ctx.stroke();

      // Sweep line + afterglow
      sweepRef.current = (sweepRef.current + 0.025) % (Math.PI * 2);
      const sw = sweepRef.current;

      // Sweep afterglow (fan)
      const fanGrad = ctx.createConicalGradient
        ? null
        : null; // Fallback: draw multiple lines
      for (let i = 0; i < 24; i++) {
        const ang = sw - (i / 24) * 1.2;
        const alpha = (1 - i / 24) * 0.25;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r);
        ctx.strokeStyle = `rgba(0,255,136,${alpha})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Main sweep line
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(sw) * r, cy + Math.sin(sw) * r);
      ctx.strokeStyle = "rgba(0,255,136,0.9)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Center dot
      ctx.beginPath();
      ctx.arc(cx, cy, 3, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0,255,136,0.8)";
      ctx.fill();

      // Draw blips
      blipsRef.current = blipsRef.current.map(b => ({ ...b, age: b.age + 1 }));
      blipsRef.current.forEach(({ screenX, screenY, color, size: bSize, age }) => {
        const bx = screenX * canvas.width;
        const by = screenY * canvas.height;
        const fade = Math.max(0, 1 - age / 80);

        // Blip core
        ctx.beginPath();
        ctx.arc(bx, by, (bSize || 4), 0, Math.PI * 2);
        ctx.fillStyle = color || "#00ff88";
        ctx.globalAlpha = fade * 0.9;
        ctx.fill();

        // Pulse ring
        const pulseR = (bSize || 4) + (age % 30) * 0.4;
        ctx.beginPath();
        ctx.arc(bx, by, pulseR, 0, Math.PI * 2);
        ctx.strokeStyle = color || "#00ff88";
        ctx.lineWidth = 0.5;
        ctx.globalAlpha = fade * 0.3 * (1 - (age % 30) / 30);
        ctx.stroke();

        ctx.globalAlpha = 1;
      });

      // Remove aged blips
      blipsRef.current = blipsRef.current.filter(b => b.age < 80);

      // Range labels
      ctx.font = "8px 'Share Tech Mono', monospace";
      ctx.fillStyle = "rgba(0,255,136,0.3)";
      ctx.textAlign = "left";
      [{ label: "10km", d: 0.25 }, { label: "50km", d: 0.5 }, { label: "100km", d: 0.75 }]
        .forEach(({ label, d }) => {
          ctx.fillText(label, cx + r * d + 4, cy - 3);
        });

      animRef.current = requestAnimationFrame(render);
    };

    render();

    const resize = () => {
      canvas.width = canvas.parentElement.clientWidth;
      canvas.height = canvas.parentElement.clientHeight;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas.parentElement);

    return () => {
      cancelAnimationFrame(animRef.current);
      ro.disconnect();
    };
  }, []);

  return (
    <div className="radar-container">
      <canvas ref={canvasRef} className="radar-canvas" />
      <div className="radar-labels">
        <span className="radar-label">N 000°</span>
        <div className="radar-sides">
          <span className="radar-label">W 270°</span>
          <span className="radar-label">E 090°</span>
        </div>
        <span className="radar-label">S 180°</span>
      </div>
    </div>
  );
}
