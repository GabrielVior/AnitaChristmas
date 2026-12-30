# 🎄 AnitaChristmas — Regalo Navideño

Página web estática de regalo navideño de **Gabriel** para **Anita**. Mobile-first (pensada para el Samsung A57 y similares), sin build, sin CDN y sin dependencias externas: las fuentes, los iconos y las animaciones viven en el propio proyecto, así que funciona incluso sin conexión una vez cargada. Lista para subir a **Netlify** o **GitHub Pages**.

La dirección visual es editorial e íntima: noche burdeos, papel crema, dorado antiguo y verde pino; tipografía Fraunces (títulos y carta), Manrope (interfaz) y Caveat (firmas).

## Recorrido

1. **Regalo**: escena nocturna con bokeh cálido, nieve y monograma G ✦ A. La caja de regalo tiene cinta dorada, moño, etiqueta «Para Anita» y sombra; al tocarla la tapa sale volando, estalla una luz cálida con confeti dorado y se pasa a la carta.
2. **Carta**: se abre automáticamente al salir del regalo como un pliego de papel crema con letra capital, ornamentos y firma manuscrita. Se puede cerrar para volver al sobre (que queda visible si se regresa desde «Atrás») y, desde la carta, pasar a Momentos Especiales.
3. **Momentos Especiales**: portada tipo postal enmarcada y reproductor de historias a pantalla completa con 17 videos en orden cronológico. Barras de progreso, avance automático, toque a izquierda/derecha, deslizamiento, pulsación larga para pausar, flechas del teclado (`M` para silenciar y `Esc` para salir), botón de pausa y botón para silenciar el audio del video (silenciado por defecto). Cada historia muestra su fecha y, si se escribe, un título y un pie de página opcionales. Al terminar la última aparece una diapositiva final con el botón «Ver nuestro álbum →».
4. **Álbum**: todas las fotos de `Fotitos/` (servidas en WebP optimizado) y los videos de `Videitos/`, agrupados por año y mes en orden cronológico sobre papel crema. Incluye contadores, filtros por tipo (todo, fotos, videos) y por año, botón «Recuerdo sorpresa», grid masonry con las proporciones reales de cada foto (miniaturas ligeras de 640 px en el grid e imagen completa en el visor) y visor con flechas, teclado, swipe y foco accesible. Los videos muestran miniatura, botón de reproducción y duración, y se reproducen con controles dentro del visor.

No incluye música de fondo: los videos de las historias se reproducen silenciados por defecto y su audio propio se puede activar o silenciar con el botón de sonido (o la tecla `M`); en el visor del álbum los videos tienen sus controles habituales.

## Estructura del proyecto

```
AnitaChristmas/
├── index.html                  # Página principal (iconos SVG y metadatos sociales)
├── favicon.svg                 # Favicon
├── netlify.toml                # Configuración de Netlify
├── README.md                   # Este archivo
├── assets/
│   ├── apple-touch-icon.png    # Icono para iOS
│   └── og-card.png             # Imagen social (1200×630)
├── fonts/                      # Fuentes variables autohospedadas (woff2)
├── css/
│   └── style.css               # Estilos y animaciones (sin GSAP)
├── js/
│   ├── data.js                 # Historias (MOMENTOS_ESPECIALES) y CARTA_TEXTO
│   ├── album-fotos-dinamico.js # Álbum generado (no editar a mano)
│   └── main.js                 # Regalo, carta, navegación, historias, modal, álbum
├── scripts/
│   ├── generar-album.js        # Genera el álbum desde Fotitos/ y Videitos/
│   ├── optimizar-fotos.js      # Crea versiones web WebP y miniaturas ligeras
│   ├── optimizar-videos.js     # Crea versiones web H.264 y posters de los videos
│   └── verificar-proyecto.js   # Comprueba recursos, álbum, historias y CDN
├── Fotitos/                    # Fotos originales organizadas por año
│   ├── 2025/
│   ├── 2026/
│   └── web/                    # Fotos optimizadas en WebP (generado)
│       ├── 2025/
│       ├── 2026/
│       └── thumbs/             # Miniaturas de 640 px para el grid (generado)
└── Videitos/                   # Videos originales organizados por año
    ├── 2025/
    ├── 2026/
    └── web/                    # Videos optimizados y posters (generado)
        ├── 2025/
        ├── 2026/
        └── posters/
```

## Personalizar

### Momentos Especiales (historias)

Edita la lista `MOMENTOS_ESPECIALES` en `js/data.js`. Cada historia es un objeto con el nombre del video (sin extensión) y dos textos opcionales:

```js
{
  video: "VID_20251004_173018",
  titulo: "",   // opcional: si queda vacío no se muestra
  texto: ""     // opcional: pie de la historia; si queda vacío solo se muestra la fecha
}
```

- El `video` debe coincidir con el nombre de un archivo de `Videitos/web/AAAA/` (por ejemplo `Videitos/web/2025/VID_20251004_173018.mp4`).
- La ruta del video, la miniatura, la fecha y la duración se toman automáticamente del álbum (`js/album-fotos-dinamico.js`), sin duplicarlos en `data.js`.
- El orden de reproducción es siempre cronológico según la fecha del álbum, aunque cambies el orden de la lista.
- Si añades un video nuevo, primero optimízalo con `scripts/optimizar-videos.js` y regenera el álbum con `node scripts/generar-album.js`.

Las 17 historias actuales son la selección de videos especiales; todas tienen título y varias tienen texto. Puedes completar o editar los que quieras en `js/data.js`.

### Carta

Edita `CARTA_TEXTO` en `js/data.js`. Usa una línea en blanco para separar párrafos; se muestran todos los párrafos en la carta.

### Álbum de fotos y videos

