"use client";

import { useEffect, useRef, useState } from "react";
import { useT, type Locale } from "@/lib/i18n";
import { geoContains, geoDistance, geoGraticule10, geoInterpolate, geoOrthographic, geoPath } from "d3-geo";
import type { GeoPermissibleObjects } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import { useReducedMotion } from "framer-motion";
import { COUNTRIES } from "@/lib/travel";
import { HOME, PLACES, type Place } from "@/lib/travelGeo";

/**
 * A canvas globe: visited countries lit up, routes from Istanbul, small planes flying them,
 * and a flight to whichever country is selected. Drag to turn it, click a lit country to select it.
 * Zoom with the buttons, Ctrl/⌘ + wheel, a two-finger pinch or a double click; zooming in swaps
 * the 110m map for the 50m one, loaded only then.
 */

type Feature = { id?: string | number; type: "Feature"; geometry: GeoPermissibleObjects; properties: unknown };

const FLIGHT_MS = 1700;
const AMBIENT_PLANES = 3;
const ZOOM_MIN = 1;
const ZOOM_MAX = 8;
const HI_RES_AT = 1.6;

const ZOOM_COPY: Record<Locale, { zin: string; zout: string; reset: string; tip: string }> = {
  en: { zin: "Zoom in", zout: "Zoom out", reset: "Reset view", tip: "Ctrl/⌘ + scroll, pinch or double-click to zoom" },
  tr: { zin: "Yakınlaştır", zout: "Uzaklaştır", reset: "Görünümü sıfırla", tip: "Yakınlaştırmak için Ctrl/⌘ + kaydır, iki parmakla sıkıştır ya da çift tıkla" },
  de: { zin: "Vergrößern", zout: "Verkleinern", reset: "Ansicht zurücksetzen", tip: "Zoomen mit Strg/⌘ + Scrollen, Zwei-Finger-Geste oder Doppelklick" },
};

