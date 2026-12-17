/* ==========================================================
   DEINE INHALTE – nur diese Datei musst du für neue Werke ändern.

   Neues Bild:     Datei in werke/ legen (max. ca. 1600 px, JPEG)
                   und unten eine Zeile { nr, datei, alt } ergänzen.
   Eigener Text:   titel, info und text sind pro Bild möglich, z. B.
                   { nr: 1, datei: "...", titel: "Mein Titel",
                     info: "2026, Siebdruck, 50 × 70 cm", text: "..." }
                   Mit text bekommt das Bild eine eigene Seite,
                   ohne text öffnet es sich im Vollbild.
   Neues Video:    MP4 (H.264) in werke/ legen und nach bilder: [ ... ],
                   in videos: [ ... ] eintragen. Es läuft stumm in Schleife.
   Reihenfolge:    Immer drei Bilder bilden eine Gruppe:
                   groß (vorne), mittel, klein (hinten).
   breite/hoehe:   optional, macht den Seitenaufbau ruhiger.
   ========================================================== */

const PROJEKTE = [
    {
    id: "custom DJ Deck",
    name: "custom DJ Deck",
    titelzeilen: ["custom", "DJ Deck"],   // große Überschrift auf der Projektseite
    karte: ["custom", "DJ Deck"],   // Buchstabenmaske auf der Startseite
    kartenbild: "werke/djdeck_1.jpg",
    dunkel: true,      // true = schwarzer Hintergrund
    text: "Hier ist Platz für deinen Text zu DJ Decks: Idee, Technik, Anlass.",
    bilder: [
      { nr: 2, datei: "werke/djdeck_7.jpg", breite: 2133, hoehe: 1600, alt: "Beschreibung"},
      { nr: 3, datei: "werke/djdeck_3.jpg", breite: 2133, hoehe: 1600, alt: "Beschreibung"},
      { nr: 4, datei: "werke/djdeck_4.jpg", breite: 2133, hoehe: 1600, alt: "Beschreibung"},
      { nr: 5, datei: "werke/djdeck_5.jpg", breite: 2133, hoehe: 1600, alt: "Beschreibung"},
      { nr: 6, datei: "werke/djdeck_6.jpg", breite: 2133, hoehe: 1600, alt: "Beschreibung"},
      { nr: 7, datei: "werke/djdeck_2.jpg", breite: 2133, hoehe: 1600, alt: "Beschreibung"},
      { nr: 8, datei: "werke/djdeck_1.jpg", breite: 1200, hoehe: 1600, alt: "Beschreibung"},      
    ],
    videos: [
      { nr: 1, datei: "werke/djdeck_movie_1.mp4", breite: 1920, hoehe: 1080, alt: "Beschreibung"},
      { nr: 2, datei: "werke/djdeck_movie_2.mp4", breite: 1920, hoehe: 1080, alt: "Beschreibung" },
    ]
  },
    {
    id: "streaming",
    name: "streaming zine",
    titelzeilen: ["streaming", "zine"],   // große Überschrift auf der Projektseite
    karte: ["streaming", "zine"],   // Buchstabenmaske auf der Startseite
    kartenbild: "werke/streaming_1.jpg",
    dunkel: true,      // true = schwarzer Hintergrund
    text: `Ein Zine, welches über die Folgen von Streaming aufklärt und realistische, souveräne Lösungen anbietet. 
    Im Designkurs „techno refusal“ im SoSe26 habe ich recherchiert, wie 
    Musik aktuell konsumiert wird und wie sich das Streamingverhalten 
    auf die Hörer:innen, Künstler:innen und Streaminganbieter:innen 
    auswirkt.
    In drei Teilen bewerte ich die unterschiedlichen Möglichkeiten und 
    schlage realistische Ansätze vor, mit denen Musikhören wieder zu 
    einem bewussten Erlebnis wird und Musikdateien als wertvolle 
    Besitztümer verstanden werden, die es zu schützen gilt.
    Die Zines wurden komplett ohne KI und Adobe gestaltet; genutzt 
    wurden sowohl analoge Techniken als auch open source tools wie 
    paged.js, HTML und digitale Bildbearbeitungsprogramme.
    Inspiriert von Strategien des Sneakernets arbeitet diese Lösung mit 
    low-tech, low-budget und simplen pdf-Dateien, die auf jedem A3-
    fähigen Drucker ausgedruckt werden können.`,
    bilder: [
      { nr: 2, datei: "werke/streaming_7.jpg", breite: 2133, hoehe: 1600, alt: "Beschreibung"},
      { nr: 3, datei: "werke/streaming_3.jpg", breite: 2133, hoehe: 1600, alt: "Beschreibung"},
      { nr: 4, datei: "werke/streaming_4.jpg", breite: 2133, hoehe: 1600, alt: "Beschreibung"},
      { nr: 5, datei: "werke/streaming_5.jpg", breite: 2133, hoehe: 1600, alt: "Beschreibung"},
      { nr: 6, datei: "werke/streaming_6.jpg", breite: 2133, hoehe: 1600, alt: "Beschreibung"},
      { nr: 7, datei: "werke/streaming_2.jpg", breite: 2133, hoehe: 1600, alt: "Beschreibung"},
      { nr: 8, datei: "werke/streaming_1.jpg", breite: 1200, hoehe: 1600, alt: "Beschreibung"},      
      { nr: 9, datei: "werke/streaming_8.jpg", breite: 1200, hoehe: 1600, alt: "Beschreibung"},          
      { nr: 11, datei: "werke/streaming_9.jpg", breite: 1200, hoehe: 1600, alt: "Beschreibung"},          
    ],
    videos: [
      { nr: 1, datei: "werke/streaming_movie_1.mp4", breite: 1920, hoehe: 1080, alt: "Beschreibung"},
      { nr: 10, datei: "werke/streaming_movie_2.mp4", breite: 1920, hoehe: 1080, alt: "Beschreibung" },
    ]
  },
  {
    id: "siebdruck",
    name: "Siebdruck",
    titelzeilen: ["Siebdruck"],   // große Überschrift auf der Projektseite
    karte: ["Sieb", "druck"],   // Buchstabenmaske auf der Startseite
    kartenbild: "werke/Siebdruck_3.jpg",
    dunkel: false,      // true = schwarzer Hintergrund
    text: "Hier ist Platz für deinen Text zu Siebdruck: Idee, Technik, Anlass.",
    bilder: [
      { nr: 2, datei: "werke/Siebdruck_2.jpg", breite: 1600, hoehe: 1179, alt: "Siebdruck mit rosa Flasche und Figur auf ockerfarbener Fläche" },
      { nr: 3, datei: "werke/Siebdruck_3.jpg", breite: 1116, hoehe: 1600, alt: "Siebdruck mit Kreisformen in Dunkelblau und Lachsrosa und japanischer Schrift" },
      { nr: 5, datei: "werke/Siebdruck_5.jpg", breite: 1072, hoehe: 1600, alt: "Siebdruck mit blauen Kristallen, rosa Fläche und schwarzer Handzeichnung" },
      { nr: 4, datei: "werke/Siebdruck_4.jpg", breite: 1600, hoehe: 1121, alt: "Siebdruck mit roten und dunkelblauen geometrischen Formen" },
      { nr: 7, datei: "werke/Siebdruck_7.jpg", breite: 982, hoehe: 1600, alt: "Siebdruck mit geometrischen Formen in Gelb und Violett" },
      { nr: 6, datei: "werke/Siebdruck_6.jpg", breite: 1089, hoehe: 1600, alt: "Siebdruck mit Kristallen in Blau, Grün und Rosa und schwarzer Handzeichnung" },
      { nr: 1, datei: "werke/Siebdruck_1.jpg", breite: 1600, hoehe: 1123, alt: "Siebdruck mit Streifen und Sternen in Rot, Blau und Schwarz" },
    ],
  },
  {
    id: "malerei",
    name: "Malerei",
    titelzeilen: ["Malerei"],   // große Überschrift auf der Projektseite
    karte: ["Male", "rei"],   // Buchstabenmaske auf der Startseite
    kartenbild: "werke/Malerei_2.jpg",
    dunkel: false,      // true = schwarzer Hintergrund
    text: "Hier ist Platz für deinen Text zu Malerei: Idee, Technik, Anlass.",
    bilder: [
      { nr: 1, datei: "werke/Malerei_1.jpg", breite: 1600, hoehe: 1569, alt: "Abstrakte Malerei mit weißen Schwüngen auf Violett und Gelb" },
      { nr: 3, datei: "werke/Malerei_3.jpg", breite: 1340, hoehe: 1600, alt: "Abstrakte Malerei mit weißem Geflecht auf Blau und Flieder" },
      { nr: 2, datei: "werke/Malerei_2.jpg", breite: 1600, hoehe: 1289, alt: "Abstrakte Malerei in Orange und Rot mit hellen Spritzern" },
    ],
  },
  {
    id: "collagen",
    name: "Collagen",
    titelzeilen: ["Collagen"],   // große Überschrift auf der Projektseite
    karte: ["Col", "lagen"],   // Buchstabenmaske auf der Startseite
    kartenbild: "werke/collage_2.jpg",
    dunkel: false,      // true = schwarzer Hintergrund
    text: "Hier ist Platz für deinen Text zu Collage: Idee, Technik, Anlass.",
    bilder: [
      { nr: 2, datei: "werke/collage_2.jpg", breite: 1255, hoehe: 1600, alt: "Collage mit Augenpaar, neongelben Streifen und dem Wort Berlin" },
      { nr: 1, datei: "werke/collage_1.jpg", breite: 1277, hoehe: 1600, alt: "Collage mit Mund, Gebäude und den Worten out of global system" },
      { nr: 3, datei: "werke/collage_3.jpg", breite: 1292, hoehe: 1600, alt: "Collage mit ausgeschnittenen Worten zu einem Solicafé" },
    ],
  },
  {
    id: "Workshop",
    name: "Workshop",
    titelzeilen: ["Workshop", "Kiezlinse"],   // große Überschrift auf der Projektseite
    karte: ["Work", "shop"],   // Buchstabenmaske auf der Startseite
    kartenbild: "werke/Kiezlinse_23.jpg",
    dunkel: true,      // true = schwarzer Hintergrund
    text: "Hier ist Platz für deinen Text zu Workshop Kiezlinse: Idee, Technik, Anlass.",
    bilder: [
      { nr: 7, datei: "werke/Kiezlinse_7.jpg", breite: 1600, hoehe: 1200, alt: "Rosa Kappe und schwarzes Shirt mit Ketten und Nadeln" },
      { nr: 14, datei: "werke/Kiezlinse_14.jpg", breite: 1600, hoehe: 1200, alt: "Hände arbeiten an einem Tisch mit Perlen und Ketten" },
      { nr: 23, datei: "werke/Kiezlinse_23.jpg", breite: 1600, hoehe: 1200, alt: "Bunte Wollknäuel und Werkzeug auf einem Tisch" },
      { nr: 1, datei: "werke/Kiezlinse_1.jpg", breite: 1600, hoehe: 1200, alt: "Upgecycelte Kleidung auf einem Holztisch" },
      { nr: 4, datei: "werke/Kiezlinse_4.jpg", breite: 1600, hoehe: 1200, alt: "Grüner Filzfrosch und Anhänger auf einem Tisch" },
      { nr: 10, datei: "werke/Kiezlinse_10.jpg", breite: 1600, hoehe: 1200, alt: "Menschen beim Nähen am großen Tisch" },
      { nr: 9, datei: "werke/Kiezlinse_9.jpg", breite: 1600, hoehe: 1200, alt: "Selbst gestalteter Stoffbeutel, vor das Gesicht gehalten" },
      { nr: 5, datei: "werke/Kiezlinse_5.jpg", breite: 1600, hoehe: 1200, alt: "Türkise Bauchtasche, Kappe und Sonnenbrille" },
      { nr: 12, datei: "werke/Kiezlinse_12.jpg", breite: 1600, hoehe: 1200, alt: "Hände schneiden Stoff mit einer Schere" },
      { nr: 6, datei: "werke/Kiezlinse_6.jpg", breite: 1600, hoehe: 1200, alt: "Graue Mütze mit Ohren und Nadeln" },
      { nr: 22, datei: "werke/Kiezlinse_22.jpg", breite: 1600, hoehe: 1200, alt: "Nähmaschine zwischen bunten Stoffen und Wolle" },
      { nr: 2, datei: "werke/Kiezlinse_2.jpg", breite: 1600, hoehe: 1200, alt: "Rosa Kappe auf weißem Strickpullover" },
      { nr: 11, datei: "werke/Kiezlinse_11.jpg", breite: 1600, hoehe: 1200, alt: "Blick in den Workshopraum während der Arbeit" },
      { nr: 3, datei: "werke/Kiezlinse_3.jpg", breite: 1600, hoehe: 1200, alt: "Weißer Strickpullover mit bunten Sicherheitsnadeln" },
      { nr: 15, datei: "werke/Kiezlinse_15.jpg", breite: 1600, hoehe: 1200, alt: "Gemeinschaftsraum mit rotem Sofa" },
      { nr: 19, datei: "werke/Kiezlinse_19.jpg", breite: 1600, hoehe: 1200, alt: "Nahaufnahme einer Nähmaschine" },
      { nr: 8, datei: "werke/Kiezlinse_8.jpg", breite: 1600, hoehe: 1200, alt: "Tisch mit fertigen Kleidungsstücken" },
      { nr: 18, datei: "werke/Kiezlinse_18.jpg", breite: 1600, hoehe: 1200, alt: "Runder Tisch mit Nähmaschine und Teilnehmenden" },
      { nr: 20, datei: "werke/Kiezlinse_20.jpg", breite: 1600, hoehe: 1200, alt: "Gruppe am Arbeitstisch" },
      { nr: 21, datei: "werke/Kiezlinse_21.jpg", breite: 1600, hoehe: 1200, alt: "Zwei Personen arbeiten konzentriert am Tisch" },
    ],
  },
];
