console.log("Þingvallavatn: kynningar- og stuðningssíða er keyrð.");

const heroVideo = document.querySelector(".hero-video");
if (heroVideo) {
  heroVideo.muted = true;
  heroVideo.defaultMuted = true;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    heroVideo.pause();
    heroVideo.removeAttribute("autoplay");
  }
}

const previewButton = document.getElementById("preview-button");
const supportButton = document.getElementById("support-button");

if (previewButton) {
  previewButton.addEventListener("click", (event) => {
    event.preventDefault();
    document.getElementById("sneak-peek").scrollIntoView({ behavior: "smooth" });
  });
}

if (supportButton) {
  supportButton.addEventListener("click", (event) => {
    event.preventDefault();
    document.getElementById("leggja-lid").scrollIntoView({ behavior: "smooth" });
  });
}

const mapSvgMount = document.getElementById("interactive-map-svg");
const mapInfo = document.getElementById("map-info");
const mapKicker = document.getElementById("map-kicker");
const mapTitle = document.getElementById("map-title");
const mapDescription = document.getElementById("map-description");
const mapRole = document.getElementById("map-role");
const mapTheme = document.getElementById("map-theme");
const mapMeta = document.getElementById("map-meta");
const mapPlaceList = document.getElementById("map-place-list");

const mapPlaces = {
  Vatnskot: {
    kicker: "Gamalt býli",
    description:
      "Vatnskot er gamalt býli við norðanvert Þingvallavatn og var lengst af hjáleiga frá Þingvöllum. Búið var þar með hléum frá því um 1600 og fram til ársins 1966.",
    role: "Veiðistaður og viðmiðunarstaður",
    theme:
      "Lífsafkoma heimilisfólksins byggðist að verulegu leyti á vatninu og veiðum. Í dag er Vatnskot vinsæll áningarstaður með bryggju og tjaldsvæði á gamla túninu.",
  },
  Garðsendavík: {
    kicker: "Víkur og grunnsævi",
    description:
      "Garðsendavík er vík norðaustan við Lambhaga. Hún dregur nafn sitt af grjótgarðinum sem liggur yfir hagann og endar við víkina.",
    role: "Örnefni við veiðisvæði",
    theme:
      "Sunnan víkurinnar er Garðsendasker. Þar mættust áður veiðimið sem tilheyrðu Þingvöllum og Vatnskoti.",
  },
  Breiðitangi: {
    kicker: "Tangar og vogar",
    description:
      "Breiðitangi er breið og vogskorin landspilda rúmum 400 metrum vestan við Vatnskot. Tanginn er um 175 metra breiður og við hann eru margir smærri vogar og tangar.",
    role: "Örnefni við veiðisvæði",
    theme:
      "Vestan tangans er Breiðavík og lítið ónefnt sker liggur skammt undan suðvesturhluta hans.",
  },
  Vörðuvík: {
    kicker: "Víkur og aðstæður",
    description: "Vörðuvík er vík á strandlengjunni austan Vatnskots og Tófta.",
    role: "Örnefni við veiðisvæði",
    theme:
      "Hægt er að komast niður að víkinni um afleggjara frá Vallavegi. Örnefnasíðan skráir nafnið en birtir takmarkaðar upplýsingar um uppruna þess.",
  },
  Öfugsnáði: {
    kicker: "Örnefni við vatnið",
    description:
      "Öfugsnáði er strand- og veiðisvæði á norðaustanverðu Þingvallavatni, milli Vörðuvíkur og Ness.",
    role: "Kennileiti",
    theme:
      "Afleggjari frá Vallavegi liggur niður að svæðinu. Öfugsnáðavík er skráð sem sérstakt örnefni innan sama strandsvæðis.",
  },
  Nautatangar: {
    kicker: "Tangar við Nes",
    description:
      "Nautatangar, einnig nefndir Nautatangi, eru fremst á Nesi við norðaustanvert Þingvallavatn.",
    role: "Örnefni við veiðisvæði",
    theme: "Austan tanganna opnast Vatnsvik, stór og breið vík sem nær að Gjáarendum.",
  },
  Vatnsvik: {
    kicker: "Vík og uppsprettur",
    description:
      "Vatnsvik er stór og breið vík í norðausturenda Þingvallavatns. Nes afmarkar víkina að vestan og Gjáarendar að austan.",
    role: "Örnefni við veiðisvæði",
    theme:
      "Fjölmargar kaldar uppsprettur og vatnsfylltar gjár eru í víkinni. Vellankatla er þekktust þeirra en Davíðsgjá flytur einnig mikið grunnvatn út í vatnið.",
  },
  Vellankatla: {
    kicker: "Uppsprettulind",
    description:
      "Vellankatla er uppsprettulind og vík innst í Vatnsviki. Nafnið er talið vísa til þess hvernig vatnið vellur upp úr lindinni líkt og úr katli.",
    role: "Kennileiti",
    theme:
      "Vatnið kemur með grunnvatnsstraumum frá Langjökli og er aðeins um 2,8 gráður. Örnefnið er fornt og tengist meðal annars frásögnum af kristnitökunni árið 1000.",
  },
  Davíðsgjá: {
    kicker: "Gjásvæði",
    description:
      "Davíðsgjá er stór vatnsfyllt sprunga sem liggur meðfram austurbakka Vatnsviks og nær að Gjáarendum.",
    role: "Gjásvæði og kennileiti",
    theme:
      "Stærsti samfelldi hluti gjárinnar er um 200 metra langur og allt að 15 metra breiður. Ekki er vitað með vissu við hvaða Davíð gjáin er kennd.",
  },
  Hallvik: {
    kicker: "Víkur og veiði",
    description:
      "Hallvik er vík sunnan Gjáarenda í norðausturhorni Þingvallavatns. Nafnið er dregið af Halli, lægri barmi Hrafnagjár sem gengur þar niður að vatninu.",
    role: "Örnefni við veiðisvæði",
    theme:
      "Örnefnið er skráð Hallvik, án broddstafs, til aðgreiningar frá Hallvík við Almannagjá. Tveir litlir hólmar, Gjáarendahólmar, eru rétt norðan við víkina.",
  },
  Gjáarendar: {
    kicker: "Gjásvæði",
    description:
      "Gjáarendar eru hraunflatir við vatnsbakkann þar sem Hrafnagjá og tengdar sprungur ganga niður að Þingvallavatni.",
    role: "Kennileiti við gjár",
    theme:
      "Davíðsgjá er stærsta sprungan á svæðinu. Gamlar leiðir milli Þingvalla og byggðanna austan vatns lágu um Gjáarenda og enn má sjá ummerki þeirra.",
  },
  Ólafsdráttur: {
    kicker: "Veiðistaður",
    description:
      "Ólafsdráttur er vatnasvæðið undir Halli á Hrafnagjá, milli Hallviks og Arnarfellsenda. Nafnið er talið tengjast Ólafi helga Noregskonungi.",
    role: "Örnefni við veiðisvæði",
    theme:
      "Þar eru mikilvægustu hrygningarsvæði kuðungableikjunnar í Þingvallavatni. Veiðibann er samkvæmt upplýsingum þjóðgarðsins frá 1. júlí til og með 31. ágúst, frá Gjáarendahólmum að Einbúa.",
  },
  Búr: {
    kicker: "Vík við Arnarfell",
    description:
      "Búr er um 100 metra breið vík við norðurenda Arnarfells. Brattir tangar afmarka víkina og Einbúi stendur á vestari tanganum.",
    role: "Örnefni við veiðisvæði",
    theme:
      "Búr var áður þekktur veiðistaður en liggur innan hins viðkvæma hrygningarsvæðis kuðungableikjunnar í Ólafsdrætti.",
  },
  Einbúi: {
    kicker: "Móbergsklettur",
    description:
      "Einbúi er um 22 metra hár móbergsklettur sem stendur á litlum tanga við norðurenda Arnarfells. Kletturinn er brattur á alla vegu en gróinn að ofan.",
    role: "Kennileiti",
    theme:
      "Einbúi afmarkar suðurenda tímabundna veiðibannsvæðisins í Ólafsdrætti. Búr er austan við klettinn og Arnarsetur ofar í fjallinu.",
  },
  Fornasel: {
    kicker: "Fornar tóftir",
    description:
      "Fornasel eru tóftir í lítilli gróinni laut við norðurenda Arnarfells, skammt frá vatnsbakkanum. Tóftirnar eru taldar vera af gömlu seli, líklega frá Þingvallabæ.",
    role: "Kennileiti",
    theme:
      "Tóftirnar eru grónar og erfitt getur verið að greina þær. Djúpar gjár eru beggja vegna svæðisins og því þarf að fara varlega.",
  },
  Þvotta: {
    kicker: "Vík undir Hrafnagjá",
    description:
      "Þvotta, einnig nefnd Þvottuvík eða Þvottá, er lítil og grunn vík undir Hallstíg á Hrafnagjá.",
    role: "Örnefni við veiðisvæði",
    theme:
      "Nafnið tengist því að bændur frá Gjábakka þvoðu þar ull. Köld uppspretta rennur í víkina og mikill kjarrgróður er við bakkann.",
  },
  Arnarnes: {
    kicker: "Gamalt sumarhús",
    description:
      "Arnarnes var sumarbústaður undir Arnarfelli. Læknirinn Matthías Einarsson og fjölskylda hans reistu húsið árið 1941 og dvöldu þar á sumrin.",
    role: "Kennileiti",
    theme:
      "Húsið var fjarlægt fyrir aldamótin 2000. Trjálundur og leifar matjurtagarðs minna enn á dvöl fjölskyldunnar.",
  },
  Arnarsetur: {
    kicker: "Klettabelti á Arnarfelli",
    description:
      "Arnarsetur er klettur eða klettabelti norðan í Arnarfelli, ofan við Einbúa. Nafnið tengist haförnum sem sagðir eru hafa orpið þar fram yfir aldamótin 1900.",
    role: "Kennileiti",
    theme:
      "Nákvæm staðsetning örnefnisins er ekki fyllilega ljós. Á bandarísku herkorti frá 1949 kemur svipað örnefni fyrir sem Arnarþúfa.",
  },
  Klofhóll: {
    kicker: "Hóll við Arnarfell",
    description:
      "Klofhóll er um 300 metrum suðvestan við Arnarfell. Sprungur Langatangagjáa kljúfa hólinn og þaðan er nafnið líklega dregið.",
    role: "Kennileiti",
    theme:
      "Gamla reiðleiðin milli Arnarfellsbæjar og Mjóaness liggur austan við hólinn. Sauðasteinar og Sauðasteinavíkur eru skammt undan og voru þekktir veiðistaðir.",
  },
  Langatangagjár: {
    kicker: "Sprungusveimur",
    description:
      "Langatangagjár eru um 1,5 kílómetra langur sprungusveimur sunnan Arnarfells. Gjárnar draga nafn sitt af Langatanga þar sem þær ganga niður að vatninu.",
    role: "Gjásvæði og kennileiti",
    theme:
      "Sumar gjárnar eru vatnsfylltar og víða hefur land sigið milli sprungna. Svæðið getur verið varasamt yfirferðar, sérstaklega þar sem gróður hylur gjárnar.",
  },
  Langitangi: {
    kicker: "Tangi við vatnið",
    description:
      "Langitangi gengur út í Þingvallavatn um 1,5 kílómetra suðvestan við Arnarfell. Sauðanes kann að vera eldra heiti á sama svæði.",
    role: "Kennileiti og veiðisamhengi",
    theme:
      "Tanginn markar gömul landamerki Arnarfells og Þingvalla gagnvart Mjóanesi. Langatangagjár liggja frá tanganum í átt að Arnarfelli.",
  },
  Sandskörð: {
    kicker: "Sandvíkur",
    description:
      "Sandskörð eru tvær sandvíkur vestan Arnarfells, Innri-Sandskörð og Syðri-Sandskörð. Lítill klettatangi með helli skilur víkurnar að.",
    role: "Örnefni við veiðisvæði",
    theme:
      "Áður fyrr myndaðist oft stór sprunga í ísinn frá Sandskörðum og þvert yfir vatnið að Rauðukusunesi. Hún var kölluð Sandskarðsbrestur.",
  },
  Sláttulág: {
    kicker: "Brekka við Arnarfell",
    description:
      "Sláttulág er gróin brekka sunnan í Arnarfelli, vestan við Fjallshorn. Nafnið er dregið af því að bændur á Arnarfelli nýttu lágina til heyskapar.",
    role: "Kennileiti",
    theme:
      "Nafnið hefur einnig verið notað um grunna vík neðan við brekkuna. Þar er lítil malarfjara við vatnsbakkann.",
  },
};

