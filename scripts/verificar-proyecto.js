#!/usr/bin/env node
// ============================================================================
// Verifica la integridad del proyecto antes de publicar:
//   - Todos los recursos del álbum (fotos, posters, videos y miniaturas) existen
//   - No hay archivos web huérfanos sin referencia en el álbum
//   - Las historias apuntan a videos existentes del álbum
//   - Los recursos locales de index.html y las fuentes del CSS existen
//   - No hay dependencias externas (CDN) en HTML/CSS/JS
//   - Informe de pesos (fotos completas, miniaturas, videos, posters)
//
// Uso: node scripts/verificar-proyecto.js
// ============================================================================

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const RAIZ = path.join(__dirname, "..");
const errores = [];
const avisos = [];

function ruta(rel) {
  return path.join(RAIZ, rel);
}

function existe(rel) {
  return Boolean(rel) && fs.existsSync(ruta(rel));
}

function listarArchivos(carpetaRel, extension) {
  const base = ruta(carpetaRel);
  if (!fs.existsSync(base)) return [];

  const resultados = [];
  const recorrer = (dir) => {
    fs.readdirSync(dir, { withFileTypes: true }).forEach((entrada) => {
      const completa = path.join(dir, entrada.name);
      if (entrada.isDirectory()) {
        recorrer(completa);
      } else if (!extension || entrada.name.toLowerCase().endsWith(extension)) {
        resultados.push(path.relative(RAIZ, completa).split(path.sep).join("/"));
      }
    });
  };
  recorrer(base);
  return resultados.sort();
}

function fmt(bytes) {
  return bytes >= 1024 * 1024
    ? (bytes / 1024 / 1024).toFixed(2) + " MB"
    : Math.round(bytes / 1024) + " KB";
}

function sumar(archivos) {
  return archivos.reduce((total, archivo) => {
    try {
      return total + fs.statSync(ruta(archivo)).size;
    } catch (error) {
      return total;
    }
  }, 0);
}

function cargarAlbum() {
  const codigo = fs.readFileSync(ruta("js/album-fotos-dinamico.js"), "utf8");
  const contexto = { window: {} };
  vm.createContext(contexto);
  vm.runInContext(
    codigo + "\n;this.__album = typeof ALBUM_FOTOS_DINAMICO !== 'undefined' ? ALBUM_FOTOS_DINAMICO : [];",
    contexto
  );
  return Array.isArray(contexto.__album) ? contexto.__album : [];
}

function cargarHistorias() {
  const codigo = fs.readFileSync(ruta("js/data.js"), "utf8");
  const contexto = {};
  vm.createContext(contexto);
  vm.runInContext(
    codigo + "\n;this.__historias = typeof MOMENTOS_ESPECIALES !== 'undefined' ? MOMENTOS_ESPECIALES : [];",
    contexto
  );
  return Array.isArray(contexto.__historias) ? contexto.__historias : [];
}

