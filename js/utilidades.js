// Funciones auxiliares compartidas por los demás módulos.

// Atajo para buscar un elemento por su id
const $ = (id) => document.getElementById(id);

// Muestra un mensaje flotante breve (por ejemplo, "Enlace copiado")
function mostrarAviso(texto) {
  const aviso = $("aviso");
  aviso.textContent = texto;
  aviso.classList.add("visible");
  clearTimeout(mostrarAviso.temporizador);
  mostrarAviso.temporizador = setTimeout(() => aviso.classList.remove("visible"), 2500);
}
