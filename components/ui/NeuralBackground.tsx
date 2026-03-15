'use client';

import { useEffect, useRef } from 'react';

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  firing: boolean;
  fireTimer: number;
}

const CYAN = '#00e5ff';
const EDGE_COLOR = 'rgba(61, 68, 102, 0.3)';
const NODE_COUNT = 60;
const CONNECTION_DISTANCE = 160;
const FIRE_INTERVAL = 800;

export default function NeuralBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let lastFireTime = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Initialize nodes
    const nodes: Node[] = Array.from({ length: NODE_COUNT }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      firing: false,
      fireTimer: 0,
    }));

    const animate = (time: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Fire random nodes periodically
      if (time - lastFireTime > FIRE_INTERVAL) {
        const idx = Math.floor(Math.random() * nodes.length);
        nodes[idx].firing = true;
        nodes[idx].fireTimer = time;
        lastFireTime = time;
      }

      // Update and draw
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];

        // Move
        node.x += node.vx;
        node.y += node.vy;

        // Bounce off edges
        if (node.x < 0 || node.x > canvas.width) node.vx *= -1;
        if (node.y < 0 || node.y > canvas.height) node.vy *= -1;

        // Reset firing after 400ms
        if (node.firing && time - node.fireTimer > 400) {
          node.firing = false;
        }

        // Draw edges to nearby nodes
        for (let j = i + 1; j < nodes.length; j++) {
          const other = nodes[j];
          const dx = node.x - other.x;
          const dy = node.y - other.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < CONNECTION_DISTANCE) {
            const opacity = 1 - dist / CONNECTION_DISTANCE;
            const isFiringEdge = node.firing || other.firing;
            ctx.beginPath();
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(other.x, other.y);
            ctx.strokeStyle = isFiringEdge
              ? `rgba(0, 229, 255, ${opacity * 0.5})`
              : EDGE_COLOR.replace('0.3', String(opacity * 0.3));
            ctx.lineWidth = isFiringEdge ? 1.2 : 0.6;
            ctx.stroke();
          }
        }

        // Draw node
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.firing ? 3 : 1.5, 0, Math.PI * 2);
        ctx.fillStyle = node.firing ? CYAN : 'rgba(61, 68, 102, 0.6)';
        ctx.fill();

        // Glow effect for firing nodes
        if (node.firing) {
          ctx.beginPath();
          ctx.arc(node.x, node.y, 8, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(0, 229, 255, 0.15)';
          ctx.fill();
        }
      }

      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0"
      aria-hidden="true"
    />
  );
}
