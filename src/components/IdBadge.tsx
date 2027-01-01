import { useEffect, useRef } from "react";

// Carnet con foto que cae colgado de su cinta, se balancea y se puede arrastrar.
// Física mínima (Verlet) sin librerías: la cinta es una cadena de puntos y el carnet una barra rígida al final.

const SEGMENTS = 9;
const GRAVITY = 2600; // px/s²
const STEP = 1 / 120;
const AIR = 0.989;
// Inclinación en reposo (grados): deja ver el canto del carnet
const REST_RY = -11;
const REST_RX = 3;

type Pt = { x: number; y: number; px: number; py: number };
const pt = (x: number, y: number): Pt => ({ x, y, px: x, py: y });

export default function IdBadge() {
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const strapRef = useRef<SVGPathElement>(null);
  const edgeRef = useRef<SVGPathElement>(null);
  const textPathRef = useRef<SVGPathElement>(null);
  const textRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const stage = stageRef.current!, card = cardRef.current!;
    // Pantalla táctil: la inclinación queda fija, solo se mueve el conjunto (mucho más fluido)
    const touch = window.matchMedia("(pointer: coarse)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let ax = 0, len = 0, cardH = 0; // ancla (arriba, al centro), largo de cinta y alto del carnet
    let rope: Pt[] = [];
    let tail = pt(0, 0); // centro del borde inferior del carnet
    let raf = 0, last = 0, acc = 0, calm = 0;
    let dropped = false, falling = false;
    let ry = REST_RY, rx = REST_RX, aimRy = REST_RY, aimRx = REST_RX;
    let grab: { t: number; dx: number; x: number; y: number } | null = null;

    const measure = () => {
      ax = stage.clientWidth / 2;
      cardH = card.offsetHeight;
      const probe = card.previousElementSibling as HTMLElement; // mide el largo de cinta definido en CSS
      len = probe.offsetHeight;
      if (touch) {
        textPathRef.current!.setAttribute("d", `M${ax} -8 L${ax} ${len}`);
        textRef.current!.style.transformOrigin = `${ax}px 0px`;
      }
    };
    const rest = () => {
      rope = Array.from({ length: SEGMENTS + 1 }, (_, i) => pt(ax, (len * i) / SEGMENTS));
      tail = pt(ax, len + cardH);
    };

    let tiltKey = "";
    // m: fracción entre el paso de física anterior y el actual, para que se vea fluido a 60, 90 o 120 Hz
    const draw = (m = 1) => {
      const mix = (p: Pt) => ({ x: p.px + (p.x - p.px) * m, y: p.py + (p.y - p.py) * m });
      const pts = rope.map(mix), low = mix(tail), end = pts[SEGMENTS];
      const angle = Math.atan2(end.x - low.x, low.y - end.y);
      card.style.transform = `translate3d(${end.x}px, ${end.y}px, 0) translateX(-50%) rotate(${angle}rad)`;
      const key = `${ry.toFixed(1)}|${rx.toFixed(1)}`;
      if (key !== tiltKey) {
        tiltKey = key;
        card.style.setProperty("--ry", ry.toFixed(1));
        card.style.setProperty("--rx", rx.toFixed(1));
      }
      let d = `M${pts[0].x.toFixed(1)} ${(pts[0].y - 8).toFixed(1)}`;
      for (let i = 1; i < SEGMENTS; i++) {
        const a = pts[i], b = pts[i + 1];
        d += ` Q${a.x.toFixed(1)} ${a.y.toFixed(1)} ${((a.x + b.x) / 2).toFixed(1)} ${((a.y + b.y) / 2).toFixed(1)}`;
      }
      d += ` L${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
      strapRef.current!.setAttribute("d", d);
      edgeRef.current!.setAttribute("d", d);
      if (touch) {
        // Recalcular texto sobre una curva en cada cuadro es lo más caro: aquí la cinta es corta y basta con girarlo
        textRef.current!.style.transform = `rotate(${Math.atan2(ax - end.x, end.y)}rad)`;
      } else textPathRef.current!.setAttribute("d", d);
    };

    const step = () => {
      for (const p of [...rope.slice(1), tail]) {
        const vx = (p.x - p.px) * AIR, vy = (p.y - p.py) * AIR;
        p.px = p.x; p.py = p.y;
        p.x += vx; p.y += vy + GRAVITY * STEP * STEP;
      }
      const seg = len / SEGMENTS, end = rope[SEGMENTS];
      if (falling) {
        // Caída libre: la cinta acompaña y recién sujeta cuando el enganche está a su alcance
        for (let i = 1; i < SEGMENTS; i++) {
          const p = rope[i];
          p.x = p.px = ax + ((end.x - ax) * i) / SEGMENTS;
          p.y = p.py = (Math.max(end.y, -len) * i) / SEGMENTS;
        }
        if (end.y > 0) falling = false;
      }
      for (let k = 0; k < 14; k++) {
        for (let i = 0; i < SEGMENTS && !falling; i++) {
          const a = rope[i], b = rope[i + 1];
          const dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy) || 1;
          if (dist <= seg) continue; // la cinta se afloja, pero no se estira
          // el carnet pesa más que la cinta: su punto de enganche se mueve menos
          const wa = i === 0 ? 0 : 1, wb = i === SEGMENTS - 1 ? 0.35 : 1;
          const f = (dist - seg) / dist / (wa + wb);
          a.x += dx * f * wa; a.y += dy * f * wa;
          b.x -= dx * f * wb; b.y -= dy * f * wb;
        }
        if (grab) {
          const { t } = grab, w = 1 / (t * t + (1 - t) * (1 - t));
          const ex = (grab.x - (end.x + (tail.x - end.x) * t)) * w, ey = (grab.y - (end.y + (tail.y - end.y) * t)) * w;
          end.x += ex * (1 - t); end.y += ey * (1 - t);
          tail.x += ex * t; tail.y += ey * t;
        }
        const dx = tail.x - end.x, dy = tail.y - end.y, dist = Math.hypot(dx, dy) || 1;
        const f = ((dist - cardH) / dist) * 0.5;
        end.x += dx * f; end.y += dy * f;
        tail.x -= dx * f; tail.y -= dy * f;
      }
    };

    const frame = (now: number) => {
      acc += Math.min(0.05, (now - last) / 1000);
      last = now;
      while (acc >= STEP) { step(); acc -= STEP; }
      const speed = Math.hypot(tail.x - tail.px, tail.y - tail.py);
      const sway = touch ? 0 : Math.max(-26, Math.min(26, (tail.x - tail.px) * 6));
      ry += (Math.max(-34, Math.min(34, aimRy + sway)) - ry) * 0.12;
      rx += (aimRx - rx) * 0.12;
      draw(acc / STEP);
      // Al quedar quieto se detiene el bucle, para no gastar batería
      const still = !grab && !falling && speed < 0.03 && Math.abs(tail.x - ax) < 0.6 && Math.abs(ry - aimRy) < 0.1 && Math.abs(rx - aimRx) < 0.1;
      calm = still ? calm + 1 : 0;
      if (calm > 30) { raf = 0; rest(); draw(); return; }
      raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      calm = 0;
      if (raf) return;
      last = performance.now(); acc = 0;
      raf = requestAnimationFrame(frame);
    };

    // Ya colgado antes de que se llegue a él al bajar; al entrar en pantalla solo se mece un poco
    const hang = () => {
      if (dropped) return;
      dropped = true;
      measure();
      rest();
      draw();
      stage.style.visibility = "visible";
    };
    const sway = () => {
      if (reduced) return;
      tail.px = tail.x - cardH * 0.0045;
      wake();
    };

    const drop = () => {
      if (dropped) return;
      dropped = true;
      measure();
      rest();
      if (!reduced) {
        // Empieza por encima del borde, algo ladeado, para que caiga y se balancee
        const y0 = -cardH - 40, x0 = ax + len * 0.3;
        rope = rope.map((_, i) => pt(ax + ((x0 - ax) * i) / SEGMENTS, (-Math.min(len, 60) * i) / SEGMENTS));
        rope[SEGMENTS] = pt(x0, y0);
        tail = pt(x0 + cardH * 0.26, y0 + cardH * 0.965);
        falling = true;
        wake();
      }
      draw();
      stage.style.visibility = "visible";
    };

    // Si se ve desde el inicio (computadora), cae cuando la intro lo revela. Si está más abajo (celular), lo espera colgado.
    const r0 = stage.getBoundingClientRect();
    const inView = Math.min(r0.bottom, window.innerHeight) - Math.max(r0.top, 0) >= r0.height * 0.3;
    const onReveal = () => { if (inView) drop(); };
    window.addEventListener("carnet:caer", onReveal);
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { sway(); io.disconnect(); }
    }, { rootMargin: "0px 0px -18% 0px" });
    if (!inView) { hang(); io.observe(stage); }
    else if (!document.querySelector(".cv-layer")) drop();

    const local = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    let pending: PointerEvent | null = null;
    const place = (e: PointerEvent) => {
      // Con el dedo solo se agarra al arrastrar hacia un lado: bajar por la página no lo sacude
      if (pending && Math.abs(e.clientX - pending.clientX) > 8) { const start = pending; pending = null; take(start); }
      if (!grab) return;
      const p = local(e);
      const dx = p.x + grab.dx - ax, dy = p.y;
      const reach = len + cardH * grab.t, dist = Math.hypot(dx, dy) || 1, k = Math.min(1, reach / dist);
      grab.x = ax + dx * k; grab.y = dy * k;
    };
    const down = (e: PointerEvent) => {
      if (!dropped || reduced || e.button !== 0) return;
      if (e.pointerType === "mouse") take(e);
      else pending = e;
    };
    const take = (e: PointerEvent) => {
      const p = local(e), end = rope[SEGMENTS];
      const t = Math.max(0.05, Math.min(1, ((p.x - end.x) * (tail.x - end.x) + (p.y - end.y) * (tail.y - end.y)) / (cardH * cardH)));
      grab = { t, dx: end.x + (tail.x - end.x) * t - p.x, x: 0, y: 0 };
      place(e);
      card.setPointerCapture(e.pointerId);
      wake();
    };
    const up = () => { grab = null; pending = null; };
    card.addEventListener("pointerdown", down);
    card.addEventListener("pointermove", place);
    card.addEventListener("pointerup", up);
    card.addEventListener("pointercancel", up);
    card.addEventListener("lostpointercapture", up);

    // Con mouse, el carnet se inclina hacia el puntero
    const hero = stage.closest("header") ?? stage;
    const aim = (e: Event) => {
      const { clientX, clientY, pointerType } = e as PointerEvent;
      if (!dropped || reduced || pointerType !== "mouse") return;
      const r = stage.getBoundingClientRect();
      aimRy = Math.max(-22, Math.min(22, ((clientX - r.left - ax) / cardH) * 26));
      aimRx = Math.max(-10, Math.min(10, (-(clientY - r.top - len - cardH / 2) / cardH) * 16));
      wake();
    };
    const relax = () => { aimRy = REST_RY; aimRx = REST_RX; if (dropped) wake(); };
    hero.addEventListener("pointermove", aim);
    hero.addEventListener("pointerleave", relax);

    const ro = new ResizeObserver(() => {
      if (!dropped) return;
      const old = { ax, len, cardH };
      measure();
      if (old.ax === ax && old.len === len && old.cardH === cardH) return;
      falling = false; rest(); draw();
    });
    ro.observe(stage);
    ro.observe(card);

    return () => {
      cancelAnimationFrame(raf);
      hero.removeEventListener("pointermove", aim);
      hero.removeEventListener("pointerleave", relax);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("carnet:caer", onReveal);
      card.removeEventListener("pointerdown", down);
      card.removeEventListener("pointermove", place);
      card.removeEventListener("pointerup", up);
      card.removeEventListener("pointercancel", up);
      card.removeEventListener("lostpointercapture", up);
    };
  }, []);

  return (
    <div ref={stageRef} className="badge-stage" style={{ visibility: "hidden" }}>
      <svg className="absolute inset-0 w-full h-full overflow-visible pointer-events-none" aria-hidden="true">
        <path ref={edgeRef} className="badge-strap-edge" />
        <path ref={strapRef} className="badge-strap" />
        <path ref={textPathRef} id="badge-strap" fill="none" />
        <g ref={textRef}>
        <text className="badge-strap-text" dy="0.34em">
          <textPath href="#badge-strap">{">vc_   ".repeat(24)}</textPath>
        </text>
        </g>
      </svg>
      <div className="badge-length" aria-hidden="true" />
      <div ref={cardRef} className="badge-card">
        <span className="badge-shadow" aria-hidden="true" />
        <div className="badge-body">
          {/* Canto: capas apiladas en profundidad */}
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <span key={i} className="badge-layer" style={{ transform: `translateZ(${-i * 2}px)` }} aria-hidden="true" />
          ))}
          <div className="badge-front">
            <span className="badge-slot" aria-hidden="true" />
            <div className="badge-window">
              <span className="badge-glow" aria-hidden="true" />
              <span className="badge-mark" aria-hidden="true">&gt;vc<i>_</i></span>
              <img
                src="/foto-carnet.webp"
                alt="Foto de Vicente Celis Arias"
                width={840}
                height={1049}
                fetchPriority="high"
                decoding="async"
                draggable={false}
                className="badge-photo"
              />
            </div>
            <span className="badge-glare" aria-hidden="true" />
          </div>
        </div>
        <span className="badge-clip" aria-hidden="true" />
      </div>
    </div>
  );
}
