// ── Ætisdagatal ─────────────────────────────────────────────────────────────
// Dagatalið sjálft er fast og stendur í veidimenn/index.html. Hér er aðeins:
//   1. núverandi mánuður auðkenndur og raðir opnaðar
//   2. matið til hliðar: er klakið líklega fyrr eða seinna en í meðalári?
//
// Aðferð: meðalhiti síðustu 14 daga er borinn saman við meðaltal sömu daga fyrri ára.
// Hitamunur er umreiknaður í daga með því hve hratt vatnið hlýnar á þessum árstíma í meðalári.
// Engir hitaþröskuldar fyrir klak hafa verið mældir í Þingvallavatni, því er enginn notaður.
const AETI_CONFIG = {
  windowDays: 14,        // dagar í meðaltali
  minDays: 10,           // lágmark mældra daga í glugganum
  minBaselineYears: 5,   // FORSENDA: færri ár teljast ekki „meðalár“
  maxShiftDays: 14,      // mesta hliðrun sem sást 1. maí til 15. júní á árunum 2000–2019
  normalWithinDays: 4,   // FORSENDA: minni munur telst „á svipuðum tíma“
  minWarmingPerDay: 0.02,// °C á dag; hlýni vatnið hægar segir hitamunur ekkert um daga
  from: "04-20", to: "09-15",   // sama og veiðitímabilið
  // Snemma vors ýkir vatnshitinn hliðrunina. Á vorunum 2000–2019 skilaði aðeins þriðjungur af
  // hliðruninni 20. apríl sér í lok maí, helmingur 30. apríl. Því er hún dempuð fram til 31. maí.
  dampStart: 0.35, dampPerDay: 0.016,
  // Hiti í júní segir lítið um topp sem er að líða hjá: matið er fryst 1. júní.
  // Eftir 15. júní er aðaltímanum lokið og textinn fer í þátíð.
  freeze: "06-01", peakEnds: "06-15"
};

const aetiDay = 86400000;
const aetiIso = (d) => d.toISOString().slice(0, 10);
const aetiAvg = (a) => a.reduce((s, v) => s + v, 0) / a.length;

// history: { "2027-05-01": 4.2, … }   baseline: { ar: 8, dagar: { "05-01": 3.9, … } }
function estimateHatchShift(now, history, baseline, cfg = AETI_CONFIG) {
  let today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const md = aetiIso(today).slice(5);
  if (!baseline || !(baseline.ar >= cfg.minBaselineYears)) return { state: "no-baseline" };
  if (md < cfg.from || md > cfg.to) return { state: "off-season" };
  const past = md > cfg.peakEnds;
  if (md > cfg.freeze) today = new Date(`${today.getUTCFullYear()}-${cfg.freeze}T00:00:00Z`);
  const phase = past ? "past" : md < "05-01" ? "first" : "live";

  // Aðeins heilir dagar: gærdagurinn og 13 dagar þar á undan
  const diffs = [], temps = [];
  for (let i = 1; i <= cfg.windowDays; i++) {
    const key = aetiIso(new Date(today - i * aetiDay));
    const t = history[key], b = baseline.dagar[key.slice(5)];
    if (Number.isFinite(t) && Number.isFinite(b)) { diffs.push(t - b); temps.push(t); }
  }
  if (diffs.length < cfg.minDays) return { state: "no-data" };

  // Hlýnun á dag í meðalári: meðaltal 10 daga eftir glugganum mínus 10 daga á undan miðju hans
  const mid = today - 7.5 * aetiDay;
  const side = (sign) => {
    const v = [];
    for (let i = 10; i < 20; i++) {
      const b = baseline.dagar[aetiIso(new Date(mid + sign * i * aetiDay)).slice(5)];
      if (Number.isFinite(b)) v.push(b);
    }
    return v;
  };
  const after = side(1), before = side(-1);
  if (after.length < 5 || before.length < 5) return { state: "no-data" };
  const rate = (aetiAvg(after) - aetiAvg(before)) / 29;
  if (rate < cfg.minWarmingPerDay) return { state: "no-data" };

  const diff = aetiAvg(diffs);
  const sinceStart = (today - new Date(`${today.getUTCFullYear()}-${cfg.from}T00:00:00Z`)) / aetiDay;
  const damp = Math.min(1, cfg.dampStart + cfg.dampPerDay * sinceStart);
  const raw = (diff / rate) * damp;                          // jákvætt = fyrr á ferð
  const days = Math.max(-cfg.maxShiftDays, Math.min(cfg.maxShiftDays, raw));
  const level = Math.abs(days) < cfg.normalWithinDays ? "normal" : days > 0 ? "early" : "late";
  return { state: "ok", phase, held: md > cfg.freeze, level, days, diff, temp: aetiAvg(temps) };
}