1. Añade o quita fotos en `Fotitos/2025/` o `Fotitos/2026/` (u otra carpeta de año `Fotitos/AAAA/`).
2. Prepara las fotos para la web (recomendado; requiere ImageMagick con soporte WebP):

```bash
node scripts/optimizar-fotos.js
```

Esto crea versiones WebP (máximo 1920 px de lado largo, calidad 82, orientación corregida y sin metadatos) en `Fotitos/web/AAAA/` y miniaturas ligeras (máximo 640 px, calidad 76) en `Fotitos/web/thumbs/AAAA/` para que el grid del álbum no descargue las fotos completas. Usa `--force` para regenerar las que ya existan. Si tu comando no se llama `magick`, indícalo con `MAGICK_BIN=/ruta/magick node scripts/optimizar-fotos.js`.

3. Para videos, añádelos en `Videitos/AAAA/` (o sueltos en `Fotitos/AAAA/`). Los nombres deben incluir la fecha, por ejemplo `VID_20251004_173018.mp4` o `2026-10-31-172112276.mp4`.
4. Prepara los videos para la web (recomendado; requiere `ffmpeg` y `ffprobe` con soporte H.264):

```bash
node scripts/optimizar-videos.js
```

Esto crea versiones MP4 H.264/AAC (máximo 1280 px de lado largo), ligeras y compatibles con móviles, en `Videitos/web/AAAA/`, además de las miniaturas en `Videitos/web/posters/AAAA/`. Usa `--force` para regenerar las que ya existan. El script respeta la rotación de los videos y aplica correcciones concretas a unos pocos originales que venían con la orientación mal guardada (por ejemplo, `Videitos/2025/VID_20251004_173018.mp4`).

> Necesita `ffmpeg` y `ffprobe` completos (con `libx264` y decodificador HEVC). Si el `ffmpeg` del sistema no los incluye, puedes usar otro binario indicándolo con `FFMPEG_BIN=/ruta/ffmpeg FFPROBE_BIN=/ruta/ffprobe node scripts/optimizar-videos.js`.

5. Ejecuta en la raíz del proyecto:

```bash
node scripts/generar-album.js
```

El script detecta fechas en nombres de fotos y videos (como `IMG_20250329_180028.jpg`, `Screenshot_2026-09-16-19-18-48-461_....jpg`, `VID_20251004_173018.mp4`), mezcla fotos y videos cronológicamente y actualiza `js/album-fotos-dinamico.js`. Además añade a cada foto su miniatura (`thumb`) y las dimensiones reales (`ancho` y `alto`) de fotos y posters para que el grid masonry reserve el espacio sin saltos. Si una foto o un video no tiene versión web optimizada, usa el original y muestra un aviso.

El grid carga las miniaturas con `loading="lazy"` y el visor carga la foto grande solo al abrirla; los videos solo se cargan al abrirlos en el visor (las tarjetas usan su poster), así que el álbum no descarga todo de golpe al abrir la página. El generador puede trabajar solo con `Fotitos/web/AAAA/` aunque ya no estén los originales.

6. Antes de publicar, comprueba que todo esté íntegro:

```bash
node scripts/verificar-proyecto.js
```

Revisa que existan todas las fotos, miniaturas, posters y videos del álbum, que no haya recursos huérfanos ni CDN externos, que las historias apunten a videos válidos y muestra un resumen de pesos.

Los originales locales de `Fotitos/AAAA/` y `Videitos/AAAA/` están en `.gitignore` por su peso; en Git solo se versionan los archivos necesarios para la web (fotos WebP, videos optimizados, posters y código). Tampoco se suben la carpeta local `Videitos/Especiales/` ni los archivos `*-60fps*.mp4` de `Videitos/web/`, que se conservan solo en disco (el generador del álbum ignora estos últimos).

## Probar en local

No hace falta compilar. Puedes abrir `index.html` directamente o servir la carpeta:

```bash
python3 -m http.server 8000
```

Y visitar `http://localhost:8000` (o desde el móvil en la misma red con la IP de tu PC).

## Desplegar en Netlify (gratis)

### Opción A: arrastrar y soltar

1. Crea una cuenta en [netlify.com](https://www.netlify.com).
2. **Add new site → Deploy manually**.
3. Arrastra la carpeta `AnitaChristmas` completa (o al menos `index.html`, `favicon.svg`, `assets/`, `fonts/`, `css/`, `js/`, `Fotitos/web/` y `Videitos/web/`). Los originales de `Fotitos/` y `Videitos/` no son necesarios para que la web funcione.

### Opción B: con GitHub

1. Sube el proyecto a un repositorio de GitHub.
2. Conecta Netlify con el repositorio.
3. **Build command**: vacío · **Publish directory**: `.` (punto).
4. Netlify desplegará automáticamente en cada `push`.

## Compatibilidad

- Diseñada para móviles (Samsung A57 y similares); en tablet y escritorio el álbum amplía el grid a 3–4 columnas.
- Respeta `prefers-reduced-motion`: si el dispositivo reduce animaciones, se desactivan el confeti, la nieve, el vuelo de la tapa y los movimientos.
- Sin CDN ni dependencias externas: fuentes variables autohospedadas en `fonts/`, iconos SVG propios en `index.html` y animaciones con CSS y Web Animations API (se eliminó GSAP).
- Las fotos del álbum se sirven en WebP optimizado (máximo 1920 px) y miniaturas de 640 px para el grid.
- Los videos del álbum se preparan en H.264/AAC con `faststart` para reproducirse en móviles y navegadores modernos.
- Incluye favicon SVG, `apple-touch-icon` y metadatos Open Graph/Twitter con tarjeta social `assets/og-card.png`.

## Créditos

Hecho con ❤️ por Gabriel para Anita.
