// TACTIK AI — Nota de Avance brief model.
// Pure functions: take the form input, return a structured brief that the
// page renders and that can be exported as Markdown.

export type ProductType =
  | "fresh-produce"
  | "processed-food"
  | "commodity-agri"
  | "textile"
  | "industrial";

export type ChannelId =
  | "nordic-premium"
  | "german-bio"
  | "nordic-coop"
  | "hub-rotterdam"
  | "uk-premium"
  | "french-premium";

export type RiskLevel = "high" | "med" | "low";

export interface BriefInput {
  product: string;
  origin: string;
  market: string;
  purpose: string;
  preparedFor: string;
  version: string;
  farmPrice: number;
  cost: number;
  fob: number;
  unit: string;
  productType: ProductType;
  channels: ChannelId[];
}

export interface ChannelReading {
  id: ChannelId;
  name: string;
  tag: string;
  reading: string;
  condition: string;
}

export interface RiskRow {
  level: RiskLevel;
  risk: string;
  why: string;
  treatment: string;
}

export type Signal = "advance" | "stop";
export type StopReason = "margin" | "fob-below-purchase" | null;

export interface Brief {
  input: BriefInput;
  dateLabel: string;
  margin: number;
  marginPct: string;
  signal: Signal;
  stopReason: StopReason;
  /** FOB minus purchase price: what is left to pay freight, export overhead and profit. */
  exportSpread: number;
  originLabel: string;
  channels: ChannelReading[];
  risks: RiskRow[];
  validations: string[];
}

export const CHANNEL_OPTIONS: { id: ChannelId; name: string; desc: string }[] = [
  { id: "nordic-premium", name: "Premium Nórdico", desc: "Retailers premium: RIMI, ICA Kvantum, Netto Organic" },
  { id: "german-bio", name: "Bio Alemán", desc: "EDEKA Bio, Rewe Bio, Basic AG" },
  { id: "nordic-coop", name: "Cooperativa Nórdica", desc: "COOP Nordic, Favrskov, contratos marco" },
  { id: "hub-rotterdam", name: "Hub Europa Occidental", desc: "Importadores consolidadores, Rotterdam / Amberes" },
  { id: "uk-premium", name: "Premium Reino Unido", desc: "Waitrose, M&S Food, Ocado Organic" },
  { id: "french-premium", name: "Premium Francés", desc: "Carrefour Bio, Monoprix Bio, La Vie Claire" },
];

export const PRODUCT_TYPE_OPTIONS: { id: ProductType; label: string }[] = [
  { id: "fresh-produce", label: "Producto fresco / perecedero" },
  { id: "processed-food", label: "Alimento procesado / empacado" },
  { id: "commodity-agri", label: "Commodity agrícola (seco / no perecedero)" },
];
// "textile" and "industrial" keep their risk/validation templates below, but are not
// offered yet: every channel above is a food / organic-retail channel, so a brief for
// those categories would point exporters at the wrong buyers. Re-add them here once
// they have their own channel set.

export const fmt = (n: number) => (n < 0 ? "-$" : "$") + Math.abs(n).toFixed(2);

type ChannelCtx = { product: string; fob: number; unit: string };

