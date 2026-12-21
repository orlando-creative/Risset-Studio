/**
 * RISSET STUDIO — Plantilla de configuración pública de Supabase.
 *
 * Para desarrollo local estático sin Vite:
 * 1. Copia este archivo como `config/supabase.js`.
 * 2. Reemplaza los valores con la URL del proyecto y tu clave pública `anon`.
 * 3. NO agregues `config/supabase.js` con claves privadas ni uses `service_role`.
 *
 * Para despliegue en Vercel con build:
 * Configura `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en Project Settings → Environment Variables.
 */

window.RISSET_CONFIG = {
  SUPABASE_URL: 'https://TU-PROYECTO.supabase.co',
  SUPABASE_ANON_KEY: 'TU_ANON_KEY_PUBLICA_AQUI'
};
