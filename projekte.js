/* Baut aus daten.js die Projektkarten, die Projektseite und die Werkseiten. */
(() => {
  const el = (tag, attribute = {}, ...kinder) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attribute)) if (v != null && v !== false) e.setAttribute(k, v);
    e.append(...kinder.filter((k) => k != null));
    return e;
  };

  // Text aus daten.js: Eine Leerzeile beginnt einen neuen Absatz, einfache Zeilenumbrüche zählen nicht
  const absaetze = (text) => (text || "").split(/\n\s*\n/).map((t) => t.trim()).filter(Boolean).map((t) => el("p", {}, t));

  // Videos stehen in daten.js unter "videos" und werden jeweils das große Werk der nächsten Dreiergruppe
  const alle = PROJEKTE.flatMap((p) => {
    p.id = p.id.trim().toLowerCase().replace(/[^a-z0-9äöüß]+/g, "-"); // Leerzeichen sind in Links nicht erlaubt
    p.werke = [...p.bilder];
    (p.videos || []).forEach((v, i) => p.werke.splice(3 * (i + 1), 0, Object.assign(v, { video: true })));
    return p.werke.map((b) => Object.assign(b, {
      projekt: p,
      id: `${p.id}-${b.video ? "video-" : ""}${b.nr}`,
      titel: b.titel || `${p.name}${b.video ? " Video" : ""} ${b.nr}`,
    }));
  });

  /* Videos: stumm, in Schleife und nur, solange sie zu sehen sind */
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sichtbar = new IntersectionObserver((eintraege) => {
    for (const { target, isIntersecting } of eintraege)
      if (isIntersecting) target.play().catch(() => {}); else target.pause();
  }, { rootMargin: "200px" });
  const film = (b) => {
    // #t=0.001 zeigt auf dem iPhone das erste Bild, bevor das Video läuft
    const v = el("video", { src: `${b.datei}#t=0.001`, width: b.breite, height: b.hoehe, loop: "", muted: "", playsinline: "", preload: "metadata", "aria-label": b.alt || b.titel });
    v.muted = true;
    return v;
  };

  const bild = (b, attribute = {}) => {
    if (b.video) {
      const v = film(b);
      if (!ruhig) sichtbar.observe(v);
      return v;
    }
    return el("img", { src: b.datei, width: b.breite, height: b.hoehe, alt: b.alt || b.titel, loading: "lazy", decoding: "async", ...attribute });
  };

  /* Vollbild: für alle Werke ohne eigenen Text -------------- */
  let vollbild, stelle = 0; // stelle: Scrollposition vor dem Öffnen
  function vollbildOeffnen(b) {
    if (!vollbild) {
      const zu = el("button", { class: "vollbild__zu", type: "button", "aria-label": "Schließen" });
      vollbild = el("dialog", { class: "vollbild" }, el("div", { class: "vollbild__inhalt" }), zu);
      document.body.append(vollbild);
      vollbild.addEventListener("click", () => vollbild.close()); // x oder irgendwo klicken, Esc geht auch
      vollbild.addEventListener("close", () => {
        vollbild.firstChild.replaceChildren();
        if (history.state?.vollbild) history.back();
      });
      // Die Zurück-Taste am Handy schließt das Bild, statt die Seite zu verlassen
      addEventListener("popstate", () => {
        if (vollbild.open) vollbild.close();
        scrollTo({ top: stelle, behavior: "instant" });
        setTimeout(() => { history.scrollRestoration = "auto"; }, 300); // erst, wenn der Browser fertig ist
      });
    }
    let inhalt;
    if (b.video) {
      inhalt = film(b);
      inhalt.controls = ruhig;
      if (!ruhig) inhalt.play().catch(() => { inhalt.controls = true; });
      inhalt.addEventListener("click", (e) => { if (inhalt.controls) e.stopPropagation(); });
    } else inhalt = el("img", { src: b.datei, alt: b.alt || b.titel });
    vollbild.firstChild.replaceChildren(inhalt);
    vollbild.setAttribute("aria-label", b.titel);
    stelle = scrollY;
    history.scrollRestoration = "manual"; // sonst springt die Seite beim Schließen zum Projektanfang
    vollbild.showModal();
    history.pushState({ vollbild: true }, "");
  }

  // Mit Text: Link zur eigenen Seite. Ohne Text: Vollbild.
  function werkLink(b, attribute, ...kinder) {
    if (b.text?.trim()) return el("a", { ...attribute, href: `werk.html?id=${encodeURIComponent(b.id)}` }, ...kinder);
    const a = el("a", { ...attribute, href: b.datei, "aria-haspopup": "dialog" }, ...kinder);
    a.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      vollbildOeffnen(b);
    });
    return a;
  }

  /* Startseite: Karten mit Buchstabenmaske ------------------ */
  const ende = document.querySelector(".bibliothek__ende");
  if (ende) {
    for (const p of PROJEKTE) {
      const laenge = Math.max(...p.karte.map((z) => z.length));
      ende.before(el("li", {},
        el("a", { class: "karte", href: `projekte.html#${p.id}` },
          el("span", { class: "karte__bild" },
            el("img", { src: p.kartenbild, alt: "", loading: "lazy" }),
            el("span", { class: "karte__maske", "aria-hidden": "true", style: `--laenge:${laenge}` },
              ...p.karte.map((z) => el("span", {}, z)))),
          el("span", { class: "karte__name" }, p.name))));
    }
  }

  /* Projektseite: Bilder in drei Tiefen ----------------------
     Alle Maße in Prozent der Seitenbreite. Kleiner = weiter hinten. */
  const RAND = 4;
  const FORMATE = {
    breit: { gross: [52, 50, 43], mittel: [32, 29, 35], klein: [22, 24, 20], wort: 14 },
    hoch: { gross: [64, 76, 84], mittel: [60, 64, 56], klein: [46, 44, 48], wort: 20 },
  };
  const ZEILE = 0.86, GRUNDLINIE = 0.8; // Zeilenhöhe und Lage der Grundlinie in em

  function anordnen(p, format) {
    const m = FORMATE[format], schmal = format === "hoch";
    const fertig = [];
    // Lange Überschriften werden kleiner, damit sie auf die Seite passen
    const wort = Math.min(m.wort, 185 / Math.max(...p.titelzeilen.map((z) => z.length)));
    let titelY = 0;

    for (let g = 0; g * 3 < p.werke.length; g++) {
      const [a, b, c] = p.werke.slice(g * 3, g * 3 + 3);
      const form = (x, stufe) => {
        if (!x) return null;
        const w = m[stufe][g % 3];
        return { b: x, stufe, w, h: (w * x.hoehe) / x.breite, x: RAND, y: 0 };
      };
      const gross = form(a, "gross"), mittel = form(b, "mittel"), klein = form(c, "klein");
      const rechts = (f) => 100 - RAND - f.w;

      if (g === 0) {
        // Kleines Bild hinter der Überschrift, großes davor
        const hinten = klein ? klein.h : 0;
        const zeilen = p.titelzeilen.length;
        const unterlaenge = /[gjpqy]/.test(p.titelzeilen.at(-1));
        titelY = schmal ? hinten * 0.62 : hinten * 0.4;
        const grund = titelY + wort * ((zeilen - 1) * ZEILE + GRUNDLINIE);
        // Das große Bild verdeckt nur das Ende der Überschrift, aber nie ein g, j, p, q oder y
        const verdeckt = unterlaenge && schmal ? -0.26 : 0.22;
        gross.y = grund - verdeckt * wort;
        if (schmal) {
          if (klein) klein.x = rechts(klein);
          if (mittel) { mittel.x = rechts(mittel); mittel.y = gross.y + gross.h - mittel.h * 0.15; }
        } else {
          if (mittel) { mittel.x = gross.x + gross.w - 4; mittel.y = Math.max(hinten * 0.82, titelY + wort * 0.5); }
          if (klein) klein.x = 60;
        }
      } else if (schmal) {
        if (mittel) { mittel.x = rechts(mittel); mittel.y = gross.h - mittel.h * 0.15; }
        if (klein) klein.y = mittel.y + mittel.h * 0.72;
      } else {
        if (mittel) { mittel.x = gross.x + gross.w - 4; mittel.y = gross.h * 0.28; }
        if (klein) { klein.x = Math.min(mittel.x + mittel.w - 4, 98 - klein.w); klein.y = mittel.y - klein.h * 0.6; }
      }

      const gruppe = [gross, mittel, klein].filter(Boolean);
      const spiegeln = g % 2 === 0;
      if (spiegeln) for (const f of gruppe) f.x = 100 - f.x - f.w;

      // So weit nach unten schieben, dass sich Gruppen nur leicht überlappen
      let weg = g === 0 ? 0 : -Infinity;
      if (g > 0) for (const n of gruppe) for (const o of fertig)
        if (n.x < o.x + o.w && o.x < n.x + n.w) weg = Math.max(weg, o.y + o.h - 5 - n.y);
      for (const f of gruppe) f.y += weg;
      fertig.push(...gruppe);
    }
    return { fertig, titelY, wort, hoehe: Math.max(...fertig.map((f) => f.y + f.h)) };
  }

  const lage = (k, f) => `--${k}x:${f.x.toFixed(2)};--${k}y:${f.y.toFixed(2)};--${k}w:${f.w};`;

  function projektBauen(p) {
    const breit = anordnen(p, "breit"), hoch = anordnen(p, "hoch");
    const sektion = el("section", {
      class: `projekt${p.dunkel ? " projekt--dunkel" : ""}`, id: p.id, "aria-labelledby": `${p.id}-titel`,
    });
    const flaeche = el("div", { class: "projekt__flaeche", style: `--bh:${breit.hoehe.toFixed(2)};--hh:${hoch.hoehe.toFixed(2)}` });
    flaeche.append(el("h2", {
      class: "projekt__wort", id: `${p.id}-titel`, style: `--by:${breit.titelY.toFixed(2)};--hy:${hoch.titelY.toFixed(2)};--bs:${breit.wort.toFixed(2)};--hs:${hoch.wort.toFixed(2)}`,
    }, ...p.titelzeilen.flatMap((z) => [el("span", {}, z), " "])));
    breit.fertig.forEach((f, i) => {
      flaeche.append(werkLink(f.b, {
        class: `stueck stueck--${f.stufe}`, id: f.b.id,
        style: lage("b", f) + lage("h", hoch.fertig[i]),
      }, bild(f.b)));
    });
    sektion.append(flaeche);
    if (p.text?.trim()) sektion.append(el("div", { class: "projekt__text" }, ...absaetze(p.text)));
    return sektion;
  }

  // Fehlen breite/hoehe in daten.js, werden sie aus der Datei gelesen
  const masseErgaenzen = () => Promise.all(alle.filter((b) => !b.breite || !b.hoehe).map((b) => new Promise((ok) => {
    const i = b.video ? document.createElement("video") : new Image();
    i.onload = i.onloadedmetadata = () => { b.breite = i.naturalWidth || i.videoWidth; b.hoehe = i.naturalHeight || i.videoHeight; ok(); };
    i.onerror = () => { b.breite = 4; b.hoehe = 3; ok(); };
    i.src = b.datei;
  })));

  const raum = document.querySelector(".raum");
  if (raum) masseErgaenzen().then(() => {
    const liste = raum.querySelector(".raum__liste");
    for (const p of PROJEKTE) {
      liste.append(el("li", {}, el("a", { class: "knopf", href: `#${p.id}` }, p.name)));
      raum.append(projektBauen(p));
    }
    const ziel = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (ziel) ziel.scrollIntoView({ behavior: "instant", block: ziel.matches(".stueck") ? "center" : "start" });
    dispatchEvent(new Event("inhalt-bereit"));
  });

  /* Werkseite ---------------------------------------------- */
  const werk = document.querySelector(".werk");
  if (werk) {
    const id = new URLSearchParams(location.search).get("id");
    const b = alle.find((x) => x.id === id);
    const zurueck = (ziel) => el("a", { class: "knopf knopf--voll", href: ziel },
      el("span", { "aria-hidden": "true" }, "← "), "Zurück zu den Projekten");

    if (!b) {
      werk.append(el("div", { class: "werk__text" }, el("h1", {}, "Dieses Werk gibt es nicht."), zurueck("projekte.html")));
    } else {
      const p = b.projekt, i = p.werke.indexOf(b);
      const andere = [...p.werke.slice(i + 1), ...p.werke.slice(0, i)];
      const naechstes = PROJEKTE[(PROJEKTE.indexOf(p) + 1) % PROJEKTE.length];
      document.title = `${b.titel} – Flo Büchel`;
      werk.append(
        el("div", { class: "werk__zurueck" }, zurueck(`projekte.html#${b.id}`)),
        el("h1", { class: "werk__titel" }, el("span", { class: "streifen" }, b.titel)),
        el("div", { class: "werk__haupt" }, bild(b, { loading: "eager", fetchpriority: "high" })),
        el("div", { class: "werk__text" },
          b.info ? el("p", { class: "werk__info" }, b.info) : null,
          ...absaetze(b.text || p.text)),
        el("section", { class: "werk__galerie", "aria-label": `Weitere Bilder: ${p.name}` },
          ...andere.map((x) => werkLink(x, { class: "werk__bild" },
            bild(x), el("span", { class: "stueck__name" }, x.titel)))),
        el("div", { class: "werk__ende" },
          zurueck(`projekte.html#${b.id}`),
          el("a", { class: "knopf", href: `projekte.html#${naechstes.id}` }, `Weiter: ${naechstes.name} `, el("span", { "aria-hidden": "true" }, "→")))
      );
    }
  }
})();