const CHANNEL_TEMPLATES: Record<ChannelId, (p: ChannelCtx) => Omit<ChannelReading, "id">> = {
  "nordic-premium": (p) => ({
    name: "Canal Premium Nórdico",
    tag: "Alta Exigencia",
    reading: `Los retailers premium nórdicos (RIMI, ICA Kvantum, Netto Organic) muestran demanda creciente en el segmento ${p.product} de trazabilidad verificada. Ticket de entrada elevado; requiere certificación orgánica activa y propuesta de etiquetado en idiomas locales.`,
    condition: `Presentar certificado orgánico vigente + propuesta de trazabilidad finca-a-anaquel. Volumen mínimo estimado: 2 contenedores por envío. No avanzar sin confirmación de precio FOB por el importador.`,
  }),
  "german-bio": (p) => ({
    name: "Canal Bio Alemán",
    tag: "Alta Competencia",
    reading: `El mercado bio alemán (EDEKA Bio, Rewe Bio, Basic AG) es el mayor de Europa para ${p.product} orgánico. Alta competencia proveniente de Perú y Colombia con certificaciones Fairtrade consolidadas. Margen de entrada solo si se diferencia en trazabilidad o se compite en precio.`,
    condition: `Requiere certificación Fairtrade o SPP activa. Validar precio FOB vs. fuentes peruanas ya establecidas. Consultar con un broker alemán antes de formalizar oferta.`,
  }),
  "nordic-coop": (p) => ({
    name: "Cooperativa Nórdica",
    tag: "Acceso Largo",
    reading: `Cooperativas de distribución (COOP Nordic, Favrskov) operan con contratos marco anuales para ${p.product}. Proceso de entrada más largo (6–9 meses), pero contratos más estables y predecibles. Precio FOB negociado con margen fijo.`,
    condition: `Proceso de licitación formal. Recomendado como canal secundario de consolidación, no de entrada inmediata. Contactar área de sourcing al menos 10 meses antes del inicio de temporada objetivo.`,
  }),
  "hub-rotterdam": (p) => ({
    name: "Hub Europa Occidental",
    tag: "Volumen / Margen Bajo",
    reading: `Importadores consolidadores en Rotterdam/Amberes procesan ${p.product} para redistribución a múltiples mercados europeos. FOB competitivo, volumen alto, márgenes reducidos. Válido como canal de aprendizaje o para absorber volumen excedente.`,
    condition: `Solo rentable si el costo total de exportación se puede mantener bajo ${fmt(p.fob * 0.85)}/${p.unit}. Requiere confirmación de flete real y overhead exportador antes de cualquier oferta formal.`,
  }),
  "uk-premium": (p) => ({
    name: "Premium Reino Unido",
    tag: "Post-Brexit",
    reading: `Los canales premium del Reino Unido (Waitrose, M&S Food, Ocado Organic) mantienen demanda estable en ${p.product} de origen certificado. Post-Brexit implica aranceles adicionales y requisitos de etiquetado específicos para UK.`,
    condition: `Verificar aranceles UK Global Tariff vigentes para la categoría del producto. Requiere socio logístico con experiencia en aduana post-Brexit. Evaluar si el margen en ${fmt(p.fob)}/${p.unit} absorbe el costo arancelario adicional.`,
  }),
  "french-premium": (p) => ({
    name: "Canal Premium Francés",
    tag: "Exige Certificación",
    reading: `Carrefour Bio, Monoprix Bio y La Vie Claire requieren proveedores con certificación AB (Agriculture Biologique) o equivalente reconocida en Francia para ${p.product}. Canal con buen precio pero requerimientos documentales altos.`,
    condition: `Confirmar reconocimiento de la certificación orgánica del exportador bajo estándar AB francés. Evaluar necesidad de auditoría de proveedor in-situ antes de primer pedido.`,
  }),
};

const FOB_VOLATILITY: RiskRow = {
  level: "med",
  risk: "Volatilidad de precio FOB",
  why: "El precio de referencia en mercado europeo puede variar por estacionalidad, entrada de competidores o cambios en demanda retail.",
  treatment: "Establecer FOB defensivo con margen de seguridad. No firmar contrato sin confirmación de precio por el importador.",
};

