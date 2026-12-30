#!/usr/bin/env node
// ============================================================================
// Genera js/album-fotos-dinamico.js a partir de las fotos en Fotitos/AÑO/
// y los videos en Videitos/AÑO/ (y videos sueltos en Fotitos/AÑO/).
// Incluye miniatura (si existe) y dimensiones para el grid masonry.
// Uso: node scripts/generar-album.js
// No necesita dependencias externas.
// ============================================================================

const fs = require("fs");
const path = require("path");

const RAIZ = path.join(__dirname, "..");
const CARPETA_FOTOS = path.join(RAIZ, "Fotitos");
const CARPETA_FOTOS_WEB = path.join(CARPETA_FOTOS, "web");
const CARPETA_VIDEOS = path.join(RAIZ, "Videitos");
const CARPETA_VIDEO_WEB = path.join(CARPETA_VIDEOS, "web");
const ARCHIVO_SALIDA = path.join(RAIZ, "js", "album-fotos-dinamico.js");

const EXTENSIONES_FOTOS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"]);
const EXTENSIONES_VIDEOS = new Set([".mp4", ".mov", ".m4v", ".webm"]);
const MESES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];
const MESES_CORTOS = [
  "Ene", "Feb", "Mar", "Abr", "May", "Jun",
  "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"
];

/**
 * Extrae la fecha del nombre del archivo. Reconoce formatos como:
 *   IMG_20250329_180028.jpg
 *   20250608_184514.png
 *   IMG-20250226-WA0172.jpg
 *   55 sin título_20250608184143.png
 *   Screenshot_2026-09-16-19-18-48-461_com.miui.gallery.jpg
 *   VID_20251004_173018.mp4
 *   2026-10-31-172112276.mp4
 */
function parsearFecha(nombreArchivo) {
  const base = path.basename(nombreArchivo, path.extname(nombreArchivo));
  const coincidencia = base.match(
    /(20\d{2})[-_.]?(\d{2})[-_.]?(\d{2})(?:[-_T ]?(\d{2})[-_.:]?(\d{2})[-_.:]?(\d{2}))?/
  );
  if (!coincidencia) return null;

  const [, anio, mes, dia, hora = "0", minuto = "0", segundo = "0"] = coincidencia;
  const fecha = new Date(
    Number(anio),
    Number(mes) - 1,
    Number(dia),
    Number(hora),
    Number(minuto),
    Number(segundo)
  );

  if (
    Number.isNaN(fecha.getTime()) ||
    fecha.getFullYear() !== Number(anio) ||
    fecha.getMonth() !== Number(mes) - 1 ||
    fecha.getDate() !== Number(dia) ||
    fecha.getHours() !== Number(hora) ||
    fecha.getMinutes() !== Number(minuto)
  ) {
    return null;
  }

  return fecha;
}

