// ============================================================================
// ANITA CHRISTMAS - Recorrido: Regalo → Carta → Momentos Especiales → Álbum
// ============================================================================
(function () {
  "use strict";

  const gsap = window.gsap;
  const tieneGsap = typeof gsap !== "undefined";
  const reduceMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const animacionesActivas = tieneGsap && !reduceMotion;

  const FALLBACK_IMG = "data:image/svg+xml;utf8," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400">' +
    '<rect width="400" height="400" fill="#f3e8e8"/>' +
    '<text x="200" y="205" text-anchor="middle" font-family="sans-serif" font-size="22" fill="#b08a8a">Foto no disponible</text>' +
    "</svg>"
  );

  // Si cualquier imagen falla, se muestra un marcador en su lugar
  document.addEventListener("error", (e) => {
    const img = e.target;
    if (!img || img.tagName !== "IMG" || img.dataset.fallback === "1") return;
    img.dataset.fallback = "1";
    img.src = FALLBACK_IMG;
  }, true);

  function crearImagen(src, alt, className, diferir) {
    const img = document.createElement("img");
    img.alt = alt || "";
    img.loading = "lazy";
    img.decoding = "async";
    if (className) img.className = className;

    const marcarCargada = () => img.classList.add("cargada");
    img.addEventListener("load", marcarCargada, { once: true });
    img.addEventListener("error", marcarCargada, { once: true });

    if (diferir) {
      // La imagen se crea dentro de una sección oculta; su src se asigna al
      // mostrarla para que el navegador sí cargue las fotos visibles.
      img.dataset.src = src;
    } else {
      img.src = src;
      if (img.complete) marcarCargada();
    }

    return img;
  }

  function activarImagenes(seccion) {
    if (!seccion) return;

    seccion.querySelectorAll("img[data-src]").forEach((img) => {
      img.src = img.dataset.src;
      delete img.dataset.src;
      if (img.complete && img.naturalWidth > 0) img.classList.add("cargada");
    });
  }

  /* ==========================================================================
     1. PORTADA: REGALO
     ========================================================================== */
  const giftScreen = document.getElementById("gift-screen");
  const giftBox = document.getElementById("gift-box");
  const giftText = document.getElementById("gift-text");
  const luz = document.getElementById("luz");
  const app = document.getElementById("app");

  let giftAbierto = false;
  let cartaAbierta = false;

  function lanzarConfeti(cantidad) {
    if (!animacionesActivas) return;

    const contenedor = document.getElementById("confetti");
    if (!contenedor) return;

    const colores = ["#ffd700", "#ff6b6b", "#4ecdc4", "#ffeaa7", "#d1f5fe", "#ff4757", "#69f0ae", "#e040fb"];

    for (let i = 0; i < cantidad; i++) {
      const pieza = document.createElement("div");
      pieza.className = "confetti";
      pieza.style.left = Math.random() * 100 + "%";
      pieza.style.background = colores[Math.floor(Math.random() * colores.length)];
      pieza.style.width = (Math.random() * 8 + 6) + "px";
      pieza.style.height = (Math.random() * 12 + 8) + "px";
      pieza.style.borderRadius = Math.random() > 0.6 ? "50%" : "2px";
      contenedor.appendChild(pieza);

      gsap.to(pieza, {
        y: window.innerHeight + 80,
        x: "+=" + (Math.random() * 140 - 70),
        rotation: Math.random() * 900 - 450,
        opacity: 0.25,
        duration: Math.random() * 1.5 + 1.4,
        delay: Math.random() * 0.35,
        ease: "power1.in",
        onComplete: () => pieza.remove()
      });
    }
  }

  function mostrarApp() {
    giftScreen.classList.add("hidden");
    giftScreen.setAttribute("aria-hidden", "true");

    app.classList.remove("hidden");
    app.removeAttribute("aria-hidden");
    window.scrollTo(0, 0);

    if (animacionesActivas) {
      gsap.fromTo(
        app,
        { opacity: 0 },
        { opacity: 1, duration: 0.5, ease: "power2.out", clearProps: "opacity" }
      );
    }

    // La carta se abre automáticamente al salir del regalo
    window.setTimeout(abrirCarta, reduceMotion ? 0 : 320);
  }

  function abrirRegalo() {
    if (giftAbierto) return;
    giftAbierto = true;

    giftBox.setAttribute("aria-disabled", "true");
    giftBox.style.pointerEvents = "none";

    if (!animacionesActivas) {
      mostrarApp();
      return;
    }

    // Detener la animación CSS de flotación para animar con GSAP
    giftBox.style.animation = "none";

    const linea = gsap.timeline();

    linea
      .to(giftBox, { scale: 0.93, duration: 0.12, ease: "power1.inOut" })
      .to(giftBox, { scale: 1, duration: 0.22, ease: "back.out(2.2)" })
      .to("#lid", {
        y: -150,
        rotationX: -120,
        rotationZ: -12,
        opacity: 0,
        duration: 0.85,
        ease: "back.in(1.3)"
      }, "-=0.05")
      .to(luz, {
        width: 320,
        height: 320,
        opacity: 0.95,
        duration: 0.5,
        ease: "power2.out"
      }, "-=0.75")
      .call(() => lanzarConfeti(60), null, "-=0.6")
      .to(giftBox, {
        scale: 0.72,
        opacity: 0,
        duration: 0.45,
        ease: "power2.in"
      }, "+=0.1")
      .to(giftText, {
        opacity: 0,
        y: 18,
        duration: 0.32,
        ease: "power2.in"
      }, "-=0.3")
      .to(giftScreen, {
        opacity: 0,
        duration: 0.55,
        ease: "power2.inOut",
        onComplete: mostrarApp
      }, "-=0.05");
  }

  giftBox.addEventListener("click", abrirRegalo);
  giftBox.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      abrirRegalo();
    }
  });

  /* ==========================================================================
     2. NIEVE
     ========================================================================== */
  function crearNieve() {
    if (reduceMotion) return;

    const contenedor = document.getElementById("snow");
    if (!contenedor) return;

    for (let i = 0; i < 32; i++) {
      const copo = document.createElement("div");
      copo.className = "copito";
      const size = Math.random() * 5 + 2;
      copo.style.width = size + "px";
      copo.style.height = size + "px";
      copo.style.left = Math.random() * 100 + "%";
      copo.style.opacity = (Math.random() * 0.45 + 0.5).toFixed(2);
      copo.style.animationDuration =
        (Math.random() * 4 + 4).toFixed(2) + "s, " +
        (Math.random() * 2 + 1.5).toFixed(2) + "s";
      copo.style.animationDelay =
        (-Math.random() * 6).toFixed(2) + "s, " +
        (-Math.random() * 2).toFixed(2) + "s";
      contenedor.appendChild(copo);
    }
  }

  /* ==========================================================================
     3. CARTA
     ========================================================================== */
  const cartaWrapper = document.getElementById("carta-wrapper");
  const envelope = document.getElementById("envelope");
  const envelopeFront = document.getElementById("envelope-front");
  const envelopeHint = document.getElementById("envelope-hint");
  const letter = document.getElementById("letter");
  const letterContent = letter.querySelector(".letter-content");
  const letterText = document.getElementById("letter-text");
  const closeLetter = document.getElementById("close-letter");
  const btnCartaSiguiente = document.getElementById("btn-carta-siguiente");

  function renderCarta() {
    const texto = typeof CARTA_TEXTO !== "undefined" ? String(CARTA_TEXTO) : "";
    const parrafos = texto.trim().split(/\n\s*\n/).filter(Boolean);

    letterText.textContent = "";
    parrafos.forEach((parrafo) => {
      const p = document.createElement("p");
      p.className = "letter-paragraph";
      p.textContent = parrafo.trim();
      letterText.appendChild(p);
    });
  }

  function abrirCarta() {
    if (cartaAbierta) return;
    cartaAbierta = true;

    letter.classList.add("abierto");
    letter.setAttribute("aria-hidden", "false");
    envelopeFront.classList.add("abierto");
    cartaWrapper.classList.add("oculta");
    envelopeHint.classList.add("oculta");

    if (letterContent) letterContent.scrollTop = 0;

    if (animacionesActivas) {
      const titulo = letter.querySelector(".letter-content h3");
      const parrafos = Array.from(letter.querySelectorAll(".letter-paragraph"));
      const textos = [titulo, ...parrafos].filter(Boolean);

      gsap.killTweensOf([letter, ...textos]);

      gsap.fromTo(
        letter,
        { opacity: 0, y: 34, scale: 0.94 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.55,
          ease: "back.out(1.25)",
          clearProps: "opacity,transform"
        }
      );

      gsap.fromTo(
        textos,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.08,
          delay: 0.16,
          ease: "power2.out",
          clearProps: "opacity,transform"
        }
      );
    }
  }

  function cerrarCarta() {
    cartaAbierta = false;

    if (tieneGsap) {
      const titulo = letter.querySelector(".letter-content h3");
      const parrafos = Array.from(letter.querySelectorAll(".letter-paragraph"));
      const textos = [letter, titulo, ...parrafos].filter(Boolean);
      gsap.killTweensOf(textos);
      gsap.set(textos, { clearProps: "opacity,transform" });
    }

    letter.classList.remove("abierto");
    letter.setAttribute("aria-hidden", "true");
    envelopeFront.classList.remove("abierto");
    cartaWrapper.classList.remove("oculta");
    envelopeHint.classList.remove("oculta");
  }

  envelope.addEventListener("click", abrirCarta);
  envelope.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      abrirCarta();
    }
  });

  closeLetter.addEventListener("click", cerrarCarta);

  btnCartaSiguiente.addEventListener("click", () => {
    cerrarCarta();
    mostrarSeccion("section-especiales");
  });

  /* ==========================================================================
     4. NAVEGACIÓN ENTRE SECCIONES
     ========================================================================== */
  let elementosAnimados = [];

  function limpiarAnimados() {
    if (!tieneGsap || elementosAnimados.length === 0) return;
    gsap.killTweensOf(elementosAnimados);
    gsap.set(elementosAnimados, { clearProps: "opacity,transform" });
    elementosAnimados = [];
  }

  function animarSeccion(seccion) {
    if (!animacionesActivas) return;

    limpiarAnimados();

    const elementos = [];
    const header = seccion.querySelector(".section-header");
    const nav = seccion.querySelector(".nav-controles");

    if (header) elementos.push(header);
    seccion
      .querySelectorAll(".stories-cover, .album-top-nav, .album-year-title, .album-month-title, .photo-grid")
      .forEach((el) => elementos.push(el));
    if (nav) elementos.push(nav);

    if (elementos.length === 0) return;

    elementosAnimados = elementos;

    gsap.fromTo(
      elementos,
      { opacity: 0, y: 16 },
      {
        opacity: 1,
        y: 0,
        duration: 0.42,
        stagger: 0.035,
        ease: "power2.out",
        clearProps: "opacity,transform",
        onComplete: () => {
          elementosAnimados = [];
        }
      }
    );
  }

  function mostrarSeccion(id) {
    const actual = document.querySelector(".section.active");
    const destino = document.getElementById(id);
    if (!actual || !destino || actual === destino) return;

    if (id !== "section-especiales" && historiasAbiertas) {
      cerrarHistorias();
    }

    actual.classList.remove("active");
    destino.classList.add("active");
    window.scrollTo(0, 0);
    activarImagenes(destino);

    if (id === "section-carta") {
      abrirCarta();
    }

    animarSeccion(destino);
  }

  document.getElementById("btn-especiales-atras").addEventListener("click", () => {
    mostrarSeccion("section-carta");
  });

  document.getElementById("btn-especiales-siguiente").addEventListener("click", () => {
    mostrarSeccion("section-album");
  });

  const volverAEspeciales = () => mostrarSeccion("section-especiales");
  document.getElementById("btn-album-atras").addEventListener("click", volverAEspeciales);
  document.getElementById("btn-album-atras-top").addEventListener("click", volverAEspeciales);

  /* ==========================================================================
     5. MODAL DE FOTO
     ========================================================================== */
  const modal = document.createElement("div");
  modal.className = "photo-modal";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-label", "Recuerdo ampliado");
  modal.setAttribute("aria-hidden", "true");

  const closeModalBtn = document.createElement("button");
  closeModalBtn.className = "close-modal";
  closeModalBtn.type = "button";
  closeModalBtn.setAttribute("aria-label", "Cerrar");
  closeModalBtn.textContent = "✕";

  const modalCounter = document.createElement("span");
  modalCounter.className = "photo-counter";
  modalCounter.hidden = true;

  const prevBtn = document.createElement("button");
  prevBtn.className = "photo-nav photo-prev";
  prevBtn.type = "button";
  prevBtn.setAttribute("aria-label", "Anterior");
  prevBtn.textContent = "‹";
  prevBtn.hidden = true;

  const nextBtn = document.createElement("button");
  nextBtn.className = "photo-nav photo-next";
  nextBtn.type = "button";
  nextBtn.setAttribute("aria-label", "Siguiente");
  nextBtn.textContent = "›";
  nextBtn.hidden = true;

  const modalImg = document.createElement("img");
  modalImg.alt = "";
  modalImg.decoding = "async";

  const modalVideo = document.createElement("video");
  modalVideo.className = "photo-video";
  modalVideo.controls = true;
  modalVideo.playsInline = true;
  modalVideo.preload = "metadata";
  modalVideo.setAttribute("playsinline", "");
  modalVideo.setAttribute("webkit-playsinline", "");
  modalVideo.hidden = true;

  const modalCaption = document.createElement("p");
  modalCaption.className = "photo-caption";
  modalCaption.hidden = true;

  modal.append(
    closeModalBtn,
    modalCounter,
    prevBtn,
    nextBtn,
    modalImg,
    modalVideo,
    modalCaption
  );
  document.body.appendChild(modal);

  let ultimoFoco = null;
  let galeriaActual = null;
  let indiceActual = 0;
  let ignorarClickModal = false;

  modalImg.addEventListener("load", () => modalImg.classList.remove("recargando"));
  modalImg.addEventListener("error", () => modalImg.classList.remove("recargando"));

  function detenerVideoModal() {
    modalVideo.pause();
    modalVideo.removeAttribute("src");
    modalVideo.removeAttribute("poster");
    modalVideo.load();
    modalVideo.hidden = true;
  }

  function mostrarMedioActual() {
    if (!galeriaActual || galeriaActual.length === 0) return;

    const item = galeriaActual[indiceActual];
    const textoCaption = item.caption || "";
    const esVideo = item.tipo === "video";

    if (esVideo) {
      modalImg.hidden = true;
      delete modalImg.dataset.fallback;
      modalImg.removeAttribute("src");
      modalImg.classList.remove("recargando");

      modalVideo.hidden = false;
      if (item.poster) modalVideo.poster = item.poster;
      else modalVideo.removeAttribute("poster");
      modalVideo.src = item.src;
      modalVideo.load();

      const reproduccion = modalVideo.play();
      if (reproduccion && typeof reproduccion.catch === "function") {
        reproduccion.catch(() => {});
      }
    } else {
      detenerVideoModal();

      modalImg.hidden = false;
      delete modalImg.dataset.fallback;
      modalImg.classList.add("recargando");
      modalImg.src = item.src;
      modalImg.alt = item.alt || "";
      if (modalImg.complete && modalImg.naturalWidth > 0) {
        modalImg.classList.remove("recargando");
      }
    }

    modalCaption.textContent = textoCaption;
    modalCaption.hidden = !textoCaption;

    const hayGaleria = galeriaActual.length > 1;
    modalCounter.hidden = !hayGaleria;
    prevBtn.hidden = !hayGaleria;
    nextBtn.hidden = !hayGaleria;
    if (hayGaleria) {
      modalCounter.textContent = (indiceActual + 1) + " / " + galeriaActual.length;
    }
  }

  function abrirModalFoto(src, alt, caption, galeria, indice) {
    ultimoFoco = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    if (Array.isArray(galeria) && galeria.length > 0) {
      galeriaActual = galeria;
      indiceActual = Math.min(Math.max(Number(indice) || 0, 0), galeria.length - 1);
    } else {
      galeriaActual = [{ tipo: "foto", src, alt: alt || "", caption: caption || "" }];
      indiceActual = 0;
    }

    mostrarMedioActual();

    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    closeModalBtn.focus({ preventScroll: true });
  }

  function moverGaleria(paso) {
    if (!galeriaActual || galeriaActual.length < 2) return;
    const total = galeriaActual.length;
    indiceActual = (indiceActual + paso + total) % total;
    mostrarMedioActual();
  }

  function cerrarModalFoto() {
    if (!modal.classList.contains("active")) return;

    detenerVideoModal();
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    galeriaActual = null;
    indiceActual = 0;

    if (ultimoFoco && ultimoFoco.isConnected) {
      ultimoFoco.focus({ preventScroll: true });
    }
    ultimoFoco = null;
  }

  closeModalBtn.addEventListener("click", cerrarModalFoto);
  prevBtn.addEventListener("click", () => moverGaleria(-1));
  nextBtn.addEventListener("click", () => moverGaleria(1));
  modal.addEventListener("click", (e) => {
    if (e.target === modal && !ignorarClickModal) cerrarModalFoto();
  });

  // Deslizar con el dedo para ver la foto anterior / siguiente
  let toqueInicioX = 0;
  let toqueInicioY = 0;
  let toqueActivo = false;

  modal.addEventListener("touchstart", (e) => {
    if (
      !galeriaActual ||
      galeriaActual.length < 2 ||
      e.touches.length !== 1 ||
      (e.target.closest && e.target.closest("video, button"))
    ) {
      toqueActivo = false;
      return;
    }
    toqueInicioX = e.touches[0].clientX;
    toqueInicioY = e.touches[0].clientY;
    toqueActivo = true;
  }, { passive: true });

  modal.addEventListener("touchend", (e) => {
    if (!toqueActivo) return;
    toqueActivo = false;

    const toque = e.changedTouches && e.changedTouches[0];
    if (!toque) return;

    const dx = toque.clientX - toqueInicioX;
    const dy = toque.clientY - toqueInicioY;

    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.2) return;

    ignorarClickModal = true;
    window.setTimeout(() => { ignorarClickModal = false; }, 350);
    moverGaleria(dx < 0 ? 1 : -1);
  }, { passive: true });

  document.addEventListener("keydown", (e) => {
    if (modal.classList.contains("active")) {
      if (document.activeElement !== modalVideo && e.key === "ArrowLeft") {
        e.preventDefault();
        moverGaleria(-1);
        return;
      }
      if (document.activeElement !== modalVideo && e.key === "ArrowRight") {
        e.preventDefault();
        moverGaleria(1);
        return;
      }
      if (e.key === "Escape") {
        cerrarModalFoto();
        return;
      }
    }

    if (e.key !== "Escape") return;

    const enCarta =
      document.getElementById("section-carta").classList.contains("active");
    if (cartaAbierta && enCarta) cerrarCarta();
  });

  /* ==========================================================================
     6. ÁLBUM (por año y mes, sin repetir el año)
     ========================================================================== */
  const albumYears = document.getElementById("album-years");
  const albumMeta = document.getElementById("album-meta");

  function renderAlbum() {
    const medios = Array.isArray(window.ALBUM_FOTOS_DINAMICO)
      ? window.ALBUM_FOTOS_DINAMICO
      : [];

    albumYears.textContent = "";
    if (albumMeta) albumMeta.textContent = "";

    const grupos = new Map();
    let totalFotos = 0;
    let totalVideos = 0;

    medios.forEach((medio) => {
      if (!medio || !medio.src) return;

      const esVideo = medio.tipo === "video";
      if (esVideo) totalVideos++;
      else totalFotos++;

      const year = Number(medio.year) || 0;
      const mesNum = Number(medio.mesNum) || 0;
      const clave = year + "-" + String(mesNum).padStart(2, "0");

      if (!grupos.has(clave)) {
        grupos.set(clave, {
          year,
          mesNum,
          mes: medio.mes || "Sin fecha",
          medios: []
        });
      }
      grupos.get(clave).medios.push(medio);
    });

    const claves = Array.from(grupos.keys()).sort((a, b) => {
      const [anioA, mesA] = a.split("-").map(Number);
      const [anioB, mesB] = b.split("-").map(Number);
      return anioA - anioB || mesA - mesB;
    });

    const galeria = [];
    let ultimoAnio = null;

    claves.forEach((clave) => {
      const grupo = grupos.get(clave);

      if (grupo.year !== ultimoAnio) {
        const tituloAnio = document.createElement("div");
        tituloAnio.className = "album-year-title";
        tituloAnio.textContent = String(grupo.year);
        albumYears.appendChild(tituloAnio);
        ultimoAnio = grupo.year;
      }

      const tituloMes = document.createElement("div");
      tituloMes.className = "album-month-title";
      tituloMes.textContent = grupo.mes;
      albumYears.appendChild(tituloMes);

      const grid = document.createElement("div");
      grid.className = "photo-grid";

      grupo.medios.forEach((medio) => {
        const fecha = medio.fecha || "";
        const descripcion = medio.descripcion || "";
        const esVideo = medio.tipo === "video";

        const alt = descripcion || (
          fecha
            ? (esVideo ? "Video del " + fecha : "Recuerdo del " + fecha)
            : (esVideo ? "Video" : "Recuerdo")
        );
        const caption = [
          esVideo ? "🎬 Video" : "",
          fecha,
          descripcion
        ].filter(Boolean).join(" · ");

        const item = {
          tipo: esVideo ? "video" : "foto",
          src: medio.src,
          poster: esVideo ? (medio.poster || "") : "",
          alt,
          caption
        };
        const indice = galeria.length;
        galeria.push(item);

        const card = document.createElement("article");
        card.className = "photo-card" + (esVideo ? " video-card" : "");
        card.setAttribute("role", "button");
        card.tabIndex = 0;
        card.setAttribute(
          "aria-label",
          (esVideo ? "Reproducir video: " : "Ampliar foto: ") + alt
        );

        if (esVideo) {
          if (item.poster) {
            card.appendChild(crearImagen(item.poster, alt, "", true));
          } else {
            const placeholder = document.createElement("div");
            placeholder.className = "video-placeholder";
            placeholder.textContent = "🎬";
            placeholder.setAttribute("aria-hidden", "true");
            card.appendChild(placeholder);
          }

          const play = document.createElement("span");
          play.className = "video-play";
          play.setAttribute("aria-hidden", "true");
          card.appendChild(play);
        } else {
          card.appendChild(crearImagen(medio.src, alt, "", true));
        }

        if (fecha) {
          const tag = document.createElement("div");
          tag.className = "photo-tag";
          tag.textContent = fecha;
          card.appendChild(tag);
        }

        if (esVideo && medio.duracion) {
          const duracion = document.createElement("span");
          duracion.className = "video-duration";
          duracion.textContent = medio.duracion;
          card.appendChild(duracion);
        }

        const abrir = () =>
          abrirModalFoto(item.src, item.alt, item.caption, galeria, indice);
        card.addEventListener("click", abrir);
        card.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            abrir();
          }
        });

        grid.appendChild(card);
      });

      albumYears.appendChild(grid);
    });

    if (albumMeta && (totalFotos + totalVideos) > 0) {
      const anios = Array.from(new Set(claves.map((c) => c.split("-")[0])));
      const chips = [];

      if (totalFotos > 0) chips.push("📷 " + totalFotos + " fotos");
      if (totalVideos > 0) chips.push("🎬 " + totalVideos + " videos");
      chips.push("🗓️ " + claves.length + " meses");
      chips.push("✨ " + anios.join(" – "));

      chips.forEach((texto) => {
        const chip = document.createElement("span");
        chip.textContent = texto;
        albumMeta.appendChild(chip);
      });
    }
  }

  /* ==========================================================================
     7. MOMENTOS ESPECIALES (HISTORIAS)
     ========================================================================== */
  const storiesCoverHost = document.getElementById("stories-cover");

  let historias = [];
  let segmentos = [];
  let historiaActual = 0;
  let historiasAbiertas = false;
  let enOutro = false;
  let silenciado = false;
  let ultimoFocoHistorias = null;
  let rafProgreso = null;

  // Estado del gesto táctil / ratón
  let holdTimer = null;
  let punteroActivo = false;
  let punteroId = null;
  let punteroInicioX = 0;
  let punteroInicioY = 0;
  let punteroInicioTiempo = 0;
  let punteroMovido = false;
  let sosteniendo = false;

  function obtenerVideosDelAlbum() {
    const medios = Array.isArray(window.ALBUM_FOTOS_DINAMICO)
      ? window.ALBUM_FOTOS_DINAMICO
      : [];
    const mapa = new Map();

    medios.forEach((medio, orden) => {
      if (!medio || medio.tipo !== "video" || !medio.src) return;

      const nombre = medio.src.split("/").pop() || "";
      const base = nombre.replace(/\.[^.]+$/, "");
      if (base) mapa.set(base, { medio, orden });
    });

    return mapa;
  }

  function construirHistorias() {
    const configuradas =
      typeof MOMENTOS_ESPECIALES !== "undefined" && Array.isArray(MOMENTOS_ESPECIALES)
        ? MOMENTOS_ESPECIALES
        : [];
    const videos = obtenerVideosDelAlbum();
    const lista = [];
    const vistos = new Set();

    configuradas.forEach((config) => {
      if (!config) return;

      const id = String(
        typeof config === "string" ? config : (config.video || config.id || "")
      ).trim().replace(/\.[^.]+$/, "");
      if (!id || vistos.has(id)) return;

      const entrada = videos.get(id);
      if (!entrada) {
        console.warn("⚠️  Video de Momentos Especiales no encontrado en el álbum:", id);
        return;
      }

      vistos.add(id);
      const medio = entrada.medio;

      lista.push({
        id,
        orden: entrada.orden,
        src: medio.src,
        poster: medio.poster || "",
        fecha: String((config && config.fecha) || medio.fecha || "").trim(),
        titulo: String((config && config.titulo) || "").trim(),
        texto: String((config && config.texto) || "").trim()
      });
    });

    // Orden cronológico según la posición en el álbum
    lista.sort((a, b) => a.orden - b.orden);
    return lista;
  }

  /* ---------- Reproductor de historias (overlay) ---------- */
  const storiesEl = document.createElement("div");
  storiesEl.className = "stories";
  storiesEl.id = "stories";
  storiesEl.tabIndex = -1;
  storiesEl.setAttribute("role", "dialog");
  storiesEl.setAttribute("aria-modal", "true");
  storiesEl.setAttribute("aria-label", "Historias de Gabriel y Anita");
  storiesEl.setAttribute("aria-hidden", "true");

  const storiesShell = document.createElement("div");
  storiesShell.className = "stories-shell";

  const storiesBg = document.createElement("img");
  storiesBg.className = "stories-bg";
  storiesBg.alt = "";
  storiesBg.decoding = "async";
  storiesBg.setAttribute("aria-hidden", "true");

  const storiesScrim = document.createElement("div");
  storiesScrim.className = "stories-scrim";
  storiesScrim.setAttribute("aria-hidden", "true");

  const storiesProgress = document.createElement("div");
  storiesProgress.className = "stories-progress";
  storiesProgress.setAttribute("role", "progressbar");
  storiesProgress.setAttribute("aria-label", "Progreso de la historia");
  storiesProgress.setAttribute("aria-valuemin", "0");
  storiesProgress.setAttribute("aria-valuemax", "100");
  storiesProgress.setAttribute("aria-valuenow", "0");

  const storiesTopbar = document.createElement("header");
  storiesTopbar.className = "stories-topbar";

  const closeStoriesBtn = document.createElement("button");
  closeStoriesBtn.className = "stories-close";
  closeStoriesBtn.type = "button";
  closeStoriesBtn.setAttribute("aria-label", "Cerrar historias");
  closeStoriesBtn.textContent = "✕";

  const storiesUser = document.createElement("div");
  storiesUser.className = "stories-user";

  const storiesAvatar = document.createElement("span");
  storiesAvatar.className = "stories-avatar";
  storiesAvatar.setAttribute("aria-hidden", "true");
  storiesAvatar.textContent = "G";

  const storiesUserText = document.createElement("div");
  storiesUserText.className = "stories-user-text";

  const storiesName = document.createElement("strong");
  storiesName.className = "stories-name";
  storiesName.textContent = "Gabriel & Anita";

  const storiesSub = document.createElement("span");
  storiesSub.className = "stories-sub";
  storiesSub.textContent = "Nuestros momentos";

  storiesUserText.append(storiesName, storiesSub);
  storiesUser.append(storiesAvatar, storiesUserText);

  const storiesActions = document.createElement("div");
  storiesActions.className = "stories-actions";

  const pauseStoriesBtn = document.createElement("button");
  pauseStoriesBtn.className = "stories-icon-btn stories-pause-btn";
  pauseStoriesBtn.type = "button";
  pauseStoriesBtn.setAttribute("aria-label", "Pausar historia");
  pauseStoriesBtn.textContent = "⏸";

  const muteStoriesBtn = document.createElement("button");
  muteStoriesBtn.className = "stories-icon-btn stories-mute-btn";
  muteStoriesBtn.type = "button";
  muteStoriesBtn.setAttribute("aria-label", "Silenciar audio");
  muteStoriesBtn.setAttribute("aria-pressed", "false");
  muteStoriesBtn.textContent = "🔊";

  storiesActions.append(pauseStoriesBtn, muteStoriesBtn);
  storiesTopbar.append(closeStoriesBtn, storiesUser, storiesActions);

  const storiesStage = document.createElement("div");
  storiesStage.className = "stories-stage";

  const storiesVideo = document.createElement("video");
  storiesVideo.className = "stories-video";
  storiesVideo.playsInline = true;
  storiesVideo.preload = "auto";
  storiesVideo.setAttribute("playsinline", "");
  storiesVideo.setAttribute("webkit-playsinline", "");
  storiesVideo.setAttribute("aria-label", "Video de la historia");
  storiesStage.appendChild(storiesVideo);

  const storiesLoader = document.createElement("div");
  storiesLoader.className = "stories-loader";
  storiesLoader.hidden = true;
  storiesLoader.setAttribute("aria-hidden", "true");
  const storiesLoaderDot = document.createElement("span");
  storiesLoader.appendChild(storiesLoaderDot);

  const bigPlayBtn = document.createElement("button");
  bigPlayBtn.className = "stories-bigplay";
  bigPlayBtn.type = "button";
  bigPlayBtn.setAttribute("aria-label", "Reproducir historia");
  bigPlayBtn.textContent = "▶";
  bigPlayBtn.hidden = true;

  const storiesError = document.createElement("div");
  storiesError.className = "stories-error";
  storiesError.hidden = true;
  storiesError.textContent = "No se pudo reproducir este video.\nToca › para continuar.";

  // Solo se precarga la siguiente historia (metadatos) para no descargar de más
  const videoPrecarga = document.createElement("video");
  videoPrecarga.className = "stories-preload";
  videoPrecarga.preload = "metadata";
  videoPrecarga.muted = true;
  videoPrecarga.playsInline = true;
  videoPrecarga.hidden = true;
  videoPrecarga.setAttribute("playsinline", "");
  videoPrecarga.setAttribute("aria-hidden", "true");
  videoPrecarga.tabIndex = -1;

  const prevStoryBtn = document.createElement("button");
  prevStoryBtn.className = "stories-arrow stories-arrow-prev";
  prevStoryBtn.type = "button";
  prevStoryBtn.setAttribute("aria-label", "Historia anterior");
  prevStoryBtn.textContent = "‹";

  const nextStoryBtn = document.createElement("button");
  nextStoryBtn.className = "stories-arrow stories-arrow-next";
  nextStoryBtn.type = "button";
  nextStoryBtn.setAttribute("aria-label", "Siguiente historia");
  nextStoryBtn.textContent = "›";

  const storiesFooter = document.createElement("footer");
  storiesFooter.className = "stories-footer";

  const storiesFooterMeta = document.createElement("div");
  storiesFooterMeta.className = "stories-footer-meta";

  const storiesDate = document.createElement("span");
  storiesDate.className = "stories-date";

  const storiesPosition = document.createElement("span");
  storiesPosition.className = "stories-position";

  storiesFooterMeta.append(storiesDate, storiesPosition);

  const storiesTitle = document.createElement("h3");
  storiesTitle.className = "stories-title";
  storiesTitle.hidden = true;

  const storiesText = document.createElement("p");
  storiesText.className = "stories-text";
  storiesText.hidden = true;

  storiesFooter.append(storiesFooterMeta, storiesTitle, storiesText);

  const storiesOutro = document.createElement("div");
  storiesOutro.className = "stories-outro";
  storiesOutro.hidden = true;

  const storiesOutroInner = document.createElement("div");
  storiesOutroInner.className = "stories-outro-inner";

  const storiesOutroIcon = document.createElement("span");
  storiesOutroIcon.className = "stories-outro-icon";
  storiesOutroIcon.setAttribute("aria-hidden", "true");
  storiesOutroIcon.textContent = "❤️";

  const storiesOutroTitle = document.createElement("h3");
  storiesOutroTitle.textContent = "Y esto es solo el comienzo…";

  const storiesOutroText = document.createElement("p");
  storiesOutroText.textContent = "Gracias por tantos momentos juntos. Aún nos quedan muchísimos más.";

  const storiesOutroAlbum = document.createElement("button");
  storiesOutroAlbum.className = "nav-btn stories-outro-album";
  storiesOutroAlbum.type = "button";
  storiesOutroAlbum.textContent = "Ver nuestro álbum →";

  const storiesOutroReplay = document.createElement("button");
  storiesOutroReplay.className = "stories-outro-replay";
  storiesOutroReplay.type = "button";
  storiesOutroReplay.textContent = "↻ Volver a ver";

  storiesOutroInner.append(
    storiesOutroIcon,
    storiesOutroTitle,
    storiesOutroText,
    storiesOutroAlbum,
    storiesOutroReplay
  );
  storiesOutro.appendChild(storiesOutroInner);

  storiesShell.append(
    storiesBg,
    storiesStage,
    storiesScrim,
    storiesLoader,
    bigPlayBtn,
    storiesError,
    prevStoryBtn,
    nextStoryBtn,
    storiesProgress,
    storiesTopbar,
    storiesFooter,
    storiesOutro,
    videoPrecarga
  );
  storiesEl.appendChild(storiesShell);
  document.body.appendChild(storiesEl);

  function crearProgreso() {
    storiesProgress.textContent = "";
    segmentos = [];

    historias.forEach(() => {
      const segmento = document.createElement("span");
      segmento.className = "stories-segment";
      const relleno = document.createElement("span");
      relleno.className = "stories-segment-fill";
      segmento.appendChild(relleno);
      storiesProgress.appendChild(segmento);
      segmentos.push(relleno);
    });
  }

  function actualizarBotonSonido() {
    muteStoriesBtn.textContent = silenciado ? "🔇" : "🔊";
    muteStoriesBtn.setAttribute("aria-pressed", silenciado ? "true" : "false");
  }

  function actualizarBotonPausa() {
    const pausado = storiesVideo.paused || storiesVideo.ended;
    pauseStoriesBtn.textContent = pausado ? "▶" : "⏸";
    pauseStoriesBtn.setAttribute("aria-label", pausado ? "Reanudar historia" : "Pausar historia");
  }

  function detenerProgreso() {
    if (rafProgreso !== null) {
      window.cancelAnimationFrame(rafProgreso);
      rafProgreso = null;
    }
  }

  function iniciarProgreso() {
    detenerProgreso();

    const paso = () => {
      if (!historiasAbiertas || enOutro) return;

      const duracion = storiesVideo.duration;
      const relleno = segmentos[historiaActual];
      if (relleno && Number.isFinite(duracion) && duracion > 0) {
        const porcentaje = Math.min(100, Math.max(0, (storiesVideo.currentTime / duracion) * 100));
        relleno.style.width = porcentaje + "%";
        storiesProgress.setAttribute("aria-valuenow", String(Math.round(porcentaje)));
      }

      rafProgreso = window.requestAnimationFrame(paso);
    };

    rafProgreso = window.requestAnimationFrame(paso);
  }

  function pintarProgreso(actual) {
    segmentos.forEach((relleno, i) => {
      relleno.style.width = i < actual ? "100%" : "0%";
    });
    storiesProgress.setAttribute("aria-valuenow", "0");
  }

  function pintarProgresoCompleto() {
    segmentos.forEach((relleno) => {
      relleno.style.width = "100%";
    });
    storiesProgress.setAttribute("aria-valuenow", "100");
  }

  function reproducirHistoria() {
    if (!historiasAbiertas || enOutro) return;

    bigPlayBtn.hidden = true;
    storiesError.hidden = true;

    const reproduccion = storiesVideo.play();
    if (reproduccion && typeof reproduccion.catch === "function") {
      reproduccion.catch(() => {
        if (!historiasAbiertas || enOutro) return;
        if (storiesVideo.paused) {
          bigPlayBtn.hidden = false;
          actualizarBotonPausa();
        }
      });
    }

    actualizarBotonPausa();
  }

  function precargarSiguiente() {
    const siguiente = historias[historiaActual + 1];
    if (siguiente && siguiente.src) {
      if (videoPrecarga.getAttribute("src") !== siguiente.src) {
        videoPrecarga.src = siguiente.src;
        videoPrecarga.load();
      }
    } else {
      liberarPrecarga();
    }
  }

  function liberarPrecarga() {
    if (!videoPrecarga.hasAttribute("src")) return;
    videoPrecarga.pause();
    videoPrecarga.removeAttribute("src");
    videoPrecarga.load();
  }

  function mostrarHistoria(indice, autoplay) {
    if (!historias.length) return;

    if (indice >= historias.length) {
      mostrarOutro();
      return;
    }

    historiaActual = Math.max(0, indice);
    enOutro = false;
    storiesEl.classList.remove("outro-visible");
    storiesOutro.hidden = true;
    bigPlayBtn.hidden = true;
    storiesLoader.hidden = true;
    storiesError.hidden = true;

    const item = historias[historiaActual];

    pintarProgreso(historiaActual);
    storiesDate.textContent = item.fecha || "";
    storiesDate.hidden = !item.fecha;
    storiesPosition.textContent = (historiaActual + 1) + " / " + historias.length;
    storiesTitle.textContent = item.titulo || "";
    storiesTitle.hidden = !item.titulo;
    storiesText.textContent = item.texto || "";
    storiesText.hidden = !item.texto;

    if (item.poster) {
      storiesBg.src = item.poster;
      storiesBg.hidden = false;
    } else {
      storiesBg.removeAttribute("src");
      storiesBg.hidden = true;
    }

    detenerProgreso();
    storiesVideo.pause();
    storiesVideo.classList.remove("vertical", "horizontal");
    if (item.poster) storiesVideo.poster = item.poster;
    else storiesVideo.removeAttribute("poster");
    storiesVideo.src = item.src;
    storiesVideo.muted = silenciado;
    storiesVideo.load();
    actualizarBotonSonido();
    actualizarBotonPausa();

    // Precargar solo el poster y los metadatos de la siguiente historia
    const siguiente = historias[historiaActual + 1];
    if (siguiente && siguiente.poster) {
      const img = new Image();
      img.src = siguiente.poster;
    }
    precargarSiguiente();

    if (autoplay !== false) reproducirHistoria();
  }

  function mostrarOutro() {
    if (!historiasAbiertas) return;

    enOutro = true;
    detenerProgreso();
    limpiarPuntero();
    storiesVideo.pause();
    liberarPrecarga();
    bigPlayBtn.hidden = true;
    storiesLoader.hidden = true;
    storiesError.hidden = true;
    pintarProgresoCompleto();
    storiesEl.classList.add("outro-visible");
    storiesOutro.hidden = false;
    actualizarBotonPausa();

    window.setTimeout(() => {
      if (historiasAbiertas && enOutro) {
        storiesOutroAlbum.focus({ preventScroll: true });
      }
    }, 60);
  }

  function volverAEmpezar() {
    if (!historiasAbiertas) return;
    enOutro = false;
    storiesEl.classList.remove("outro-visible");
    storiesOutro.hidden = true;
    mostrarHistoria(0, true);
  }

  function historiaSiguiente() {
    if (!historiasAbiertas || enOutro) return;
    if (historiaActual >= historias.length - 1) {
      mostrarOutro();
    } else {
      mostrarHistoria(historiaActual + 1, true);
    }
  }

  function historiaAnterior() {
    if (!historiasAbiertas || enOutro) return;

    if (storiesVideo.currentTime > 2.5) {
      storiesVideo.currentTime = 0;
      pintarProgreso(historiaActual);
      if (storiesVideo.paused) reproducirHistoria();
      return;
    }

    if (historiaActual > 0) {
      mostrarHistoria(historiaActual - 1, true);
    } else {
      storiesVideo.currentTime = 0;
      pintarProgreso(0);
      reproducirHistoria();
    }
  }

  function alternarPausaHistoria() {
    if (!historiasAbiertas || enOutro) return;

    if (storiesVideo.paused) {
      reproducirHistoria();
    } else {
      storiesVideo.pause();
      bigPlayBtn.hidden = false;
    }
    actualizarBotonPausa();
  }

  function limpiarPuntero() {
    if (holdTimer !== null) {
      window.clearTimeout(holdTimer);
      holdTimer = null;
    }
    punteroActivo = false;
    punteroId = null;
    punteroMovido = false;
    sosteniendo = false;
  }

  function abrirHistorias(indice) {
    if (!historias.length || historiasAbiertas) return;

    historiasAbiertas = true;
    ultimoFocoHistorias =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    storiesEl.classList.add("active");
    storiesEl.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    actualizarBotonSonido();
    mostrarHistoria(Math.max(0, Number(indice) || 0), true);
    storiesEl.focus({ preventScroll: true });
  }

  function cerrarHistorias() {
    if (!historiasAbiertas) return;

    historiasAbiertas = false;
    enOutro = false;
    detenerProgreso();
    limpiarPuntero();

    storiesVideo.pause();
    storiesVideo.removeAttribute("src");
    storiesVideo.removeAttribute("poster");
    storiesVideo.load();
    storiesVideo.classList.remove("vertical", "horizontal");
    liberarPrecarga();

    storiesEl.classList.remove("active", "outro-visible");
    storiesEl.setAttribute("aria-hidden", "true");
    storiesOutro.hidden = true;
    bigPlayBtn.hidden = true;
    storiesLoader.hidden = true;
    storiesError.hidden = true;
    document.body.style.overflow = "";

    if (ultimoFocoHistorias && ultimoFocoHistorias.isConnected) {
      ultimoFocoHistorias.focus({ preventScroll: true });
    }
    ultimoFocoHistorias = null;
  }

  function irAlAlbumDesdeHistorias() {
    cerrarHistorias();
    mostrarSeccion("section-album");
  }

  /* ---------- Eventos del reproductor ---------- */
  storiesVideo.addEventListener("loadedmetadata", () => {
    if (!storiesVideo.videoWidth || !storiesVideo.videoHeight) return;
    const horizontal = storiesVideo.videoWidth > storiesVideo.videoHeight;
    storiesVideo.classList.toggle("horizontal", horizontal);
    storiesVideo.classList.toggle("vertical", !horizontal);
  });

  storiesVideo.addEventListener("play", () => {
    bigPlayBtn.hidden = true;
    actualizarBotonPausa();
    iniciarProgreso();
  });

  storiesVideo.addEventListener("playing", () => {
    storiesLoader.hidden = true;
    storiesError.hidden = true;
    bigPlayBtn.hidden = true;
    actualizarBotonPausa();
  });

  storiesVideo.addEventListener("pause", () => {
    detenerProgreso();
    actualizarBotonPausa();
  });

  storiesVideo.addEventListener("waiting", () => {
    if (historiasAbiertas && !enOutro && !storiesVideo.paused) {
      storiesLoader.hidden = false;
    }
  });

  storiesVideo.addEventListener("canplay", () => {
    storiesLoader.hidden = true;
  });

  storiesVideo.addEventListener("ended", () => {
    if (historiasAbiertas && !enOutro) historiaSiguiente();
  });

  storiesVideo.addEventListener("error", () => {
    if (!historiasAbiertas || enOutro || !storiesVideo.getAttribute("src")) return;
    detenerProgreso();
    storiesLoader.hidden = true;
    bigPlayBtn.hidden = true;
    storiesError.hidden = false;
    actualizarBotonPausa();
  });

  storiesEl.addEventListener("click", (e) => {
    if (e.target === storiesEl) cerrarHistorias();
  });
  closeStoriesBtn.addEventListener("click", cerrarHistorias);
  pauseStoriesBtn.addEventListener("click", alternarPausaHistoria);
  muteStoriesBtn.addEventListener("click", () => {
    silenciado = !silenciado;
    storiesVideo.muted = silenciado;
    actualizarBotonSonido();
  });
  bigPlayBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    reproducirHistoria();
  });
  prevStoryBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    historiaAnterior();
  });
  nextStoryBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    historiaSiguiente();
  });
  storiesOutroAlbum.addEventListener("click", irAlAlbumDesdeHistorias);
  storiesOutroReplay.addEventListener("click", volverAEmpezar);

  // Toques, deslizamientos y pulsación larga
  storiesShell.addEventListener("pointerdown", (e) => {
    if (!historiasAbiertas || enOutro) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (
      e.target &&
      e.target.closest &&
      e.target.closest("button, a, input, textarea, select")
    ) {
      return;
    }
    if (punteroActivo) return;

    punteroActivo = true;
    punteroId = e.pointerId;
    punteroInicioX = e.clientX;
    punteroInicioY = e.clientY;
    punteroInicioTiempo = Date.now();
    punteroMovido = false;
    sosteniendo = false;

    try {
      storiesShell.setPointerCapture(e.pointerId);
    } catch (error) {
      // Algunos navegadores no permiten capturar el puntero; no es imprescindible.
    }

    holdTimer = window.setTimeout(() => {
      holdTimer = null;
      if (!punteroActivo || punteroMovido || !historiasAbiertas || enOutro) return;
      sosteniendo = true;
      storiesVideo.pause();
      bigPlayBtn.hidden = true;
    }, 280);
  });

  window.addEventListener("pointermove", (e) => {
    if (!punteroActivo || e.pointerId !== punteroId) return;

    const dx = e.clientX - punteroInicioX;
    const dy = e.clientY - punteroInicioY;
    if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
      punteroMovido = true;
      if (holdTimer !== null) {
        window.clearTimeout(holdTimer);
        holdTimer = null;
      }
    }
  }, { passive: true });

  function terminarPuntero(e) {
    if (!punteroActivo || (e && e.pointerId !== punteroId)) return;

    const fueSosteniendo = sosteniendo;
    const movido = punteroMovido;
    const duracion = Date.now() - punteroInicioTiempo;
    const inicioX = punteroInicioX;
    const cancelado = e && e.type === "pointercancel";

    if (holdTimer !== null) {
      window.clearTimeout(holdTimer);
      holdTimer = null;
    }
    punteroActivo = false;
    punteroId = null;
    punteroMovido = false;
    sosteniendo = false;

    if (!historiasAbiertas || enOutro) return;

    if (fueSosteniendo && !cancelado) {
      bigPlayBtn.hidden = true;
      reproducirHistoria();
      return;
    }

    if (cancelado || !e) return;

    const dx = e.clientX - punteroInicioX;
    const dy = e.clientY - punteroInicioY;

    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) historiaSiguiente();
      else historiaAnterior();
      return;
    }

    if (Math.abs(dy) > 90 && Math.abs(dy) > Math.abs(dx) * 1.2) {
      if (dy > 0) cerrarHistorias();
      return;
    }

    if (!movido && duracion < 600) {
      const rect = storiesShell.getBoundingClientRect();
      const relativo = (inicioX - rect.left) / rect.width;
      if (relativo < 0.35) historiaAnterior();
      else historiaSiguiente();
    }
  }

  window.addEventListener("pointerup", terminarPuntero);
  window.addEventListener("pointercancel", terminarPuntero);

  document.addEventListener("keydown", (e) => {
    if (!historiasAbiertas) return;

    if (e.key === "Escape") {
      e.preventDefault();
      cerrarHistorias();
      return;
    }

    if (enOutro) return;

    if (e.key === "ArrowLeft") {
      e.preventDefault();
      historiaAnterior();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      historiaSiguiente();
    } else if (e.key === " " || e.key === "Spacebar") {
      if (document.activeElement instanceof HTMLButtonElement) return;
      e.preventDefault();
      alternarPausaHistoria();
    } else if (e.key === "m" || e.key === "M") {
      silenciado = !silenciado;
      storiesVideo.muted = silenciado;
      actualizarBotonSonido();
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && historiasAbiertas && !enOutro && !storiesVideo.paused) {
      limpiarPuntero();
      storiesVideo.pause();
      bigPlayBtn.hidden = false;
      actualizarBotonPausa();
    }
  });

  /* ---------- Portada de historias ---------- */
  function renderEspeciales() {
    historias = construirHistorias();
    if (!storiesCoverHost) return;

    storiesCoverHost.textContent = "";
    crearProgreso();

    if (historias.length === 0) {
      const vacio = document.createElement("p");
      vacio.className = "stories-vacio";
      vacio.textContent = "Todavía no hay historias disponibles.";
      storiesCoverHost.appendChild(vacio);
      return;
    }

    const portada = historias[0];
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "stories-cover";
    boton.setAttribute(
      "aria-label",
      "Ver nuestras historias: " + historias.length +
        (historias.length === 1 ? " video" : " videos") +
        " en orden cronológico"
    );

    if (portada.poster) {
      boton.appendChild(crearImagen(portada.poster, "", "stories-cover-img", true));
    } else {
      const sinPoster = document.createElement("span");
      sinPoster.className = "stories-cover-img stories-cover-img-vacia";
      sinPoster.setAttribute("aria-hidden", "true");
      sinPoster.textContent = "🎬";
      boton.appendChild(sinPoster);
    }

    const top = document.createElement("span");
    top.className = "stories-cover-top";
    const badge = document.createElement("span");
    badge.className = "stories-cover-badge";
    badge.textContent = "✨ Nuestras historias";
    top.appendChild(badge);

    const center = document.createElement("span");
    center.className = "stories-cover-center";
    const ring = document.createElement("span");
    ring.className = "stories-cover-ring";
    ring.setAttribute("aria-hidden", "true");
    const icon = document.createElement("span");
    icon.className = "stories-cover-playicon";
    icon.textContent = "▶";
    ring.appendChild(icon);
    const cta = document.createElement("span");
    cta.className = "stories-cover-cta";
    cta.textContent = "Toca para ver";
    center.append(ring, cta);

    const bottom = document.createElement("span");
    bottom.className = "stories-cover-bottom";
    const total = document.createElement("strong");
    total.textContent = historias.length + (historias.length === 1 ? " historia" : " historias");
    const detalle = document.createElement("span");
    detalle.textContent = "En orden cronológico";
    bottom.append(total, detalle);

    boton.append(top, center, bottom);
    boton.addEventListener("click", () => abrirHistorias(0));
    storiesCoverHost.appendChild(boton);
  }

  /* ==========================================================================
     INICIALIZAR
     ========================================================================== */
  function iniciar() {
    crearNieve();
    renderCarta();
    renderAlbum();
    renderEspeciales();

    const seccionActiva = document.querySelector(".section.active");
    if (seccionActiva && seccionActiva.id !== "section-carta") {
      activarImagenes(seccionActiva);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar, { once: true });
  } else {
    iniciar();
  }
})();
