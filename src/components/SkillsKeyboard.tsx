import { memo, useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ATLAS, BOARD_RATIO, KEYS, TRAY } from "./keyboardSprites";

// Teclado 3D de habilidades: cada tecla es una herramienta que Vicente ha usado de verdad.
// El modelo está renderizado en Blender (luz y sombras ya calculadas): aquí solo hay una imagen de la base
// y un recorte por tecla, así que bajar por la página o presionar teclas casi no cuesta.
// El orden de SKILLS es el mismo de los recortes (la última tecla es la barra espaciadora).
// Para agregar o cambiar una tecla hay que volver a renderizar: ver tools/teclado/README.md

type Skill = { name: string; used: string; color: string };

const SKILLS: Skill[] = [
  { name: "Python", color: "#2f6fde", used: "Tesis de deserción universitaria y análisis de datos en mis notebooks." },
  { name: "SQL", color: "#38bdf8", used: "Revisión y control de bases de datos en el Área de Informática del hospital." },
  { name: "Excel", color: "#22a565", used: "Nivel intermedio: listados de repuestos, reportes y cuadres de caja." },
  { name: "Word", color: "#2f6fde", used: "Informes técnicos, como el de mantenimiento de triciclos del Club Playa Bonita." },
  { name: "NotebookLM", color: "#e5484d", used: "Investigación con una IA cerrada que responde solo con los archivos que le doy." },
  { name: "Power BI", color: "#f5c518", used: "Dashboards de KPI en el curso Claude: IA Aplicada." },
  { name: "Google Sheets", color: "#22a565", used: "Bases de clientes y registro de ventas con totales automáticos." },
  { name: "Apps Script", color: "#2f6fde", used: "Formulario de ventas con cuadre de caja y control de asistencia con QR." },
  { name: "Google Forms", color: "#8b5cf6", used: "Captura de ventas y asistencia conectada a hojas de cálculo." },
  { name: "Machine Learning", color: "#ff7a1a", used: "Modelo Random Forest para predecir el riesgo de deserción (tesis)." },
  { name: "Pandas", color: "#8b5cf6", used: "Limpieza y análisis de datos de la ENAHO para la tesis." },
  { name: "NumPy", color: "#38bdf8", used: "Cálculo numérico en mis notebooks de análisis de datos." },
  { name: "Jupyter", color: "#ff7a1a", used: "Mi entorno de análisis y práctica de Python." },
  { name: "JavaScript", color: "#f5c518", used: "Lógica de mis webs y automatizaciones en Apps Script." },
  { name: "TypeScript", color: "#2f6fde", used: "Este portafolio está escrito en TypeScript." },
  { name: "React", color: "#38bdf8", used: "Interfaz de este portafolio y de la calculadora universitaria." },
  { name: "HTML", color: "#e5484d", used: "Base de todas las webs que hago con Chente Solutions." },
  { name: "CSS", color: "#8b5cf6", used: "Diseño y animaciones, como la intro de este portafolio." },
  { name: "Tailwind", color: "#14b8a6", used: "Estilos de este portafolio." },
  { name: "Vite", color: "#8b5cf6", used: "Compilación rápida de mis proyectos web." },
  { name: "Node.js", color: "#22a565", used: "Herramientas de desarrollo y paquetes npm." },
  { name: "Three.js", color: "#1f2128", used: "Anatomy Explorer: visor web de órganos en 3D." },
  { name: "C++", color: "#2f6fde", used: "Fundamentos de programación en la universidad." },
  { name: "Git", color: "#e5484d", used: "Control de versiones de todos mis proyectos." },
  { name: "GitHub", color: "#1f2128", used: "Mis repositorios públicos, como LinkedIn Optimizer." },
  { name: "Vercel", color: "#1f2128", used: "Despliegue de este portafolio y de mis webs." },
  { name: "Claude", color: "#ff7a1a", used: "Curso Claude: IA Aplicada aprobado y skills propias publicadas. También el curso de Aplicaciones de IA del PIT-UNI (nota 20)." },
  { name: "Gemini", color: "#8b5cf6", used: "Generación de imágenes y video para mis proyectos." },
  { name: "Notion", color: "#1f2128", used: "Organización de mi plan de estudio." },
  { name: "Obsidian", color: "#8b5cf6", used: "Bóveda de notas de mi tesis." },
  { name: "LaTeX", color: "#14b8a6", used: "Mi CV en LaTeX (moderncv)." },
  { name: "ISO 27001", color: "#14b8a6", used: "Fundamentos de seguridad de la información." },
  { name: "Soporte TI", color: "#38bdf8", used: "Mantenimiento y revisión de equipos de cómputo en el hospital." },
];

const SPACE = SKILLS.length;
const pct = (n: number) => `${(n * 100).toFixed(3)}%`;

