import { lazy, Suspense, useEffect, type ReactNode } from "react";

// El teclado 3D (y sus íconos) se carga aparte para no frenar el inicio;
// se precarga apenas el navegador queda libre, así ya está listo al llegar a la sección.
const loadKeyboard = () => import("./SkillsKeyboard");
const SkillsKeyboard = lazy(loadKeyboard);
import { Linkedin, Award, Terminal, ChevronRight, ChevronDown, Mail, Database, FileSpreadsheet, Wrench, ArrowUpRight } from "lucide-react";
import type { Navigate } from "../App";
import TerminalWindow from "./Terminal";
import DeviceMockup from "./DeviceMockup";
import { PythonIcon, ClaudeIcon, PowerBIIcon, WhatsAppIcon, InstagramIcon } from "./icons";

const WHATSAPP_URL = "https://wa.me/51971114393";

// Tags flotando en la órbita alrededor del avatar: perfil completo (datos, soporte, ofimática, IA)
const FLOATING_TAGS: { name: string; icon: ReactNode }[] = [
  { name: "Python", icon: <PythonIcon /> },
  { name: "SQL", icon: <Database size={20} className="text-[#366994]" /> },
  { name: "Excel", icon: <FileSpreadsheet size={20} className="text-[#21a366]" /> },
  { name: "Power BI", icon: <PowerBIIcon /> },
  { name: "Soporte TI", icon: <Wrench size={20} className="text-brand-cyan" /> },
  { name: "Claude", icon: <ClaudeIcon /> },
];

// Una sola lista alimenta el "Stack Técnico" y el carrusel
const SKILLS = [
  { name: "Python", dot: "text-brand-orange/20" },
  { name: "SQL", dot: "text-brand-cyan/20" },
  { name: "Excel", dot: "text-[#21a366]/20" },
  { name: "Power BI", dot: "text-brand-yellow/20" },
  { name: "Soporte técnico", dot: "text-brand-cyan/20" },
  { name: "ISO 27001", dot: "text-brand-orange/20" },
  { name: "TypeScript", dot: "text-brand-yellow/20" },
  { name: "Google Apps Script", dot: "text-[#21a366]/20" },
  { name: "C++", dot: "text-brand-muted/20" },
  { name: "Git", dot: "text-white/10" },
];

const TIMELINE = [
  {
    title: "Fiscalizador de Local de Votación – Responsable · JNE",
    date: "Octubre 2026 · JEE Cañete",
    dot: "bg-brand-orange shadow-[0_0_10px_var(--color-brand-orange)]",
    dateClass: "text-brand-yellow",
    text: "Fiscalización de la jornada de las Elecciones Regionales y Municipales 2026 en el distrito de Calango, en dupla con otro fiscalizador, y redacción del informe de fiscalización para el Jurado Electoral Especial.",
  },
  {
    title: "Fiscalizador de Local de Votación Urbano · JNE",
    date: "Abril — Junio 2026 · JEE Ica",
    dot: "bg-brand-orange shadow-[0_0_10px_var(--color-brand-orange)]",
    dateClass: "text-brand-yellow",
    text: "Fiscalización de locales de votación en Ica durante las Elecciones Generales 2026 y la Segunda Elección Presidencial, siguiendo los protocolos del JNE. Servicio acreditado con constancia del JEE de Ica.",
  },
  {
    title: "Liderazgo Académico: Ciclo Introductorio",
    date: "Marzo 2026",
    dot: "bg-brand-cyan shadow-[0_0_10px_var(--color-brand-cyan)]",
    dateClass: "text-brand-yellow",
    text: "Planifiqué y dicté el ciclo introductorio para estudiantes de primer año, y elaboré materiales didácticos junto con los docentes de la universidad.",
  },
  {
    title: "Prácticas Preprofesionales · Área de Informática",
    date: "Mayo — Agosto 2025 · Hospital Augusto Hernández Mendoza, Ica",
    dot: "bg-brand-surface border border-white/30",
    dateClass: "text-white/50",
    text: "Revisión y control de las bases de datos del hospital, y mantenimiento y revisión de los equipos de cómputo de sus áreas.",
  },
  {
    title: "Egresado de Ciencias de la Informática y Matemática",
    date: "2025 · UNICA",
    dot: "bg-brand-surface border border-white/30",
    dateClass: "text-white/50",
    text: "Escuela de Matemática e Informática de la Universidad Nacional San Luis Gonzaga de Ica, con orientación en análisis de datos. Tesis en curso sobre predicción de deserción universitaria con Machine Learning.",
  },
];