const MAP_GROUPS = [
  { label: "Lambhagi",     children: ["Garðsendavík", "Lambhagatá", "Leirutá", "Presthólmi"] },
  { label: "Vatnskot",     children: ["Breiðitangi", "Murtusker", "Veiðitangi"] },
  { label: "Tóftir",      children: ["Murtutangi", "Vörðuvík"] },
  { label: "Öfugsnáði" },
  { label: "Vatnsvik",    children: ["Davíðsgjá", "Nautatangar", "Vellankatla"] },
  { label: "Hallvik",     children: ["Gjáarendar", "Hallvik"] },
  { label: "Ólafsdráttur", children: ["Búr", "Einbúi", "Fornasel", "Þvotta"] },
  { label: "Arnarfell",   children: ["Arnarnes", "Arnarsetur", "Sandskörð", "Sláttulág"] },
  { label: "Langitangi",  children: ["Klofhóll", "Langatangagjár", "Langitangi"] },
];

if (mapSvgMount && mapInfo) {
  const mapNameAliases = {
    Langatangi: "Langitangi",
  };
  let activeMapElement = null;
  let activeMapButton = null;
  const svgNamespace = "http://www.w3.org/2000/svg";
  const escapeSelectorValue = (value) => {
    if (window.CSS && CSS.escape) return CSS.escape(value);
    return value.replace(/["\\]/g, "\\$&");
  };

  const normalizeMapName = (name) => mapNameAliases[name] || name;

  const updateMapInfo = (rawName) => {
    const name = normalizeMapName(rawName);
    const place = mapPlaces[name] || {
      description:
        "Þessi staður er hluti af veiðisvæðinu og verður hægt að tengja við nánari upplýsingar síðar.",
      role: "Örnefni",
      theme: "Veiði, landslag",
    };

    mapKicker.textContent = place.kicker || "Veiðisvæði";
    mapTitle.textContent = name;
    mapDescription.innerHTML = place.description;
    mapRole.textContent = place.role;
    mapTheme.textContent = place.theme;
    if (mapMeta) mapMeta.hidden = false;

    if (activeMapElement) activeMapElement.classList.remove("is-active");
    activeMapElement = mapSvgMount.querySelector(
      `.map-point[data-nafn="${escapeSelectorValue(name)}"]`
    );
    if (activeMapElement) {
      activeMapElement.classList.add("is-active");
      // Valinn staður verður tab-stopp kortsins, svo lyklaborðsfókus lendir þar næst
      mapSvgMount.querySelectorAll('.map-point[tabindex="0"]').forEach((p) => p.setAttribute("tabindex", "-1"));
      activeMapElement.setAttribute("tabindex", "0");
    }

    if (activeMapButton) activeMapButton.classList.remove("is-active");
    activeMapButton = mapInfo.querySelector(
      `[data-map-place="${escapeSelectorValue(name)}"]`
    );
    if (activeMapButton) activeMapButton.classList.add("is-active");
  };


  // Tenglar utan korts (t.d. „Ólafsdrætti“ í Leyfi og reglur) fletta að kortinu og velja staðinn
  document.querySelectorAll("[data-map-jump-link]").forEach((link) => {
    link.addEventListener("click", () => updateMapInfo(link.dataset.mapJumpLink));
  });

  mapDescription.addEventListener("click", (event) => {
    const jumpBtn = event.target.closest("[data-map-jump]"); // tenglar í lýsingum staða
    if (jumpBtn) updateMapInfo(jumpBtn.dataset.mapJump);
  });

  fetch(`${window.ASSET_BASE ?? ""}assets/Map/veidisvaedi_thingvallavatni.svg`)
    .then((response) => {
      if (!response.ok) throw new Error("Map SVG not found");
      return response.text();
    })
    .then((svgText) => {
      const parser = new DOMParser();
      const svgDocument = parser.parseFromString(svgText, "image/svg+xml");
      const svg = svgDocument.documentElement;
      if (svg.nodeName.toLowerCase() === "parsererror") throw new Error("Invalid SVG");

      svg.removeAttribute("width");
      svg.removeAttribute("height");
      // role="group" (ekki "img"): img gerir punktana innan í kortinu ósýnilega skjálesurum
      svg.setAttribute("role", "group");
      svg.setAttribute("aria-label", "Kort af veiðisvæðinu. Örvatakkar færa á milli staða, Enter velur.");
      svg.setAttribute("focusable", "false");
      svg.setAttribute("overflow", "hidden");
      mapSvgMount.replaceChildren(document.importNode(svg, true));

      const inlineSvg = mapSvgMount.querySelector("svg");
      const pointLayer = document.createElementNS(svgNamespace, "g");
      pointLayer.setAttribute("id", "map-points");

      mapSvgMount.querySelectorAll(".ornefni, .ornefni-halo").forEach((label) => {
        label.setAttribute("aria-hidden", "true");
      });

      mapSvgMount.querySelectorAll(".ornefni").forEach((label) => {
        const sourceName = label.textContent.trim() || label.dataset.nafn;
        const name = normalizeMapName(sourceName);
        const cx = label.dataset.cx || label.getAttribute("x");
        const cy = label.dataset.cy || label.getAttribute("y");

        if (!cx || !cy) return;

        // Ósýnilegur, stærri hringur undir punktinum svo auðveldara sé að hitta hann með fingri
        const hit = document.createElementNS(svgNamespace, "circle");
        hit.classList.add("map-hit");
        hit.setAttribute("cx", cx);
        hit.setAttribute("cy", cy);
        hit.setAttribute("r", "14");
        hit.setAttribute("aria-hidden", "true");
        hit.addEventListener("click", () => updateMapInfo(name));
        pointLayer.appendChild(hit);

        const point = document.createElementNS(svgNamespace, "circle");
        point.classList.add("map-point");
        if (mapPlaces[name]) point.classList.add("map-point-featured");
        point.dataset.nafn = name;
        point.setAttribute("cx", cx);
        point.setAttribute("cy", cy);
        point.setAttribute("r", "3.5");
        point.setAttribute("tabindex", "-1");
        point.setAttribute("role", "button");
        point.setAttribute("aria-label", name);
        point.addEventListener("click", () => updateMapInfo(name));
        pointLayer.appendChild(point);
      });

      // Eitt tab-stopp fyrir allt kortið: örvatakkar færa á milli punkta, Enter/bil velur.
      // Annars þyrfti að tabba í gegnum alla punktana til að komast framhjá kortinu.
      const points = Array.from(pointLayer.querySelectorAll(".map-point"));
      if (points.length) points[0].setAttribute("tabindex", "0");
      points.forEach((point, i) => {
        point.addEventListener("keydown", (event) => {
          let next = null;
          if (event.key === "ArrowRight" || event.key === "ArrowDown") next = points[(i + 1) % points.length];
          if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = points[(i - 1 + points.length) % points.length];
          if (event.key === "Home") next = points[0];
          if (event.key === "End") next = points[points.length - 1];
          if (next) {
            event.preventDefault();
            point.setAttribute("tabindex", "-1");
            next.setAttribute("tabindex", "0");
            next.focus();
            return;
          }
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            updateMapInfo(point.dataset.nafn);
          }
        });
      });

      const ornefniGroup = inlineSvg.querySelector("#ornefni-group");
      (ornefniGroup || inlineSvg).appendChild(pointLayer);

      if (mapPlaceList) {
        mapPlaceList.replaceChildren();

        const groupsRow = document.createElement("div");
        groupsRow.className = "map-place-groups-row";

        const childrenRow = document.createElement("div");
        childrenRow.className = "map-place-children-row";
        childrenRow.hidden = true;

        let activeToggle = null;

        MAP_GROUPS.forEach((group) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "map-place-button";

          if (!group.children) {
            btn.dataset.mapPlace = normalizeMapName(group.label);
            btn.textContent = group.label;
            btn.addEventListener("click", () => {
              if (activeToggle) {
                activeToggle.setAttribute("aria-expanded", "false");
                activeToggle = null;
                childrenRow.hidden = true;
              }
              updateMapInfo(group.label);
            });
          } else {
            btn.classList.add("map-place-group-toggle");
            btn.dataset.mapPlace = normalizeMapName(group.label);
            btn.setAttribute("aria-expanded", "false");
            btn.innerHTML = `${group.label} <span class="map-group-chevron" aria-hidden="true">›</span>`;

            btn.addEventListener("click", () => {
              const isOpen = btn.getAttribute("aria-expanded") === "true";
              if (activeToggle && activeToggle !== btn) {
                activeToggle.setAttribute("aria-expanded", "false");
              }
              if (isOpen) {
                btn.setAttribute("aria-expanded", "false");
                childrenRow.hidden = true;
                activeToggle = null;
              } else {
                btn.setAttribute("aria-expanded", "true");
                activeToggle = btn;
                childrenRow.replaceChildren();
                const label = document.createElement("span");
                label.className = "map-children-label";
                label.textContent = `Undir ${group.label}:`;
                childrenRow.appendChild(label);
                group.children.forEach((childName) => {
                  const childBtn = document.createElement("button");
                  childBtn.type = "button";
                  childBtn.className = "map-place-button map-place-child";
                  childBtn.dataset.mapPlace = normalizeMapName(childName);
                  childBtn.textContent = childName;
                  childBtn.addEventListener("click", () => updateMapInfo(childName));
                  childrenRow.appendChild(childBtn);
                });
                childrenRow.hidden = false;
              }
              updateMapInfo(group.label);
            });
          }

          groupsRow.appendChild(btn);
        });

        mapPlaceList.appendChild(groupsRow);
        mapPlaceList.appendChild(childrenRow);
      }

      updateMapInfo("Vatnskot");
    })
    .catch(() => {
      mapSvgMount.innerHTML =
        '<p class="map-status">Ekki tókst að hlaða kortinu í þessari lotu.</p>';
      updateMapInfo("Vatnskot");
    });
}