const RISK_TEMPLATES: Record<ProductType, RiskRow[]> = {
  "fresh-produce": [
    { level: "high", risk: "Restricciones fitosanitarias", why: "La UE mantiene inspecciones de calidad en puertos de entrada para productos frescos. Un rechazo afecta reputación y genera costo logístico total.", treatment: "Certificar pre-embarque con la autoridad fitosanitaria de origen (p. ej. AGROCALIDAD en Ecuador). Activar protocolo de trazabilidad en finca. Revisar lista de plagas cuarentenarias europeas para la categoría." },
    { level: "high", risk: "Cadena de frío / logística", why: "La interrupción de la cadena de frío en tránsito destruye el valor del embarque. El costo de flete marítimo refrigerado es volátil entre temporadas.", treatment: "Negociar contratos de flete con cláusula de ajuste trimestral. Evaluar consolidación de carga. Especificar temperatura objetivo en BL y póliza de seguro." },
    FOB_VOLATILITY,
    { level: "med", risk: "Concentración de canal", why: "Dependencia de un solo importador o cadena aumenta el riesgo de ruptura contractual o presión a la baja en próximas temporadas.", treatment: "Diversificar hacia al menos 2 canales desde la primera temporada. No comprometer más del 60% del volumen con un solo comprador." },
    { level: "low", risk: "Riesgo cambiario EUR/USD", why: "Transacciones en EUR exponen al exportador si el dólar se aprecia. Aplica si hay costos en moneda local.", treatment: "Negociar contratos en USD cuando sea posible. Evaluar cobertura cambiaria para contratos anuales mayores a USD 500K." },
  ],
  "processed-food": [
    { level: "high", risk: "Etiquetado y regulación UE", why: "El Reglamento (UE) 1169/2011 exige información nutricional, alérgenos y origen en idioma local. Incumplimiento bloquea importación.", treatment: "Contratar servicio de revisión regulatoria europeo antes de primer envío. Producir etiquetas con texto en idioma del mercado destino." },
    { level: "high", risk: "Vida útil / caducidad", why: "El tiempo de tránsito (20–35 días) más tiempo en anaquel puede dejar margen insuficiente de vida útil para el retailer.", treatment: "Confirmar vida útil mínima aceptable por canal antes de producir. Negociar margen de vida útil en contrato de compra." },
    { level: "med", risk: "Competencia de precios", why: "Productos similares de origen asiático y europeo compiten con ventaja de costo o menor tiempo de tránsito.", treatment: "Posicionar en valor diferenciado (certificación, origen, trazabilidad) vs. precio. No entrar en guerra de precios con commodities consolidados." },
    FOB_VOLATILITY,
    { level: "low", risk: "Riesgo cambiario EUR/USD", why: "Transacciones en EUR exponen al exportador si el dólar se aprecia.", treatment: "Negociar contratos en USD cuando sea posible." },
  ],
  "commodity-agri": [
    { level: "high", risk: "Volatilidad de precio de commodity", why: "El precio internacional del commodity puede cambiar significativamente entre negociación y entrega, afectando márgenes.", treatment: "Usar contratos forward o futuros para fijar precio. Establecer cláusulas de ajuste en contratos de largo plazo." },
    { level: "high", risk: "Calidad y homogeneidad", why: "Los compradores europeos de commodities agrícolas exigen estricta consistencia en parámetros (humedad, granulometría, etc.).", treatment: "Implementar control de calidad en origen con laboratorio certificado. Incluir análisis de muestra previa a embarque en cada contrato." },
    { level: "med", risk: "Restricciones de origen", why: "Algunos commodities enfrentan revisiones de sostenibilidad (EUDR para cacao, café, madera, entre otros) que pueden bloquear la importación.", treatment: "Verificar aplicabilidad y fecha de entrada en vigor del EUDR para el producto. Preparar la documentación de trazabilidad de origen exigida por el reglamento europeo." },
    { level: "med", risk: "Concentración de canal", why: "Dependencia de un solo trader puede generar presión de precio sostenida.", treatment: "Diversificar hacia al menos 2 compradores. Explorar venta directa a tostadores o procesadores finales cuando sea viable." },
    { level: "low", risk: "Riesgo cambiario", why: "Volatilidad del tipo de cambio puede afectar rentabilidad.", treatment: "Negociar contratos en USD. Evaluar cobertura para contratos grandes." },
  ],
  textile: [
    { level: "high", risk: "Cumplimiento ESG / HRDD", why: "La Directiva europea de diligencia debida en sostenibilidad (CS3D) exige trazabilidad de cadena de valor a grandes compradores, que la trasladan a sus proveedores.", treatment: "Preparar auditoría de proveedores y trabajadores. Documentar toda la cadena desde fibra hasta producto final." },
    { level: "high", risk: "Lead time y gestión de inventario", why: "Los retailers europeos operan con ciclos de moda que exigen tiempos de entrega precisos. Retrasos generan cancelaciones.", treatment: "Mapear y validar lead time real antes de primer pedido. Incluir penalidades y bonos por cumplimiento en contrato." },
    { level: "med", risk: "Consistencia de calidad", why: "Variaciones de tono, tejido o corte entre lotes son causa común de rechazos y devoluciones costosas.", treatment: "Implementar aprobación de pre-producción por el comprador. Establecer laboratorio de pruebas textiles certificado." },
    { level: "med", risk: "Competencia Asia", why: "Proveedores de Bangladesh, Vietnam y Camboya operan con estructuras de costo menores.", treatment: "Posicionar en precio justo, trazabilidad y tiempo de entrega más corto vs. Asia." },
    { level: "low", risk: "Riesgo cambiario", why: "Transacciones en EUR exponen al exportador.", treatment: "Negociar en USD. Evaluar cobertura para contratos anuales." },
  ],
  industrial: [
    { level: "high", risk: "Certificación CE y normas técnicas", why: "Productos industriales requieren marcado CE y cumplimiento de directivas europeas específicas (maquinaria, eléctrico, etc.).", treatment: "Contratar Organismo Notificado europeo para certificación CE. Verificar directivas aplicables antes de producir para exportar." },
    { level: "high", risk: "Servicio posventa y repuestos", why: "Los compradores europeos exigen garantía de soporte técnico y disponibilidad de repuestos locales.", treatment: "Establecer acuerdo con distribuidor europeo para soporte técnico. Dimensionar stock de repuestos críticos en bodega europea." },
    { level: "med", risk: "Competencia de precios Asia", why: "Fabricantes chinos y del sudeste asiático operan con costos sustancialmente menores en manufactura estándar.", treatment: "Enfocar propuesta en customización, tiempo de entrega y soporte técnico cercano vs. precio base." },
    { level: "med", risk: "Términos de pago", why: "Compradores europeos B2B típicamente negocian pago a 60–90 días, generando necesidad de capital de trabajo.", treatment: "Incluir financiamiento de exportación (banca de desarrollo o agencia de crédito a la exportación) en la estructura de costo. Evaluar seguro de crédito para clientes nuevos." },
    { level: "low", risk: "Logística y transporte", why: "Flete y seguros para industria pesada o bulky pueden consumir margen inesperadamente.", treatment: "Incluir costo logístico real (flete, seguro, despacho aduanero) en modelo económico de cotización." },
  ],
};

