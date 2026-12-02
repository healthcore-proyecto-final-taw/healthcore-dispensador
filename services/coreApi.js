const configuracion = require('../db/configuracion');

const CORE_URL = process.env.CORE_URL;

function apiKeyActual() {
  const guardada = configuracion.obtener('core_api_key');
  if (guardada) return { valor: guardada, origen: 'modo técnico' };
  return { valor: process.env.CORE_API_KEY || '', origen: 'variables de entorno' };
}

function error(status, mensaje) {
  const e = new Error(mensaje);
  e.status = status;
  return e;
}

function mensajeDeError(datos, status) {
  if (datos && datos.errors) {
    return Object.values(datos.errors).flat().join(' ');
  }
  return (datos && (datos.error || datos.message)) || `Error ${status} del núcleo central`;
}

async function llamar(metodo, ruta, body, headersExtra = {}) {
  const url = `${CORE_URL}/api${ruta}`;
  console.log(`[CORE] ${metodo} ${url}`);

  let res;
  try {
    res = await fetch(url, {
      method: metodo,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-API-KEY': apiKeyActual().valor,
        ...headersExtra
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(60000)
    });
  } catch (e) {
    throw error(502, 'El servidor central no está disponible');
  }

  const texto = await res.text();
  let datos;
  try {
    datos = texto ? JSON.parse(texto) : null;
  } catch {
    throw error(502, `El núcleo central respondió algo que no es JSON (HTTP ${res.status})`);
  }

  console.log(`[CORE] <- ${res.status}`);
  if (!res.ok) throw error(res.status, mensajeDeError(datos, res.status));
  return datos;
}

module.exports = { llamar, apiKeyActual };