const weatherGrid = document.getElementById("weather-grid");
// Sækir Bliku-veðurspá: staðbundna vedurspa.json (uppfærð reglulega af GitHub
// Action) fyrst ef hún er til og innan við 3 klst gömul, annars beint kall í
// óopinbera api.blika.is sem fallback (CORS/framboð þess API er ótryggt).
const BLIKA_CACHE_MAX_AGE_MS = 3 * 60 * 60 * 1000; // 3 klst

async function fetchBlikaForecast() {
  try {
    const res = await fetch(`${window.ASSET_BASE ?? ""}assets/data/vedurspa.json`, { cache: "no-cache" });
    if (res.ok) {
      const cached = await res.json();
      const age = Date.now() - new Date(cached.fetched).getTime();
      if (Array.isArray(cached.days) && cached.days.length && age <= BLIKA_CACHE_MAX_AGE_MS) {
        return { days: cached.days, fetched: cached.fetched };
      }
    }
  } catch {
    // Staðbundna skráin ekki tiltæk — reynum beina kallið hér að neðan.
  }
  const res = await fetch(FORECAST_CONFIG.api.blikaForecast);
  // Beina API-kallið skilar nýjum gögnum núna, svo „Gögn sótt“ er núverandi tími.
  // (Áður var línunni sleppt, og veðurspáin sýndi þá aldrei hversu nýleg hún var.)
  return { days: await res.json(), fetched: new Date().toISOString() };
}

