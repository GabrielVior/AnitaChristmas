#!/usr/bin/env node
// ============================================================================
// Prepara los videos del álbum para la web:
//   - Convierte a MP4 H.264/AAC (compatible con móviles y navegadores)
//   - Reduce a un máximo de 1280 px de lado largo
//   - Genera una miniatura (poster) para cada video
//   - Guarda los resultados en Videitos/web/AÑO/ y Videitos/web/posters/AÑO/
//
// Uso:
//   node scripts/optimizar-videos.js
//   node scripts/optimizar-videos.js --force   (regenera todo)
//
// Requiere ffmpeg y ffprobe completos (con libx264 y decodificador HEVC).
// Se pueden indicar otros binarios con las variables FFMPEG_BIN y FFPROBE_BIN.
// ============================================================================

const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const RAIZ = path.join(__dirname, "..");
const CARPETAS_FUENTE = [
  path.join(RAIZ, "Videitos"),
  path.join(RAIZ, "Fotitos")
];
const CARPETA_WEB = path.join(RAIZ, "Videitos", "web");
const CARPETA_POSTERS = path.join(CARPETA_WEB, "posters");

const EXTENSIONES_VIDEO = new Set([".mp4", ".mov", ".m4v", ".webm"]);
const FORZAR = process.argv.includes("--force");
const FFMPEG = process.env.FFMPEG_BIN || "ffmpeg";
const FFPROBE = process.env.FFPROBE_BIN || "ffprobe";

// Algunos videos originales tienen metadatos de rotación incorrectos o los
// píxeles guardados en horizontal/vertical sin la rotación adecuada. Estas
// excepciones se aplican solo a esos archivos para que se vean derechos.
//   "ignorar-rotacion": usa los píxeles originales sin aplicar metadatos.
//   "rotar-ccw": gira la imagen 90° en sentido antihorario.
const ORIENTACION_ESPECIAL = {
  "Videitos/2025/VID_20251004_173018.mp4": "ignorar-rotacion",
  "Videitos/2026/2026-10-31-172112276.mp4": "rotar-ccw",
  "Videitos/2026/VID_20261123_125409.mp4": "rotar-ccw"
};

function comprobarHerramienta(ruta, nombre) {
  const resultado = spawnSync(ruta, ["-version"], { stdio: "ignore" });
  if (resultado.error || resultado.status !== 0) {
    console.error(`❌ No se encontró ${nombre}. Instálalo para poder procesar los videos.`);
    process.exit(1);
  }
}

function comprobarCodificadorH264() {
  const resultado = spawnSync(
    FFMPEG,
    ["-hide_banner", "-encoders"],
    { encoding: "utf8" }
  );
  if (!/\blibx264\b/.test(resultado.stdout || "")) {
    console.error(
      "❌ Tu ffmpeg no incluye el codificador libx264. " +
      "Instala una versión completa de ffmpeg (por ejemplo, la de BtbN o la de tu distribución con códecs completos) " +
      "o indica otra versión con FFMPEG_BIN y FFPROBE_BIN."
    );
    process.exit(1);
  }
}

function obtenerDuracion(archivo) {
  const resultado = spawnSync(
    FFPROBE,
    [
      "-v", "error",
      "-show_entries", "format=duration",
      "-of", "default=noprint_wrappers=1:nokey=1",
      archivo
    ],
    { encoding: "utf8" }
  );

  const duracion = Number((resultado.stdout || "").trim());
  return Number.isFinite(duracion) && duracion > 0 ? duracion : 0;
}

function listarVideos() {
  const videos = [];

  CARPETAS_FUENTE.forEach((carpetaFuente) => {
    if (!fs.existsSync(carpetaFuente)) return;

    const anios = fs
      .readdirSync(carpetaFuente, { withFileTypes: true })
      .filter((entrada) => entrada.isDirectory() && /^\d{4}$/.test(entrada.name))
      .map((entrada) => entrada.name)
      .sort();

    anios.forEach((anio) => {
      const carpeta = path.join(carpetaFuente, anio);
      fs.readdirSync(carpeta, { withFileTypes: true })
        .filter((entrada) => entrada.isFile())
        .filter((entrada) => EXTENSIONES_VIDEO.has(path.extname(entrada.name).toLowerCase()))
        .filter((entrada) => !entrada.name.startsWith("."))
        .forEach((entrada) => {
          videos.push({
            origen: path.join(carpeta, entrada.name),
            anio,
            base: path.basename(entrada.name, path.extname(entrada.name))
          });
        });
    });
  });

  return videos.sort((a, b) => a.origen.localeCompare(b.origen));
}

function ejecutar(argumentos) {
  const resultado = spawnSync(FFMPEG, argumentos, { stdio: ["ignore", "ignore", "pipe"], encoding: "utf8" });
  if (resultado.status !== 0) {
    const error = (resultado.stderr || "").trim().split("\n").slice(-4).join(" | ");
    throw new Error(error || "ffmpeg terminó con error");
  }
}

