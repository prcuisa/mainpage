"use client";
import { useEffect, useRef } from "react";
import { useFinePointer, useLowPower, useReducedMotion } from "@/lib/hooks";

type Node = { x: number; y: number; ox: number; oy: number; phase: number; hot: number };
type Packet = { a: number; b: number; t: number; speed: number };

/**
 * Interactive node field: a jittered lattice of nodes that drift slightly, link up
 * near the pointer and carry a few data packets along fixed traces.
 *
 * Budget: one 2D canvas, DPR capped at 1.5, ≤ ~180 nodes, paused offscreen and in
 * hidden tabs, 30fps on low-power devices, a single static frame for reduced motion.
 */
export function NodeField({ className = "" }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const low = useLowPower();

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;

    let w = 0, h = 0, dpr = 1;
    let nodes: Node[] = [];
    let edges: [number, number][] = [];
    let packets: Packet[] = [];
    const pointer = { x: -9999, y: -9999, active: false };
    let frame = 0, last = 0, visible = true, t = 0;
    const minFrame = low ? 1000 / 30 : 0;
    // Colours come from CSS tokens so the field follows the light/dark theme.
    const col = { node: "0,194,204", hot: "200,241,105", packet: "0,229,255" };
    const readColours = () => {
      const cs = getComputedStyle(el);
      col.node = cs.getPropertyValue("--field-node").trim() || col.node;
      col.hot = cs.getPropertyValue("--field-hot").trim() || col.hot;
      col.packet = cs.getPropertyValue("--field-packet").trim() || col.packet;
    };
    readColours();
    const linkR = 170;

    const build = () => {
      const rect = el.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const gap = w < 640 ? 84 : low ? 88 : 72;
      const cols = Math.ceil(w / gap) + 1;
      const rows = Math.ceil(h / gap) + 1;
      // Deterministic jitter so the field looks designed, not random.
      const rnd = (i: number) => {
        const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
        return s - Math.floor(s);
      };
      nodes = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          if (rnd(i * 3.1) < 0.38) continue; // sparse lattice
          const x = c * gap + (rnd(i) - 0.5) * gap * 0.5;
          const y = r * gap + (rnd(i + 99) - 0.5) * gap * 0.5;
          nodes.push({ x, y, ox: x, oy: y, phase: rnd(i + 7) * Math.PI * 2, hot: 0 });
        }
      }
      // Static traces: each node links to its nearest right/down neighbour (PCB-like).
      edges = [];
      nodes.forEach((n, i) => {
        let best = -1, bd = Infinity;
        nodes.forEach((m, j) => {
          if (j === i || m.ox <= n.ox) return;
          const d = Math.hypot(m.ox - n.ox, m.oy - n.oy);
          if (d < bd && d < gap * 1.6) {
            bd = d;
            best = j;
          }
        });
        if (best >= 0 && rnd(i + 3) > 0.45) edges.push([i, best]);
      });
      const count = w < 640 ? 3 : 7;
      packets = Array.from({ length: Math.min(count, edges.length) }, (_, k) => {
        const [a, b] = edges[Math.floor(rnd(k + 41) * edges.length)];
        return { a, b, t: rnd(k + 5), speed: 0.004 + rnd(k + 9) * 0.006 };
      });
    };

    const draw = (animate: boolean) => {
      ctx.clearRect(0, 0, w, h);
      t += animate ? 0.006 : 0;

      for (const n of nodes) {
        if (animate) {
          n.x = n.ox + Math.sin(t + n.phase) * 3;
          n.y = n.oy + Math.cos(t * 0.8 + n.phase) * 3;
        }
        const d = pointer.active ? Math.hypot(n.x - pointer.x, n.y - pointer.y) : Infinity;
        const target = d < linkR ? 1 - d / linkR : 0;
        n.hot += (target - n.hot) * 0.12;
      }

      // Static traces, drawn as orthogonal routes
      ctx.lineWidth = 1;
      for (const [a, b] of edges) {
        const p = nodes[a], q = nodes[b];
        const heat = Math.max(p.hot, q.hot);
        ctx.strokeStyle = `rgba(${col.node},${0.09 + heat * 0.45})`;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
      }

      // Pointer links: straight lines to nearby nodes
      if (pointer.active) {
        for (const n of nodes) {
          if (n.hot < 0.05) continue;
          ctx.strokeStyle = `rgba(${col.hot},${n.hot * 0.4})`;
          ctx.beginPath();
          ctx.moveTo(pointer.x, pointer.y);
          ctx.lineTo(n.x, n.y);
          ctx.stroke();
        }
      }

      // Nodes
      for (const n of nodes) {
        const r = 1.2 + n.hot * 2.2;
        ctx.fillStyle = n.hot > 0.05 ? `rgba(${col.hot},${0.4 + n.hot * 0.6})` : `rgba(${col.node},0.4)`;
        ctx.fillRect(n.x - r / 2, n.y - r / 2, r, r);
      }

      // Packets travelling along traces
      for (const pk of packets) {
        if (animate) {
          pk.t += pk.speed;
          if (pk.t > 1) {
            pk.t = 0;
            const e = edges[Math.floor(Math.random() * edges.length)];
            pk.a = e[0];
            pk.b = e[1];
          }
        }
        const p = nodes[pk.a], q = nodes[pk.b];
        const lx = Math.abs(q.x - p.x), ly = Math.abs(q.y - p.y);
        const along = pk.t * (lx + ly);
        const x = along < lx ? p.x + Math.sign(q.x - p.x) * along : q.x;
        const y = along < lx ? p.y : p.y + Math.sign(q.y - p.y) * (along - lx);
        ctx.fillStyle = `rgba(${col.packet},0.95)`;
        ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
      }
    };

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (!visible || now - last < minFrame) return;
      last = now;
      draw(true);
    };

    build();
    if (reduce) {
      draw(false);
    } else {
      frame = requestAnimationFrame(loop);
    }

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.active = pointer.y > 0 && pointer.y < r.height;
    };
    const onLeave = () => (pointer.active = false);
    if (fine && !reduce) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", onLeave);
    }

    const themeObs = new MutationObserver(() => {
      readColours();
      if (reduce) draw(false);
    });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    const onVis = () => (visible = document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);

    let rt = 0;
    const onResize = () => {
      clearTimeout(rt);
      rt = window.setTimeout(() => {
        build();
        if (reduce) draw(false);
      }, 150);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      themeObs.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("resize", onResize);
      clearTimeout(rt);
    };
  }, [reduce, fine, low]);

  return <canvas ref={canvas} aria-hidden className={className} />;
}
