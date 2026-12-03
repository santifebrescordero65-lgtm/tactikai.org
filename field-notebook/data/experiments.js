/*
 * Field Notebook registry. One object per experiment, newest first.
 * To add an entry: copy a block, give it the next id/volume, point `href`
 * at its case-study folder. Any field left null renders as [UNKNOWN].
 * Never fill a field with a guess: leave it null until the source says it.
 */
window.FIELD_NOTEBOOK = [
  {
    id: "EXP-002",
    volume: "Vol. 002",
    title: "The Altman Probe",
    href: "altman-probe/",
    status: "pending",            // "pending" | "published" | "planned"
    date: null,                   // e.g. "2026-11-28" — from the source PDF
    design: "Blind parallel comparison",
    subjects: ["TACTIK AI", null],// second model's name: from the source PDF
    questions: 10,
    summary: "TACTIK AI and another model answer the same 10 questions in parallel; responses are compared blind."
  }
];
