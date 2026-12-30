#!/usr/bin/env node
// ============================================================================
// Prepara las fotos del álbum para la web:
//   - Convierte a WebP optimizado (máximo 1920 px de lado largo)
//   - Corrige la orientación EXIF y elimina metadatos
//   - Genera miniaturas ligeras (máximo 640 px) para el grid del álbum
//   - Guarda los resultados en Fotitos/web/AÑO/ y Fotitos/web/thumbs/AÑO/
//
// Uso:
//   node scripts/optimizar-fotos.js
//   node scripts/optimizar-fotos.js --force   (regenera todo)
//
// Requiere ImageMagick (comando `magick`) con soporte WebP.
// Se puede indicar otro binario con la variable MAGICK_BIN.
// ============================================================================

const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const RAIZ = path.join(__dirname, "..");
const CARPETA_FOTOS = path.join(RAIZ, "Fotitos");
const CARPETA_WEB = path.join(CARPETA_FOTOS, "web");
const CARPETA_THUMBS = path.join(CARPETA_WEB, "thumbs");

const EXTENSIONES_FOTOS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"]);
const FORZAR = process.argv.includes("--force");
const MAGICK = process.env.MAGICK_BIN || "magick";
const LADO_MAX = 1920;
const CALIDAD_WEBP = 82;
const LADO_THUMB = 640;
const CALIDAD_THUMB = 76;

function fmt(bytes) {
  return bytes >= 1024 * 1024
    ? (bytes / 1024 / 1024).toFixed(1) + " MB"
    : Math.round(bytes / 1024) + " KB";
}

function comprobarImageMagick() {
  const resultado = spawnSync(MAGICK, ["-version"], { encoding: "utf8" });
  if (resultado.error || resultado.status !== 0) {
    console.error(
      "❌ No se encontró ImageMagick (`magick`). " +
      "Instálalo para poder convertir las fotos a WebP " +
      "o indica otro binario con la variable MAGICK_BIN."
    );
    process.exit(1);
  }

  const formatos = spawnSync(MAGICK, ["-list", "format"], { encoding: "utf8" });
  if (!/^\s*WEBP\b/m.test(formatos.stdout || "")) {
    console.error("❌ Tu ImageMagick no incluye soporte para WebP.");
    process.exit(1);
  }
}

function listarFotos() {
  if (!fs.existsSync(CARPETA_FOTOS)) return [];

  const fotos = [];

  fs.readdirSync(CARPETA_FOTOS, { withFileTypes: true })
    .filter((entrada) => entrada.isDirectory() && /^\d{4}$/.test(entrada.name))
    .map((entrada) => entrada.name)
    .sort()
    .forEach((anio) => {
      const carpeta = path.join(CARPETA_FOTOS, anio);

      fs.readdirSync(carpeta, { withFileTypes: true })
        .filter((entrada) => entrada.isFile())
        .filter((entrada) => EXTENSIONES_FOTOS.has(path.extname(entrada.name).toLowerCase()))
        .filter((entrada) => !entrada.name.startsWith("."))
        .forEach((entrada) => {
          const extension = path.extname(entrada.name);
          fotos.push({
            origen: path.join(carpeta, entrada.name),
            anio,
            base: path.basename(entrada.name, extension)
          });
        });
    });

  return fotos.sort((a, b) => a.origen.localeCompare(b.origen));
}

function ejecutarMagick(argumentos) {
  const resultado = spawnSync(MAGICK, argumentos, {
    stdio: ["ignore", "ignore", "pipe"],
    encoding: "utf8"
  });

  if (resultado.status !== 0) {
    const error = (resultado.stderr || "").trim().split("\n").slice(-3).join(" | ");
    throw new Error(error || "ImageMagick terminó con error");
  }
}

function crearMiniatura(salidaWeb, miniatura) {
  fs.mkdirSync(path.dirname(miniatura), { recursive: true });
  const miniaturaTmp = miniatura + ".tmp.webp";

  try {
    ejecutarMagick([
      salidaWeb,
      "-resize", `${LADO_THUMB}x${LADO_THUMB}>`,
      "-strip",
      "-quality", String(CALIDAD_THUMB),
      "-define", "webp:method=6",
      miniaturaTmp
    ]);
    fs.renameSync(miniaturaTmp, miniatura);
  } catch (error) {
    if (fs.existsSync(miniaturaTmp)) fs.rmSync(miniaturaTmp, { force: true });
    throw error;
  }

  return fs.statSync(miniatura).size;
}

