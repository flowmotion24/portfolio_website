/* Alle Bewegungen, die am Scrollen hängen. Ohne JavaScript oder mit
   "Bewegung reduzieren" bleibt die Seite ruhig und vollständig lesbar. */
(() => {
  if (!document.documentElement.classList.contains("bewegt")) return;
  const $ = (s) => document.querySelector(s);
  const begrenzen = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const mischen = (a, b, t) => a + (b - a) * t;
  const schritte = []; // { messen, zeichnen }

  /* Auftakt: Die Namen gehen auseinander, das Bild füllt die Lücke */
  const auftakt = $(".auftakt");
  if (auftakt) {
    const titel = $(".auftakt__titel"), buehne = $(".auftakt__buehne"), fenster = $(".auftakt__fenster"), img = fenster.querySelector("img");
    const [vor, nach] = auftakt.querySelectorAll("h1 span");
    const GESICHT = { x: 0.53, y: 0.32 }; // Punkt im Foto, der beim Zoomen in der Mitte bleibt
    let m;
    schritte.push({
      messen() {
        const links = vor.offsetLeft + vor.offsetWidth;
        const schrift = parseFloat(getComputedStyle(vor).fontSize);
        m = {
          W: buehne.clientWidth, H: buehne.clientHeight,
          naht: (links + nach.offsetLeft) / 2,
          mitte: vor.offsetTop + vor.offsetHeight / 2 + schrift * 0.012,
          versal: schrift * 0.714,
          weg: auftakt.offsetHeight - 2 * buehne.clientHeight, // letzte Höhe gehört dem weißen Blatt
          oben: auftakt.offsetTop - buehne.offsetTop,
        };
        // Das Bild ist voll, sobald die Überschrift am unteren Rand erscheint
        m.zoom = titel ? titel.offsetTop - m.H : m.weg * 0.85;
        m.start = auftakt.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(buehne).top);
      },
      zeichnen() {
        const { W, H } = m;
        const q = begrenzen((scrollY - m.start) / m.zoom);
        const p = q * q * (3 - 2 * q) * 0.5 + q * 0.5;
        const l = m.naht * (1 - p), r = mischen(m.naht, W, p);
        const h = p ** 1.5;
        const o = mischen(m.mitte - m.versal / 2, 0, h), u = mischen(m.mitte + m.versal / 2, H, h);
        const s = Math.max((r - l) / W, (u - o) / H);
        const x = begrenzen((l + r) / 2 - GESICHT.x * W * s, r - W * s, l);
        const y = begrenzen((o + u) / 2 - GESICHT.y * H * s, u - H * s, o);
        vor.style.transform = `translateX(${l - m.naht}px)`;
        nach.style.transform = `translateX(${r - m.naht}px)`;
        fenster.style.clipPath = `inset(${o}px ${W - r}px ${H - u}px ${l}px)`;
        img.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
      },
    });
  }

  /* Überschrift füllt sich von Blau zu Schwarz */
  for (const e of document.querySelectorAll(".fuellen")) schritte.push({
    zeichnen() {
      const t = e.getBoundingClientRect().top / innerHeight;
      e.style.setProperty("--p", begrenzen((0.85 - t) / 0.5));
    },
  });

  /* Bibliothek: vertikal scrollen, horizontal bewegen */
  const bibliothek = $(".bibliothek");
  if (bibliothek) {
    const fenster = $(".bibliothek__fenster"), band = $(".bibliothek__band");
    const karten = [...bibliothek.querySelectorAll(".karte")];
    const ohneMaus = matchMedia("(hover: none)");
    let weg = 0, start = 0;
    schritte.push({
      messen() {
        weg = Math.max(0, band.offsetWidth - fenster.clientWidth);
        bibliothek.style.height = `${fenster.offsetHeight + weg}px`;
        start = bibliothek.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(fenster).top);
      },
      zeichnen() {
        band.style.transform = `translateX(${-begrenzen(scrollY - start, 0, weg)}px)`;
        // Auf dem Handy gibt es kein Hover: Die Karte in der Mitte zeigt die Maske
        if (ohneMaus.matches) for (const k of karten) {
          const b = k.getBoundingClientRect();
          k.classList.toggle("ist-aktiv", Math.abs(b.left + b.width / 2 - innerWidth / 2) < b.width * 0.3);
        }
      },
    });
    // Seitliches Wischen bewegt die Bibliothek ebenfalls
    let x0, y0, letztes, tempo, seitlich;
    fenster.addEventListener("touchstart", (e) => {
      ({ clientX: x0, clientY: y0 } = e.touches[0]); letztes = x0; tempo = 0; seitlich = null;
    }, { passive: true });
    fenster.addEventListener("touchmove", (e) => {
      const { clientX: x, clientY: y } = e.touches[0];
      if (seitlich === null && Math.hypot(x - x0, y - y0) > 6) seitlich = Math.abs(x - x0) > Math.abs(y - y0);
      if (seitlich) { tempo = letztes - x; scrollBy({ top: tempo, behavior: "instant" }); }
      letztes = x;
    }, { passive: true });
    fenster.addEventListener("touchend", () => {
      if (seitlich && Math.abs(tempo) > 2) scrollBy({ top: tempo * 14, behavior: "smooth" });
    });
    // Mit der Tastatur erreichte Karten ins Bild holen
    band.addEventListener("focusin", (e) => {
      if (!e.target.matches(":focus-visible")) return;
      const li = e.target.closest("li");
      fenster.scrollLeft = 0;
      scrollTo({ top: start + begrenzen(li.offsetLeft - (innerWidth - li.offsetWidth) / 2, 0, weg), behavior: "instant" });
    });
  }

  /* Szene: Das Bild zoomt langsam zurück */
  const szene = $(".szene");
  if (szene) schritte.push({
    zeichnen() {
      const b = szene.getBoundingClientRect();
      const p = begrenzen((innerHeight - b.top) / (innerHeight + b.height));
      szene.style.setProperty("--zoom", mischen(1.3, 1, p));
    },
  });

  /* Projektseite: Hintere Bilder bewegen sich langsamer */
  const TIEFE = { gross: 0, mittel: 0.05, klein: 0.1 };
  let stuecke = [];
  schritte.push({
    messen() {
      stuecke = [...document.querySelectorAll(".stueck")].map((e) => {
        e.style.translate = "none";
        const b = e.getBoundingClientRect();
        return { e, mitte: b.top + scrollY + b.height / 2, tiefe: TIEFE[e.className.match(/stueck--(\w+)/)[1]] };
      });
    },
    zeichnen() {
      for (const s of stuecke) {
        const ab = s.mitte - scrollY - innerHeight / 2;
        if (s.tiefe && Math.abs(ab) < innerHeight * 1.5)
          s.e.style.translate = `0 ${(-begrenzen(ab / innerHeight, -0.8, 0.8) * s.tiefe * innerWidth * 0.6).toFixed(1)}px`;
      }
    },
  });

  let geplant = false;
  const zeichnen = () => { geplant = false; for (const s of schritte) s.zeichnen(); };
  const planen = () => { if (!geplant) { geplant = true; requestAnimationFrame(zeichnen); } };
  const messen = () => { for (const s of schritte) s.messen?.(); planen(); };
  addEventListener("scroll", planen, { passive: true });
  addEventListener("resize", messen);
  addEventListener("load", messen);
  addEventListener("inhalt-bereit", messen);
  document.fonts?.ready.then(messen);
  messen();

  // Sprungziele stimmen erst, wenn die Bibliothek ihre Höhe hat
  if (bibliothek && location.hash) $(location.hash)?.scrollIntoView({ behavior: "instant" });
})();
