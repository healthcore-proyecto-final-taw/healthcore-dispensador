const { llamar, apiKeyActual } = require('../services/coreApi');
const configuracion = require('../db/configuracion');

function resumen() {
  const { valor, origen } = apiKeyActual();
  return { configurada: Boolean(valor), final: valor.slice(-4), origen };
}

async function probar(apiKey) {
  try {
    await llamar('GET', '/recetas/PRUEBA-CONEXION?codigo=000000', null, { 'X-API-KEY': apiKey });
    return { ok: true };
  } catch (e) {
    if (e.status === 401) return { ok: false, mensaje: 'El núcleo rechazó la API Key. Revisa que esté completa y activa.' };
    if (e.status === 403) return { ok: false, mensaje: 'La API Key no es de tipo dispensador.' };
    if (e.status === 502) return { ok: false, mensaje: 'No se pudo conectar con el núcleo. Intenta de nuevo.' };
    return { ok: true };
  }
}

async function guardar(req, res, next) {
  const apiKey = (req.body.apiKey || '').trim();
  if (!apiKey) {
    req.conexion = { ok: false, mensaje: 'Pega la API Key que te dio el núcleo.' };
    return next();
  }
  const resultado = await probar(apiKey);
  if (resultado.ok) {
    configuracion.guardar('core_api_key', apiKey);
    req.conexion = { ok: true, mensaje: 'API Key guardada. El dispensador ya está conectado con ella.' };
  } else {
    req.conexion = resultado;
  }
  next();
}

module.exports = { resumen, guardar };