function verificarAlbum(album) {
  const referenciados = new Set();

  album.forEach((medio, indice) => {
    const etiqueta = `álbum[${indice}] (${medio.src || "sin src"})`;

    if (!medio || !medio.src) {
      errores.push(`${etiqueta}: entrada sin src`);
      return;
    }

    if (!existe(medio.src)) {
      errores.push(`${etiqueta}: no existe ${medio.src}`);
    }
    referenciados.add(medio.src);

    if (medio.tipo === "video") {
      if (medio.poster) {
        if (!existe(medio.poster)) {
          errores.push(`${etiqueta}: no existe el poster ${medio.poster}`);
        }
        referenciados.add(medio.poster);
      } else {
        avisos.push(`${etiqueta}: video sin poster`);
      }
    } else {
      if (medio.thumb) {
        if (!existe(medio.thumb)) {
          errores.push(`${etiqueta}: no existe la miniatura ${medio.thumb}`);
        }
        referenciados.add(medio.thumb);
      } else {
        avisos.push(`${etiqueta}: foto sin miniatura (se usará la imagen completa en el grid)`);
      }

      if (!Number(medio.ancho) || !Number(medio.alto)) {
        avisos.push(`${etiqueta}: sin dimensiones (ancho/alto) para el masonry`);
      }
    }
  });

  // Archivos web huérfanos
  const fotosWeb = listarArchivos("Fotitos/web", ".webp")
    .filter((archivo) => !archivo.startsWith("Fotitos/web/thumbs/"));
  const thumbs = listarArchivos("Fotitos/web/thumbs", ".webp");
  const posters = listarArchivos("Videitos/web/posters");
  const videos = listarArchivos("Videitos/web", ".mp4")
    .filter((archivo) => !/\/[^/]*-60fps[^/]*\.mp4$/i.test(archivo));

  [
    ["foto web", fotosWeb],
    ["miniatura", thumbs],
    ["poster", posters],
    ["video web", videos]
  ].forEach(([tipo, archivos]) => {
    const huerfanos = archivos.filter((archivo) => !referenciados.has(archivo));
    if (huerfanos.length > 0) {
      avisos.push(
        `${huerfanos.length} ${tipo}(s) sin referencia en el álbum: ` +
        huerfanos.slice(0, 5).join(", ") +
        (huerfanos.length > 5 ? "…" : "")
      );
    }
  });

  // Fotos originales sin versión web o miniatura
  const aniosFotos = fs.existsSync(ruta("Fotitos"))
    ? fs.readdirSync(ruta("Fotitos"), { withFileTypes: true })
        .filter((e) => e.isDirectory() && /^\d{4}$/.test(e.name))
        .map((e) => e.name)
    : [];

  aniosFotos.forEach((anio) => {
    const carpeta = ruta(`Fotitos/${anio}`);
    fs.readdirSync(carpeta, { withFileTypes: true })
      .filter((e) => e.isFile() && /\.(jpe?g|png|webp|gif|avif)$/i.test(e.name))
      .forEach((entrada) => {
        const base = entrada.name.replace(/\.[^.]+$/, "");
        const web = `Fotitos/web/${anio}/${base}.webp`;
        const thumb = `Fotitos/web/thumbs/${anio}/${base}.webp`;
        if (!existe(web)) avisos.push(`Original sin versión web: Fotitos/${anio}/${entrada.name}`);
        else if (!existe(thumb)) avisos.push(`Foto sin miniatura: ${web}`);
      });
  });

  return { fotosWeb, thumbs, posters, videos };
}

function verificarHistorias(album) {
  const historias = cargarHistorias();
  const basesVideo = new Set(
    album
      .filter((medio) => medio && medio.tipo === "video" && medio.src)
      .map((medio) => (medio.src.split("/").pop() || "").replace(/\.[^.]+$/, ""))
  );

  const vistas = new Set();
  let sinTexto = 0;

  historias.forEach((historia, indice) => {
    if (!historia) {
      errores.push(`historia[${indice}]: entrada vacía`);
      return;
    }

    const id = String(
      typeof historia === "string" ? historia : (historia.video || historia.id || "")
    ).trim().replace(/\.[^.]+$/, "");

    if (!id) {
      errores.push(`historia[${indice}]: sin identificador de video`);
      return;
    }

    if (vistas.has(id)) {
      avisos.push(`historia[${indice}]: video repetido (${id})`);
    }
    vistas.add(id);

    if (!basesVideo.has(id)) {
      errores.push(`historia[${indice}]: el video ${id} no existe en el álbum`);
    }

    if (typeof historia === "object") {
      if (!String(historia.titulo || "").trim()) {
        avisos.push(`historia[${indice}] (${id}): sin título`);
      }
      if (!String(historia.texto || "").trim()) sinTexto++;
    }
  });

  return { total: historias.length, sinTexto };
}

