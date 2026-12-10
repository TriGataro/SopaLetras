// Interfaz y estado de la partida. Usa PALABRAS, Generador y las utilidades.
const Juego = (() => {
  const estado = {
    grilla: [],
    palabras: [],
    celdas: [],
    encontradas: 0,
    inicio: null,       // celda donde empezó la selección
    arrastrando: false,
    seleccion: [],
    reloj: null,
    segundos: 0,
    completado: false
  };

  // ---------- Dibujo ----------

  // Crea una celda HTML por cada letra de la grilla
  function dibujarTablero() {
    const tablero = $("tablero");
    tablero.innerHTML = "";
    estado.celdas = estado.grilla.map((fila, f) => fila.map((letra, c) => {
      const div = document.createElement("div");
      div.className = "celda";
      div.textContent = letra;
      div.dataset.f = f;
      div.dataset.c = c;
      tablero.appendChild(div);
      return div;
    }));
  }

  // Muestra la lista de palabras que hay que encontrar
  function dibujarLista() {
    const lista = $("lista");
    lista.innerHTML = "";
    estado.palabras.forEach((p) => {
      const li = document.createElement("li");
      li.textContent = p;
      li.dataset.palabra = Generador.normalizar(p);
      lista.appendChild(li);
    });
  }

  function actualizarContador() {
    $("contador").textContent = `${estado.encontradas}/${Generador.TOTAL}`;
  }

  // ---------- Cronómetro ----------

  function iniciarReloj() {
    clearInterval(estado.reloj);
    estado.segundos = 0;
    $("tiempo").textContent = "00:00";
    estado.reloj = setInterval(() => {
      estado.segundos++;
      const m = String(Math.floor(estado.segundos / 60)).padStart(2, "0");
      const s = String(estado.segundos % 60).padStart(2, "0");
      $("tiempo").textContent = `${m}:${s}`;
    }, 1000);
  }

  // ---------- Selección ----------

  // Resalta las celdas de la selección actual y quita el resaltado anterior
  function marcar(nueva) {
    estado.seleccion.forEach(([f, c]) => estado.celdas[f][c].classList.remove("seleccionada"));
    estado.seleccion = nueva;
    estado.seleccion.forEach(([f, c]) => estado.celdas[f][c].classList.add("seleccionada"));
  }

  // Devuelve [fila, columna] de la celda bajo el puntero, o null
  function celdaEn(evento) {
    const el = document.elementFromPoint(evento.clientX, evento.clientY);
    return el && el.classList.contains("celda") ? [+el.dataset.f, +el.dataset.c] : null;
  }

  // Busca en la lista una palabra pendiente que coincida (al derecho o al revés)
  function buscarPalabra(texto) {
    const reves = [...texto].reverse().join("");
    return [...$("lista").children].find((li) =>
      !li.classList.contains("hecha") &&
      (li.dataset.palabra === texto || li.dataset.palabra === reves));
  }

  function formatoTiempo(segundos) {
    const m = String(Math.floor(segundos / 60)).padStart(2, "0");
    const s = String(segundos % 60).padStart(2, "0");
    return `${m}:${s}`;
  }

  // Dibuja la clasificación almacenada en el navegador.
  function dibujarRecords(records = Almacenamiento.leerRecords()) {
    const lista = $("lista-records");
    lista.innerHTML = "";
    if (!records.length) {
      const li = document.createElement("li");
      li.className = "sin-records";
      li.textContent = "Aún no hay récords. ¡Sé el primero!";
      lista.appendChild(li);
      return;
    }

    records.forEach((record) => {
      const li = document.createElement("li");
      const nombre = document.createElement("span");
      const tiempo = document.createElement("span");
      nombre.textContent = record.nombre || "Jugador";
      tiempo.className = "record-tiempo";
      tiempo.textContent = formatoTiempo(record.segundos);
      li.append(nombre, tiempo);
      lista.appendChild(li);
    });
  }

  function terminarJuego() {
    if (estado.completado) return;
    estado.completado = true;
    clearInterval(estado.reloj);
    const tiempoFinal = $("tiempo").textContent;
    $("mensaje").textContent = `¡Felicitaciones! Terminaste en ${tiempoFinal}.`;

    const nombreIngresado = window.prompt("¡Sopa completada! Escribe tu nombre para guardar tu récord:", "Jugador");
    const nombre = (nombreIngresado || "Jugador").trim().slice(0, 20) || "Jugador";
    const records = Almacenamiento.guardarRecord({
      nombre,
      segundos: estado.segundos,
      fecha: new Date().toISOString()
    });
    dibujarRecords(records);
    Sonidos.juegoCompletado();
  }

  // Verifica si la selección forma una palabra de la lista
  function comprobar() {
    const texto = estado.seleccion.map(([f, c]) => estado.grilla[f][c]).join("");
    const item = buscarPalabra(texto);
    if (item) {
      item.classList.add("hecha");
      estado.seleccion.forEach(([f, c]) => estado.celdas[f][c].classList.add("encontrada"));
      estado.encontradas++;
      actualizarContador();
      Sonidos.palabraEncontrada();
      if (estado.encontradas === Generador.TOTAL) terminarJuego();
    }
    marcar([]);
    estado.inicio = null;
  }

  // ---------- Eventos del tablero ----------

  function alPresionar(e) {
    const celda = celdaEn(e);
    if (!celda) return;
    e.preventDefault();
    // Segundo clic: cierra la selección iniciada antes
    if (estado.inicio) {
      marcar(Generador.linea(estado.inicio, celda));
      comprobar();
      return;
    }
    estado.inicio = celda;
    estado.arrastrando = true;
    marcar([celda]);
  }

  function alMover(e) {
    if (!estado.inicio) return;
    const celda = celdaEn(e);
    if (!celda) return;
    const nueva = Generador.linea(estado.inicio, celda);
    if (nueva.length) marcar(nueva);
  }

  function alSoltar() {
    if (!estado.arrastrando) return;
    estado.arrastrando = false;
    // Si solo se hizo clic en una letra, se espera el segundo clic
    if (estado.seleccion.length > 1) comprobar();
  }

  function alCancelar() {
    estado.arrastrando = false;
    estado.inicio = null;
    marcar([]);
  }

  // ---------- Partida ----------

  // Genera un tablero nuevo con el tema elegido y reinicia el marcador
  function nuevoJuego() {
    const { grilla, palabras } = Generador.generar(PALABRAS[$("tema").value], $("invertidas").checked);
    Object.assign(estado, { grilla, palabras, encontradas: 0, inicio: null, seleccion: [], completado: false });
    dibujarTablero();
    dibujarLista();
    actualizarContador();
    $("mensaje").textContent = "";
    iniciarReloj();
  }

  // Prepara los controles con las preferencias guardadas y empieza a jugar
  function iniciar({ tema, invertidas, alCambiar }) {
    Object.keys(PALABRAS).forEach((t) => $("tema").add(new Option(t, t)));
    if (PALABRAS[tema]) $("tema").value = tema;
    $("invertidas").checked = Boolean(invertidas);

    $("nuevo").addEventListener("click", nuevoJuego);
    $("tema").addEventListener("change", () => {
      alCambiar({ palabras: $("tema").value });
      nuevoJuego();
    });
    $("invertidas").addEventListener("change", () => {
      alCambiar({ invertidas: $("invertidas").checked });
      nuevoJuego();
    });

    $("tablero").addEventListener("pointerdown", alPresionar);
    document.addEventListener("pointermove", alMover);
    document.addEventListener("pointerup", alSoltar);
    document.addEventListener("pointercancel", alCancelar);

    dibujarRecords();
    nuevoJuego();
  }

  return { iniciar, estado };
})();
