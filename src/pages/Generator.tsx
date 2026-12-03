import { FormEvent, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import SiteNav from "@/components/SiteNav";
import BriefDocument from "@/components/BriefDocument";
import { usePageTitle } from "@/hooks/usePageTitle";
import {
  Brief,
  BriefInput,
  CHANNEL_OPTIONS,
  ChannelId,
  PRODUCT_TYPE_OPTIONS,
  ProductType,
  briefToMarkdown,
  buildBrief,
  fmt,
} from "@/lib/brief";

interface FormState {
  product: string;
  origin: string;
  market: string;
  purpose: string;
  preparedFor: string;
  version: string;
  farmPrice: string;
  cost: string;
  fob: string;
  unit: string;
  productType: ProductType;
  channels: ChannelId[];
}

const INITIAL: FormState = {
  product: "",
  origin: "",
  market: "",
  purpose: "",
  preparedFor: "",
  version: "V1",
  farmPrice: "8.50",
  cost: "6.10",
  fob: "14.00",
  unit: "caja",
  productType: "fresh-produce",
  channels: ["nordic-premium", "german-bio"],
};

const EXAMPLE: FormState = {
  ...INITIAL,
  product: "Banano Premium",
  origin: "Ecuador",
  market: "Europa Nórdica",
  purpose: "Exploración de viabilidad de exportación hacia canales premium europeos en 2027",
  channels: ["nordic-premium", "german-bio", "nordic-coop", "hub-rotterdam"],
};

const num = (s: string) => {
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : NaN;
};

function toInput(f: FormState): BriefInput | string {
  if (!f.product.trim()) return "Indica el producto o categoría.";
  if (!f.market.trim()) return "Indica el mercado objetivo.";
  if (f.channels.length === 0) return "Selecciona al menos un canal de mercado.";
  const farmPrice = num(f.farmPrice);
  const cost = num(f.cost);
  const fob = num(f.fob);
  if ([farmPrice, cost, fob].some((n) => Number.isNaN(n) || n < 0))
    return "Revisa los parámetros económicos: deben ser números positivos.";
  return {
    product: f.product.trim(),
    origin: f.origin.trim(),
    market: f.market.trim(),
    purpose: f.purpose.trim(),
    preparedFor: f.preparedFor.trim(),
    version: f.version.trim() || "V1",
    farmPrice,
    cost,
    fob,
    unit: f.unit.trim() || "unidad",
    productType: f.productType,
    // keep the canonical channel order regardless of click order
    channels: CHANNEL_OPTIONS.map((c) => c.id).filter((id) => f.channels.includes(id)),
  };
}

const Generator = () => {
  usePageTitle("Generador Nota de Avance · TACTIK AI");
  const [form, setForm] = useState<FormState>(INITIAL);
  const [brief, setBrief] = useState<Brief | null>(null);
  const [generatedFrom, setGeneratedFrom] = useState<FormState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const outputRef = useRef<HTMLElement>(null);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }));

  const toggleChannel = (id: ChannelId) =>
    setForm((f) => ({
      ...f,
      channels: f.channels.includes(id) ? f.channels.filter((c) => c !== id) : [...f.channels, id],
    }));

  const margin = num(form.farmPrice) - num(form.cost);
  const marginOk = Number.isFinite(margin) && margin > 0;
  const stale = useMemo(
    () => brief !== null && generatedFrom !== null && JSON.stringify(generatedFrom) !== JSON.stringify(form),
    [brief, generatedFrom, form],
  );

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const result = toInput(form);
    if (typeof result === "string") {
      setError(result);
      return;
    }
    setError(null);
    setBrief(buildBrief(result));
    setGeneratedFrom(form);
    requestAnimationFrame(() => {
      const panel = outputRef.current;
      if (!panel) return;
      panel.scrollTop = 0;
      if (window.matchMedia("(max-width: 860px)").matches) panel.scrollIntoView({ behavior: "smooth" });
    });
  };

  const copyMarkdown = async () => {
    if (!brief) return;
    try {
      await navigator.clipboard.writeText(briefToMarkdown(brief));
      toast.success("Nota copiada como Markdown");
    } catch {
      toast.error("No se pudo copiar. Usa Descargar .md");
    }
  };

  const downloadMarkdown = () => {
    if (!brief) return;
    const blob = new Blob([briefToMarkdown(brief)], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const slug = `${brief.input.product}-${brief.input.market}`
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    a.href = url;
    a.download = `nota-de-avance-${slug || "tactik"}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="tactik-root">
      <SiteNav context="Generador · Nota de Avance" />

      <div className="app">
        <aside className="input-panel">
          <form onSubmit={onSubmit} noValidate>
            <div className="panel-header">
              <h2>Nueva Nota de Avance</h2>
              <p>Completa los campos y genera un brief de inteligencia comercial estructurado.</p>
              <p className="form-hint">
                ¿Primera vez?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setForm(EXAMPLE);
                    setError(null);
                  }}
                  style={{ color: "var(--tk-accent)", background: "none", border: 0, cursor: "pointer", padding: 0 }}
                >
                  Cargar ejemplo (banano, Ecuador → Europa)
                </button>
              </p>
            </div>

            <div className="form-section">
              <div className="form-section-label">01 · Proyecto</div>
              <div className="field">
                <label htmlFor="product">
                  Producto o Categoría<span className="field-required">*</span>
                </label>
                <input
                  id="product"
                  type="text"
                  value={form.product}
                  onChange={(e) => set("product", e.target.value)}
                  placeholder="ej. Banano Premium, Cacao, Café Especial"
                />
              </div>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="origin">País de Origen</label>
                  <input
                    id="origin"
                    type="text"
                    value={form.origin}
                    onChange={(e) => set("origin", e.target.value)}
                    placeholder="ej. Ecuador"
                  />
                </div>
                <div className="field">
                  <label htmlFor="market">
                    Mercado Objetivo<span className="field-required">*</span>
                  </label>
                  <input
                    id="market"
                    type="text"
                    value={form.market}
                    onChange={(e) => set("market", e.target.value)}
                    placeholder="ej. Europa Nórdica"
                  />
                </div>
              </div>
              <div className="field">
                <label htmlFor="purpose">Propósito del Análisis</label>
                <textarea
                  id="purpose"
                  value={form.purpose}
                  onChange={(e) => set("purpose", e.target.value)}
                  placeholder="ej. Exploración de viabilidad de exportación hacia canales premium europeos en 2027"
                />
              </div>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="prep-for">Preparado para</label>
                  <input
                    id="prep-for"
                    type="text"
                    value={form.preparedFor}
                    onChange={(e) => set("preparedFor", e.target.value)}
                    placeholder="ej. Isabel M."
                  />
                </div>
                <div className="field">
                  <label htmlFor="version">Versión</label>
                  <input
                    id="version"
                    type="text"
                    value={form.version}
                    onChange={(e) => set("version", e.target.value)}
                    placeholder="V1"
                  />
                </div>
              </div>
            </div>

            <div className="form-section">
              <div className="form-section-label">02 · Referencial Económico</div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label style={{ marginBottom: 8 }}>Parámetros por unidad (USD)</label>
                <div className="econ-grid">
                  <div className="econ-row">
                    <label className="econ-label" htmlFor="farm-price">
                      Precio finca / compra
                    </label>
                    <input
                      className="econ-input"
                      id="farm-price"
                      type="number"
                      step="0.01"
                      min="0"
                      value={form.farmPrice}
                      onChange={(e) => set("farmPrice", e.target.value)}
                    />
                  </div>
                  <div className="econ-row">
                    <label className="econ-label" htmlFor="cost">
                      Costo unitario total
                    </label>
                    <input
                      className="econ-input"
                      id="cost"
                      type="number"
                      step="0.01"
                      min="0"
                      value={form.cost}
                      onChange={(e) => set("cost", e.target.value)}
                    />
                  </div>
                  <div className="econ-row econ-row-computed">
                    <span className="econ-label">Margen bruto (calculado)</span>
                    <span
                      className="econ-computed-value"
                      style={{ color: marginOk ? "var(--tk-accent)" : "var(--tk-negative)" }}
                    >
                      {Number.isFinite(margin) ? fmt(margin) : "—"}
                    </span>
                  </div>
                  <div className="econ-row">
                    <label className="econ-label" htmlFor="fob">
                      FOB defensa propuesto
                    </label>
                    <input
                      className="econ-input"
                      id="fob"
                      type="number"
                      step="0.01"
                      min="0"
                      value={form.fob}
                      onChange={(e) => set("fob", e.target.value)}
                    />
                  </div>
                  <div className="econ-row">
                    <label className="econ-label" htmlFor="unit">
                      Unidad de medida
                    </label>
                    <input
                      className="econ-input"
                      id="unit"
                      type="text"
                      value={form.unit}
                      onChange={(e) => set("unit", e.target.value)}
                      placeholder="caja / kg / lb"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="form-section">
              <div className="form-section-label">03 · Canales de Mercado (Europa)</div>
              <div className="channel-list">
                {CHANNEL_OPTIONS.map((c) => (
                  <label className="channel-option" key={c.id}>
                    <input
                      type="checkbox"
                      checked={form.channels.includes(c.id)}
                      onChange={() => toggleChannel(c.id)}
                    />
                    <div className="channel-option-text">
                      <div className="channel-option-name">{c.name}</div>
                      <div className="channel-option-desc">{c.desc}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="form-section">
              <div className="form-section-label">04 · Categoría de Riesgo</div>
              <div className="field">
                <label htmlFor="product-type">Tipo de Producto</label>
                <select
                  id="product-type"
                  value={form.productType}
                  onChange={(e) => set("productType", e.target.value as ProductType)}
                >
                  {PRODUCT_TYPE_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="generate-wrap">
              <button type="submit" className="btn-generate">
                {brief ? "Regenerar Nota de Avance →" : "Generar Nota de Avance →"}
              </button>
              {error && (
                <p className="field-error" role="alert">
                  {error}
                </p>
              )}
            </div>
          </form>
        </aside>

        <main className="output-panel" ref={outputRef} aria-live="polite">
          {brief ? (
            <>
              {stale && (
                <div className="stale-note">
                  Cambiaste datos del formulario. Presiona <strong>Regenerar</strong> para actualizar la nota.
                </div>
              )}
              <div className="doc-actions">
                <button type="button" className="btn-action" onClick={copyMarkdown}>
                  Copiar Markdown
                </button>
                <button type="button" className="btn-action" onClick={downloadMarkdown}>
                  Descargar .md
                </button>
                <button type="button" className="btn-action" onClick={() => window.print()}>
                  Imprimir / PDF
                </button>
              </div>
              <BriefDocument brief={brief} />
            </>
          ) : (
            <div className="output-placeholder">
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                <rect x="8" y="6" width="32" height="38" rx="2" stroke="#8a7f72" strokeWidth="2" />
                <rect x="14" y="14" width="20" height="2" rx="1" fill="#8a7f72" />
                <rect x="14" y="20" width="16" height="2" rx="1" fill="#8a7f72" />
                <rect x="14" y="26" width="20" height="2" rx="1" fill="#8a7f72" />
                <rect x="14" y="32" width="12" height="2" rx="1" fill="#8a7f72" />
                <rect x="8" y="6" width="32" height="10" rx="2" fill="#8a7f72" opacity="0.3" />
              </svg>
              <p>
                Completa el formulario y presiona
                <br />
                <strong>Generar Nota de Avance</strong>
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Generator;
