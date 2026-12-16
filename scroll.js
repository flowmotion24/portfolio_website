// Nur für Browser, die Scrollanimationen in CSS noch nicht beherrschen:
// bewegt die Galerien horizontal, während vertikal gescrollt wird.
(() => {
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (ruhig || CSS.supports("animation-timeline: view()")) return;

  document.documentElement.classList.add("ersatz");
  const galerien = [...document.querySelectorAll(".galerie")];

  const bewegen = () => {
    for (const galerie of galerien) {
      const fenster = galerie.querySelector(".galerie__fenster");
      const band = galerie.querySelector(".galerie__band");
      const weg = galerie.offsetHeight - fenster.offsetHeight;
      const anteil = Math.min(1, Math.max(0, -galerie.getBoundingClientRect().top / weg));
      const breite = Math.max(0, band.offsetWidth - fenster.clientWidth);
      band.style.transform = `translateX(${-anteil * breite}px)`;
    }
  };

  let geplant = false;
  const planen = () => {
    if (geplant) return;
    geplant = true;
    requestAnimationFrame(() => { geplant = false; bewegen(); });
  };
  addEventListener("scroll", planen, { passive: true });
  addEventListener("resize", planen);
  addEventListener("load", planen);
  planen();
})();
