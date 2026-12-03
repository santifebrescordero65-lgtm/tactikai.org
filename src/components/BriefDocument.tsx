import { Brief, RISK_LABEL, fmt, narrative, plural, signalLabel } from "@/lib/brief";

const Section = ({ n, title, children }: { n: number; title: string; children: React.ReactNode }) => (
  <div className="doc-section">
    <div className="doc-section-num">Sección {n}</div>
    <div className="doc-section-title">{title}</div>
    {children}
  </div>
);

const Paragraphs = ({ items }: { items: string[] }) => (
  <>
    {items.map((p, i) => (
      <p className="doc-body-text" key={i}>
        {p}
      </p>
    ))}
  </>
);

const BriefDocument = ({ brief }: { brief: Brief }) => {
  const { input: i } = brief;
  const t = narrative(brief);
  const u = i.unit;

  return (
    <article className="nota-doc">
      <header className="doc-cover">
        <div className="doc-cover-eyebrow">Nota de Avance · Inteligencia Comercial</div>
        <h1 className="doc-cover-title">
          {i.product}
          <br />
          {i.origin ? `${i.origin} → ${i.market}` : `→ ${i.market}`}
        </h1>
        <div className="doc-meta-grid">
          <div>
            <div className="doc-meta-key">Preparado Para</div>
            <div className="doc-meta-val">{i.preparedFor || "—"}</div>
          </div>
          <div>
            <div className="doc-meta-key">Fecha</div>
            <div className="doc-meta-val">{brief.dateLabel}</div>
          </div>
          <div>
            <div className="doc-meta-key">Versión</div>
            <div className="doc-meta-val">{i.version} · Uso Interno</div>
          </div>
          <div>
            <div className="doc-meta-key">Canales Evaluados</div>
            <div className="doc-meta-val">{plural(brief.channels.length, "canal", "canales")}</div>
          </div>
        </div>
        <div className={`doc-signal doc-signal-${brief.signal}`}>Señal preliminar · {signalLabel(brief)}</div>
        <div className="doc-cover-footer">
          <span>{i.purpose ? `Propósito: ${i.purpose}` : "Propósito: exploración de viabilidad de exportación"}</span>
          <span className="doc-tactik-badge">TACTIK AI</span>
        </div>
      </header>

      <div className="doc-body">
        <Section n={1} title="Resumen Ejecutivo">
          <Paragraphs items={t.summary} />
        </Section>

        <Section n={2} title="Referencial Económico">
          <div style={{ overflowX: "auto" }}>
            <table className="econ-table">
              <thead>
                <tr>
                  <th>Concepto</th>
                  <th>Referencia (USD/{u})</th>
                  <th>Nota</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Precio finca / compra</td>
                  <td>{fmt(i.farmPrice)}</td>
                  <td>Precio de referencia en origen</td>
                </tr>
                <tr>
                  <td>Costo unitario total (producción / proceso)</td>
                  <td>{fmt(i.cost)}</td>
                  <td>Incluye empaque, mano de obra, indirectos</td>
                </tr>
                <tr className="total-row">
                  <td>Margen bruto estimado</td>
                  <td>{fmt(brief.margin)}</td>
                  <td>{brief.marginPct}% sobre FOB</td>
                </tr>
                <tr>
                  <td>FOB defensa propuesto</td>
                  <td>{fmt(i.fob)}</td>
                  <td>Precio mínimo de salida para proteger margen</td>
                </tr>
                <tr>
                  <td>Diferencial FOB − compra</td>
                  <td>{fmt(brief.exportSpread)}</td>
                  <td>Disponible para flete, overhead y utilidad</td>
                </tr>
                <tr>
                  <td>Flete estimado (a confirmar)</td>
                  <td>Por confirmar</td>
                  <td>Cotizar con naviera / consolidador</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Section>

        <Section n={3} title="Alcance del Análisis">
          <Paragraphs items={t.scope} />
        </Section>

        <Section n={4} title="Canales de Mercado">
          <div className="channel-cards">
            {brief.channels.map((c) => (
              <div className="channel-card" key={c.id}>
                <div className="channel-card-header">
                  <span className="channel-card-name">{c.name}</span>
                  <span className="channel-card-tag">{c.tag}</span>
                </div>
                <div className="channel-card-body">
                  <div>
                    <div className="channel-field-label">Lectura Preliminar</div>
                    <div className="channel-field-value">{c.reading}</div>
                  </div>
                  <div>
                    <div className="channel-field-label">Condición para Avanzar</div>
                    <div className="channel-field-value">{c.condition}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section n={5} title="Lectura Preliminar de Precio">
          <Paragraphs items={t.price} />
        </Section>

        <Section n={6} title="Tabla de Riesgos">
          <div style={{ overflowX: "auto" }}>
            <table className="risk-table">
              <thead>
                <tr>
                  <th>Nivel</th>
                  <th>Riesgo</th>
                  <th>Por Qué Importa</th>
                  <th>Tratamiento</th>
                </tr>
              </thead>
              <tbody>
                {brief.risks.map((r) => (
                  <tr key={r.risk}>
                    <td>
                      <span className={`risk-label risk-${r.level}`}>{RISK_LABEL[r.level]}</span>
                    </td>
                    <td>{r.risk}</td>
                    <td>{r.why}</td>
                    <td>{r.treatment}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <Section n={7} title="Validaciones Pendientes">
          <ul className="validation-list">
            {brief.validations.map((v) => (
              <li className="validation-item" key={v}>
                <div className="validation-box" />
                <span>{v}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section n={8} title="Mensaje Clave">
          <div className="key-message">
            <div className="key-message-label">Lectura TACTIK AI</div>
            {t.keyMessage}
          </div>
        </Section>
      </div>

      <footer className="doc-footer">
        <span>Documento de uso interno · No distribuir sin autorización</span>
        <div className="doc-footer-tactik">
          <span>Generado con</span>
          <span className="doc-footer-badge">TACTIK AI</span>
          <span>· tactikai.org · {brief.dateLabel}</span>
        </div>
      </footer>
    </article>
  );
};

export default BriefDocument;