const VALIDATIONS: Record<ProductType, (origin: string) => string[]> = {
  "fresh-produce": (origin) => [
    "Confirmar certificación orgánica vigente y reconocimiento en mercado destino",
    `Obtener cotización de flete marítimo refrigerado ${origin} → puerto destino`,
    "Verificar requisitos fitosanitarios vigentes para importación en la UE",
    "Confirmar capacidad de suministro mínima anual requerida por canal prioritario",
    "Validar precio FOB defensivo con al menos un importador del canal objetivo",
    "Revisar seguro de carga y cobertura de cadena de frío",
    "Confirmar disponibilidad de fruta certificada y calendario de cosecha",
  ],
  "processed-food": () => [
    "Revisar etiquetado actual vs. requisitos Reglamento (UE) 1169/2011",
    "Confirmar vida útil del producto post-producción y margen aceptable para retail europeo",
    "Obtener cotización de flete y seguro para el primer contenedor de prueba",
    "Validar precio FOB con distribuidor o broker del mercado objetivo",
    "Revisar registros sanitarios y equivalencias con EFSA",
    "Confirmar capacidad de producción para escalar si el canal hace pedido firme",
  ],
  "commodity-agri": () => [
    "Verificar aplicabilidad del EUDR (Reglamento de Deforestación UE) al producto",
    "Confirmar precio de referencia internacional y margen sobre costo de producción",
    "Obtener análisis de laboratorio certificado para parámetros de calidad exigidos",
    "Consultar con trader europeo sobre condiciones actuales de mercado y FOB competitivo",
    "Revisar certificaciones de sostenibilidad disponibles (Rainforest Alliance, Fairtrade, etc.)",
    "Confirmar capacidad de volumen mínimo por contrato con proveedor/finca",
  ],
  textile: () => [
    "Mapear cadena de proveedores completa desde fibra hasta producto final (HRDD)",
    "Confirmar lead time real de producción y capacidad instalada disponible",
    "Obtener muestras aprobadas por comprador potencial (pre-producción)",
    "Verificar aplicabilidad de CS3D (Directiva de diligencia debida UE)",
    "Confirmar precio FOB competitivo vs. cotizaciones recientes de Bangladesh/Vietnam",
    "Revisar certificaciones de sostenibilidad textil disponibles (GOTS, OEKO-TEX)",
  ],
  industrial: () => [
    "Verificar directivas CE aplicables al producto para marcado y certificación",
    "Identificar Organismo Notificado europeo para proceso de certificación CE",
    "Confirmar disponibilidad de socio distribuidor europeo con capacidad de soporte técnico",
    "Obtener cotización de flete, seguro y agente aduanero europeo para primer pedido",
    "Revisar términos de pago habituales en el sector para compradores europeos",
    "Validar precio FOB con al menos dos compradores potenciales identificados",
  ],
};

