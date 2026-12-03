/*
 * EXP-002 · The Altman Probe — case-study data.
 *
 * Every value below comes from Santiago's source PDF. Anything still null
 * renders on the page as [UNKNOWN]. Do not fill a value from memory or
 * inference; leave it null until the PDF states it.
 *
 * Scores: put each model's score per question in `scores.tactik` /
 * `scores.other`, on the scale named in `method.scale` (max in `scaleMax`).
 * `winner` is "tactik" | "other" | "tie" | null.
 */
window.EXP_002 = {
  id: "EXP-002",
  volume: "Vol. 002",
  title: "The Altman Probe",
  status: "pending",
  date: null,
  author: null,
  models: {
    tactik: { name: "TACTIK AI", version: null },
    other:  { name: null, version: null }
  },
  method: {
    design: "Blind parallel comparison",
    questionCount: 10,
    whyAltman: null,       // why the probe is named after Altman, as the PDF puts it
    questionSource: null,  // how the 10 questions were chosen
    blinding: null,        // how responses were anonymised (e.g. labelled A/B)
    evaluator: null,       // who judged: Santiago, a panel, another model…
    criteria: null,        // array of criteria names, or null
    scale: null,           // e.g. "1–5 per criterion"
    scaleMax: null,        // number, used to draw the bars
    runConditions: null    // same prompt, same day, fresh sessions, etc.
  },
  verdict: null,           // one-paragraph headline result
  limitations: null,       // array of strings, or null
  questions: Array.from({ length: 10 }, function (_, i) {
    return {
      n: i + 1,
      prompt: null,
      theme: null,
      scores: { tactik: null, other: null },
      winner: null,
      tactikExcerpt: null,
      otherExcerpt: null,
      note: null
    };
  })
};
