# 🎄 AnitaChristmas — Regalo Navideño

Página web estática de regalo navideño de **Gabriel** para **Anita**. Mobile-first (pensada para el Samsung A57 y similares), sin build ni dependencias locales, lista para subir a **Netlify**.

## Recorrido

1. **Regalo**: portada con nieve, luces, caja de regalo con moño, etiqueta «Para ti», destellos y sombra. Se abre tocando directamente la caja.
2. **Carta**: se abre automáticamente al salir del regalo y ocupa casi toda la pantalla, con el texto justificado. Se puede cerrar para volver al sobre y, desde la carta, pasar a Momentos Especiales.
3. **Momentos Especiales**: historias estilo Instagram con 17 videos en orden cronológico. La portada «Nuestras historias» abre un reproductor a pantalla completa con barras de progreso, avance automático, toque a izquierda/derecha, deslizamiento, pulsación larga para pausar, flechas del teclado (`M` para silenciar y `Esc` para salir), botón de pausa y botón para silenciar el audio del video. Cada historia muestra su fecha y, si se escribe, un título y un pie de página opcionales. Al terminar la última aparece una diapositiva final con el botón «Ver nuestro álbum →».
4. **Álbum**: todas las fotos de `Fotitos/` (servidas en WebP optimizado) y los videos de `Videitos/`, agrupados por año y mes en orden cronológico, con contador de fotos, videos, meses y años. El año aparece una sola vez y el visor permite pasar de foto o video con flechas, teclado o deslizando el dedo. Los videos muestran miniatura, botón de reproducción y duración, y se reproducen con controles dentro del visor.

No incluye música de fondo: solo se escucha el audio propio de cada video, que se puede silenciar desde el reproductor de historias.

## Estructura del proyecto

```
AnitaChristmas/
├── index.html                  # Página principal
├── netlify.toml                # Configuración de Netlify
├── README.md                   # Este archivo
├── css/
│   └── style.css               # Estilos y animaciones
├── js/
│   ├── data.js                 # Historias (MOMENTOS_ESPECIALES) y CARTA_TEXTO
│   ├── album-fotos-dinamico.js # Álbum generado (no editar a mano)
│   └── main.js                 # Regalo, carta, navegación, historias, modal, álbum
├── scripts/
│   ├── generar-album.js        # Genera el álbum desde Fotitos/ y Videitos/
│   ├── optimizar-fotos.js      # Crea versiones web WebP de las fotos
│   └── optimizar-videos.js     # Crea versiones web H.264 y miniaturas de los videos
├── Fotitos/                    # Fotos originales organizadas por año
│   ├── 2025/
│   ├── 2026/
│   └── web/                    # Fotos optimizadas en WebP (generado)
│       ├── 2025/
│       └── 2026/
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

Las 17 historias actuales son la selección de videos especiales; sus textos están vacíos para que los escribas tú.

### Carta

Edita `CARTA_TEXTO` en `js/data.js`. Usa una línea en blanco para separar párrafos; se muestran todos los párrafos en la carta.

### Álbum de fotos y videos

1. Añade o quita fotos en `Fotitos/2025/` o `Fotitos/2026/` (u otra carpeta de año `Fotitos/AAAA/`).
2. Prepara las fotos para la web (recomendado; requiere ImageMagick con soporte WebP):

```bash
node scripts/optimizar-fotos.js
```

Esto crea versiones WebP (máximo 1920 px de lado largo, calidad 82, orientación corregida y sin metadatos) en `Fotitos/web/AAAA/`. Usa `--force` para regenerar las que ya existan. Si tu comando no se llama `magick`, indícalo con `MAGICK_BIN=/ruta/magick node scripts/optimizar-fotos.js`.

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

El script detecta fechas en nombres de fotos y videos (como `IMG_20250329_180028.jpg`, `Screenshot_2026-09-16-19-18-48-461_....jpg`, `VID_20251004_173018.mp4`), mezcla fotos y videos cronológicamente y actualiza `js/album-fotos-dinamico.js`. Si una foto o un video no tiene versión web optimizada, usa el original y muestra un aviso.

Las fotos se sirven en WebP y se cargan con `loading="lazy"`; los videos solo se cargan al abrirlos en el visor (las tarjetas usan su miniatura), así que el álbum no descarga todo de golpe al abrir la página. El generador puede trabajar solo con `Fotitos/web/AAAA/` aunque ya no estén los originales.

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
3. Arrastra la carpeta `AnitaChristmas` completa (o al menos `index.html`, `css/`, `js/`, `Fotitos/web/` y `Videitos/web/`). Los originales de `Fotitos/` y `Videitos/` no son necesarios para que la web funcione.

### Opción B: con GitHub

1. Sube el proyecto a un repositorio de GitHub.
2. Conecta Netlify con el repositorio.
3. **Build command**: vacío · **Publish directory**: `.` (punto).
4. Netlify desplegará automáticamente en cada `push`.

## Compatibilidad

- Diseñada para móviles (Samsung A57 y similares); también se ve bien en tablet y escritorio.
- Respeta `prefers-reduced-motion`: si el dispositivo reduce animaciones, se desactivan el confeti, la nieve y los movimientos.
- Las fotos del álbum se sirven en WebP optimizado (máximo 1920 px).
- Los videos del álbum se preparan en H.264/AAC con `faststart` para reproducirse en móviles y navegadores modernos.
- Animaciones con [GSAP 3.12.2](https://gsap.com/) por CDN y fuentes de Google Fonts (Pacifico y Quicksand).

## Créditos

Hecho con ❤️ por Gabriel para Anita.