function convertirFoto(foto, indice, total) {
  const salida = path.join(CARPETA_WEB, foto.anio, foto.base + ".webp");
  const miniatura = path.join(CARPETA_THUMBS, foto.anio, foto.base + ".webp");
  const existeSalida = fs.existsSync(salida);
  const existeMiniatura = fs.existsSync(miniatura);

  if (!FORZAR && existeSalida && existeMiniatura) {
    console.log(`⏭️  [${indice}/${total}] Ya existe: ${foto.anio}/${foto.base}.webp`);
    return { omitido: true, convertida: false, miniaturaCreada: false };
  }

  let convertida = false;
  let miniaturaCreada = false;

  if (FORZAR || !existeSalida) {
    fs.mkdirSync(path.dirname(salida), { recursive: true });
    const salidaTmp = salida + ".tmp.webp";

    try {
      ejecutarMagick([
        foto.origen,
        "-auto-orient",
        "-resize", `${LADO_MAX}x${LADO_MAX}>`,
        "-strip",
        "-quality", String(CALIDAD_WEBP),
        "-define", "webp:method=6",
        salidaTmp
      ]);
      fs.renameSync(salidaTmp, salida);
    } catch (error) {
      if (fs.existsSync(salidaTmp)) fs.rmSync(salidaTmp, { force: true });
      throw error;
    }
    convertida = true;
  }

  if (FORZAR || !existeMiniatura || convertida) {
    crearMiniatura(salida, miniatura);
    miniaturaCreada = true;
  }

  const tamOrigen = fs.statSync(foto.origen).size;
  const tamSalida = fs.statSync(salida).size;
  const tamMiniatura = fs.statSync(miniatura).size;

  if (convertida) {
    console.log(
      `✅ [${indice}/${total}] ${foto.anio}/${foto.base} · ` +
      `${fmt(tamOrigen)} → ${fmt(tamSalida)} · miniatura ${fmt(tamMiniatura)}`
    );
  } else {
    console.log(
      `🖼️  [${indice}/${total}] Miniatura creada: ${foto.anio}/${foto.base} · ${fmt(tamMiniatura)}`
    );
  }

  return { omitido: false, convertida, miniaturaCreada };
}

function main() {
  comprobarImageMagick();

  if (!fs.existsSync(CARPETA_FOTOS)) {
    console.error("❌ No existe la carpeta Fotitos/");
    process.exit(1);
  }

  const fotos = listarFotos();

  if (fotos.length === 0) {
    console.warn("⚠️  No se encontraron fotos en Fotitos/AAAA/");
    return;
  }

  const basesVistas = new Map();
  const unicas = [];

  fotos.forEach((foto) => {
    const clave = `${foto.anio}/${foto.base}`;
    if (basesVistas.has(clave)) {
      console.warn(
        `⚠️  Nombre de foto repetido, se omite: ${foto.origen} ` +
        `(ya existe ${basesVistas.get(clave)})`
      );
      return;
    }
    basesVistas.set(clave, foto.origen);
    unicas.push(foto);
  });

  console.log(`🖼️  Procesando ${unicas.length} fotos...`);

  let convertidas = 0;
  let miniaturas = 0;
  let omitidas = 0;

  unicas.forEach((foto, i) => {
    try {
      const resultado = convertirFoto(foto, i + 1, unicas.length);
      if (resultado.omitido) omitidas++;
      if (resultado.convertida) convertidas++;
      if (resultado.miniaturaCreada) miniaturas++;
    } catch (error) {
      console.error(`❌ Error con ${foto.origen}: ${error.message}`);
      process.exitCode = 1;
    }
  });

  console.log(
    `\n✨ Listo: ${convertidas} convertidas, ${miniaturas} miniaturas creadas, ${omitidas} ya existían.`
  );
  console.log(`   Fotos web: ${path.relative(RAIZ, CARPETA_WEB)}`);
  console.log(`   Miniaturas: ${path.relative(RAIZ, CARPETA_THUMBS)}`);
}

main();
