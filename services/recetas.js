const { llamar } = require('./coreApi');
const mock = require('./mockCore');

function simulado() {
  return !process.env.CORE_URL;
}

async function consultar(folio, codigo) {
  if (simulado()) return mock.consultar(folio, codigo);
  return llamar('GET', `/recetas/${encodeURIComponent(folio)}?codigo=${encodeURIComponent(codigo)}`);
}

async function surtir(folio, codigo, clave) {
  if (simulado()) return mock.surtir(folio, codigo, clave);
  return llamar('POST', `/recetas/${encodeURIComponent(folio)}/surtir`, { codigo }, { 'Idempotency-Key': clave });
}

module.exports = { consultar, surtir, simulado };