function verificarHtmlYCss() {
  const html = fs.readFileSync(ruta("index.html"), "utf8");

  // Referencias locales en index.html
  const atributos = [];
  const regexAtributo = /\b(?:href|src)="([^"]+)"/g;
  let coincidencia;
  while ((coincidencia = regexAtributo.exec(html)) !== null) {
    atributos.push(coincidencia[1]);
  }

  atributos.forEach((valor) => {
    if (!valor || valor.startsWith("#") || valor.startsWith("data:") || valor.startsWith("mailto:")) return;
    if (/^https?:\/\//i.test(valor)) return;
    const limpio = valor.split(/[?#]/)[0];
    if (!existe(limpio)) errores.push(`index.html referencia un archivo inexistente: ${valor}`);
  });

  // Dependencias externas en HTML/CSS/JS
  const archivosFuente = [
    "index.html",
    "css/style.css",
    "js/main.js",
    "js/data.js"
  ];

  archivosFuente.forEach((archivo) => {
    const contenido = fs.readFileSync(ruta(archivo), "utf8");
    const externas = contenido.match(/(?:https?:)?\/\/(?:fonts\.googleapis|fonts\.gstatic|cdnjs|unpkg|jsdelivr|cdn\.)[^\s"'<>)]+/gi) || [];
    externas.forEach((url) => {
      errores.push(`${archivo}: recurso externo (CDN): ${url}`);
    });
  });

  // Fuentes declaradas en el CSS
  const css = fs.readFileSync(ruta("css/style.css"), "utf8");
  const regexUrl = /url\(\s*["']?([^"')]+)["']?\s*\)/g;
  while ((coincidencia = regexUrl.exec(css)) !== null) {
    const valor = coincidencia[1];
    if (!valor || valor.startsWith("data:") || valor.startsWith("%23") || /^https?:\/\//i.test(valor)) continue;
    const relativa = path.posix.normalize(path.posix.join("css", valor));
    if (!existe(relativa)) errores.push(`css/style.css referencia un archivo inexistente: ${valor}`);
  }

  // Datos sociales y favicon presentes
  [
    ["favicon.svg", "favicon"],
    ["assets/apple-touch-icon.png", "apple-touch-icon"],
    ["assets/og-card.png", "imagen social (og:image)"]
  ].forEach(([archivo, nombre]) => {
    if (!existe(archivo)) errores.push(`Falta ${nombre}: ${archivo}`);
  });

  if (!/property="og:image"/.test(html)) errores.push("Falta la etiqueta og:image en index.html");
}

function main() {
  const album = cargarAlbum();

  if (album.length === 0) {
    errores.push("El álbum está vacío o no se pudo cargar js/album-fotos-dinamico.js");
  }

  const archivos = verificarAlbum(album);
  const historias = verificarHistorias(album);
  verificarHtmlYCss();

  const totalFotos = album.filter((m) => m && m.tipo !== "video").length;
  const totalVideos = album.filter((m) => m && m.tipo === "video").length;
  const pesoFotos = sumar(archivos.fotosWeb);
  const pesoThumbs = sumar(archivos.thumbs);
  const pesoVideos = sumar(archivos.videos);
  const pesoPosters = sumar(archivos.posters);

  console.log("\n🎄 Verificación de AnitaChristmas\n");
  console.log(`   Álbum: ${album.length} recuerdos (${totalFotos} fotos, ${totalVideos} videos)`);
  console.log(`   Historias: ${historias.total} (${historias.sinTexto} sin texto)`);
  console.log(`   Fotos web: ${archivos.fotosWeb.length} · ${fmt(pesoFotos)}`);
  console.log(`   Miniaturas: ${archivos.thumbs.length} · ${fmt(pesoThumbs)} (media ${archivos.thumbs.length ? fmt(pesoThumbs / archivos.thumbs.length) : "0 KB"})`);
  console.log(`   Posters: ${archivos.posters.length} · ${fmt(pesoPosters)}`);
  console.log(`   Videos web: ${archivos.videos.length} · ${fmt(pesoVideos)}`);

  if (avisos.length > 0) {
    console.log(`\n⚠️  Avisos (${avisos.length}):`);
    avisos.slice(0, 40).forEach((aviso) => console.log("   - " + aviso));
    if (avisos.length > 40) console.log(`   … y ${avisos.length - 40} más`);
  }

  if (errores.length > 0) {
    console.log(`\n❌ Errores (${errores.length}):`);
    errores.forEach((error) => console.log("   - " + error));
    console.log("\nResultado: HAY ERRORES\n");
    process.exitCode = 1;
    return;
  }

  console.log("\n✅ Todo correcto: recursos, álbum, historias, fuentes y metadatos.\n");
}

main();
