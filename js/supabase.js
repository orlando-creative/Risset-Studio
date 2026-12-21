/**
 * RISSET STUDIO — Cliente REST ligero para Supabase (solo clave pública anon).
 *
 * NUNCA coloques la clave service_role en el frontend.
 * Configura SUPABASE_URL y SUPABASE_ANON_KEY mediante:
 *   1) Variables de entorno en Vercel: VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY
 *   2) O el archivo local config/supabase.js basado en config/supabase.example.js
 */

function readConfig() {
  const runtime =
    typeof window !== 'undefined' && window.RISSET_CONFIG
      ? window.RISSET_CONFIG
      : {};

  let viteUrl = '';
  let viteKey = '';
  try {
    viteUrl = import.meta?.env?.VITE_SUPABASE_URL || '';
    viteKey = import.meta?.env?.VITE_SUPABASE_ANON_KEY || '';
  } catch {
    viteUrl = '';
    viteKey = '';
  }

  const url = String(runtime.SUPABASE_URL || viteUrl || '').trim().replace(/\/+$/, '');
  const anonKey = String(runtime.SUPABASE_ANON_KEY || viteKey || '').trim();

  return { url, anonKey };
}

function isValidSupabaseUrl(rawUrl) {
  if (!rawUrl) return false;
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' && !rawUrl.includes('TU-PROYECTO');
  } catch {
    return false;
  }
}

export function isSupabaseConfigured() {
  const { url, anonKey } = readConfig();
  return (
    isValidSupabaseUrl(url) &&
    anonKey.length > 20 &&
    !anonKey.includes('TU_ANON_KEY')
  );
}

export async function insertContactRequest(payload) {
  const { url, anonKey } = readConfig();

  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      reason: 'unconfigured',
      message:
        'La conexión con Supabase aún no está configurada en este entorno.'
    };
  }

  const endpoint = `${url}/rest/v1/contact_requests`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`,
      Prefer: 'return=minimal'
    },
    body: JSON.stringify({
      full_name: payload.full_name,
      business_name: payload.business_name || null,
      email: payload.email,
      phone: payload.phone,
      service: payload.service,
      budget: payload.budget || null,
      message: payload.message,
      privacy_accepted: Boolean(payload.privacy_accepted)
    })
  });

  if (!response.ok) {
    let errorDetail = 'No se pudo registrar la solicitud en este momento.';
    try {
      const errorData = await response.json();
      if (errorData?.code === '23514') {
        errorDetail = 'Revisa los datos ingresados: algún campo no cumple el formato requerido.';
      }
    } catch {
      // Mantener mensaje comprensible por defecto.
    }
    return {
      ok: false,
      reason: 'request_failed',
      message: errorDetail
    };
  }

  return { ok: true };
}