export const RISK_LABEL: Record<RiskLevel, string> = { high: "Alto", med: "Medio", low: "Bajo" };

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function buildBrief(input: BriefInput, now: Date = new Date()): Brief {
  const margin = input.farmPrice - input.cost;
  const exportSpread = input.fob - input.farmPrice;
  const stopReason: StopReason = margin <= 0 ? "margin" : exportSpread <= 0 ? "fob-below-purchase" : null;
  const marginPct = input.fob > 0 ? ((margin / input.fob) * 100).toFixed(1) : "—";
  const originLabel = input.origin || "el país de origen";
  const ctx = { product: input.product, fob: input.fob, unit: input.unit };
  return {
    input,
    dateLabel: now.toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric" }),
    margin,
    marginPct,
    signal: stopReason ? "stop" : "advance",
    stopReason,
    exportSpread,
    originLabel,
    channels: input.channels.map((id) => ({ id, ...CHANNEL_TEMPLATES[id](ctx) })),
    risks: RISK_TEMPLATES[input.productType],
    validations: VALIDATIONS[input.productType](originLabel),
  };
}

export function signalLabel(b: Brief): string {
  if (b.stopReason === "margin") return "Detener · margen no positivo";
  if (b.stopReason === "fob-below-purchase") return "Detener · FOB no cubre precio de compra";
  return "Avanzar a validación";
}

function stopText(b: Brief): string {
  const u = b.input.unit;
  return b.stopReason === "margin"
    ? `el margen bruto es de ${fmt(b.margin)}/${u}`
    : `el FOB propuesto (${fmt(b.input.fob)}/${u}) no cubre el precio de compra (${fmt(b.input.farmPrice)}/${u}), antes incluso de flete y overhead exportador`;
}

/** Plain-text versions of the narrative paragraphs, shared by the page and the Markdown export. */
export function narrative(b: Brief) {
  const { input: i, channels } = b;
  const n = channels.length;
  const canales = plural(n, "canal", "canales");
  const u = i.unit;
  return {
    summary: [
      `Tras un análisis preliminar de canales en ${i.market}, TACTIK AI identificó ${canales} con condiciones estructurales potencialmente compatibles con el piloto de exportación de ${i.product} procedente de ${b.originLabel}. El presente informe mapea los parámetros económicos de referencia, identifica los canales con mayor potencial de entrada y señala las validaciones requeridas para avanzar a una propuesta formal.`,
      b.signal === "advance"
        ? `La lectura de precio preliminar para ${i.market} sugiere una banda FOB defensiva de ${fmt(i.fob)}/${u} o más para proteger el margen del exportador (${fmt(b.margin)}/${u}, ${b.marginPct}% sobre FOB). Esta cifra deberá ajustarse con cotizaciones reales de flete, maduración y overhead exportador confirmados. El análisis no constituye oferta ni compromiso comercial; es un instrumento de navegación para la toma de decisiones del equipo de exportación.`
        : `Con los parámetros declarados ${stopText(b)}: la operación no protege margen. No avanzar a canales hasta revisar costo unitario, precio de compra o FOB defensivo. El análisis no constituye oferta ni compromiso comercial.`,
    ],
    scope: [
      `Este análisis cubre ${plural(n, "canal de distribución", "canales de distribución")} en ${i.market}: ${channels.map((c) => c.name).join(", ")}. Para cada canal se presenta una lectura preliminar de condiciones de mercado y los requisitos mínimos de entrada identificados por TACTIK AI.`,
      "El análisis no incluye contactos comerciales específicos, ni nombres de clientes, brokers o distribuidores. Esta información se desarrollará en la fase de validación posterior a la confirmación de viabilidad económica y certificaciones. Los datos de precio y condiciones de mercado son referenciales y deben validarse con actores del sector antes de formalizar cualquier oferta.",
    ],
    price: [
      `Para que el exportador de ${b.originLabel} proteja un margen operativo mínimo de ${fmt(b.margin)}/${u}, el precio FOB no debe ser inferior a ${fmt(i.fob)}/${u}. Esta cifra es defensiva: considera el costo unitario de producción declarado, pero aún no incorpora el costo exacto de flete marítimo, maduración o gastos de exportación, que deberán confirmarse con cotizaciones reales.`,
      `Los canales Premium y Bio suelen pagar por encima del nivel de los hubs de distribución mayorista. Si ${fmt(i.fob)}/${u} es alcanzable en cada uno de los ${canales} seleccionados queda sin confirmar hasta obtener al menos una cotización de importador por canal.`,
    ],
    keyMessage:
      b.signal === "advance"
        ? `El piloto de exportación de ${i.product} desde ${b.originLabel} hacia ${i.market} muestra señales preliminares de viabilidad en ${n > 2 ? "varios" : "algunos"} de los canales evaluados, condicionada a la confirmación de certificaciones y un FOB mínimo de ${fmt(i.fob)}/${u}. El paso inmediato es completar las validaciones pendientes antes de hacer cualquier oferta formal. No avanzar a propuesta sin precio confirmado de flete y certificación activa vigente.`
        : `Con los parámetros actuales ${stopText(b)}, por lo que el piloto de ${i.product} hacia ${i.market} no es viable todavía. El paso inmediato es revisar la estructura de costo y el FOB defensivo antes de abrir conversación con cualquier canal.`,
  };
}