if (weatherGrid) {
  // Teiknuð línutákn í sama stíl og táknin í valmyndinni (24×24, strik í currentColor).
  // Emoji litu ólíkt út eftir stýrikerfi og stungu í stúf við restina af síðunni.
  const CLOUD = "M7 18a3.5 3.5 0 0 1-.4-6.98A5 5 0 0 1 16.4 9.5a4.25 4.25 0 0 1 .6 8.5z";
  // Skýið er fyllt með lit spjaldsins svo það skyggi á sólina fyrir aftan
  const cloud = (dx = 0, dy = 0) =>
    `<path d="${CLOUD}" transform="translate(${dx} ${dy})" fill="var(--color-bg-card)"/>`;
  const sun = '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>';
  const smallSun = '<circle cx="8" cy="8" r="3"/><path d="M8 2.5v1M2.5 8h1M4.1 4.1l.7.7M11.9 4.1l-.7.7M4.1 11.9l.7-.7"/>';
  const drops = (n) => ["M8.5 16.5 7.5 19.5", "M12.5 16.5l-1 3", "M16.5 16.5l-1 3"].slice(0, n).map((d) => `<path d="${d}"/>`).join("");
  const flakes = (n) => [[8, 18], [16, 18], [12, 20.5]].slice(0, n)
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="currentColor" stroke="none"/>`).join("");
  const svgIcon = (body, label) =>
    `<svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${label}" focusable="false"><title>${label}</title>${body}</svg>`;

  const iconKinds = {
    clear:        svgIcon(sun, "Heiðskírt"),
    partlycloudy: svgIcon(smallSun + cloud(2, 2), "Léttskýjað"),
    mostlycloudy: svgIcon('<circle cx="9" cy="8" r="3"/>' + cloud(1, 1.5), "Skýjað að mestu"),
    cloudy:       svgIcon(cloud(0, 1), "Skýjað"),
    fog:          svgIcon('<path d="M4 8h16M6 12h14M4 16h12M9 20h9"/>', "Þoka"),
    showers:      svgIcon(cloud(0, -3) + drops(2), "Skúrir"),
    rain:         svgIcon(cloud(0, -3) + drops(3), "Rigning"),
    sleet:        svgIcon(cloud(0, -3) + '<path d="M8.5 16.5l-1 3"/>' + '<circle cx="15" cy="18.5" r="1.1" fill="currentColor" stroke="none"/>', "Slydda"),
    flurries:     svgIcon(cloud(0, -3) + flakes(2), "Él"),
    snow:         svgIcon(cloud(0, -3) + flakes(3), "Snjókoma"),
    thunder:      svgIcon(cloud(0, -3) + '<path d="M12.5 15.5 10 19.5h3.5L11 23"/>', "Þrumuveður"),
  };
  // Veðurkóðar Bliku (`merki`) → tákn. Óþekktur kóði fær hlutlaust ský.
  const weatherIcons = {
    clear: iconKinds.clear, sunny: iconKinds.clear,
    partlycloudy: iconKinds.partlycloudy, mostlysunny: iconKinds.partlycloudy,
    mostlycloudy: iconKinds.mostlycloudy, partlysunny: iconKinds.mostlycloudy,
    cloudy: iconKinds.cloudy,
    fog: iconKinds.fog, hazy: iconKinds.fog,
    drizzle: iconKinds.showers, showers: iconKinds.showers, chancerain: iconKinds.showers,
    rain: iconKinds.rain,
    sleet: iconKinds.sleet, chancesleet: iconKinds.sleet, hail: iconKinds.sleet,
    chanceflurries: iconKinds.flurries, flurries: iconKinds.flurries, chancesnow: iconKinds.flurries,
    snow: iconKinds.snow,
    thunder: iconKinds.thunder, tstorms: iconKinds.thunder, chancetstorms: iconKinds.thunder,
  };
  const blikaError = '<p class="weather-status">Ekki tókst að sækja veðurspá núna. <a href="https://www.blika.is/spa/8553" target="_blank" rel="noopener">Skoða spá á Bliku</a>.</p>';
  const spaFetchedNote = document.getElementById("spa-fetched-note");

  fetchBlikaForecast()
    .then(({ days, fetched }) => {
      const first7 = days.slice(0, 7);
      if (!first7.length) {
        weatherGrid.innerHTML = blikaError;
        return;
      }

      weatherGrid.innerHTML = "";
      first7.forEach((day) => {
        const date      = new Date(day.dags_spar.slice(0, 10) + "T12:00:00Z");
        const dateLabel = formatWeekdayDayMonth(date);
        const item = document.createElement("div");
        item.className = "weather-day";
        item.innerHTML = `
          <div class="weather-date">${dateLabel}</div>
          <div class="weather-icon">${weatherIcons[day.merki] || iconKinds.cloudy}</div>
          <div class="weather-temp">${Math.round(day.t2)}°</div>
          <div class="weather-wind">${Math.round(day.f10)} m/s ${(day.dtexti || "").toUpperCase()}</div>
        `;
        weatherGrid.appendChild(item);
      });

      if (spaFetchedNote) {
        const note = formatFetchedNote(fetched);
        spaFetchedNote.textContent = note ?? "";
        spaFetchedNote.hidden = !note;
      }
    })
    .catch(() => {
      weatherGrid.innerHTML = blikaError;
    });
}

