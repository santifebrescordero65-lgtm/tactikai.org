import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import { usePageTitle } from "@/hooks/usePageTitle";

const ArrowIcon = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PILLARS = [
  {
    name: "Protocolo Paralelo Ciego",
    desc: "Dos motores de IA procesan la misma consulta en simultáneo. Los resultados se auditan post-facto para consistencia.",
    icon: <path d="M2 12h12M4 9h8M6 6h4M8 3v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />,
  },
  {
    name: "Formato Nota de Avance",
    desc: "Brief estructurado en 8 secciones: ejecutivo, económico, canales, riesgos, validaciones, mensaje clave.",
    icon: (
      <>
        <rect x="2" y="4" width="12" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M5 4V3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1" stroke="currentColor" strokeWidth="1.5" />
        <path d="M5 8h6M5 11h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </>
    ),
  },
  {
    name: "Listo en Minutos",
    desc: "Ingresa el producto, el mercado y los parámetros económicos. TACTIK genera el documento completo en segundos.",
    icon: (
      <>
        <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" />
        <path d="M8 5v3l2 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
];

const Index = () => {
  usePageTitle("TACTIK AI · Inteligencia comercial accionable");
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" });
  }, [hash]);

  return (
    <div className="tactik-root">
      <SiteNav />

      <section className="hero">
        <div className="hero-eyebrow">
          <span className="hero-eyebrow-line" />
          Inteligencia Comercial Accionable
        </div>
        <h1 className="hero-title">
          De datos de mercado
          <br />a <em>decisiones de negocio</em>
        </h1>
        <p className="hero-sub">
          TACTIK AI transforma información de mercado dispersa en briefings estructurados, listos para actuar. Sin
          análisis genérico. Sin páginas de relleno.
        </p>
        <div className="hero-cta">
          <Link to="/generador" className="btn-primary">
            Generar Nota de Avance <ArrowIcon />
          </Link>
          <a href="#en-campo" className="btn-secondary">
            Ver casos de uso
          </a>
        </div>
      </section>

      <hr className="section-divider" />

      <section className="what-section">
        <div className="section-label">Qué es TACTIK AI</div>
        <h2 className="section-title">
          Inteligencia estructurada,
          <br />
          no páginas de texto
        </h2>
        <p className="section-body">
          TACTIK AI orquesta múltiples motores de inteligencia artificial sobre una misma consulta y sintetiza el
          resultado en formatos de acción: notas de avance, matrices de riesgo, tablas comparativas, señales de
          viabilidad. El output está diseñado para ser leído en 5 minutos y usado en la siguiente reunión.
        </p>
        <div className="pillars">
          {PILLARS.map((p) => (
            <div className="pillar" key={p.name}>
              <div className="pillar-icon">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  {p.icon}
                </svg>
              </div>
              <div className="pillar-name">{p.name}</div>
              <div className="pillar-desc">{p.desc}</div>
            </div>
          ))}
        </div>
      </section>

      <hr className="section-divider" />

      <section className="field-section" id="en-campo">
        <div className="section-label">En el Campo · Field Notebooks</div>
        <h2 className="section-title">Casos de uso reales</h2>
        <div className="case-cards">
          <Link to="/generador" className="case-card">
            <div className="case-card-band" />
            <div className="case-card-inner">
              <div className="case-domain">Inteligencia Comercial</div>
              <div className="case-title">Piloto Exportación Agrícola, Ecuador → Europa</div>
              <div className="case-desc">
                Exploración de viabilidad para exportación de producto premium hacia canales europeos en 2027. Análisis
                de 4 canales, referencial económico y matriz de riesgos.
              </div>
              <div className="case-tags">
                {["FOB Defensivo", "Canales Premium", "Matriz de Riesgo", "Nota de Avance"].map((t) => (
                  <span className="case-tag" key={t}>
                    {t}
                  </span>
                ))}
              </div>
              <div className="case-cta">
                Generar tu propia nota <span className="case-cta-arrow">→</span>
              </div>
            </div>
          </Link>

          <div className="case-card" style={{ cursor: "default" }}>
            <div className="case-card-band" style={{ background: "linear-gradient(90deg,#4a6b53,#3fa36a)" }} />
            <div className="case-card-inner">
              <div className="case-domain">Análisis Institucional · EXP-002</div>
              <div className="case-title">The Altman Probe — Field Notebook Vol. 002</div>
              <div className="case-desc">
                Comparación paralela ciega: TACTIK AI vs. Claude Opus 4.7. Sam Altman como sujeto de análisis. 10
                preguntas de caracterización institucional. Puntaje Freire y auditoría Backflow.
              </div>
              <div className="case-tags">
                {["Protocolo Paralelo", "Freire Score", "Backflow Audit", "Field Notebook"].map((t) => (
                  <span className="case-tag" key={t}>
                    {t}
                  </span>
                ))}
              </div>
              <div className="case-cta" style={{ color: "var(--tk-fg-dim)" }}>
                Próximamente
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="generator-cta-wrap">
        <div className="generator-cta">
          <div className="generator-cta-band" />
          <div className="generator-cta-inner">
            <div className="generator-cta-text">
              <h3>
                ¿Tienes un producto y un mercado?
                <br />
                Genera tu Nota de Avance ahora.
              </h3>
              <p>
                Ingresa el producto, el origen, el mercado objetivo y los parámetros económicos. TACTIK genera el brief
                completo en segundos.
              </p>
            </div>
            <Link to="/generador" className="btn-primary" style={{ whiteSpace: "nowrap", flexShrink: 0 }}>
              Ir al Generador →
            </Link>
          </div>
        </div>
      </div>

      <SiteFooter />
    </div>
  );
};

export default Index;