export function briefToMarkdown(b: Brief): string {
  const i = b.input;
  const t = narrative(b);
  const u = i.unit;
  const lines: string[] = [
    `# Nota de Avance · ${i.product}`,
    `**${b.originLabel} → ${i.market}**`,
    "",
    `- Preparado para: ${i.preparedFor || "—"}`,
    `- Fecha: ${b.dateLabel}`,
    `- Versión: ${i.version || "V1"} · Uso interno`,
    `- Canales evaluados: ${plural(b.channels.length, "canal", "canales")}`,
    `- Señal preliminar: ${signalLabel(b)}`,
    i.purpose ? `- Propósito: ${i.purpose}` : "",
    "",
    "## 1. Resumen ejecutivo",
    ...t.summary.flatMap((p) => [p, ""]),
    "## 2. Referencial económico",
    `| Concepto | USD/${u} | Nota |`,
    "|---|---:|---|",
    `| Precio finca / compra | ${fmt(i.farmPrice)} | Precio de referencia en origen |`,
    `| Costo unitario total | ${fmt(i.cost)} | Incluye empaque, mano de obra, indirectos |`,
    `| **Margen bruto estimado** | **${fmt(b.margin)}** | ${b.marginPct}% sobre FOB |`,
    `| FOB defensa propuesto | ${fmt(i.fob)} | Precio mínimo de salida para proteger margen |`,
    `| Diferencial FOB − compra | ${fmt(b.exportSpread)} | Disponible para flete, overhead y utilidad |`,
    "| Flete estimado | Por confirmar | Cotizar con naviera / consolidador |",
    "",
    "## 3. Alcance del análisis",
    ...t.scope.flatMap((p) => [p, ""]),
    "## 4. Canales de mercado",
    ...b.channels.flatMap((c) => [
      `### ${c.name} · ${c.tag}`,
      `**Lectura preliminar.** ${c.reading}`,
      "",
      `**Condición para avanzar.** ${c.condition}`,
      "",
    ]),
    "## 5. Lectura preliminar de precio",
    ...t.price.flatMap((p) => [p, ""]),
    "## 6. Tabla de riesgos",
    "| Nivel | Riesgo | Por qué importa | Tratamiento |",
    "|---|---|---|---|",
    ...b.risks.map((r) => `| ${RISK_LABEL[r.level]} | ${r.risk} | ${r.why} | ${r.treatment} |`),
    "",
    "## 7. Validaciones pendientes",
    ...b.validations.map((v) => `- [ ] ${v}`),
    "",
    "## 8. Mensaje clave",
    `> ${t.keyMessage}`,
    "",
    `---\nDocumento de uso interno · Generado con TACTIK AI · tactikai.org · ${b.dateLabel}`,
  ];
  return lines.filter((l, idx, arr) => !(l === "" && arr[idx - 1] === "")).join("\n");
}