function procesarVideo(video, indice, total) {
  const salida = path.join(CARPETA_WEB, video.anio, video.base + ".mp4");
  const poster = path.join(CARPETA_POSTERS, video.anio, video.base + ".jpg");

  if (!FORZAR && fs.existsSync(salida) && fs.existsSync(poster)) {
    console.log(`⏭️  [${indice}/${total}] Ya existe: ${video.anio}/${video.base}`);
    return { omitido: true };
  }

  fs.mkdirSync(path.dirname(salida), { recursive: true });
  fs.mkdirSync(path.dirname(poster), { recursive: true });

  const duracion = obtenerDuracion(video.origen);
  const salidaTmp = salida + ".tmp.mp4";
  const posterTmp = poster + ".tmp.jpg";

  // Escala al lado mayor máximo de 1280 px sin ampliar videos pequeños.
  // -2 mantiene la proporción y fuerza dimensiones pares para H.264.
  const filtroEscala =
    "scale='if(gt(iw,ih),min(1280,iw),-2)':'if(gt(iw,ih),-2,min(1280,ih))'";

  const claveOrientacion = path.relative(RAIZ, video.origen).split(path.sep).join("/");
  const orientacion = ORIENTACION_ESPECIAL[claveOrientacion];
  const prefijoFiltro = orientacion === "rotar-ccw" ? "transpose=2," : "";

  const argumentosEntrada = ["-y", "-hide_banner", "-loglevel", "error"];
  if (orientacion === "ignorar-rotacion") {
    argumentosEntrada.push("-display_rotation:v:0", "0", "-noautorotate");
  }
  argumentosEntrada.push("-i", video.origen);

  ejecutar([
    ...argumentosEntrada,
    "-map", "0:v:0",
    "-map", "0:a:0?",
    "-vf", prefijoFiltro + filtroEscala,
    "-map_metadata", "-1",
    "-c:v", "libx264",
    "-preset", "veryfast",
    "-crf", "27",
    "-profile:v", "high",
    "-level", "4.0",
    "-pix_fmt", "yuv420p",
    "-c:a", "aac",
    "-b:a", "128k",
    "-ac", "2",
    "-ar", "48000",
    "-movflags", "+faststart",
    salidaTmp
  ]);

  fs.renameSync(salidaTmp, salida);

  const segundoPoster = duracion > 0
    ? Math.min(3, Math.max(0.5, duracion * 0.1)).toFixed(2)
    : "0.5";
  const filtroPoster =
    "scale='if(gt(iw,ih),min(640,iw),-2)':'if(gt(iw,ih),-2,min(640,ih))'";

  ejecutar([
    "-y",
    "-hide_banner",
    "-loglevel", "error",
    "-ss", segundoPoster,
    "-i", salida,
    "-frames:v", "1",
    "-vf", filtroPoster,
    "-q:v", "4",
    posterTmp
  ]);

  fs.renameSync(posterTmp, poster);

  const tamOrigen = fs.statSync(video.origen).size;
  const tamSalida = fs.statSync(salida).size;
  const fmt = (bytes) => (bytes / 1024 / 1024).toFixed(1) + " MB";

  console.log(
    `✅ [${indice}/${total}] ${video.anio}/${video.base} · ` +
    `${fmt(tamOrigen)} → ${fmt(tamSalida)} · ` +
    `${duracion.toFixed(1)}s`
  );

  return { omitido: false };
}

function main() {
  comprobarHerramienta(FFMPEG, "ffmpeg");
  comprobarHerramienta(FFPROBE, "ffprobe");
  comprobarCodificadorH264();

  if (!fs.existsSync(path.join(RAIZ, "Videitos"))) {
    console.error("❌ No existe la carpeta Videitos/");
    process.exit(1);
  }

  const videos = listarVideos();

  if (videos.length === 0) {
    console.warn("⚠️  No se encontraron videos en Videitos/ ni en Fotitos/");
    return;
  }

  const vistos = new Map();
  const unicos = [];

  videos.forEach((video) => {
    if (vistos.has(video.base)) {
      console.warn(
        `⚠️  Nombre de video repetido, se omite: ${video.origen} ` +
        `(ya existe ${vistos.get(video.base)})`
      );
      return;
    }
    vistos.set(video.base, video.origen);
    unicos.push(video);
  });

  console.log(`🎬 Procesando ${unicos.length} videos...`);

  let convertidos = 0;
  let omitidos = 0;

  unicos.forEach((video, i) => {
    try {
      const resultado = procesarVideo(video, i + 1, unicos.length);
      if (resultado.omitido) omitidos++;
      else convertidos++;
    } catch (error) {
      console.error(`❌ Error con ${video.origen}: ${error.message}`);
      process.exitCode = 1;
    }
  });

  console.log(`\n✨ Listo: ${convertidos} convertidos, ${omitidos} ya existían.`);
  console.log(`   Videos web: ${path.relative(RAIZ, CARPETA_WEB)}`);
}

main();