// ── Veiðispá ─────────────────────────────────────────────────────────────────

async function fetchHistoricalCloud() {
  const { lat, lon } = FORECAST_CONFIG.location;
  const now   = new Date();
  const end   = new Date(+now - 86400000);
  const start = new Date(+now - 4 * 86400000);
  const fmt   = (d) => d.toISOString().slice(0, 10);
  const url   = `${FORECAST_CONFIG.api.openMeteoArchive}?latitude=${lat}&longitude=${lon}` +
                `&hourly=cloud_cover&start_date=${fmt(start)}&end_date=${fmt(end)}&timezone=UTC`;
  const data  = await fetch(url).then((r) => r.json());
  if (!data.hourly?.time?.length) return null;
  return data.hourly.time.map((t, i) => ({
    utcHour:    new Date(t.endsWith("Z") ? t : t + "Z"),
    cloudCover: data.hourly.cloud_cover[i],
  }));
}

const merkiToCloud = {
  clear: 5, partlycloudy: 25, mostlycloudy: 65, cloudy: 90,
  fog: 95, drizzle: 80, rain: 90, showers: 80, sleet: 90, snow: 90,
  chanceflurries: 70, thunder: 95, hail: 90,
};

// Handvirk íslensk dagsetningasnið. EKKI nota toLocaleDateString/toLocaleString
// með "is-IS" fyrir tölustafaraðir dags/mánaðar — ófullkomin is-IS gögn í sumum
// vöfrum/Node-útgáfum raða þá mánuði á undan degi (t.d. "7.15." í stað "15.7.").
// Sjá grunnleiðbeiningar í Obsidian: reference_icelandic_date_formatting.md
const IS_MONTHS_LONG = [
  "janúar", "febrúar", "mars", "apríl", "maí", "júní",
  "júlí", "ágúst", "september", "október", "nóvember", "desember",
];
const IS_WEEKDAYS_SHORT = ["sun.", "mán.", "þri.", "mið.", "fim.", "fös.", "lau."];

