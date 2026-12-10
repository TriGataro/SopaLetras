// Guarda y lee las preferencias del jugador en el localStorage del navegador.
// Si el navegador no permite guardar, se le pregunta al jugador qué hacer.
const Almacenamiento = (() => {
  const CLAVE = "sopa-de-letras:preferencias";
  const CLAVE_RECORDS = "sopa-de-letras:records-top5";
  let continuarSinGuardar = false; // el jugador ya aceptó seguir sin guardar

  // Comprueba si el localStorage se puede usar (puede estar bloqueado o lleno)
  function disponible() {
    try {
      const prueba = "__prueba__";
      localStorage.setItem(prueba, "1");
      localStorage.removeItem(prueba);
      return true;
    } catch {
      return false;
    }
  }

  // Devuelve las preferencias guardadas, o un objeto vacío si no hay ninguna
  function leer() {
    try {
      return JSON.parse(localStorage.getItem(CLAVE)) || {};
    } catch {
      return {};
    }
  }

  // Devuelve los cinco mejores tiempos guardados (menor tiempo = mejor récord).
  function leerRecords() {
    try {
      const records = JSON.parse(localStorage.getItem(CLAVE_RECORDS));
      return Array.isArray(records) ? records.slice(0, 5) : [];
    } catch {
      return [];
    }
  }

  // Guarda un récord y conserva únicamente los cinco mejores resultados.
  function guardarRecord(record) {
    if (continuarSinGuardar) return leerRecords();
    try {
      if (!disponible()) throw new Error("localStorage no disponible");
      const records = [...leerRecords(), record]
        .filter((r) => r && Number.isFinite(r.segundos) && r.segundos >= 0)
        .sort((a, b) => a.segundos - b.segundos)
        .slice(0, 5);
      localStorage.setItem(CLAVE_RECORDS, JSON.stringify(records));
      return records;
    } catch {
      preguntarQueHacer();
      return leerRecords();
    }
  }

  // Pregunta al jugador cómo proceder cuando no se puede guardar
  function preguntarQueHacer() {
    continuarSinGuardar = window.confirm(
      "No se pudieron guardar tus preferencias porque el navegador no lo permite.\n\n" +
      "Aceptar: continuar sin guardar.\n" +
      "Cancelar: volver a intentarlo en el próximo cambio."
    );
  }

  // Guarda las preferencias; devuelve true si se pudo guardar
  function guardar(preferencias) {
    if (continuarSinGuardar) return false;
    if (disponible()) {
      localStorage.setItem(CLAVE, JSON.stringify(preferencias));
      return true;
    }
    preguntarQueHacer();
    return false;
  }

  return { leer, guardar, leerRecords, guardarRecord };
})();
