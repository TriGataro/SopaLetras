// Botón de compartir: usa el menú nativo en celulares y copia el enlace en computadores.
const Compartir = (() => {
  const datosParaCompartir = () => ({
    title: document.title,
    text: "¡Juega esta sopa de letras en español!",
    url: location.href
  });

  // Copia un texto al portapapeles; devuelve true si lo logró
  async function copiar(texto) {
    try {
      await navigator.clipboard.writeText(texto);
      return true;
    } catch {
      // Respaldo para navegadores o contextos sin acceso al portapapeles moderno
      try {
        const campo = document.createElement("textarea");
        campo.value = texto;
        campo.className = "portapapeles";
        campo.setAttribute("readonly", "");
        document.body.appendChild(campo);
        campo.select();
        const copiado = document.execCommand("copy");
        campo.remove();
        return copiado;
      } catch {
        return false;
      }
    }
  }

  async function compartir() {
    const datos = datosParaCompartir();
    // 1) Menú nativo de compartir (celulares y algunos computadores)
    if (navigator.share) {
      try {
        await navigator.share(datos);
        return;
      } catch (error) {
        if (error.name === "AbortError") return; // el jugador canceló
      }
    }
    // 2) Copiar el enlace; 3) si tampoco se puede, mostrarlo para copiarlo a mano
    if (await copiar(datos.url)) {
      mostrarAviso("Enlace copiado. ¡Ya puedes compartirlo!");
    } else {
      window.prompt("Copia este enlace para compartir:", datos.url);
    }
  }

  function iniciar(boton) {
    boton.addEventListener("click", compartir);
  }

  return { iniciar };
})();