const CERTIFICATIONS = [
  "Programa Especializado en IA Generativa (250 h) · Universidad Autónoma del Perú",
  "Toma de Decisiones y Estrategia Empresarial con IA (50 h) · Universidad Autónoma del Perú",
  "Aplicaciones de Inteligencia Artificial · PIT-UNI (nota 20)",
  "Claude: IA Aplicada · WE Educación Ejecutiva (30 h)",
  "Congreso de Ingeniería INGEICA",
  "Talleres de Matemática Computacional",
  "Análisis en Centros de Datos",
];

const PROJECTS = [
  {
    tag: "Machine Learning · Tesis",
    title: "Predicción de Deserción Universitaria",
    accent: { bar: "from-brand-orange", title: "group-hover:text-brand-orange" },
    problem: "Identificar a tiempo a los estudiantes en riesgo de abandonar la universidad en la región Ica.",
    solution: "Modelo Random Forest entrenado con datos socioeconómicos de la Encuesta Nacional de Hogares (ENAHO).",
    result: "Proyecto de tesis aprobado en la evaluación de originalidad de la Facultad de Ciencias (UNICA).",
    stack: ["Python", "Pandas", "Random Forest"],
  },
  {
    tag: "Automatización",
    title: "Registro de Ventas y Cuadre de Caja",
    accent: { bar: "from-brand-cyan", title: "group-hover:text-brand-cyan" },
    problem: "Cuadre de caja manual y lento al cierre de cada turno.",
    solution: "Formulario propio que guarda cada venta en una hoja de cálculo con su forma de pago.",
    result: "Totales por efectivo, Yape y crédito listos al instante para cerrar caja.",
    stack: ["Google Forms", "Apps Script", "Sheets"],
  },
  {
    tag: "Desarrollo Web",
    title: "Webs para Negocios · Chente Solutions",
    accent: { bar: "from-brand-yellow", title: "group-hover:text-brand-yellow" },
    problem: "Pequeños negocios de Mala y Cañete sin presencia digital.",
    solution: "Diseño, desarrollo y despliegue de sitios web rápidos y adaptados a celular.",
    result: "Web de la empresa publicada en chentesolutions.com, con 8 webs de ejemplo para distintos rubros (barbería, dentista, hospedaje, pet shop y más).",
    stack: ["HTML", "CSS", "JavaScript", "Vercel"],
    mockup: { laptop: "/mockups/chentesolutions_laptop.webp", phone: "/mockups/chentesolutions_cel.webp", alt: "La web de Chente Solutions vista en laptop y en celular" },
    href: "https://chentesolutions.com",
  },
  {
    tag: "Automatización",
    title: "Control de Asistencia QR",
    accent: { bar: "from-brand-orange", title: "group-hover:text-brand-orange" },
    problem: "Procesos manuales lentos en el registro de asistencia estudiantil.",
    solution: "Digitalización y agilización mediante identificadores dinámicos.",
    result: "Sistema autónomo de escaneo rápido y registro en tiempo real en la nube.",
    stack: ["Códigos QR", "Apps Script"],
  },
  {
    tag: "Documentación Técnica",
    title: "Mantenimiento de Triciclos · Club Playa Bonita",
    accent: { bar: "from-brand-cyan", title: "group-hover:text-brand-cyan" },
    problem: "La asociación necesitaba sustentar el mantenimiento de su flota de triciclos.",
    solution: "Informe técnico en Word y listado de repuestos en Excel, con versiones PDF.",
    result: "Documentación formal entregada en nombre del negocio familiar de bicicletas.",
    stack: ["Word", "Excel", "PDF"],
  },
];

const EXTRA_DEMOS = [
  {
    emoji: "🔍",
    title: "LinkedIn Optimizer",
    text: "Skill de código abierto que audita un perfil de LinkedIn con tres revisores (headhunter, copywriter y estratega) y propone mejoras concretas.",
    href: "https://github.com/ChenteIA/linkedin-optimizer-skill",
    cta: "Ver en GitHub",
  },
];

