# RISSET STUDIO — Sitio Web Oficial

Sitio web multipágina de **RISSET STUDIO** (*Soluciones digitales inteligentes*), agencia independiente de desarrollo web y soluciones digitales en **Santa Cruz de la Sierra, Bolivia**.

Construido exclusivamente con **HTML5, CSS3, JavaScript moderno (ES6+)**, integración con **Supabase** y configuración lista para **Vercel**.

---

## Estructura del proyecto

```text
├── index.html                  # Inicio
├── servicios.html              # Servicios (4 áreas principales, sin precios fijos)
├── portafolio.html             # Portafolio con filtros y vistas en mockups
├── nosotros.html               # Identidad, visión y modelo de trabajo remoto
├── contacto.html               # Formulario validado conectado a Supabase + WhatsApp
├── proyectos/
│   ├── sportsys.html           # Ficha individual de SPORTSYS
│   └── sistema-reserva.html    # Ficha individual de SISTEMA DE RESERVA
├── assets/
│   ├── images/                 # Composiciones editoriales, capturas y vista previa OG 1200x630
│   │   └── og-risset-studio.jpg
│   ├── logo/                   # Monograma RS (oscuro, claro y favicon)
│   └── icons/                  # Espacio para iconos adicionales
├── css/
│   ├── themes.css              # Variables CSS (modo oscuro predeterminado + claro)
│   ├── main.css                # Tipografía, contenedores, retícula y animaciones
│   ├── components.css          # Navbar, footer, botones, tarjetas, mockups y formulario
│   └── responsive.css          # Adaptación móvil, tablet y escritorio
├── js/
│   ├── main.js                 # Orquestación general
│   ├── theme.js                # Selector oscuro / claro con persistencia en localStorage
│   ├── navigation.js           # Header sticky, enlace activo y menú móvil accesible
│   ├── portfolio-data.js       # Datos centralizados de proyectos
│   ├── portfolio.js            # Render de tarjetas, filtros, fichas y visor lightbox
│   ├── supabase.js             # Cliente REST ligero (solo clave pública anon)
│   └── contact.js              # Validaciones, anti-spam y respaldo por WhatsApp
├── config/
│   └── supabase.example.js     # Plantilla pública para desarrollo estático
├── supabase/
│   └── schema.sql              # Tabla contact_requests y políticas RLS estrictas
├── robots.txt
├── sitemap.xml
├── vercel.json
└── README.md
```

---

## Cómo conectar Supabase

1. Crea un proyecto en [Supabase](https://supabase.com/).
2. Abre **SQL Editor** en el panel de Supabase y ejecuta el contenido completo de `supabase/schema.sql`.
   - Esto crea la tabla `public.contact_requests` con validaciones `CHECK`.
   - Activa **Row Level Security (RLS)**.
   - Permite únicamente `INSERT` público controlado; **ningún visitante puede leer, editar ni borrar solicitudes**.
3. Ve a **Project Settings → API** y copia:
   - `Project URL`
   - `anon / public key` (**nunca** uses `service_role` en el frontend).
4. Para **entorno estático local sin Vite**, copia `config/supabase.example.js` como `config/supabase.js`, pega tus credenciales públicas e incluye `<script src="/config/supabase.js"></script>` antes de `js/main.js` en `contacto.html`.
5. Para **despliegue en Vercel** con build de Vite, agrega las siguientes variables en **Project Settings → Environment Variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

---

## Cómo desplegar en Vercel

1. Sube el repositorio a GitHub.
2. Importa el repositorio en [Vercel](https://vercel.com/).
3. Vercel detectará `vercel.json` (URLs limpias y cabeceras de seguridad).
   - **Si despliegas con Vite**: Build Command `npm run build`, Output Directory `dist`.
   - **Si despliegas como HTML estático puro**: Framework Preset `Other`, sin comando de build y Output Directory `.`.
4. Configura `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` antes del build.
5. `robots.txt` y `sitemap.xml` ya usan `https://rissetstudio.vercel.app`. Si conectas otro dominio, actualiza ambos archivos y las URL canónicas/OG del sitio.

---

## Recursos reales pendientes por proporcionar

Para evitar inventar información o usar capturas de stock, estos elementos quedaron preparados para que los reemplaces fácilmente:

1. **Logotipo oficial RS**: `rs-logo-light.svg` se usa en la cabecera y el pie con transparencia; se muestra en blanco en modo oscuro y en negro en modo claro. `rs-logo-dark.svg` se usa como favicon con sus espacios transparentes.
2. **Proyecto SPORTSYS** (`js/portfolio-data.js`):
   - Captura principal de escritorio (`mainImage`)
   - Captura móvil (`mobileImage`)
   - Descripción real (`fullDescription` / `shortDescription`)
   - Lista de funcionalidades (`features`)
   - Tecnologías utilizadas (`technologies`)
   - Galería de capturas adicionales (`gallery`)
   - Enlace de demostración pública, si existe (`demoUrl`)
3. **Proyecto SISTEMA DE RESERVA** (`js/portfolio-data.js`):
   - Los mismos campos anteriores con información y capturas reales.
4. **Dominio actual**: `https://rissetstudio.vercel.app` (actualiza el sitemap, robots.txt y las URL canónicas/OG si cambia).

---

## Canales oficiales incluidos

- WhatsApp: `62755177` (`https://wa.me/59162755177`)
- Correo: `rissetstudio@gmail.com`
- Instagram: `https://www.instagram.com/risset_studio?gwpx=MWJrMnB4OG43NTYw`
- TikTok: `https://www.tiktok.com/@risset_studio`
- Facebook: `https://www.facebook.com/share/1EhicWKd4U/`
- Ubicación general: Santa Cruz de la Sierra, Bolivia (atención remota, sin oficina abierta al público).
# Risset-Studio
