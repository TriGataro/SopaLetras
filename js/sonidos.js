// Efectos de sonido sintetizados con Web Audio API (sin archivos externos).
const Sonidos = (() => {
  let contexto = null;

  // El navegador solo permite iniciar audio después de una interacción del usuario.
  function obtenerContexto() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    if (!contexto) contexto = new AudioContext();
    if (contexto.state === "suspended") contexto.resume();
    return contexto;
  }

  // Reproduce una nota con envolvente suave para evitar clics y sonidos bruscos.
  function nota(frecuencia, inicio, duracion, tipo = "sine", volumen = 0.12) {
    const ctx = obtenerContexto();
    if (!ctx) return;

    const oscilador = ctx.createOscillator();
    const ganancia = ctx.createGain();
    const ahora = ctx.currentTime + inicio;
    const fin = ahora + duracion;

    oscilador.type = tipo;
    oscilador.frequency.setValueAtTime(frecuencia, ahora);
    ganancia.gain.setValueAtTime(0.0001, ahora);
    ganancia.gain.exponentialRampToValueAtTime(volumen, ahora + 0.025);
    ganancia.gain.exponentialRampToValueAtTime(0.0001, fin);

    oscilador.connect(ganancia);
    ganancia.connect(ctx.destination);
    oscilador.start(ahora);
    oscilador.stop(fin + 0.02);
  }

  // Campanilla breve y cálida al encontrar una palabra.
  function palabraEncontrada() {
    nota(659.25, 0, 0.19, "sine", 0.10);
    nota(783.99, 0.10, 0.25, "sine", 0.085);
  }

  // Pequeña fanfarria ascendente para celebrar el tablero completo.
  function juegoCompletado() {
    const melodia = [523.25, 659.25, 783.99, 1046.50, 783.99, 1046.50, 1318.51];
    melodia.forEach((frecuencia, indice) => {
      nota(frecuencia, indice * 0.16, indice === melodia.length - 1 ? 0.65 : 0.22,
        "sine", indice === melodia.length - 1 ? 0.13 : 0.095);
    });
    // Acorde final para dar sensación de cierre y éxito.
    nota(659.25, 1.12, 0.75, "triangle", 0.045);
    nota(783.99, 1.12, 0.75, "triangle", 0.045);
  }

  return { palabraEncontrada, juegoCompletado };
})();
