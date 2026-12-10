// Punto de entrada: conecta los módulos de la carpeta js/ y las preferencias guardadas.
//   js/palabras.js      -> temas y palabras del juego
//   js/utilidades.js    -> funciones auxiliares (atajo $, avisos)
//   js/generador.js     -> lógica del tablero
//   js/almacenamiento.js-> preferencias en localStorage
//   js/colores.js       -> temas de colores
//   js/compartir.js     -> botón de compartir
//   js/juego.js         -> interfaz y estado de la partida

// Preferencias del jugador guardadas en visitas anteriores
const preferencias = Almacenamiento.leer();

// Actualiza una preferencia y la guarda (si el navegador lo permite)
function guardarPreferencia(cambio) {
  Object.assign(preferencias, cambio);
  Almacenamiento.guardar(preferencias);
}

// Temas de colores
Colores.iniciar({
  selector: $("colores"),
  guardado: preferencias.colores,
  alCambiar: guardarPreferencia
});

// Botón de compartir
Compartir.iniciar($("compartir"));

// Partida
Juego.iniciar({
  tema: preferencias.palabras,
  invertidas: preferencias.invertidas,
  alCambiar: guardarPreferencia
});
