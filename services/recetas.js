const { llamar } = require('./coreApi');
const mock = require('./mockCore');

function simulado() {
  return !process.env.CORE_URL;
}

function adaptarReceta(respuesta) {
  const r = respuesta?.data ?? respuesta?.receta ?? respuesta;
  const lista = r.medicamentos ?? r.items ?? [];
  return {
    folio: r.folio,
    estado: r.estado,
    paciente: { nombre: r.paciente?.nombre ?? r.paciente_nombre ?? '' },
    medicamentos: lista.map(m => ({
      clave: m.clave ?? m.medicamento?.clave,
      nombre: m.nombre ?? m.medicamento?.nombre,
      cantidad: Number(m.cantidad ?? m.pivot?.cantidad ?? 1)
    }))
  };
}

async function consultar(folio, codigo) {
  if (simulado()) return mock.consultar(folio, codigo);
  const respuesta = await llamar('GET', `/recetas/${encodeURIComponent(folio)}?codigo=${encodeURIComponent(codigo)}`);
  return adaptarReceta(respuesta);
}

async function surtir(folio, codigo, clave) {
  if (simulado()) return mock.surtir(folio, codigo, clave);
  return llamar('POST', `/recetas/${encodeURIComponent(folio)}/surtir`, { codigo }, { 'Idempotency-Key': clave });
}

module.exports = { consultar, surtir, simulado };