// Recorte de la tecla dentro de la imagen con todas las teclas
const spriteStyle = (i: number): CSSProperties => {
  const { s } = KEYS[i];
  return {
    backgroundImage: `url(${ATLAS.src})`,
    backgroundSize: `${pct(ATLAS.w / s[2])} ${pct(ATLAS.h / s[3])}`,
    backgroundPosition: `${pct(s[0] / (ATLAS.w - s[2]))} ${pct(s[1] / (ATLAS.h - s[3]))}`,
  };
};
const KEY_STYLES = KEYS.map((k, i) => ({
  button: {
    left: pct(k.x), top: pct(k.y), width: pct(k.w), height: pct(k.h), zIndex: k.z,
    "--dx": pct(k.dx), "--dy": pct(k.dy), "--i": k.order,
  } as CSSProperties,
  cap: spriteStyle(i),
  hit: { clipPath: `polygon(${k.hit})` },
}));

// 0 = reposo, 1 = elegida, 2 = presionada. Solo se vuelven a dibujar las teclas cuyo estado cambia.
const Key = memo(function Key({ i, name, state, onPress, onFocusKey }: { i: number; name: string; state: 0 | 1 | 2; onPress: (i: number) => void; onFocusKey: (i: number) => void }) {
  return (
    <button
      type="button"
      onClick={() => onPress(i)}
      onFocus={() => onFocusKey(i)}
      aria-label={name}
      aria-pressed={i === SPACE ? undefined : state > 0}
      className={`kb-key kb-s${state}`}
      style={KEY_STYLES[i].button}
    >
      <span className="kb-hit" style={KEY_STYLES[i].hit} />
      <span className="kb-cap" style={KEY_STYLES[i].cap} />
    </button>
  );
});

export default function SkillsKeyboard() {
  const [active, setActive] = useState(0);
  const [pressed, setPressed] = useState<number | null>(null);
  const [entered, setEntered] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const activeRef = useRef(0);
  activeRef.current = active;
  const press = useCallback((i: number) => {
    // La barra espaciadora elige una habilidad al azar
    if (i === SPACE) setActive((a) => (a + 1 + Math.floor(Math.random() * (SKILLS.length - 1))) % SKILLS.length);
    else setActive(i);
    setPressed(i);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setPressed(null), 160);
  }, []);
  const focusKey = useCallback((i: number) => { if (i !== SPACE) setActive(i); }, []);

  // Las teclas suben en ola la primera vez que se ve el teclado
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setEntered(true); io.disconnect(); }
    }, { threshold: 0.35 });
    io.observe(boardRef.current!);
    return () => { io.disconnect(); clearTimeout(timer.current); };
  }, []);

  // Teclado físico: una letra presiona la siguiente tecla que empieza con ella (solo con la sección visible)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || t.closest("input, textarea")) return;
      const el = sectionRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      const k = e.key.toLowerCase();
      if (k.length !== 1) return;
      const order = SKILLS.map((_, i) => (activeRef.current + 1 + i) % SKILLS.length);
      const hit = order.find((i) => SKILLS[i].name.toLowerCase().startsWith(k));
      if (hit !== undefined) press(hit);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [press]);

  const s = SKILLS[active], k = KEYS[active];

  return (
    <div ref={sectionRef} className="flex flex-col lg:flex-row items-center gap-6 lg:gap-8">
      {/* Panel de la tecla elegida */}
      <div className="w-full lg:w-72 shrink-0 order-1 lg:order-none relative z-10" aria-live="polite">
        <p className="text-brand-muted/70 text-sm mb-4">
          Toca una tecla<span className="hidden lg:inline">, o presiona su letra inicial en tu teclado</span>. La barra naranja elige una al azar.
        </p>
        <div
          className="rounded-2xl border p-5 min-h-[11.5rem] bg-gradient-to-b from-brand-surface to-brand-panel shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_24px_48px_-24px_rgba(0,0,0,0.8)]"
          style={{ borderColor: `${s.color}66` }}
        >
          <div className="flex items-center gap-4 mb-3">
            <span aria-hidden="true" className="w-16 shrink-0 bg-no-repeat" style={{ ...spriteStyle(active), aspectRatio: `${k.s[2]} / ${k.s[3]}` }} />
            <h3 className="font-display text-xl font-bold text-brand-text">{s.name}</h3>
          </div>
          <p className="text-brand-muted/85 text-sm leading-relaxed">{s.used}</p>
        </div>
      </div>

      <div className="w-full min-w-0 flex justify-center">
        <div
          ref={boardRef}
          role="group"
          aria-label="Teclado de habilidades"
          className={`kb-board ${entered ? "kb-in" : ""}`}
          style={{ aspectRatio: BOARD_RATIO }}
        >
          <img src="/teclado/base.webp" alt="" draggable={false} decoding="async" className="absolute inset-0 w-full h-full max-w-none" />
          {/* Luz bajo la tecla elegida */}
          <span aria-hidden="true" className="absolute inset-0 pointer-events-none" style={{ clipPath: TRAY }}>
            <span key={active} className="kb-glow" style={{ left: pct(k.gx), top: pct(k.gy), color: s.color === "#1f2128" ? "#86a8ff" : s.color }} />
          </span>
          {KEYS.map((_, i) => (
            <Key key={i} i={i} name={i === SPACE ? "Elegir una habilidad al azar" : SKILLS[i].name} state={pressed === i ? 2 : active === i ? 1 : 0} onPress={press} onFocusKey={focusKey} />
          ))}
        </div>
      </div>
    </div>
  );
}
