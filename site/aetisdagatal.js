// ── Hliðrun mýsins ───────────────────────────────────────────────────────────
// Er mýið líklega fyrr eða seinna á ferð en í meðalári? Birt í veidivatn.js.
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

if (typeof module !== "undefined") module.exports = { estimateHatchShift, AETI_CONFIG };
