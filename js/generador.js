// Lógica pura del tablero: sin acceso al DOM.
const Generador = (() => {
  const TAM = 12;
  const TOTAL = 10;
  const ALFABETO = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ";
  const TILDES = { Á: "A", É: "E", Í: "I", Ó: "O", Ú: "U", Ü: "U" };

  // Direcciones como [fila, columna]
  const DIRECCIONES = {
    horizontal: [[0, 1]],
    vertical: [[1, 0]],
    diagonal: [[1, 1], [-1, 1]]
  };

  // Quita tildes y diéresis, pero conserva la Ñ
  const normalizar = (texto) =>
    texto.toUpperCase().replace(/[ÁÉÍÓÚÜ]/g, (l) => TILDES[l]);

  const azar = (n) => Math.floor(Math.random() * n);

  function mezclar(lista) {
    const copia = [...lista];
    for (let i = copia.length - 1; i > 0; i--) {
      const j = azar(i + 1);
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
  }

  const crearGrilla = () => Array.from({ length: TAM }, () => Array(TAM).fill(""));

  // Todas las posiciones donde cabe la palabra en el tipo de dirección dado
  function posiblesUbicaciones(grilla, palabra, tipo, invertidas) {
    const sentidos = invertidas ? [1, -1] : [1];
    const opciones = [];
    for (const [df, dc] of DIRECCIONES[tipo]) {
      for (const s of sentidos) {
        for (let f = 0; f < TAM; f++) {
          for (let c = 0; c < TAM; c++) {
            const ruta = [...palabra].map((_, i) => [f + df * s * i, c + dc * s * i]);
            const cabe = ruta.every(([y, x], i) =>
              y >= 0 && y < TAM && x >= 0 && x < TAM &&
              (grilla[y][x] === "" || grilla[y][x] === palabra[i]));
            if (cabe) opciones.push(ruta);
          }
        }
      }
    }
    return opciones;
  }

  function colocar(grilla, palabra, tipo, invertidas) {
    const opciones = posiblesUbicaciones(grilla, palabra, tipo, invertidas);
    if (!opciones.length) return false;
    opciones[azar(opciones.length)].forEach(([y, x], i) => (grilla[y][x] = palabra[i]));
    return true;
  }

  const rellenar = (grilla) =>
    grilla.map((fila) => fila.map((l) => l || ALFABETO[azar(ALFABETO.length)]));

  // Devuelve { grilla, palabras } con las palabras originales (con tildes)
  function generar(listaPalabras, invertidas) {
    const tipos = Object.keys(DIRECCIONES);
    for (let intento = 0; intento < 200; intento++) {
      const grilla = crearGrilla();
      // Las más largas primero: son las más difíciles de ubicar
      const elegidas = mezclar(listaPalabras).slice(0, TOTAL)
        .sort((a, b) => b.length - a.length);
      // Los tipos se alternan para que siempre haya de las tres direcciones
      const ok = elegidas.every((p, i) => colocar(grilla, normalizar(p), tipos[i % tipos.length], invertidas));
      if (ok) return { grilla: rellenar(grilla), palabras: mezclar(elegidas) };
    }
    throw new Error("No se pudo generar el tablero");
  }

  // Celdas en línea recta entre a y b; vacío si no forman una línea válida
  function linea(a, b) {
    const df = b[0] - a[0];
    const dc = b[1] - a[1];
    if (df !== 0 && dc !== 0 && Math.abs(df) !== Math.abs(dc)) return [];
    const pasos = Math.max(Math.abs(df), Math.abs(dc));
    return Array.from({ length: pasos + 1 }, (_, i) =>
      [a[0] + Math.sign(df) * i, a[1] + Math.sign(dc) * i]);
  }

  return { TAM, TOTAL, normalizar, generar, linea };
})();
