// Temas de colores de la página. Los colores están definidos en styles/temas.css.
const Colores = (() => {
  const TEMAS = {
    claro: "Claro",
    oscuro: "Oscuro",
    oceano: "Océano",
    sepia: "Sepia",
    contraste: "Alto contraste"
  };

  // Si no hay preferencia guardada, se respeta el modo claro u oscuro del dispositivo
  function temaInicial(guardado) {
    if (TEMAS[guardado]) return guardado;
    const prefiereOscuro = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    return prefiereOscuro ? "oscuro" : "claro";
  }

  // Aplica el tema al documento y ajusta el color de la barra del navegador
  function aplicar(nombre) {
    document.documentElement.dataset.tema = nombre;
    const fondo = getComputedStyle(document.documentElement).getPropertyValue("--fondo").trim();
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta && fondo) meta.setAttribute("content", fondo);
  }

  // Llena el selector, aplica el tema inicial y avisa cuando el jugador lo cambia
  function iniciar({ selector, guardado, alCambiar }) {
    Object.entries(TEMAS).forEach(([clave, nombre]) => selector.add(new Option(nombre, clave)));
    const inicial = temaInicial(guardado);
    selector.value = inicial;
    aplicar(inicial);
    selector.addEventListener("change", () => {
      aplicar(selector.value);
      alCambiar({ colores: selector.value });
    });
  }

  return { iniciar };
})();
