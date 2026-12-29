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
  { video: "VID_20251004_173018", titulo: "El primer videito", texto: "Jugando y riendo desde un inicio" },
  { video: "VID_20260612_142215", titulo: "Vamos a comer perros al valleeee", texto: "" },
  { video: "VID_20260623_112733", titulo: "Microsegundos de debate político", texto: "" },
  { video: "VID_20260909_185323", titulo: "Gabriel con colitas", texto: "Me encantó dejarme y ver tu cara de felicidad" },
  { video: "VID_20260916_124136", titulo: "Te gasto la RAAAM", texto: "Ibamos hasta combinados" },
  { video: "VID_20260929_174212", titulo: "Mi cumpleañoss", texto: "Una sorpresa maravillosa que jamás olvidaré. Me llenaste el día de alegría" },
  { video: "20261023_145518", titulo: "Un día random, una cita increíble", texto: "" },
  { video: "20261031_171029", titulo: "Fiesta de Halloween en casa de Naudy", texto: "Me encanta ir disfrazados juntos" },
  { video: "VID_20261113_183201", titulo: "Un día chambeando", texto: "Pero nunca aburridos" },
  { video: "VID_20261123_125409", titulo: "Mi novia me violenta 🗣️🗣️", texto: "TE AMOOOO" },
  { video: "VID_20261123_125500", titulo: "Te tengo un truco", texto: "¿Quién se podía imaginar que me iba a hacer cosquillas?" },
  { video: "20261212_112608", titulo: "De delegada a jueza", texto: "Orgulloso siempre de ti mi vida" },
  { video: "20261218_183557", titulo: "Cenita de Navidad pt1", texto: "" },
  { video: "20261218_185854", titulo: "Cenita de Navidad pt2", texto: "" },
  { video: "20261218_193518", titulo: "Cenita de Navidad pt3", texto: "" },
  { video: "VID_20261218_195150", titulo: "Comiendo sushi como los profesionales", texto: "" },
  { video: "20261218_214550", titulo: "Finales de nuestra cenita de navidad", texto: "Soy MUY MALO para inventar chistes" }
];

// ============================================================================
// TEXTO DE LA CARTA
// Usa líneas en blanco para separar párrafos.
// ============================================================================
const CARTA_TEXTO = `Hola mi amor, ya llegó la Navidad y no puedo dejar de pensar en lo increíble que ha sido este año a tu lado. Ya llevamos un año y nueve meses juntos… casi dos años de pura felicidad, alegría, amor, diversión, risas, chistes internos, apoyo incondicional, paz, locuras y mil millones de cosas buenas que no dejan de suceder desde que estamos juntos.

Desde el día en que te conocí, me has demostrado que tomé la mejor decisión de mi vida: enamorarme de ti. Me haces cada día más feliz, me impulsas a ser mejor y siento que, cada día contigo, me convierto en una mejor versión de mí mismo.

En todo este tiempo hemos compartido momentos únicos y asombrosos que siempre voy a llevar en el corazón. Por eso, aunque no tengamos millones de fotos, quise hacer una recopilación de algunos de estos recuerdos tan bellos que hemos vivido juntos.`;