function formatDayMonthDot(date) {
  return `${date.getUTCDate()}.${date.getUTCMonth() + 1}.`;
}
function formatDayMonthNameLong(date) {
  return `${date.getUTCDate()}. ${IS_MONTHS_LONG[date.getUTCMonth()]}`;
}
function formatWeekdayDayMonth(date) {
  return `${IS_WEEKDAYS_SHORT[date.getUTCDay()]} ${formatDayMonthDot(date)}`;
}

// Byggir "Gögn sótt [dagur]. [mánuður] kl. [HH:MM]." úr fetched-tímastimplinum
// í vedurspa.json. Skilar null ef tímastimpillinn vantar eða er ógildur, svo
// kallandinn geti sleppt línunni alveg í stað þess að sýna "Invalid Date".
function formatFetchedNote(fetchedIso) {
  if (!fetchedIso) return null;
  const fetchedDate = new Date(fetchedIso);
  if (isNaN(fetchedDate.getTime())) return null;

  const timeStr = fetchedDate.toLocaleTimeString("is-IS", {
    hour: "2-digit", minute: "2-digit", hour12: false,
    timeZone: "Atlantic/Reykjavik",
  });
  let note = `Gögn sótt ${formatDayMonthNameLong(fetchedDate)} kl. ${timeStr}.`;

  const ageHours = (Date.now() - fetchedDate.getTime()) / (60 * 60 * 1000);
  if (ageHours > 48) {
    note += " Athugið að gögnin gætu verið úrelt.";
  }
  return note;
}

