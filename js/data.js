// ============================================================================
// DATOS PERSONALIZABLES - Anita Christmas
// Edita aquí los Momentos Especiales y la carta.
// Las fotos del álbum se generan solas con: node scripts/generar-album.js
// ============================================================================

// ============================================================================
// MOMENTOS ESPECIALES (historias)
// Lista de videos seleccionados para las historias. El orden se calcula
// automáticamente según la fecha de cada video en el álbum.
//
// - video: nombre del archivo sin extensión (debe existir en Videitos/web/AAAA/)
// - titulo: opcional; si queda vacío no se muestra
// - texto: pie de página opcional; si queda vacío solo se muestra la fecha
//
// Ejemplos de texto:
//   "Mi cumpleaños, con una sorpresa increíble"
//   "Nuestra primera cena, aunque no se me notara iba demasiado nervioso"
// ============================================================================
const MOMENTOS_ESPECIALES = [
  { video: "VID_20251004_173018", titulo: "", texto: "" },
  { video: "VID_20260612_142215", titulo: "", texto: "" },
  { video: "VID_20260623_112733", titulo: "", texto: "" },
  { video: "VID_20260909_185323", titulo: "", texto: "" },
  { video: "VID_20260916_124136", titulo: "", texto: "" },
  { video: "VID_20260929_174212", titulo: "", texto: "" },
  { video: "20261023_145518", titulo: "", texto: "" },
  { video: "20261031_171029", titulo: "", texto: "" },
  { video: "VID_20261113_183201", titulo: "", texto: "" },
  { video: "VID_20261123_125409", titulo: "", texto: "" },
  { video: "VID_20261123_125500", titulo: "", texto: "" },
  { video: "20261212_112608", titulo: "", texto: "" },
  { video: "20261218_183557", titulo: "", texto: "" },
  { video: "20261218_185854", titulo: "", texto: "" },
  { video: "20261218_193518", titulo: "", texto: "" },
  { video: "VID_20261218_195150", titulo: "", texto: "" },
  { video: "20261218_214550", titulo: "", texto: "" }
];

// ============================================================================
// TEXTO DE LA CARTA
// Usa líneas en blanco para separar párrafos.
// ============================================================================
const CARTA_TEXTO = `Hola mi amor, ya llegó la Navidad y no puedo dejar de pensar en lo increíble que ha sido este año a tu lado. Ya llevamos un año y nueve meses juntos… casi dos años de pura felicidad, alegría, amor, diversión, risas, chistes internos, apoyo incondicional, paz, locuras y mil millones de cosas buenas que no dejan de suceder desde que estamos juntos.

Desde el día en que te conocí, me has demostrado que tomé la mejor decisión de mi vida: enamorarme de ti. Me haces cada día más feliz, me impulsas a ser mejor y siento que, cada día contigo, me convierto en una mejor versión de mí mismo.

En todo este tiempo hemos compartido momentos únicos y asombrosos que siempre voy a llevar en el corazón. Por eso, aunque no tengamos millones de fotos, quise hacer una recopilación de algunos de estos recuerdos tan bellos que hemos vivido juntos.`;