// El ">" naranja del logo; se desplaza un poco al pasar el mouse
const Chevron = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 12 14" className={`w-3 h-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 ${className}`} aria-hidden="true">
    <path d="M2 2l6 5-6 5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const SectionHeader = ({ n, title }: { n: string; title: string }) => (
  <div className="flex items-center gap-4 mb-10">
    <span className="font-mono text-brand-orange font-bold text-xl md:text-2xl">{n}.</span>
    <h2 className="text-3xl md:text-4xl font-bold text-brand-text">{title}</h2>
    <div className="h-px bg-white/10 flex-1 ml-4 block" />
  </div>
);

interface PortfolioViewProps {
  onNavigate: Navigate;
}

export default function PortfolioView({ onNavigate }: PortfolioViewProps) {
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(() => void loadKeyboard());
    else setTimeout(() => void loadKeyboard(), 1200);
  }, []);

  return (
    <div className="w-full animate-fade-in relative z-10">
      {/* 1. HERO: ocupa siempre la pantalla completa; los tamaños (hero-*) dependen del alto y ancho visibles */}
      <header className="hero relative max-w-7xl mx-auto px-6 md:px-10 grid grid-cols-1 md:grid-cols-12 gap-y-12 md:gap-y-0 md:gap-x-12 items-center">

          <div className="col-span-1 md:col-span-7 flex flex-col items-start hero-stack">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#28c840]/30 bg-[#28c840]/[0.08] px-3 py-1 text-xs font-medium text-[#8ff0a4]">
              <span className="relative flex w-2 h-2" aria-hidden="true">
                <span className="absolute inset-0 rounded-full bg-[#28c840] animate-ping opacity-60" />
                <span className="relative w-2 h-2 rounded-full bg-[#28c840]" />
              </span>
              Disponible para trabajar en Lima, Cañete e Ica
            </span>
            <h1 className="hero-title font-display font-extrabold text-brand-text tracking-tight">
              Vicente Celis Arias
            </h1>
            <div className="hero-subtitle font-mono text-brand-cyan font-semibold">
              &gt; Matemático e Informático
            </div>
            <p
              className="hero-text max-w-2xl text-brand-muted/90"
            >
              Egresado de la Universidad Nacional San Luis Gonzaga de Ica. Trabajo con datos, bases de datos y soporte informático, automatizo procesos y desarrollo páginas web. Tengo experiencia en el Área de Informática de un hospital público y en el sector público como fiscalizador del JNE.
            </p>

            <div
              className="flex flex-wrap items-center gap-2 sm:gap-3 hero-actions"
            >
              <a
                href="#contacto"
                className="group inline-flex items-center gap-2 bg-brand-orange hover:bg-[#ff7a3d] text-brand-bg font-mono font-bold text-[13px] sm:text-[15px] py-3 px-3 sm:px-5 rounded-xl border border-brand-orange transition-all shadow-[0_0_15px_rgba(255,90,18,0.3)] hover:shadow-[0_0_25px_rgba(255,90,18,0.5)] hover:-translate-y-0.5"
              >
                <Chevron className="text-brand-bg" />
                <span>hablemos<span className="animate-pulse">_</span></span>
              </a>
              <a
                href="/CV_Vicente_Celis_Arias.pdf"
                download
                className="group inline-flex items-center gap-2 border border-white/15 hover:border-brand-orange/60 bg-white/[0.03] text-brand-text font-mono font-medium text-[13px] sm:text-[15px] py-3 px-3 sm:px-5 rounded-xl transition-all hover:-translate-y-0.5"
              >
                <Chevron className="text-brand-orange" />
                cv.pdf
              </a>
              <a
                href="https://github.com/ChenteIA"
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-2 border border-white/15 hover:border-brand-orange/60 bg-white/[0.03] text-brand-text font-mono font-medium text-[13px] sm:text-[15px] py-3 px-3 sm:px-5 rounded-xl transition-all hover:-translate-y-0.5"
              >
                <Chevron className="text-brand-orange" />
                github
              </a>
            </div>
          </div>

          <div className="col-span-1 md:col-span-5 relative flex justify-center items-center hero-figure">
            {/* Subtle neon glow circle behind the character avatar */}
            <div className="absolute inset-0 bg-gradient-to-tr from-brand-orange/15 to-brand-cyan/5 rounded-full blur-[80px] z-0" />

            {/* Orbital Ring System: rotación en CSS (compositor), sin JS por frame */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 hero-orbit z-0 pointer-events-none select-none text-white">
              <div className="absolute inset-0 rounded-full border border-white/10 border-dashed opacity-60 shadow-[0_0_30px_rgba(255,255,255,0.02)_inset]" />

              <div className="absolute inset-0 animate-orbit">
                {FLOATING_TAGS.map((tag, i) => {
                  const angle = (i / FLOATING_TAGS.length) * 360;
                  return (
                    <div
                      key={tag.name}
                      className="absolute inset-0 flex items-center"
                      style={{ transform: `rotate(${angle}deg)` }}
                    >
                      <div className="absolute right-0 translate-x-1/2 flex items-center justify-center">
                        <div className="animate-orbit-reverse">
                          <div
                            className="border border-brand-orange/40 px-3 md:px-4 py-1.5 md:py-2 rounded-full flex items-center gap-2 md:gap-2.5 text-white font-display text-[10px] md:text-sm font-semibold shadow-[0_0_15px_rgba(255,90,18,0.2)] whitespace-nowrap bg-brand-panel/85"
                            style={{ transform: `rotate(-${angle}deg)` }}
                          >
                            {tag.icon}
                            <span>{tag.name}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Avatar (elemento LCP: prioridad alta y visible desde el primer frame) */}
            <img
              alt="Avatar de Vicente Celis Arias"
              src="/avatar.webp"
              width={285}
              height={512}
              fetchPriority="high"
              decoding="async"
              className="object-contain w-auto h-[90%] md:h-full z-10 relative drop-shadow-[0_0_35px_rgba(255,90,18,0.35)] hover:scale-103 transition-transform duration-500"
            />
          </div>

          <a
            href="#sobremi"
            className="hero-cue absolute bottom-5 left-1/2 -translate-x-1/2 hidden md:inline-flex items-center gap-2 font-mono text-xs text-brand-muted/70 hover:text-brand-orange transition-colors"
          >
            sobre mí
            <ChevronDown className="w-4 h-4" aria-hidden="true" />
          </a>
      </header>

      <div className="max-w-5xl mx-auto px-6 md:px-10 pt-24 pb-32">

        {/* 2. SOBRE MÍ */}
        <section id="sobremi" className="mb-24 scroll-mt-28 relative">
          <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-10 w-[420px] h-[420px] rounded-full bg-brand-cyan/[0.06] blur-[100px]" />
          <SectionHeader n="01" title="Sobre mí & Trayectoria" />

          <div className="flex flex-col lg:flex-row gap-12">
            {/* Main Content: Timeline equivalent */}
            <div className="flex-1 space-y-10 relative">
              <div aria-hidden="true" className="absolute left-0 top-1 bottom-0 w-px bg-gradient-to-b from-brand-orange/70 via-brand-cyan/40 to-transparent" />
              {TIMELINE.map((item) => (
                <div key={item.title} className="relative pl-6">
                  <div className={`absolute w-3 h-3 rounded-full -left-[6.5px] top-1 ${item.dot}`} />
                  <h3 className="text-xl font-bold text-brand-text">{item.title}</h3>
                  <p className={`text-xs font-mono uppercase tracking-wider mt-1 mb-3 font-bold ${item.dateClass}`}>{item.date}</p>
                  <p className="text-brand-muted/80 text-base leading-relaxed">{item.text}</p>
                </div>
              ))}
            </div>

            {/* Sidebar: Formación Continua */}
            <aside className="lg:w-80 shrink-0 bg-gradient-to-b from-brand-surface to-brand-panel border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_24px_48px_-24px_rgba(0,0,0,0.8)] rounded-2xl p-8 h-fit lg:sticky lg:top-32">
              <h4 className="text-lg font-bold text-brand-text mb-6 flex items-center gap-2 border-b border-white/10 pb-4">
                 <Award className="w-5 h-5 text-brand-orange" /> Certificaciones
              </h4>
              <ul className="space-y-4 font-mono text-sm text-brand-text/90 leading-relaxed">
                {CERTIFICATIONS.map((cert) => (
                  <li key={cert} className="flex items-start gap-2">
                    <span className="text-brand-cyan shrink-0" aria-hidden="true">→</span>
                    <span>{cert}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 pt-6 border-t border-white/10">
                <h4 className="text-sm font-bold text-white/50 mb-4 uppercase tracking-widest font-mono flex items-center gap-2">
                  <Terminal className="w-4 h-4" /> Stack Técnico
                </h4>
                <div className="flex flex-wrap gap-2 text-xs font-mono">
                  {SKILLS.map((skill) => (
                    <span key={skill.name} className="bg-white/5 text-brand-text px-2 py-1 rounded border border-white/10 hover:border-brand-cyan/50 transition-colors">{skill.name}</span>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </section>

        {/* 2. HABILIDADES: teclado 3D */}
        <section id="habilidades" className="mb-24 scroll-mt-28 relative">
          <SectionHeader n="02" title="Habilidades" />
          <Suspense fallback={<div className="min-h-[560px] sm:min-h-[520px]" aria-hidden="true" />}>
            <SkillsKeyboard />
          </Suspense>
        </section>

        {/* 3. PROYECTOS */}
        <section id="proyectos" className="mb-24 scroll-mt-28 relative">
          <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-1/3 w-[460px] h-[460px] rounded-full bg-brand-orange/[0.07] blur-[110px]" />
          <SectionHeader n="03" title="Proyectos Destacados" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {PROJECTS.map((project) => (
              <article key={project.title} className="bg-gradient-to-b from-brand-surface to-brand-panel border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_24px_48px_-24px_rgba(0,0,0,0.8)] p-8 flex flex-col rounded-2xl hover:border-brand-orange/40 hover:-translate-y-1 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_30px_60px_-24px_rgba(255,90,18,0.25)] transition-all duration-300 group cursor-default relative overflow-hidden">
                <div className={`absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r ${project.accent.bar} to-transparent opacity-50 group-hover:opacity-100 transition-opacity`} />
                {"mockup" in project && project.mockup && (
                  <div className="mb-6 -mx-2">
                    <DeviceMockup {...project.mockup} />
                  </div>
                )}
                <div className="inline-block bg-white/5 px-3 py-1 text-[10px] font-mono text-brand-cyan uppercase tracking-widest mb-4 w-fit font-bold border border-white/10 rounded">{project.tag}</div>
                <h3 className={`text-2xl font-bold text-brand-text mb-4 transition-colors ${project.accent.title}`}>{project.title}</h3>
                <dl className="text-brand-muted/80 flex-1 mb-6 text-sm space-y-4">
                  {([["El Problema", project.problem], ["La Solución", project.solution], ["El Resultado", project.result]] as const).map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-white/60 mb-1">{label}:</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="flex flex-wrap gap-2 text-xs font-mono font-bold text-white/50 pt-4 border-t border-white/5">
                  {project.stack.map((tech, i) => (
                    <span key={tech} className="contents">
                      {i > 0 && <span aria-hidden="true">|</span>}
                      <span className="text-brand-text">{tech}</span>
                    </span>
                  ))}
                </div>
                {"href" in project && project.href && (
                  <a href={project.href} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 font-mono text-xs font-bold text-brand-cyan hover:text-brand-orange transition-colors w-fit">
                    Ver chentesolutions.com <ChevronRight className="w-3 h-3" aria-hidden="true" />
                  </a>
                )}
              </article>
            ))}
          </div>
        </section>

        {/* 4. DEMOS EN VIVO */}
        <section id="terminal" className="mb-24 scroll-mt-28 relative">
          <SectionHeader n="04" title="Pregúntale a mi terminal" />
          <div aria-hidden="true" className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-24 w-[520px] max-w-full h-[300px] rounded-full bg-brand-orange/[0.08] blur-[100px]" />
          <div className="relative max-w-3xl">
            <TerminalWindow />
          </div>
        </section>

        <section id="demos" className="mb-24 scroll-mt-28">
          <SectionHeader n="05" title="Demos en vivo" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <button
              onClick={() => onNavigate("calculator")}
              className="text-left bg-gradient-to-b from-brand-surface to-brand-panel border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_24px_48px_-24px_rgba(0,0,0,0.8)] p-6 rounded-2xl hover:border-brand-orange/40 hover:-translate-y-1 transition-all duration-300 group relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-brand-orange/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative z-10 mb-5 -mx-1">
                <DeviceMockup laptop="/mockups/calculadora_laptop.webp" phone="/mockups/calculadora_cel.webp" alt="La calculadora universitaria vista en laptop y en celular" />
              </div>
              <h3 className="text-xl font-bold text-brand-text mb-2 group-hover:text-brand-orange transition-colors relative z-10">🎓 Calculadora Universitaria</h3>
              <p className="text-brand-muted/70 text-sm leading-relaxed mb-8 relative z-10">
                Calcula tu promedio final según la fórmula de 7 universidades del Perú y te dice cuánto necesitas para aprobar.
              </p>
              <div className="font-mono text-xs font-bold text-brand-cyan flex items-center gap-2 relative z-10">
                Abrir demo <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>

            {EXTRA_DEMOS.map((demo) => (
              <a
                key={demo.title}
                href={demo.href}
                target="_blank"
                rel="noreferrer"
                className="text-left bg-gradient-to-b from-brand-surface to-brand-panel border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_24px_48px_-24px_rgba(0,0,0,0.8)] p-6 rounded-2xl hover:border-brand-cyan/40 hover:-translate-y-1 transition-all duration-300 group relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-b from-brand-cyan/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="text-3xl mb-4 group-hover:-translate-y-1 transition-transform relative z-10" aria-hidden="true">{demo.emoji}</div>
                <h3 className="text-xl font-bold text-brand-text mb-2 group-hover:text-brand-cyan transition-colors relative z-10">{demo.title}</h3>
                <p className="text-brand-muted/70 text-sm leading-relaxed mb-8 relative z-10">{demo.text}</p>
                <div className="font-mono text-xs font-bold text-brand-cyan flex items-center gap-2 relative z-10">
                  {demo.cta} <ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* 5. CONTACTO Y DESPEDIDA */}
        <section id="contacto" className="py-16 text-center flex flex-col items-center scroll-mt-28 relative">
          <div aria-hidden="true" className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-0 w-[600px] max-w-full h-[360px] rounded-full bg-brand-orange/[0.08] blur-[110px]" />
          <span className="font-mono text-brand-orange font-bold text-xl mb-4 relative">06.</span>
          <h2 className="text-4xl md:text-6xl font-bold text-brand-text mb-6 tracking-tight">¿Trabajamos <br className="hidden md:block"/> juntos?</h2>
          <p className="text-lg text-brand-muted/80 mb-12 max-w-2xl">
            Si buscas a alguien para tu equipo o necesitas ordenar datos, soporte informático, automatizar tareas o una web para tu negocio, escríbeme. Respondo por correo o WhatsApp.
          </p>
          <div className="flex flex-col sm:flex-row sm:flex-wrap justify-center gap-4 w-full sm:w-auto relative z-20">
            <a
              href="mailto:jesuscelisarias@gmail.com"
              className="bg-brand-orange hover:bg-[#ff7a3d] text-brand-bg font-mono font-bold py-4 px-10 rounded-xl transition-all tracking-widest uppercase text-sm flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(255,90,18,0.3)] hover:shadow-[0_0_30px_rgba(255,90,18,0.5)] transform hover:-translate-y-0.5"
            >
              <Mail className="w-5 h-5" />
              <span>Correo</span>
            </a>

            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noreferrer"
              className="bg-[#25D366] hover:bg-[#3ee07d] text-brand-bg font-mono font-bold py-4 px-10 rounded-xl transition-all tracking-widest uppercase text-sm flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(37,211,102,0.3)] hover:shadow-[0_0_30px_rgba(37,211,102,0.5)] transform hover:-translate-y-0.5"
            >
              <WhatsAppIcon />
              <span>WhatsApp</span>
            </a>

            <a
              href="https://www.linkedin.com/in/vicente-celis-datascience"
              target="_blank"
              rel="noreferrer"
              className="bg-[#0A66C2] hover:bg-[#1877d6] text-white font-mono font-bold py-4 px-10 rounded-xl transition-all tracking-widest uppercase text-sm flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(10,102,194,0.3)] hover:shadow-[0_0_30px_rgba(10,102,194,0.5)] transform hover:-translate-y-0.5"
            >
              <Linkedin className="w-5 h-5" aria-hidden="true" />
              <span>LinkedIn</span>
            </a>

            <a
              href="https://www.instagram.com/chenteia"
              target="_blank"
              rel="noreferrer"
              className="bg-white/5 border border-white/10 hover:border-white/30 text-white font-mono font-bold py-4 px-10 rounded-xl transition-all uppercase text-sm tracking-widest backdrop-blur-sm flex items-center justify-center gap-3 transform hover:-translate-y-0.5"
            >
              <InstagramIcon />
              <span>Instagram</span>
            </a>
          </div>
        </section>

      </div>
    </div>
  );
}