export default function TravelGlobe({ selected, onSelect, label }: {
  selected: string;
  onSelect: (slug: string) => void;
  label: string;
}) {
  const reduce = useReducedMotion();
  const { locale } = useT();
  const zc = ZOOM_COPY[locale] ?? ZOOM_COPY.en;
  const [zoomLevel, setZoomLevel] = useState(1);
  const wrap = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const api = useRef<{ fly: (from: Place | undefined, to: Place) => void; zoomBy: (f: number) => void; reset: () => void } | null>(null);
  const prev = useRef<string | null>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const selectedRef = useRef(selected);
  selectedRef.current = selected;

  useEffect(() => {
    const el = canvas.current;
    const box = wrap.current;
    if (!el || !box) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;

    const visitedIso = new Map(COUNTRIES.map((c) => [c.iso, c.slug]));
    const places = COUNTRIES.map((c) => PLACES[c.slug]).filter(Boolean) as Place[];
    let land: Feature[] = [];
    let size = 400;
    let dpr = 1;
    const projection = geoOrthographic().clipAngle(90).precision(0.6);
    const path = geoPath(projection, ctx);
    const graticule = geoGraticule10();
    let rot: [number, number] = [-20, -38];
    let target: [number, number] = [...rot];
    let flight: { a: Place; b: Place; t0: number } | null = null;
    let flightDone: { a: Place; b: Place } | null = null;
    const ambient = Array.from({ length: AMBIENT_PLANES }, (_, i) => ({
      to: places[(i * 4 + 2) % places.length],
      t: i / AMBIENT_PLANES,
      speed: 0.07 + i * 0.015,
    }));
    let colors = readColors();
    let raf = 0;
    let visible = false;
    let dragging: { x: number; y: number; rot: [number, number]; moved: boolean } | null = null;
    let last = performance.now();
    let zoom = 1;
    let zoomGoal = 1;
    let hiRes: "no" | "loading" | "yes" = "no";
    const pointers = new Map<number, { x: number; y: number }>();
    let pinch: { d: number; z: number } | null = null;
    const baseScale = () => size / 2 - 14;

    function readColors() {
      const cs = getComputedStyle(document.documentElement);
      const dark = document.documentElement.classList.contains("dark");
      return {
        dark,
        accent: cs.getPropertyValue("--accent").trim() || "#378add",
        accent2: cs.getPropertyValue("--accent-2").trim() || "#8b5cf6",
        land: dark ? "#273244" : "#d5dde8",
        border: dark ? "#0b1018" : "#f6f8fb",
        grid: dark ? "rgba(148,163,184,0.10)" : "rgba(15,23,42,0.06)",
        ocean0: dark ? "#14233a" : "#f3f7fc",
        ocean1: dark ? "#070c15" : "#dfe8f4",
        text: dark ? "#e2e8f0" : "#0f172a",
        halo: dark ? "rgba(74,154,232,0.18)" : "rgba(55,138,221,0.16)",
      };
    }

    // Resizing the canvas changes the observed box's height; doing it in the next frame (and only
    // when the width really changed) avoids the "ResizeObserver loop" warning.
    let resizeFrame = 0;
    const onResize = () => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(() => {
        if (Math.min(box.clientWidth, 620) !== size) resize();
      });
    };
    const resize = () => {
      size = Math.min(box.clientWidth, 620);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      el.width = size * dpr;
      el.height = size * dpr;
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      projection.translate([size / 2, size / 2]).scale(baseScale() * zoom);
      draw();
    };

    const centerOf = (p: Place): [number, number] => [-p.lon, Math.max(-50, Math.min(10, -p.lat + 8))];

    function fly(from: Place | undefined, to: Place) {
      target = centerOf(to);
      if (from && from.code !== to.code && !reduce) {
        flight = { a: from, b: to, t0: performance.now() };
        flightDone = null;
      } else {
        flight = null;
        flightDone = from && from.code !== to.code ? { a: from, b: to } : null;
      }
      if (reduce) rot = [...target];
      start();
    }
    function setZoom(z: number) {
      zoomGoal = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, z));
      setZoomLevel(zoomGoal);
      // zoomed in, a vertical swipe turns the globe instead of scrolling the page
      el!.style.touchAction = zoomGoal > 1.01 ? "none" : "pan-y";
      if (zoomGoal >= HI_RES_AT && hiRes === "no") {
        hiRes = "loading";
        fetch("/data/countries-50m.json")
          .then((r) => r.json())
          .then((topo: Topology) => {
            land = (feature(topo, topo.objects.countries as GeometryCollection) as unknown as { features: Feature[] }).features;
            hiRes = "yes";
            draw();
          })
          .catch(() => { hiRes = "no"; });
      }
      if (reduce) { zoom = zoomGoal; projection.scale(baseScale() * zoom); draw(); }
      else start();
    }
    const zoomBy = (f: number) => setZoom(zoomGoal * f);
    const reset = () => {
      setZoom(1);
      const p = PLACES[selectedRef.current];
      if (p) target = centerOf(p);
      if (reduce) { rot = [...target]; draw(); } else start();
    };
    api.current = { fly, zoomBy, reset };

    function arc(a: Place, b: Place, t0: number, t1: number) {
      const ip = geoInterpolate([a.lon, a.lat], [b.lon, b.lat]);
      const n = 48;
      const coords = Array.from({ length: n + 1 }, (_, i) => ip(t0 + ((t1 - t0) * i) / n));
      return { type: "LineString", coordinates: coords } as GeoPermissibleObjects;
    }

    function facing(lonlat: [number, number]) {
      return geoDistance(lonlat, [-rot[0], -rot[1]]) < Math.PI / 2 - 0.05;
    }

    function plane(a: Place, b: Place, t: number, scale: number, alpha: number) {
      const ip = geoInterpolate([a.lon, a.lat], [b.lon, b.lat]);
      const p = ip(t);
      if (!facing(p)) return;
      const q = ip(Math.min(1, t + 0.01));
      const P = projection(p);
      const Q = projection(q);
      if (!P || !Q) return;
      const ang = Math.atan2(Q[1] - P[1], Q[0] - P[0]);
      ctx!.save();
      ctx!.globalAlpha = alpha;
      ctx!.translate(P[0], P[1]);
      ctx!.rotate(ang);
      ctx!.scale(scale, scale);
      ctx!.fillStyle = colors.text;
      ctx!.beginPath();
      // a small airliner seen from above, nose to +x
      ctx!.moveTo(9, 0);
      ctx!.quadraticCurveTo(8, -1.4, 5, -1.4);
      ctx!.lineTo(1.5, -1.4);
      ctx!.lineTo(-2.5, -8);
      ctx!.lineTo(-4.5, -8);
      ctx!.lineTo(-2.2, -1.4);
      ctx!.lineTo(-6, -1.4);
      ctx!.lineTo(-8, -4);
      ctx!.lineTo(-9.2, -4);
      ctx!.lineTo(-8, 0);
      ctx!.lineTo(-9.2, 4);
      ctx!.lineTo(-8, 4);
      ctx!.lineTo(-6, 1.4);
      ctx!.lineTo(-2.2, 1.4);
      ctx!.lineTo(-4.5, 8);
      ctx!.lineTo(-2.5, 8);
      ctx!.lineTo(1.5, 1.4);
      ctx!.lineTo(5, 1.4);
      ctx!.quadraticCurveTo(8, 1.4, 9, 0);
      ctx!.fill();
      ctx!.restore();
    }

    function draw() {
      const c = colors;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, size, size);
      projection.rotate([rot[0], rot[1], 0]);
      const r = projection.scale();
      const cx = size / 2;

      // halo + ocean
      const halo = ctx!.createRadialGradient(cx, cx, r * 0.9, cx, cx, r * 1.08);
      halo.addColorStop(0, c.halo);
      halo.addColorStop(1, "transparent");
      ctx!.fillStyle = halo;
      ctx!.fillRect(0, 0, size, size);
      const ocean = ctx!.createRadialGradient(cx - r * 0.35, cx - r * 0.4, r * 0.1, cx, cx, r);
      ocean.addColorStop(0, c.ocean0);
      ocean.addColorStop(1, c.ocean1);
      ctx!.beginPath();
      path({ type: "Sphere" } as GeoPermissibleObjects);
      ctx!.fillStyle = ocean;
      ctx!.fill();

      ctx!.beginPath();
      path(graticule);
      ctx!.strokeStyle = c.grid;
      ctx!.lineWidth = 0.6;
      ctx!.stroke();

      const selected = selectedRef.current;
      const sel = COUNTRIES.find((x) => x.slug === selected)?.iso;
      for (const f of land) {
        const id = String(f.id ?? "");
        const visited = visitedIso.has(id);
        ctx!.beginPath();
        path(f.geometry);
        ctx!.fillStyle = id === sel ? c.accent2 : visited ? c.accent : c.land;
        ctx!.globalAlpha = id === sel ? 1 : visited ? 0.75 : 1;
        ctx!.fill();
        ctx!.globalAlpha = 1;
        ctx!.strokeStyle = c.border;
        ctx!.lineWidth = 0.5;
        ctx!.stroke();
      }

      // routes from home
      ctx!.setLineDash([2, 4]);
      ctx!.lineWidth = 1;
      ctx!.strokeStyle = c.accent;
      ctx!.globalAlpha = 0.45;
      for (const p of places) {
        if (p.code === HOME.code) continue;
        ctx!.beginPath();
        path(arc(HOME, p, 0, 1));
        ctx!.stroke();
      }
      ctx!.setLineDash([]);
      ctx!.globalAlpha = 1;

      // ambient traffic
      if (!reduce) {
        for (const a of ambient) {
          if (a.to.code === HOME.code) continue;
          ctx!.beginPath();
          path(arc(HOME, a.to, Math.max(0, a.t - 0.18), a.t));
          ctx!.strokeStyle = c.accent;
          ctx!.globalAlpha = 0.55;
          ctx!.lineWidth = 1.4;
          ctx!.stroke();
          ctx!.globalAlpha = 1;
          plane(HOME, a.to, a.t, 0.7, 0.75);
        }
      }

      // the selected flight
      const f = flight ?? (flightDone ? { ...flightDone, t0: 0 } : null);
      if (f) {
        const t = flight ? Math.min(1, (performance.now() - flight.t0) / FLIGHT_MS) : 1;
        const eased = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
        ctx!.beginPath();
        path(arc(f.a, f.b, 0, eased));
        ctx!.strokeStyle = c.accent2;
        ctx!.lineWidth = 2.2;
        ctx!.stroke();
        if (t < 1) plane(f.a, f.b, eased, 1.05, 1);
      }

      // airports
      for (const p of places) {
        if (!facing([p.lon, p.lat])) continue;
        const P = projection([p.lon, p.lat]);
        if (!P) continue;
        const isSel = PLACES[selectedRef.current]?.code === p.code;
        const isHome = p.code === HOME.code;
        ctx!.beginPath();
        ctx!.arc(P[0], P[1], isSel ? 4.5 : 2.6, 0, Math.PI * 2);
        ctx!.fillStyle = isSel ? c.accent2 : c.text;
        ctx!.fill();
        ctx!.strokeStyle = c.border;
        ctx!.lineWidth = 1.5;
        ctx!.stroke();
        if (isSel || isHome || zoom >= 2.2) {
          ctx!.font = "600 11px ui-monospace, SFMono-Regular, Menlo, monospace";
          ctx!.fillStyle = c.text;
          ctx!.fillText(p.code, P[0] + 7, P[1] - 6);
        }
      }

      // rim
      ctx!.beginPath();
      path({ type: "Sphere" } as GeoPermissibleObjects);
      ctx!.strokeStyle = c.dark ? "rgba(148,163,184,0.25)" : "rgba(15,23,42,0.12)";
      ctx!.lineWidth = 1;
      ctx!.stroke();
    }

    function shortest(from: number, to: number) {
      let d = ((to - from + 540) % 360) - 180;
      if (d < -180) d += 360;
      return d;
    }

    function frame(now: number) {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (Math.abs(zoom - zoomGoal) > 0.001) {
        zoom += (zoomGoal - zoom) * (1 - Math.exp(-dt * 9));
        if (Math.abs(zoom - zoomGoal) < 0.002) zoom = zoomGoal;
        projection.scale(baseScale() * zoom);
      }
      if (!dragging) {
        const k = 1 - Math.exp(-dt * 3.2);
        rot = [rot[0] + shortest(rot[0], target[0]) * k, rot[1] + (target[1] - rot[1]) * k];
      }
      for (const a of ambient) {
        a.t += dt * a.speed;
        if (a.t > 1.18) {
          a.t = 0;
          a.to = places[Math.floor(Math.random() * places.length)];
        }
      }
      if (flight && now - flight.t0 > FLIGHT_MS) { flightDone = { a: flight.a, b: flight.b }; flight = null; }
      draw();
      if (visible && !reduce) raf = requestAnimationFrame(frame);
    }

    function start() {
      if (reduce) { draw(); return; }
      if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(frame); }
    }

    // ---- interaction ----
    const toLonLat = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      return projection.invert?.([e.clientX - rect.left, e.clientY - rect.top]) ?? null;
    };
    const hit = (e: PointerEvent) => {
      const ll = toLonLat(e);
      if (!ll) return null;
      const f = land.find((x) => visitedIso.has(String(x.id)) && geoContains(x.geometry, ll));
      return f ? visitedIso.get(String(f.id)) ?? null : null;
    };
    const spread = () => {
      const [a, b] = [...pointers.values()];
      return Math.hypot(a.x - b.x, a.y - b.y) || 1;
    };
    const down = (e: PointerEvent) => {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      el.setPointerCapture(e.pointerId);
      if (pointers.size === 2) {
        pinch = { d: spread(), z: zoomGoal };
        dragging = null;
        return;
      }
      dragging = { x: e.clientX, y: e.clientY, rot: [...rot], moved: false };
    };
    const move = (e: PointerEvent) => {
      if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && pointers.size === 2) {
        setZoom(pinch.z * (spread() / pinch.d));
        return;
      }
      if (dragging) {
        const dx = e.clientX - dragging.x;
        const dy = e.clientY - dragging.y;
        if (Math.abs(dx) + Math.abs(dy) > 4) dragging.moved = true;
        const k = 180 / (projection.scale() * Math.PI);
        const lim = zoom > 1.5 ? 85 : 70;
        rot = [dragging.rot[0] + dx * k, Math.max(-lim, Math.min(lim, dragging.rot[1] - dy * k))];
        target = [...rot];
        if (reduce) draw();
        return;
      }
      el.style.cursor = hit(e) ? "pointer" : "grab";
    };
    const up = (e: PointerEvent) => {
      pointers.delete(e.pointerId);
      if (pinch) {
        if (pointers.size < 2) pinch = null;
        dragging = null;
        return;
      }
      const d = dragging;
      dragging = null;
      if (d && !d.moved) {
        const slug = hit(e);
        if (slug) onSelectRef.current(slug);
      }
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    const cancel = (e: PointerEvent) => { pointers.delete(e.pointerId); pinch = null; dragging = null; };
    // Ctrl/⌘ + wheel (and a trackpad pinch, which browsers report as one) zooms; a plain wheel
    // still scrolls the page
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      setZoom(zoomGoal * Math.exp(-e.deltaY * 0.006));
    };
    const dbl = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const ll = projection.invert?.([e.clientX - rect.left, e.clientY - rect.top]);
      if (ll) target = [-ll[0], Math.max(-70, Math.min(70, -ll[1]))];
      setZoom(zoomGoal * 2);
    };
    el.addEventListener("pointercancel", cancel);
    el.addEventListener("wheel", wheel, { passive: false });
    el.addEventListener("dblclick", dbl);

    const ro = new ResizeObserver(onResize);
    ro.observe(box);
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible) start();
    });
    io.observe(el);
    const mo = new MutationObserver(() => { colors = readColors(); draw(); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    fetch("/data/countries-110m.json")
      .then((r) => r.json())
      .then((topo: Topology) => {
        const fc = feature(topo, topo.objects.countries as GeometryCollection) as unknown as { features: Feature[] };
        land = fc.features;
        draw();
        setLoaded(true);
      })
      .catch(() => {});

    resize();
    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      cancelAnimationFrame(resizeFrame);
      io.disconnect();
      mo.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", cancel);
      el.removeEventListener("wheel", wheel);
      el.removeEventListener("dblclick", dbl);
      api.current = null;
    };
    // the globe is built once; selection changes go through api.fly
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce]);

  useEffect(() => {
    const to = PLACES[selected];
    if (!to) return;
    const from = prev.current ? PLACES[prev.current] : undefined;
    api.current?.fly(from, to);
    prev.current = selected;
  }, [selected]);

  return (
    <div ref={wrap} className="relative flex w-full justify-center">
      {!loaded && (
        <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="aspect-square w-[78%] max-w-[460px] animate-pulse rounded-full border border-default" style={{ background: "radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--accent) 16%, transparent), transparent 65%)" }} />
        </div>
      )}
      <canvas
        ref={canvas}
        role="img"
        aria-label={label}
        title={zc.tip}
        className={`select-none rounded-full transition-shadow duration-300 ${zoomLevel > 1.05 ? "shadow-[0_0_0_1px_var(--border),0_18px_50px_-20px_rgba(15,23,42,.35)]" : ""}`}
        style={{ cursor: "grab", touchAction: "pan-y" }}
      />
      <div className="absolute right-2 top-2 flex flex-col gap-1.5">
        <ZoomButton label={zc.zin} onClick={() => api.current?.zoomBy(1.6)} disabled={zoomLevel >= ZOOM_MAX}>
          <path d="M12 5v14M5 12h14" />
        </ZoomButton>
        <ZoomButton label={zc.zout} onClick={() => api.current?.zoomBy(1 / 1.6)} disabled={zoomLevel <= ZOOM_MIN}>
          <path d="M5 12h14" />
        </ZoomButton>
        {zoomLevel > 1.01 && (
          <ZoomButton label={zc.reset} onClick={() => api.current?.reset()}>
            <path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4" />
          </ZoomButton>
        )}
      </div>
    </div>
  );
}

function ZoomButton({ label, onClick, disabled, children }: {
  label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-default bg-[color-mix(in_srgb,var(--bg)_85%,transparent)] text-[var(--fg)] shadow-sm backdrop-blur transition hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-35 disabled:hover:border-default disabled:hover:text-[var(--fg)]"
    >
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
        {children}
      </svg>
    </button>
  );
}