function hatchShiftText(r) {
  const deg = (v) => Math.abs(v).toFixed(1).replace(".", ",");
  if (r.state === "ok") {
    if (r.phase === "past") return {
      pos: r.days,
      title: { early: "Var líklega fyrr en venjulega", normal: "Var líklega á svipuðum tíma og venjulega", late: "Var líklega seinna en venjulega" }[r.level],
      text: (r.level === "normal"
        ? "Vatnshitinn í vor benti ekki til mikilla frávika."
        : `Vatnið var ${deg(r.diff)} °C ${r.diff > 0 ? "hlýrra" : "kaldara"} en í meðalári seinni hluta maí.`) + " Aðaltíma mýsins er lokið í ár."
    };
    const size = Math.abs(r.days) < 10 ? "um viku" : "allt að tveimur vikum";
    return {
      pos: r.days,
      title: { early: "Líklega fyrr en venjulega", normal: "Líklega á svipuðum tíma og venjulega", late: "Líklega seinna en venjulega" }[r.level],
      text: r.level === "normal"
        ? (r.held ? "Vatnshitinn í maí benti ekki til mikilla frávika." : "Vatnshiti síðustu tveggja vikna bendir ekki til mikilla frávika.")
        : `Vatnið hefur verið ${deg(r.diff)} °C ${r.diff > 0 ? "hlýrra" : "kaldara"} en í meðalári ${r.held ? "seinni hluta maí" : "síðustu tvær vikur"}. Reiknaðu með að mýið sé ${size} ${r.days > 0 ? "á undan" : "á eftir"} dagatalinu.${r.phase === "first" ? " Þetta er fyrsta vísbending og getur breyst í maí." : ""}`
    };
  }
  return {
    "no-baseline": { title: "Ekki hægt að meta enn", text: "Það vantar vatnshita fyrri ára til samanburðar. Dagatalið miðast við meðalár þangað til." },
    "off-season": { title: "Ekki metið á þessum árstíma", text: "Matið fylgir veiðitímabilinu og hefst 20. apríl." },
    "no-data": { title: "Ekki hægt að meta núna", text: "Það vantar nýlegar mælingar á vatnshita. Dagatalið miðast við meðalár." }
  }[r.state];
}

function renderHatchShift(result) {
  const box = document.getElementById("aeti-shift");
  if (!box) return;
  const t = hatchShiftText(result);
  document.getElementById("aeti-shift-title").textContent = t.title;
  document.getElementById("aeti-shift-text").textContent = t.text;
  const dot = document.getElementById("aeti-shift-dot");
  dot.hidden = t.pos === undefined;
  if (t.pos !== undefined) dot.style.left = `${50 - (t.pos / AETI_CONFIG.maxShiftDays) * 46}%`;
}

function markHatchMonth(now) {
  const m = now.getUTCMonth() + 1;
  const inSeason = (m > 4 || (m === 4 && now.getUTCDate() >= 20)) && (m < 9 || (m === 9 && now.getUTCDate() <= 15));
  document.querySelectorAll(".aeti-table th[data-month]").forEach((th) => {
    const current = inSeason && Number(th.dataset.month) === m;
    th.classList.toggle("is-current", current);
    if (current) th.setAttribute("aria-current", "date"); else th.removeAttribute("aria-current");
  });
}

if (typeof document !== "undefined") {
  document.querySelectorAll(".aeti-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
      document.getElementById(btn.getAttribute("aria-controls")).hidden = open;
    });
  });
  markHatchMonth(new Date());
  const aetiBase = `${window.ASSET_BASE ?? ""}assets/data/`;
  const aetiJson = (f) => fetch(aetiBase + f, { cache: "no-cache" }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
  Promise.all([aetiJson("vatnshiti-saga.json"), aetiJson("vatnshiti-medalar.json")])
    .then(([h, b]) => renderHatchShift(estimateHatchShift(new Date(), h, b)))
    .catch(() => renderHatchShift({ state: "no-data" }));
}
if (typeof module !== "undefined") module.exports = { estimateHatchShift, hatchShiftText, AETI_CONFIG };