function formatearFecha(fecha) {
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${dia} ${MESES_CORTOS[fecha.getMonth()]} ${fecha.getFullYear()}`;
}

function formatearDuracion(segundos) {
  const total = Math.max(0, Math.floor(segundos));
  const minutos = Math.floor(total / 60);
  const segundosRestantes = String(total % 60).padStart(2, "0");
  return `${minutos}:${segundosRestantes}`;
}

function fechaParaArchivo(rutaAbsoluta, anioCarpeta, nombreArchivo, origen) {
  let fecha = parsearFecha(nombreArchivo);

  if (!fecha) {
    // Si el nombre no trae fecha, se usa la fecha de modificación del archivo.
    const stats = fs.statSync(rutaAbsoluta);
    fecha = new Date(stats.mtime);
    console.warn(`⚠️  Sin fecha en el nombre, usando fecha de archivo: ${nombreArchivo}`);
  }

  if (fecha.getFullYear() !== Number(anioCarpeta)) {
    console.warn(
      `⚠️  ${nombreArchivo}: el nombre indica ${fecha.getFullYear()} pero está en ${origen}/${anioCarpeta}/`
    );
  }

  return fecha;
}

/**
 * Lee la duración de un MP4 sin dependencias externas.
 * Busca la caja "moov" y dentro de ella "mvhd".
 */
function leerDuracionMp4(ruta) {
  let fd;
  try {
    fd = fs.openSync(ruta, "r");
    const tamanoArchivo = fs.fstatSync(fd).size;
    let offset = 0;

    while (offset + 8 <= tamanoArchivo) {
      const cabecera = Buffer.alloc(16);
      fs.readSync(fd, cabecera, 0, 16, offset);

      let tamano = cabecera.readUInt32BE(0);
      const tipo = cabecera.toString("ascii", 4, 8);
      let tamanoCabecera = 8;

      if (tamano === 1) {
        const alto = cabecera.readUInt32BE(8);
        const bajo = cabecera.readUInt32BE(12);
        tamano = alto * 4294967296 + bajo;
        tamanoCabecera = 16;
      } else if (tamano === 0) {
        tamano = tamanoArchivo - offset;
      }

      if (tamano < tamanoCabecera) break;

      if (tipo === "moov") {
        const moov = Buffer.alloc(tamano);
        fs.readSync(fd, moov, 0, tamano, offset);
        const indice = moov.indexOf("mvhd");
        if (indice === -1) return 0;

        const version = moov[indice + 4];
        let timescale;
        let duracion;

        if (version === 1) {
          timescale = moov.readUInt32BE(indice + 24);
          const alto = moov.readUInt32BE(indice + 28);
          const bajo = moov.readUInt32BE(indice + 32);
          duracion = alto * 4294967296 + bajo;
        } else {
          timescale = moov.readUInt32BE(indice + 16);
          duracion = moov.readUInt32BE(indice + 20);
        }

        return timescale > 0 ? duracion / timescale : 0;
      }

      offset += tamano;
    }
  } catch (error) {
    return 0;
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }

  return 0;
}

/**
 * Lee las dimensiones (ancho x alto) de un WebP o JPEG sin dependencias.
 */
function leerDimensionesImagen(rutaArchivo) {
  let buffer;
  try {
    buffer = fs.readFileSync(rutaArchivo);
  } catch (error) {
    return null;
  }

  if (buffer.length < 30) return null;

  // WebP (RIFF)
  if (
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    const tipo = buffer.toString("ascii", 12, 16);
    const datos = 20;

    if (tipo === "VP8X" && buffer.length >= 30) {
      const ancho = 1 + (buffer[24] | (buffer[25] << 8) | (buffer[26] << 16));
      const alto = 1 + (buffer[27] | (buffer[28] << 8) | (buffer[29] << 16));
      return { ancho, alto };
    }

    if (tipo === "VP8 " && buffer.length >= 30) {
      const ancho = buffer.readUInt16LE(26) & 0x3fff;
      const alto = buffer.readUInt16LE(28) & 0x3fff;
      return ancho > 0 && alto > 0 ? { ancho, alto } : null;
    }

    if (tipo === "VP8L" && buffer.length >= 25 && buffer[20] === 0x2f) {
      const bits = buffer.readUInt32LE(21);
      const ancho = (bits & 0x3fff) + 1;
      const alto = ((bits >> 14) & 0x3fff) + 1;
      return { ancho, alto };
    }

    return null;
  }

  // JPEG (SOF)
  if (buffer[0] === 0xff && buffer[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < buffer.length) {
      if (buffer[offset] !== 0xff) {
        offset++;
        continue;
      }
      let marcador = buffer[offset + 1];
      while (marcador === 0xff && offset + 2 < buffer.length) {
        offset++;
        marcador = buffer[offset + 1];
      }
      if (marcador === 0xd8 || marcador === 0x01 || (marcador >= 0xd0 && marcador <= 0xd7)) {
        offset += 2;
        continue;
      }
      if (marcador === 0xd9 || marcador === 0xda) break;

      const longitud = buffer.readUInt16BE(offset + 2);
      const esSof =
        marcador >= 0xc0 && marcador <= 0xcf &&
        marcador !== 0xc4 && marcador !== 0xc8 && marcador !== 0xcc;

      if (esSof) {
        return {
          ancho: buffer.readUInt16BE(offset + 7),
          alto: buffer.readUInt16BE(offset + 5)
        };
      }

      if (longitud < 2) break;
      offset += 2 + longitud;
    }
  }

  return null;
}

function listarAnios(carpeta) {
  if (!fs.existsSync(carpeta)) return [];

  return fs
    .readdirSync(carpeta, { withFileTypes: true })
    .filter((entrada) => entrada.isDirectory() && /^\d{4}$/.test(entrada.name))
    .map((entrada) => entrada.name)
    .sort();
}

function obtenerFoto(rutaAbsoluta, anioCarpeta, nombreArchivo) {
  const fecha = fechaParaArchivo(rutaAbsoluta, anioCarpeta, nombreArchivo, "Fotitos");
  const base = path.basename(nombreArchivo, path.extname(nombreArchivo));
  const rutaWebRelativa = `Fotitos/web/${anioCarpeta}/${base}.webp`;
  const rutaWebAbsoluta = path.join(RAIZ, rutaWebRelativa);

  let src = `Fotitos/${anioCarpeta}/${nombreArchivo}`;

  if (fs.existsSync(rutaWebAbsoluta)) {
    src = rutaWebRelativa;
  } else {
    console.warn(
      `⚠️  Foto sin versión web optimizada: Fotitos/${anioCarpeta}/${nombreArchivo} ` +
      "(ejecuta `node scripts/optimizar-fotos.js`)"
    );
  }

  const rutaMiniaturaRelativa = `Fotitos/web/thumbs/${anioCarpeta}/${base}.webp`;
  const rutaMiniaturaAbsoluta = path.join(RAIZ, rutaMiniaturaRelativa);
  const dimensiones = leerDimensionesImagen(
    fs.existsSync(rutaWebAbsoluta) ? rutaWebAbsoluta : rutaAbsoluta
  );

  const registro = {
    year: fecha.getFullYear(),
    mes: MESES[fecha.getMonth()],
    mesNum: fecha.getMonth() + 1,
    fecha: formatearFecha(fecha),
    tipo: "foto",
    src,
    descripcion: ""
  };

  if (fs.existsSync(rutaMiniaturaAbsoluta)) {
    registro.thumb = rutaMiniaturaRelativa;
  }

  if (dimensiones) {
    registro.ancho = dimensiones.ancho;
    registro.alto = dimensiones.alto;
  }

  return {
    fechaOrden: fecha.getTime(),
    registro
  };
}

function obtenerVideo(rutaAbsoluta, anioCarpeta, nombreArchivo, origen) {
  const fecha = fechaParaArchivo(rutaAbsoluta, anioCarpeta, nombreArchivo, origen);
  const base = path.basename(nombreArchivo, path.extname(nombreArchivo));

  const rutaWebRelativa = `Videitos/web/${anioCarpeta}/${base}.mp4`;
  const rutaWebAbsoluta = path.join(RAIZ, rutaWebRelativa);
  const rutaPosterRelativa = `Videitos/web/posters/${anioCarpeta}/${base}.jpg`;
  const rutaPosterAbsoluta = path.join(RAIZ, rutaPosterRelativa);

  let src = `${origen}/${anioCarpeta}/${nombreArchivo}`;

  if (fs.existsSync(rutaWebAbsoluta)) {
    src = rutaWebRelativa;
  } else {
    console.warn(
      `⚠️  Video sin versión web optimizada: ${origen}/${anioCarpeta}/${nombreArchivo} ` +
      "(ejecuta `node scripts/optimizar-videos.js`)"
    );
  }

  const duracionSegundos = leerDuracionMp4(
    fs.existsSync(rutaWebAbsoluta) ? rutaWebAbsoluta : rutaAbsoluta
  );

  const registro = {
    year: fecha.getFullYear(),
    mes: MESES[fecha.getMonth()],
    mesNum: fecha.getMonth() + 1,
    fecha: formatearFecha(fecha),
    tipo: "video",
    src,
    duracion: duracionSegundos > 0 ? formatearDuracion(duracionSegundos) : "",
    descripcion: ""
  };

  if (fs.existsSync(rutaPosterAbsoluta)) {
    registro.poster = rutaPosterRelativa;
    const dimensiones = leerDimensionesImagen(rutaPosterAbsoluta);
    if (dimensiones) {
      registro.ancho = dimensiones.ancho;
      registro.alto = dimensiones.alto;
    }
  }

  return { fechaOrden: fecha.getTime(), registro };
}

function generarAlbum() {
  if (!fs.existsSync(CARPETA_FOTOS)) {
    console.error("❌ No existe la carpeta Fotitos/");
    process.exit(1);
  }

  const medios = [];

  // Fotos: originales en Fotitos/AAAA y versiones web en Fotitos/web/AAAA.
  // Si existe la versión web, se usa para el álbum aunque el original no esté.
  const aniosFotos = Array.from(new Set([
    ...listarAnios(CARPETA_FOTOS),
    ...listarAnios(CARPETA_FOTOS_WEB)
  ])).sort();

  aniosFotos.forEach((anio) => {
    const fotosPorBase = new Map();

    const agregarFotos = (carpeta, preferir) => {
      if (!fs.existsSync(carpeta)) return;

      fs.readdirSync(carpeta, { withFileTypes: true })
        .filter((entrada) => entrada.isFile())
        .filter((entrada) => EXTENSIONES_FOTOS.has(path.extname(entrada.name).toLowerCase()))
        .filter((entrada) => !entrada.name.startsWith("."))
        .forEach((entrada) => {
          const extension = path.extname(entrada.name);
          const base = path.basename(entrada.name, extension);
          if (!fotosPorBase.has(base) || preferir) {
            fotosPorBase.set(base, {
              ruta: path.join(carpeta, entrada.name),
              nombre: entrada.name
            });
          }
        });
    };

    agregarFotos(path.join(CARPETA_FOTOS, anio), false);
    agregarFotos(path.join(CARPETA_FOTOS_WEB, anio), true);

    Array.from(fotosPorBase.values())
      .sort((a, b) => a.nombre.localeCompare(b.nombre))
      .forEach((foto) => {
        medios.push(obtenerFoto(foto.ruta, anio, foto.nombre));
      });
  });

  // Videos: desde Videitos/, videos sueltos en Fotitos/ y versiones web en
  // Videitos/web/. Si existe la versión web, se usa aunque el original no esté.
  const videosPorBase = new Map();

  const agregarVideos = (carpeta, origen, esWeb) => {
    listarAnios(carpeta).forEach((anio) => {
      const carpetaAnio = path.join(carpeta, anio);

      fs.readdirSync(carpetaAnio, { withFileTypes: true })
        .filter((entrada) => entrada.isFile())
        .filter((entrada) => EXTENSIONES_VIDEOS.has(path.extname(entrada.name).toLowerCase()))
        .filter((entrada) => !entrada.name.startsWith("."))
        // Los exports locales *-60fps*.mp4 no se publican ni entran en el álbum.
        .filter((entrada) => !(esWeb && /-60fps/i.test(entrada.name)))
        .forEach((entrada) => {
          const extension = path.extname(entrada.name);
          const base = path.basename(entrada.name, extension);
          const clave = `${anio}/${base}`;
          if (!videosPorBase.has(clave) || esWeb) {
            videosPorBase.set(clave, {
              ruta: path.join(carpetaAnio, entrada.name),
              anio,
              nombre: entrada.name,
              origen
            });
          }
        });
    });
  };

  agregarVideos(CARPETA_VIDEOS, "Videitos", false);
  agregarVideos(CARPETA_FOTOS, "Fotitos", false);
  agregarVideos(CARPETA_VIDEO_WEB, "Videitos", true);

  videosPorBase.forEach((video) => {
    medios.push(obtenerVideo(video.ruta, video.anio, video.nombre, video.origen));
  });

  medios.sort((a, b) => {
    if (a.fechaOrden !== b.fechaOrden) return a.fechaOrden - b.fechaOrden;
    return a.registro.src.localeCompare(b.registro.src);
  });

  const registros = medios.map((medio) => medio.registro);

  const totalFotos = registros.filter((r) => r.tipo === "foto").length;
  const totalVideos = registros.filter((r) => r.tipo === "video").length;

  if (registros.length === 0) {
    console.warn("⚠️  No se encontraron fotos ni videos en Fotitos/ o Videitos/");
  }

  const contenido =
    "// ============================================================================\n" +
    "// DATOS DEL ÁLBUM - Generado automáticamente desde Fotitos/ y Videitos/\n" +
    "// NO edites este archivo a mano: ejecuta `node scripts/generar-album.js`\n" +
    "// ============================================================================\n\n" +
    "const ALBUM_FOTOS_DINAMICO = " +
    JSON.stringify(registros, null, 2) +
    ";\n\n" +
    "window.ALBUM_FOTOS_DINAMICO = ALBUM_FOTOS_DINAMICO;\n";

  fs.writeFileSync(ARCHIVO_SALIDA, contenido, "utf8");

  const porAnio = registros.reduce((acumulado, medio) => {
    if (!acumulado[medio.year]) acumulado[medio.year] = { fotos: 0, videos: 0 };
    if (medio.tipo === "video") acumulado[medio.year].videos++;
    else acumulado[medio.year].fotos++;
    return acumulado;
  }, {});

  console.log(`✅ Álbum generado: ${registros.length} recuerdos (${totalFotos} fotos, ${totalVideos} videos)`);
  Object.entries(porAnio).forEach(([anio, cantidad]) => {
    console.log(`   ${anio}: ${cantidad.fotos} fotos, ${cantidad.videos} videos`);
  });
  console.log(`   Archivo: ${path.relative(RAIZ, ARCHIVO_SALIDA)}`);
}

generarAlbum();