// ── „Horfa á upphafið“ í hero: fletta að myndbandinu og spila það ───────────
// Án þessa fletti hnappurinn bara að myndbandinu og gesturinn þurfti að smella aftur.
// Ef vafrinn leyfir ekki sjálfvirka spilun stendur myndbandið tilbúið og ekkert brotnar.
(function () {
  const btn = document.getElementById('hero-play');
  const frame = document.querySelector('#upphafid iframe');
  if (!btn || !frame) return;
  const wrap = document.getElementById('upphafid');
  // Staðsetning sem miðjar myndbandið á skjánum, en aldrei undir föstu valmyndinni
  const targetTop = () => {
    const r = wrap.getBoundingClientRect();
    return r.top + window.scrollY - Math.max(72, (window.innerHeight - r.height) / 2);
  };
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: targetTop(), behavior: 'smooth' });
    // Myndir sem hlaðast á leiðinni geta hliðrað síðunni: leiðrétta þegar flettingu lýkur,
    // og ræsa myndbandið fyrst þá (að skipta um src á meðan getur stöðvað flettinguna).
    setTimeout(() => {
      window.scrollTo({ top: targetTop(), behavior: 'smooth' });
      if (!frame.src.includes('autoplay=1')) {
        frame.src += (frame.src.includes('?') ? '&' : '?') + 'autoplay=1';
      }
    }, 900);
  });
})();

