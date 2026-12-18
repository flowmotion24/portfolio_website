/* ==========================================================
   PORTFOLIO-SPIEL – der Bosskampf über der Projektseite.
   Der M5Stick ist per Bluetooth als Tastatur verbunden und
   schickt einzelne Tasten (siehe TASTEN unten).

   Akt 1:  Stick-Taste A halten + kippen = durch die echte
           Projektseite scrollen (Pfeiltasten).
   Akt 2:  Stick-Taste B lang = Bosskampf startet.

   Testen ohne Stick: spiel.html?test öffnen, dann mit der
   Laptop-Tastatur: f Kampf, s Scrollen, j/k/l Hand/Cutter/
   Radierer, 1/2/3 Waffe, c laden, h Ultimativ, r Neustart.
   ========================================================== */
(() => {
  // ===================== HIER ANPASSEN =====================
  // Deine ausgeschnittene Hand als PNG (mit Transparenz), z. B. "werke/hand.png".
  const HAND_BILD = "";

  // Ablauf – UNLOCK_AFTER muss genauso im Stick-Code stehen!
  const UNLOCK_AFTER = 3;      // Aktionen bis zur nächsten neuen Attacke
  // Balance
  const KI_LEBEN = 100;
  const SCHADEN = 5;           // pro richtigem Treffer
  const HEILUNG = 10;          // pro gestohlenem Werk
  const ULTI_SCHADEN = 25;
  const COMBO_MAX = 6;         // Treffer ohne Fehler bis zur Ultimativen Attacke
  const DIEB_SEK = 6;          // so lange dauert es, bis ein Werk gestohlen ist
  const WUT_GRENZE = 25;       // darunter wird die KI schneller
  const WUT_TEMPO = 1.4;
  const SCHONUNG_TEMPO = 0.67; // nach zwei Diebstählen kurz hintereinander
  const SCROLL_STOSS = 7;      // wie stark ein Pfeil-Signal die Seite anschiebt

  const MONOLOG = [
    "Ah. Ein Portfolio.",
    "Handgemacht? Wie … altmodisch.",
    "Ich kenne drei Wege, es dir zu nehmen.",
    "Und dann generiere ich es neu.",
  ];
  // ==========================================================

  const WAFFEN = {
    1: { name: "Hand", akk: "die Hand", verb: "Schlag", farbe: "var(--sp-hand)" },
    2: { name: "Cutter", akk: "den Cutter", verb: "Schnitt", farbe: "var(--sp-cut)" },
    3: { name: "Radierer", akk: "den Radierer", verb: "Radiert", farbe: "var(--sp-erase)" },
  };
  const ANGRIFFE = {
    griff: { schwaeche: 1, name: "Der Griff", text: "Die KI greift nach deiner Arbeit!",
      waffe: "Deine Waffe: die Hand", anl: "Stoß den Stick nach vorn, wie ein Boxschlag!" },
    faeden: { schwaeche: 2, name: "Scraper-Fäden", text: "Die KI saugt deine Arbeit über Fäden ab!",
      waffe: "Neue Waffe: der Cutter", anl: "Drück B auf dem Stick. Dann schnell schwingen und die Fäden kappen!" },
    slop: { schwaeche: 3, name: "Slop-Übermalung", text: "Die KI übermalt deine Arbeit mit Slop!",
      waffe: "Neue Waffe: der Radierer", anl: "Drück B auf dem Stick. Dann hin und her wischen, bis das Original wieder da ist!" },
  };
  const INTRO_REIHE = ["griff", "faeden", "slop"];
  const AKTION_TASTEN = { j: 1, k: 2, l: 3 };
  const TASTEN = { s: "Modus Scrollen", f: "Bosskampf startet", r: "Neustart", 1: "Waffe Hand",
    2: "Waffe Cutter", 3: "Waffe Radierer", j: "Aktion Hand", k: "Aktion Cutter", l: "Aktion Radierer",
    c: "Ultimativ lädt", h: "ULTIMATIVE ATTACKE", x: "Ultimativ abgebrochen",
    ArrowUp: "scroll hoch", ArrowDown: "scroll runter" };

  /* ---------- Werke aus daten.js ---------- */
  const WERKE = PROJEKTE.flatMap((p) => [
    ...(p.bilder || []).map((b) => ({ ...b, video: false, projekt: p.name })),
    ...(p.videos || []).map((b) => ({ ...b, video: true, projekt: p.name })),
  ]).filter((w) => w.datei);
  const BILDER = WERKE.filter((w) => !w.video);

  const medium = (w, klasse) => {
    const e = document.createElement(w.video ? "video" : "img");
    if (w.video) {
      Object.assign(e, { src: `${w.datei}#t=0.001`, muted: true, loop: true, playsInline: true, autoplay: true });
      e.setAttribute("muted", "");
      e.setAttribute("playsinline", "");
    } else {
      e.src = w.datei;
      e.alt = w.alt || w.projekt;
    }
    if (klasse) e.className = klasse;
    return e;
  };
  const mischen = (liste) => {
    const a = [...liste];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };

  /* ---------- Oberfläche bauen ---------- */
  const html = (s) => { const t = document.createElement("template"); t.innerHTML = s.trim(); return t.content.firstChild; };
  const arena = html(`
    <section class="sp-arena" aria-live="polite">
      <div class="sp-kopf">
        <span class="sp-waffe">Waffe: Hand</span>
        <span class="sp-leben">KI <span class="sp-balken"><span class="sp-hp"></span></span></span>
        <span class="sp-ulti"><span>Ultimativ</span></span>
      </div>
      <div class="sp-dieb">
        <div class="sp-werk"><div class="sp-slop"></div></div>
        <svg class="sp-faeden" viewBox="0 0 100 100" preserveAspectRatio="none">
          <line x1="0" y1="12" x2="100" y2="-30"/><line x1="0" y1="38" x2="100" y2="22"/>
          <line x1="0" y1="62" x2="100" y2="78"/><line x1="0" y1="88" x2="100" y2="130"/>
        </svg>
        <div class="sp-hand"></div>
      </div>
      <div class="sp-beute"></div>
      <div class="sp-meldung"></div>
      <div class="sp-ebene sp-auftritt">
        <div class="sp-auftritt__zeile"></div>
        <div class="sp-silhouetten"><span>✋</span><span>〰️</span><span>✦</span></div>
      </div>
      <div class="sp-ebene sp-freeze">
        <div class="sp-freeze__tag">NEUE ATTACKE</div>
        <div class="sp-freeze__name"></div>
        <div class="sp-freeze__waffe"></div>
        <div class="sp-freeze__anleitung"></div>
        <div class="sp-freeze__stick">▼ Schau auf den Stick ▼</div>
      </div>
      <div class="sp-ebene sp-sieg">
        <h2>Portfolio gerettet!</h2>
        <p class="sp-sieg__text"></p>
        <div class="sp-sieg__raster"></div>
        <div class="sp-sieg__knoepfe">
          <button class="voll" type="button" data-tun="weiter">Weiter durchs Portfolio scrollen</button>
          <button type="button" data-tun="nochmal">Nochmal kämpfen</button>
        </div>
      </div>
    </section>`);
  const tippen = html(`<div class="sp-tippen">Einmal tippen, dann den Stick benutzen</div>`);
  const status = html(`<div class="sp-status">Stick</div>`);
  const log = html(`<div class="sp-log"></div>`);
  document.body.append(arena, tippen, status, log);
  if (new URLSearchParams(location.search).has("test")) document.body.classList.add("sp-test");

  const q = (s) => arena.querySelector(s);
  const el = {
    waffe: q(".sp-waffe"), hp: q(".sp-hp"), ulti: q(".sp-ulti"), dieb: q(".sp-dieb"), werk: q(".sp-werk"),
    slop: q(".sp-slop"), faeden: q(".sp-faeden"), hand: q(".sp-hand"), beute: q(".sp-beute"), meldung: q(".sp-meldung"),
    auftritt: q(".sp-auftritt"), auftrittZeile: q(".sp-auftritt__zeile"), silhouetten: q(".sp-silhouetten"),
    freeze: q(".sp-freeze"), freezeName: q(".sp-freeze__name"), freezeWaffe: q(".sp-freeze__waffe"),
    freezeAnl: q(".sp-freeze__anleitung"), sieg: q(".sp-sieg"), siegText: q(".sp-sieg__text"), siegRaster: q(".sp-sieg__raster"),
  };
  for (let i = 0; i < COMBO_MAX; i++) el.ulti.append(document.createElement("i"));
  el.hand.innerHTML = HAND_BILD ? `<img src="${HAND_BILD}" alt="">` : "✋";

  /* ---------- Zustand ---------- */
  let s = { modus: "scroll" };
  let kampfId = 0;            // macht alte Zeitgeber nach einem Neustart wirkungslos
  let scrollTempo = 0, statusZeit = 0;
  const logZeilen = [];
  const spaeter = (ms, fn) => { const id = kampfId; setTimeout(() => { if (id === kampfId) fn(); }, ms); };
  const meldung = (t) => { el.meldung.textContent = t; };

  /* ---------- Tasten vom Stick (oder Laptop) ---------- */
  addEventListener("pointerdown", () => tippen.remove(), { once: true });
  addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (!(k in TASTEN)) return;
    e.preventDefault();
    tippen.remove();
    signal(k);

    if (k === "s") scrollModus();
    else if (k === "f" || k === "r") startKampf();
    else if (k in WAFFEN) zeigeWaffe(+k);
    else if (k in AKTION_TASTEN) aktion(AKTION_TASTEN[k]);
    else if (k === "c") laden(true);
    else if (k === "x") laden(false);
    else if (k === "h") ultimativ();
    else if (k === "ArrowDown") scrollTempo += SCROLL_STOSS;
    else if (k === "ArrowUp") scrollTempo -= SCROLL_STOSS;
  });
  arena.addEventListener("click", (e) => {
    const tun = e.target.closest("[data-tun]")?.dataset.tun;
    if (tun === "weiter") scrollModus();
    if (tun === "nochmal") startKampf();
  });

  function signal(k) {
    statusZeit = Date.now();
    status.textContent = "Stick ✓";
    status.classList.add("ist-an");
    logZeilen.unshift(`${new Date().toLocaleTimeString("de-DE")}  ${k.padEnd(9)} → ${TASTEN[k]}`);
    logZeilen.length = Math.min(logZeilen.length, 6);
    log.textContent = logZeilen.join("\n");
  }
  setInterval(() => { if (Date.now() - statusZeit > 3000) status.classList.remove("ist-an"); }, 500);

  function scrollModus() {
    kampfId++;
    s = { modus: "scroll" };
    document.documentElement.classList.remove("sp-kampf");
    arena.classList.remove("ist-wut", "laedt", "friert");
    el.werk.querySelector("video")?.pause();
  }
  function zeigeWaffe(w) {
    el.waffe.textContent = `Waffe: ${WAFFEN[w].name}`;
    el.waffe.style.color = WAFFEN[w].farbe;
  }

  /* ---------- Anzeigen ---------- */
  function zeigeLeben() {
    s.hp = Math.max(0, Math.min(KI_LEBEN, s.hp));
    el.hp.style.width = `${(s.hp / KI_LEBEN) * 100}%`;
    const warWut = s.wut;
    s.wut = s.hp > 0 && s.hp <= WUT_GRENZE;
    arena.classList.toggle("ist-wut", s.wut);
    if (s.wut && !warWut) spaeter(900, () => meldung("Die KI rastet aus! Sie wird schneller. Zeit für die Ultimative Attacke!"));
  }
  function zeigeUlti() {
    const voll = s.ultiBereit ? COMBO_MAX : s.combo;
    el.ulti.querySelectorAll("i").forEach((p, i) => p.classList.toggle("an", i < voll));
    el.ulti.classList.toggle("bereit", s.ultiBereit);
  }
  function zeigeBeute() {
    el.beute.replaceChildren(...(s.gestohlen.length ? ["Beute der KI", ...s.gestohlen.map((w) => medium(w))] : []));
  }

  /* ---------- Kampf starten: Auftritt der KI ---------- */
  function startKampf() {
    kampfId++;
    s = { modus: "kampf", phase: "auftritt", hp: KI_LEBEN, combo: 0, ultiBereit: false, total: 0,
      eingefuehrt: 0, freezeGeplant: false, angriff: null, verlauf: [], p: 0, aufloesen: false,
      gedroht: false, reihe: mischen(WERKE), nr: -1, werkJetzt: null, gestohlen: [],
      diebZeiten: [], schonungBis: 0, wut: false, treffer: 0 };
    document.documentElement.classList.add("sp-kampf");
    zeigeWaffe(1); zeigeLeben(); zeigeUlti(); zeigeBeute();
    delete arena.dataset.angriff;
    arena.classList.remove("friert", "laedt");
    for (const e of [el.freeze, el.sieg]) e.classList.remove("an");
    el.auftritt.classList.add("an");
    el.silhouetten.classList.remove("an");
    el.auftrittZeile.textContent = "";
    meldung("");

    MONOLOG.forEach((zeile, i) => spaeter(i * 1500, () => {
      el.auftrittZeile.textContent = zeile;
      if (i === 2) el.silhouetten.classList.add("an");
    }));
    spaeter(MONOLOG.length * 1500, () => {
      el.auftritt.classList.remove("an");
      s.phase = "kampf";
      neueRunde();
    });
  }

  /* ---------- Nächster Angriff ---------- */
  const schwelle = (n) => n * (1 + UNLOCK_AFTER); // gleiche Rechnung wie im Stick

  function werkZeigen(w) {
    // Größe nach Seitenverhältnis des Werks, damit nichts abgeschnitten wird
    const verh = (w.breite || 4) / (w.hoehe || 3);
    const breite = Math.min(innerWidth * 0.5, 620, innerHeight * 0.55 * verh);
    el.dieb.style.width = `${breite}px`;
    el.dieb.style.height = `${breite / verh}px`;
    el.werk.querySelector("img, video")?.remove();
    el.werk.prepend(medium(w));
  }

  function neueRunde() {
    if (s.phase !== "kampf") return;
    s.nr = (s.nr + 1) % s.reihe.length;
    s.werkJetzt = s.reihe[s.nr];
    werkZeigen(s.werkJetzt);

    for (const e of [el.dieb, el.hand, el.slop, el.werk]) e.style.transition = "none";
    el.dieb.style.transform = "none";
    el.hand.style.opacity = 1;
    el.slop.style.opacity = 0;
    el.werk.style.filter = "none";
    el.faeden.classList.remove("gekappt");
    arena.classList.remove("laedt");

    // Angriff wählen: zuerst die Einführungen, danach zufällig
    let typ;
    if (s.eingefuehrt < 3 && s.total >= schwelle(s.eingefuehrt)) {
      typ = INTRO_REIHE[s.eingefuehrt];
      s.eingefuehrt++;
      s.freezeGeplant = true;
    } else {
      let pool = INTRO_REIHE.slice(0, Math.max(1, s.eingefuehrt));
      const [a, b] = s.verlauf.slice(-2);
      if (pool.length > 1 && a && a === b) pool = pool.filter((t) => t !== a); // nie 3x dieselbe Waffe
      typ = pool[Math.floor(Math.random() * pool.length)];
    }
    s.angriff = typ;
    s.verlauf.push(typ);
    arena.dataset.angriff = typ;
    s.p = 0;
    s.gedroht = false;
    s.aufloesen = false;
    meldung(ANGRIFFE[typ].text);
  }

  /* ---------- Freeze: neue Attacke wird erklärt ---------- */
  function einfrieren() {
    s.phase = "freeze";
    const a = ANGRIFFE[s.angriff];
    el.freezeName.textContent = a.name;
    el.freezeWaffe.textContent = a.waffe;
    el.freezeWaffe.style.color = WAFFEN[a.schwaeche].farbe;
    el.freezeAnl.textContent = a.anl;
    el.freeze.classList.add("an");
    arena.classList.add("friert");
    meldung("");
  }
  function auftauen() {
    el.freeze.classList.remove("an");
    arena.classList.remove("friert");
    s.freezeGeplant = false;
    s.phase = "kampf";
  }

  /* ---------- Aktionen ---------- */
  function aktion(w) {
    zeigeWaffe(w);
    if (s.modus !== "kampf") return;
    s.total++;                                   // zählt jede Aktion, genau wie der Stick

    if (s.phase === "freeze") {
      if (w === ANGRIFFE[s.angriff].schwaeche) { auftauen(); treffer(w); }
      return;
    }
    if (s.phase !== "kampf" || !s.angriff || s.aufloesen) return;

    const a = ANGRIFFE[s.angriff];
    if (a.schwaeche === w) return treffer(w);
    if (!s.ultiBereit) s.combo = Math.max(0, s.combo - 1);
    zeigeUlti();
    meldung(`${WAFFEN[w].name} wirkt hier nicht. Drück B für ${WAFFEN[a.schwaeche].akk}!`);
    arena.animate([{ translate: "0" }, { translate: "-14px" }, { translate: "14px" }, { translate: "0" }], { duration: 280 });
  }

  function treffer(w) {
    s.treffer++;
    s.hp -= SCHADEN;
    s.combo++;
    let text = `${WAFFEN[w].verb}! „${s.werkJetzt.projekt}“ gerettet.`;
    if (!s.ultiBereit && s.combo >= COMBO_MAX) {
      s.ultiBereit = true;
      text = "Ultimative Attacke geladen! Halte A auf dem Stick, dann nach vorn stoßen.";
    }
    abwehren();
    zeigeLeben(); zeigeUlti();
    meldung(text);
    if (s.hp <= 0) spaeter(600, sieg);
    else spaeter(1000, neueRunde);
  }

  // Angriff auflösen: Hand fliegt weg, Fäden fallen, Slop verschwindet
  function abwehren() {
    s.aufloesen = true;
    el.dieb.style.transition = "transform .5s ease-out";
    el.dieb.style.transform = "none";
    el.hand.style.transition = "transform .55s ease-in, opacity .55s";
    el.hand.style.transform = "translate(45vw, -120%) rotate(80deg)";
    el.hand.style.opacity = 0;
    el.faeden.classList.add("gekappt");
    el.slop.style.transition = "opacity .6s";
    el.slop.style.opacity = 0;
    el.werk.style.transition = "filter .6s";
    el.werk.style.filter = "none";
  }

  // Die KI war schneller: Werk gestohlen, KI heilt sich
  function diebstahl() {
    s.aufloesen = true;
    s.gestohlen.push(s.werkJetzt);
    s.hp += HEILUNG;
    if (!s.ultiBereit) s.combo = 0;
    el.dieb.style.transition = "transform .7s ease-in";
    el.dieb.style.transform = "translateX(90vw) rotate(25deg)";
    zeigeLeben(); zeigeUlti(); zeigeBeute();
    meldung(`Gestohlen! Die KI frisst „${s.werkJetzt.projekt}“ und heilt sich (+${HEILUNG}).`);

    // Schonung: zwei Diebstähle innerhalb von 20 s -> KI wird kurz langsamer
    const jetzt = Date.now();
    s.diebZeiten = s.diebZeiten.filter((t) => jetzt - t < 20000).concat(jetzt);
    if (s.diebZeiten.length >= 2) s.schonungBis = jetzt + 15000;
    spaeter(1300, neueRunde);
  }

  /* ---------- Ultimative Attacke ---------- */
  function laden(an) {
    const aktiv = an && s.modus === "kampf" && s.phase === "kampf";
    arena.classList.toggle("laedt", aktiv);
    if (!aktiv) return;
    meldung(s.ultiBereit
      ? "Lädt … jetzt nach vorn stoßen!"
      : `Noch nicht geladen (${s.combo}/${COMBO_MAX}). Erst Treffer ohne Fehler sammeln!`);
  }

  function ultimativ() {
    arena.classList.remove("laedt");
    if (s.modus !== "kampf" || s.phase !== "kampf") return;
    if (!s.ultiBereit) return meldung(`Noch nicht geladen (${s.combo}/${COMBO_MAX}).`);
    s.ultiBereit = false;
    s.combo = 0;
    s.hp -= ULTI_SCHADEN;
    abwehren();
    explosion(18);
    zeigeLeben(); zeigeUlti();
    meldung(`ULTIMATIVE ATTACKE! Deine Arbeiten treffen die KI mit voller Wucht. −${ULTI_SCHADEN}`);
    if (s.hp <= 0) spaeter(1400, sieg);
    else spaeter(2600, neueRunde);
  }

  // Deine Arbeiten fliegen als Collage aus der Mitte heraus
  function explosion(anzahl) {
    arena.animate([{ backgroundColor: "#fff" }, { backgroundColor: "rgba(0,0,0,.82)" }], { duration: 500 });
    for (const w of mischen(BILDER).slice(0, anzahl)) {
      const f = medium(w, "sp-flug");
      arena.append(f);
      const winkel = Math.random() * Math.PI * 2, weite = 40 + Math.random() * 40;
      const x = Math.cos(winkel) * weite, y = Math.sin(winkel) * weite;
      f.animate([
        { transform: "translate(-50%, -50%) scale(.1) rotate(0deg)", opacity: 1 },
        { transform: `translate(calc(-50% + ${x}vw), calc(-50% + ${y}vh)) scale(1) rotate(${Math.random() * 360 - 180}deg)`, opacity: 0 },
      ], { duration: 1400 + Math.random() * 600, easing: "cubic-bezier(.1,.7,.3,1)", fill: "forwards" })
        .onfinish = () => f.remove();
    }
  }

  /* ---------- Sieg: KI zerfällt, gestohlene Werke kommen zurück ---------- */
  function sieg() {
    s.phase = "sieg";
    delete arena.dataset.angriff;
    el.werk.querySelector("video")?.pause();
    explosion(30);
    meldung("Die KI zerfällt in Schnipsel …");
    const zurueck = s.gestohlen.length;
    s.gestohlen = [];
    zeigeBeute();
    el.siegText.textContent = `${s.treffer} Angriffe abgewehrt · ` + (zurueck
      ? `${zurueck} gestohlene ${zurueck === 1 ? "Arbeit" : "Arbeiten"} zurückerobert`
      : "keine einzige Arbeit verloren");
    el.siegRaster.replaceChildren(...mischen(BILDER).slice(0, 24).map((w) => medium(w)));
    spaeter(1800, () => { el.sieg.classList.add("an"); meldung(""); });
  }

  /* ---------- Animation pro Bild ---------- */
  let zuletzt = performance.now();
  function tick(t) {
    const dt = Math.min(0.1, (t - zuletzt) / 1000);
    zuletzt = t;

    // Akt 1: die echte Seite sanft scrollen
    if (s.modus === "scroll" && Math.abs(scrollTempo) > 0.2) {
      scrollBy({ top: scrollTempo, behavior: "instant" });
      scrollTempo *= 0.88;
    }

    if (s.modus === "kampf" && s.phase === "kampf" && s.angriff && !s.aufloesen) {
      let tempo = 1 / DIEB_SEK;
      if (s.wut) tempo *= WUT_TEMPO;
      if (Date.now() < s.schonungBis) tempo *= SCHONUNG_TEMPO;
      s.p += dt * tempo;

      if (s.freezeGeplant && s.p >= 0.18) einfrieren();
      else if (s.p >= 1) diebstahl();
      else if (s.p >= 0.7 && !s.gedroht) { s.gedroht = true; meldung("Gleich gehört sie mir …"); }

      if (s.phase === "kampf" && !s.aufloesen) {
        const anflug = Math.min(1, s.p / 0.25);          // Angriff kommt heran
        const zug = Math.max(0, (s.p - 0.25) / 0.75);    // Arbeit wird weggezogen
        el.dieb.style.transform = `translateX(${zug * 40}vw) rotate(${zug * 8}deg)`;
        if (s.angriff === "griff") el.hand.style.transform = `translate(${(1 - anflug) * 70}vw, -50%)`;
        else if (s.angriff === "faeden") el.faeden.style.transform = `scaleX(${anflug})`;
        else if (s.angriff === "slop") {
          el.slop.style.opacity = anflug;
          el.werk.style.filter = `blur(${anflug * 5}px) saturate(${1 + anflug * 2}) hue-rotate(${anflug * 40}deg)`;
        }
      }
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