// ── Support: copy-to-clipboard ──────────────────────────────────────────────
(function () {
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      // Sýnileg staðfesting („Afritað“ / „Afritun tókst ekki“) fyrir ofan hnappinn, ekki bara aria-label
      const flash = (cls, label) => {
        const status = document.getElementById('copy-status');
        if (status) status.textContent = label;
        const orig = btn.dataset.origLabel || btn.getAttribute('aria-label');
        btn.dataset.origLabel = orig;
        btn.classList.remove('copied', 'copy-failed');
        btn.classList.add(cls);
        btn.setAttribute('aria-label', label);
        setTimeout(() => {
          btn.classList.remove(cls);
          btn.setAttribute('aria-label', orig);
        }, 1800);
      };
      const copy = navigator.clipboard
        ? navigator.clipboard.writeText(btn.dataset.copy)
        : Promise.reject(new Error('no clipboard'));
      copy.then(() => flash('copied', 'Afritað'))
          .catch(() => flash('copy-failed', 'Afritun tókst ekki, afritaðu handvirkt'));
    });
  });
})();

// ── Stillur: smellt á mynd opnar hana stærri í <dialog> ─────────────────────
// <dialog> sér sjálft um Esc, fókus og að loka á bakgrunn; við skilum fókus á myndina sem var opnuð.
(function () {
  const dialog = document.getElementById("still-dialog");
  if (!dialog || typeof dialog.showModal !== "function") return;
  const caption = document.getElementById("still-dialog-caption");
  // Myndin er búin til hér (ekki í HTML) svo ekkert <img> standi án src áður en glugginn opnast
  const img = document.createElement("img");
  img.id = "still-dialog-img";
  img.alt = "";
  caption.before(img);
  let opener = null;

  document.querySelectorAll(".still").forEach((btn) => {
    btn.addEventListener("click", () => {
      const thumb = btn.querySelector("img");
      opener = btn;
      img.src = btn.dataset.full;
      img.alt = thumb.alt;
      caption.textContent = thumb.alt;
      dialog.showModal();
    });
  });
  // Smellt utan við myndina (á bakgrunninn) lokar líka
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  // Vafrinn skilar fókus sjálfur eftir „close“, svo við bíðum eitt augnablik og setjum hann á myndina
  dialog.addEventListener("close", () => { if (opener) setTimeout(() => opener.focus(), 0); });
})();

